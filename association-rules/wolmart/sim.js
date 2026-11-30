"use strict";

// The Wolmart simulator, ported line by line from the Python version used in class.
// Every random number, distance and walking route was computed in Python and exported,
// so a layout earns exactly the same margin here as in the class.
(function (root) {
  function bytes(text) {
    if (typeof atob === "function") {
      const raw = atob(text);
      const out = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i += 1) out[i] = raw.charCodeAt(i);
      return out;
    }
    return new Uint8Array(Buffer.from(text, "base64"));
  }

  const float64 = (text) => new Float64Array(bytes(text).buffer);
  const uint16 = (text) => new Uint16Array(bytes(text).buffer);
  // Distances come in quarters of a meter, with 255 meaning never seen
  const quarters = (text) => Float64Array.from(bytes(text), (v) => (v === 255 ? Infinity : v / 4));

  // numpy adds 16 numbers in two blocks of eight; the same order gives the same result
  function npSum(a) {
    const n = a.length;
    if (n < 8) {
      let s = 0;
      for (let i = 0; i < n; i += 1) s += a[i];
      return s;
    }
    const r = [a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7]];
    let i = 8;
    for (; i < n - (n % 8); i += 8) for (let j = 0; j < 8; j += 1) r[j] += a[i + j];
    let s = ((r[0] + r[1]) + (r[2] + r[3])) + ((r[4] + r[5]) + (r[6] + r[7]));
    for (; i < n; i += 1) s += a[i];
    return s;
  }

  function makeSimulator(data) {
    const d = data.sim;
    const { n, P, E, K, V } = d;
    const metros = quarters(d.metros);
    const distancia = quarters(d.distancia);
    const vista = quarters(d.vista);
    const profile = bytes(d.profile);
    const patience = float64(d.patience);
    const variant = bytes(d.variant);
    const lists = uint16(d.lists);
    const switches = bytes(d.switch);
    const chance = float64(d.chance);
    const expTable = float64(d.exp);
    const spaceIndex = new Map(data.store.spaces.map((s, i) => [s.key, i]));
    const productIndex = new Map(data.products.map((p, i) => [p.name, i]));
    const at4 = (v, o, t, e) => ((v * K + o) * K + t) * E + e;

    function evaluate(layout) {
      // Space of each product
      const esp = new Int32Array(P);
      for (const [space, name] of Object.entries(layout)) esp[productIndex.get(name)] = spaceIndex.get(space);
      const access = (p, side) => d.accesos[esp[p] * 2 + side];
      const next = (a, b) => d.contiguos[esp[a] * E + esp[b]] === 1;
      const substitutes = next(d.beer, d.soda);

      const junto = new Uint8Array(P * P);
      for (let a = 0; a < P; a += 1) for (let b = 0; b < P; b += 1) junto[a * P + b] = next(a, b) ? 1 : 0;

      // Product factors that depend only on the layout
      const factor = new Float64Array(P);
      for (let p = 0; p < P; p += 1) factor[p] = d.base[p] * (d.endcap[esp[p]] ? d.endcap_factor : 1.0);
      for (const f of d.food) if (junto[d.detergent * P + f]) factor[f] *= d.repulsion_factor;
      const uList = new Float64Array(P * P);
      const uImpulse = new Float64Array(P * P);
      for (let i = 0; i < P * P; i += 1) {
        uList[i] = d.u[i] * (junto[i] ? 1.0 : d.aisle_weight);
        uImpulse[i] = d.u[i] * d.aisle_weight;
      }

      const result = { total: 0, list: 0, impulse: 0, byGroup: new Array(data.groups.length).fill(0),
                       impulseBy: new Array(P).fill(0), pairs: new Map() };
      const list = new Uint8Array(P);
      const basket = new Uint8Array(P);
      const picked = new Float64Array(P);
      const dist = new Float64Array(E);
      const seen = new Float64Array(E);
      const when = new Float64Array(P);
      const close = new Float64Array(P);
      const contrib = new Float64Array(P);
      const order = new Array(P);

      for (let c = 0; c < n; c += 1) {
        // Shopping list, with beer swapped for soda when they share a wall
        for (let p = 0; p < P; p += 1) list[p] = (lists[c] >> p) & 1;
        if (substitutes && list[d.beer] && switches[c]) {
          list[d.beer] = 0;
          list[d.soda] = 1;
        }

        // Nearest neighbor walk from the entrance through the list and on to the checkout
        const pending = list.slice();
        picked.fill(Infinity);
        dist.fill(Infinity);
        seen.fill(Infinity);
        let current = d.entrance;
        let walked = 0;
        for (let k = 0; k < d.legs; k += 1) {
          let chosen = 0;
          let best = Infinity;
          let chosenSide = 0;
          for (let p = 0; p < P; p += 1) {
            const h0 = metros[current * K + access(p, 0)];
            const h1 = metros[current * K + access(p, 1)];
            const side = h1 < h0 ? 1 : 0;
            const near = pending[p] ? (side ? h1 : h0) : Infinity;
            if (near < best) {
              best = near;
              chosen = p;
              chosenSide = side;
            }
          }
          if (best === Infinity) {
            const h0 = metros[current * K + access(0, 0)];
            const h1 = metros[current * K + access(0, 1)];
            chosenSide = h1 < h0 ? 1 : 0;
          }
          const goes = pending[chosen] === 1;
          const target = goes ? access(chosen, chosenSide) : d.checkout;
          const v = variant[c];
          for (let e = 0; e < E; e += 1) {
            const i = at4(v, current, target, e);
            if (distancia[i] < dist[e]) dist[e] = distancia[i];
            const s = vista[i] + walked;
            if (s < seen[e]) seen[e] = s;
          }
          walked += metros[current * K + target];
          current = target;
          if (!goes) break;
          picked[chosen] = walked;
          pending[chosen] = 0;
        }

        // When and how close each product is seen; next to a picked product counts as distance zero
        for (let q = 0; q < P; q += 1) {
          let atPick = Infinity;
          for (let p = 0; p < P; p += 1) {
            if (list[p] && junto[p * P + q] && picked[p] < atPick) atPick = picked[p];
          }
          const vq = seen[esp[q]];
          when[q] = list[q] ? picked[q] : Math.min(vq, atPick);
          const isNext = Number.isFinite(atPick) && !list[q];
          const dq = isNext ? 0 : dist[esp[q]];
          close[q] = factor[q] * (Number.isFinite(dq) ? expTable[dq * 4] : 0);
        }

        // Products are considered in the order the customer sees them
        for (let p = 0; p < P; p += 1) order[p] = p;
        order.sort((a, b) => {
          const x = when[a] + d.tie[a];
          const y = when[b] + d.tie[b];
          if (x === y) return a - b;
          return x < y ? -1 : 1;
        });
        for (let p = 0; p < P; p += 1) basket[p] = list[p];
        const aff = profile[c] * P;
        for (const seenProduct of order) {
          if (list[seenProduct] || !Number.isFinite(when[seenProduct])) continue;
          let top = 0;
          let trigger = -1;
          for (let q = 0; q < P; q += 1) {
            const a = list[q] * uList[seenProduct * P + q] + (basket[q] && !list[q] ? 1 : 0) * uImpulse[seenProduct * P + q];
            contrib[q] = a;
            if (a > top) {
              top = a;
              trigger = q;
            }
          }
          const over = when[seenProduct] > patience[c] ? d.patience_factor : 1.0;
          let prob = close[seenProduct] * (1 + npSum(contrib)) * d.affinity[aff + seenProduct] * over;
          if (substitutes && (seenProduct === d.beer || seenProduct === d.soda)) {
            const other = seenProduct === d.beer ? d.soda : d.beer;
            if (basket[other]) prob *= d.substitute_factor;
          }
          if (chance[c * P + seenProduct] < Math.min(prob, d.cap)) {
            basket[seenProduct] = 1;
            result.impulseBy[seenProduct] += 1;
            if (trigger >= 0) {
              const key = `${seenProduct}|${trigger}`;
              result.pairs.set(key, (result.pairs.get(key) ?? 0) + 1);
            }
          }
        }

        let spent = 0;
        for (let p = 0; p < P; p += 1) {
          if (basket[p]) spent += d.margin[p];
          if (list[p]) result.list += d.margin[p];
        }
        result.total += spent;
        result.byGroup[profile[c]] += spent;
      }
      result.impulse = result.total - result.list;
      return result;
    }

    return { evaluate };
  }

  root.WolmartSimulator = { makeSimulator };
})(typeof window !== "undefined" ? window : globalThis);
