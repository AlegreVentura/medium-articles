"""The Wolmart simulator for the notebook.

It is the simulator used in class, reduced to what a layout needs. The store, the walking
routes and the 3,000 opening-day customers come frozen in data/simulator.npz, so the
margins here match the web game and the class to the last peso.
"""
from pathlib import Path

import numpy as np

DATA = Path(__file__).resolve().parent / "data" / "simulator.npz"


class Simulator:
    def __init__(self, path=DATA):
        z = np.load(path)
        self.z = z
        self.products = [str(p) for p in z["products"]]
        self.space_keys = [str(s) for s in z["space_keys"]]
        self.groups = [str(g) for g in z["groups"]]
        self.lists = z["lists"]
        self.n = len(self.lists)
        self.rows = np.arange(self.n)
        self.legs = int(self.lists.sum(axis=1).max()) + 1

    def spaces_of(self, layout):
        """Space index of each product, from a layout written as {space: product}."""
        esp = np.empty(len(self.products), dtype=int)
        for space, product in layout.items():
            esp[self.products.index(product)] = self.space_keys.index(space)
        return esp

    def check(self, layout):
        """Problems with a layout, or an empty list if it is valid."""
        cold = {"F1", "F2", "F3", "F4"}
        refrigerated = {"Milk", "Steak", "Beer", "Soda"}
        problems = []
        if sorted(layout.values()) != sorted(self.products):
            problems.append("Each of the 16 products must appear exactly once.")
        for space, product in layout.items():
            if space not in self.space_keys:
                problems.append(f"{space} is not a space of the store.")
            elif (space in cold) != (product in refrigerated):
                problems.append(f"{product} cannot go in {space}: refrigerated products go on the cold wall, and only them.")
        return problems

    def _walk(self, esp):
        """Nearest neighbor walk of every customer: what they pick up, when and what they see."""
        z = self.z
        lists = self.lists.copy()
        substitutes = bool(z["contiguos"][esp[z["beer"]], esp[z["soda"]]])
        if substitutes:
            switch = lists[:, z["beer"]] & z["switch"]
            lists[switch, z["beer"]] = False
            lists[switch, z["soda"]] = True

        access = z["accesos"][esp]
        from_point = z["metros"][:, access]
        pending = lists.copy()
        current = np.full(self.n, int(z["entrance"]))
        walked = np.zeros(self.n)
        picked = np.full(lists.shape, np.inf)
        shape = (self.n, len(self.space_keys))
        distance, seen = np.full(shape, np.inf), np.full(shape, np.inf)
        walking = self.rows
        for _ in range(self.legs):
            reach = from_point[current[walking]]
            side = reach[:, :, 1] < reach[:, :, 0]
            near = np.where(pending[walking], np.where(side, reach[:, :, 1], reach[:, :, 0]), np.inf)
            chosen = near.argmin(axis=1)
            which = np.arange(len(walking))
            goes = pending[walking, chosen]
            target = np.where(goes, access[chosen, side[which, chosen].astype(int)], int(z["checkout"]))
            variant = z["variant"][walking]
            origin = current[walking]
            distance[walking] = np.minimum(distance[walking], z["distancia"][variant, origin, target])
            seen[walking] = np.minimum(seen[walking], z["vista"][variant, origin, target] + walked[walking, None])
            walked[walking] += z["metros"][origin, target]
            current[walking] = target
            still = walking[goes]
            picked[still, chosen[goes]] = walked[still]
            pending[still, chosen[goes]] = False
            walking = still
        distance, seen = distance[:, esp], seen[:, esp]
        when = np.where(lists, picked, seen)
        return lists, when, distance, seen, substitutes

    def simulate(self, layout):
        """Margin of a layout: in total, from shopping lists, from impulse purchases and by group."""
        z = self.z
        esp = self.spaces_of(layout)
        lists, when, distance, seen, substitutes = self._walk(esp)

        # Everything next to a product that a customer picks up counts as seen from distance zero
        next_to = z["contiguos"][np.ix_(esp, esp)]
        pick = np.where(lists, when, np.inf)
        at_pick = np.where(next_to[None, :, :], pick[:, :, None], np.inf).min(axis=1)
        adjacent = np.isfinite(at_pick) & ~lists
        when = np.where(lists, when, np.minimum(seen, at_pick))
        distance = np.where(adjacent, 0.0, distance)

        factor = z["base"] * np.where(z["endcap"][esp], z["endcap_factor"], 1.0)
        repelled = z["food"][next_to[z["detergent"], z["food"]]]
        factor[repelled] *= z["repulsion_factor"]
        close = factor * np.exp(-distance / z["distance_scale"])
        tired = np.where(when > z["patience"][:, None], z["patience_factor"], 1.0)
        affinity = z["affinity"][z["profile"]]
        u_list = z["u"] * np.where(next_to, 1.0, z["aisle_weight"])
        u_impulse = z["u"] * z["aisle_weight"]

        basket = lists.copy()
        order = (when + z["tie"]).argsort(axis=1)
        for r in range(len(self.products)):
            item = order[:, r]
            who = np.flatnonzero(~lists[self.rows, item] & np.isfinite(when[self.rows, item]))
            if len(who) == 0:
                continue
            item = item[who]
            push = lists[who] * u_list[item] + (basket[who] & ~lists[who]) * u_impulse[item]
            prob = close[who, item] * (1 + push.sum(axis=1)) * affinity[who, item] * tired[who, item]
            if substitutes:
                other = np.where(item == z["beer"], z["soda"], z["beer"])
                applies = np.isin(item, (z["beer"], z["soda"])) & basket[who, other]
                prob = prob * np.where(applies, z["substitute_factor"], 1.0)
            buys = z["chance"][who, item] < np.minimum(prob, z["cap"])
            basket[who[buys], item[buys]] = True

        spent = basket @ z["margin"]
        return {
            "total": int(spent.sum()),
            "list": int((lists @ z["margin"]).sum()),
            "impulse": int(spent.sum() - (lists @ z["margin"]).sum()),
            "by_group": {g: int(spent[z["profile"] == k].sum()) for k, g in enumerate(self.groups)}
        }
