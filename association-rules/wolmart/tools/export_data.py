"""Export everything the public game needs from the class version of Wolmart.

The class code builds the store, the customers and the walking distances. This script
freezes them into two files, so the public game never needs the hidden parameters:

* data/simdata.js for the web page
* data/simulator.npz for the notebook

Run it with the class repository and this folder: python tools/export_data.py <class repo> <this folder>
"""
import base64
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

CLASS_REPO, PUBLIC_REPO = Path(sys.argv[1]), Path(sys.argv[2])
sys.path.insert(0, str(CLASS_REPO))

from wolmart.clientes import cargar_clientes  # noqa: E402
from wolmart.perfiles import cargar_perfiles  # noqa: E402
from wolmart.productos import cargar_catalogo  # noqa: E402
from wolmart.simulador import Simulador  # noqa: E402
from wolmart.tienda import acomodo_aleatorio, cargar_tienda  # noqa: E402

ENGLISH = {
    "Café": ("Coffee", "coffee"), "Azúcar": ("Sugar", "sugar"), "Leche": ("Milk", "milk"),
    "Cereal": ("Cereal", "cereal"), "Pan dulce": ("Sweet bread", "sweet bread"), "Huevo": ("Eggs", "eggs"),
    "Tortillas": ("Tortillas", "tortillas"), "Carne para asar": ("Steak", "steak"),
    "Carbón": ("Charcoal", "charcoal"), "Cerveza": ("Beer", "beer"), "Refresco": ("Soda", "soda"),
    "Totopos": ("Tortilla chips", "tortilla chips"), "Limón": ("Limes", "limes"), "Pañales": ("Diapers", "diapers"),
    "Toallitas húmedas": ("Baby wipes", "baby wipes"), "Detergente": ("Detergent", "detergent")
}
GROUPS = {
    "carne_asada": ("People planning a barbecue", "They come for steak and tortillas. If they see charcoal, limes or beer nearby, they usually take them."),
    "bebe": ("Parents with a baby at home", "They come for diapers and milk and want to leave quickly. If baby wipes are at hand, they add them."),
    "desayuno": ("People picking up breakfast", "They look for coffee, milk and sweet bread. Sugar and cereal tempt them if they pass by."),
    "despensa": ("Weekly shoppers", "They bring a long list: eggs, tortillas, milk and detergent. They walk most of the store and are in no hurry."),
    "fiesta": ("People heading to a party", "They come for beer or soda. What they add most are tortilla chips and limes."),
    "estudiante": ("Students in a hurry", "They come in for a coffee or a soda. They have little patience and barely walk.")
}


def icon_id(name):
    return name.lower().translate(str.maketrans("áéíóúñ ", "aeioun-"))


def b64(array, dtype):
    return base64.b64encode(np.ascontiguousarray(array, dtype=dtype).tobytes()).decode()


def quarters(array):
    """Distances are multiples of 0.25 m, so they fit in one byte. 255 means never seen."""
    finite = np.isfinite(array)
    assert np.all(np.abs(array[finite] * 4 - np.round(array[finite] * 4)) < 1e-9)
    assert array[finite].max() * 4 < 255
    return np.where(finite, np.round(array * 4), 255).astype(np.uint8)


store = cargar_tienda()
catalog = cargar_catalogo()
profiles = cargar_perfiles()
customers = cargar_clientes()
sim = Simulador(customers)
tr = sim.tramos

products = list(catalog)
lists = np.zeros(sim.n, dtype=np.uint16)
for p in range(len(products)):
    lists |= sim.lista[:, p].astype(np.uint16) << p

layout_ref = json.load(open(CLASS_REPO / "privado" / "referencia_acomodos.json"))
best = json.load(open(CLASS_REPO / "privado" / "optimo.json"))
rng = np.random.default_rng(0)
random_revenue = np.array([sim.evaluar(sim.indices(acomodo_aleatorio(rng))) for _ in range(500)])
classes = pd.read_csv(CLASS_REPO / "privado" / "resultados" / "resultados.csv").sort_values("ranking")


def english_layout(layout):
    return {space: ENGLISH[name][0] for space, name in layout.items()}


benchmarks = {
    "random": {"mean": round(float(random_revenue.mean())), "p10": int(np.percentile(random_revenue, 10)),
               "p90": int(np.percentile(random_revenue, 90)), "max": int(random_revenue.max()),
               "values": sorted(int(v) for v in random_revenue)},
    "naive": sim.simular(layout_ref["Ingenuo"]).ingreso_total,
    "confidence": sim.simular(layout_ref["Confianza"]).ingreso_total,
    "lift": sim.simular(layout_ref["Lift"]).ingreso_total,
    "best": sim.simular(best["acomodo"]).ingreso_total,
    "best_layout": english_layout(best["acomodo"]),
    "class_teams": [int(v) for v in classes["ingreso_total"]]
}

data = {
    "store": {
        "width": store.ancho, "depth": store.fondo, "x_aisles": list(store.x_verticales),
        "y_front": store.y_frente, "y_back": store.y_fondo,
        "spaces": [{"key": e.clave, "type": {"fria": "cold", "gondola": "shelf", "cabecera": "endcap"}[e.tipo],
                    "rect": list(e.rect)} for e in store.espacios.values()]
    },
    "products": [{"name": ENGLISH[n][0], "lower": ENGLISH[n][1], "refrigerated": catalog[n].refrigerado,
                  "price": catalog[n].precio, "margin": catalog[n].margen, "icon": icon_id(n)} for n in products],
    "groups": [{"key": k, "name": GROUPS[k][0], "description": GROUPS[k][1], "share": profiles[k].participacion,
                "color": profiles[k].color} for k in sim.perfiles],
    "benchmarks": benchmarks,
    "sim": {
        "n": sim.n, "P": len(products), "E": len(store.claves), "K": len(tr.nodos), "V": tr.distancia.shape[0],
        "entrance": tr.entrada, "checkout": tr.cajas, "legs": sim.tramos_por_cliente,
        "metros": b64(quarters(tr.metros), np.uint8),
        "distancia": b64(quarters(tr.distancia), np.uint8),
        "vista": b64(quarters(tr.primera_vista), np.uint8),
        "accesos": sim.accesos.ravel().tolist(),
        "contiguos": sim.contiguos.astype(int).ravel().tolist(),
        "endcap": sim.es_cabecera.astype(int).tolist(),
        "base": sim.base.tolist(), "margin": sim.margen.tolist(),
        "affinity": sim.afinidad.ravel().tolist(), "u": sim.u.ravel().tolist(),
        "beer": int(sim.cerveza), "soda": int(sim.refresco), "substitute_factor": sim.factor_sustituto,
        "detergent": int(sim.repelente), "food": sim.comida.tolist(), "repulsion_factor": sim.factor_repulsion,
        "distance_scale": sim.escala_distancia, "endcap_factor": sim.factor_cabecera,
        "patience_factor": sim.factor_paciencia, "aisle_weight": sim.peso_pasillo, "cap": sim.tope,
        "tie": sim.empate.tolist(),
        "profile": b64(sim.perfil, np.uint8), "patience": b64(sim.paciencia, np.float64),
        "variant": b64(sim.variante, np.uint8), "lists": b64(lists, np.uint16),
        "switch": b64(sim.cambia_cerveza, np.uint8), "chance": b64(sim.azar, np.float64),
        # exp(-d) for every distance in quarters of a meter, from numpy, so both versions agree to the last bit
        "exp": b64(np.exp(-(np.arange(255) / 4) / sim.escala_distancia), np.float64)
    }
}

out = PUBLIC_REPO / "data" / "simdata.js"
out.write_text("window.WOLMART = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
np.savez_compressed(
    PUBLIC_REPO / "data" / "simulator.npz",
    metros=tr.metros, distancia=tr.distancia, vista=tr.primera_vista, entrance=tr.entrada, checkout=tr.cajas,
    accesos=sim.accesos, contiguos=sim.contiguos, endcap=sim.es_cabecera, base=sim.base, margin=sim.margen,
    affinity=sim.afinidad, u=sim.u, beer=sim.cerveza, soda=sim.refresco, substitute_factor=sim.factor_sustituto,
    detergent=sim.repelente, food=sim.comida, repulsion_factor=sim.factor_repulsion,
    distance_scale=sim.escala_distancia, endcap_factor=sim.factor_cabecera, patience_factor=sim.factor_paciencia,
    aisle_weight=sim.peso_pasillo, cap=sim.tope, tie=sim.empate, profile=sim.perfil, patience=sim.paciencia,
    variant=sim.variante, lists=sim.lista, switch=sim.cambia_cerveza, chance=sim.azar,
    space_keys=np.array(store.claves), products=np.array([ENGLISH[n][0] for n in products]),
    groups=np.array(sim.perfiles)
)
(PUBLIC_REPO / "data" / "benchmarks.json").write_text(json.dumps(benchmarks, indent=1), encoding="utf-8")

# Expected totals for the tests: the reference layouts and 200 random ones
rng = np.random.default_rng(7)
cases = [english_layout(layout_ref[k]) for k in ("Ingenuo", "Confianza", "Lift")] + [benchmarks["best_layout"]]
cases += [english_layout(acomodo_aleatorio(rng)) for _ in range(200)]
names_es = {v[0]: k for k, v in ENGLISH.items()}
expected = []
for case in cases:
    res = sim.simular({space: names_es[name] for space, name in case.items()})
    expected.append({"layout": case, "total": res.ingreso_total, "by_group": res.por_perfil,
                     "list": res.ingreso_lista, "impulse": res.ingreso_impulso})
(PUBLIC_REPO / "tests" / "expected.json").write_text(json.dumps(expected), encoding="utf-8")
print("simdata.js", out.stat().st_size, "bytes;", len(expected), "test layouts")
print(json.dumps({k: v for k, v in benchmarks.items() if k not in ("values", "best_layout")}, default=str)[:600])
