<div align="center">

<img src="figures/fig01_cover.png" alt="A shopping cart with diapers and beer in a supermarket aisle" width="100%"/>

<h1>Association rules: from shopping baskets to business decisions</h1>

<p><em>Support, confidence and lift explained with ten receipts, and a store you can arrange yourself</em></p>

<p>
  <a href="https://medium.com/p/a02b2291e759"><img src="https://img.shields.io/badge/read_on-Medium-000000?style=flat-square&logo=medium&logoColor=white" alt="Read on Medium"/></a>
  <a href="https://alegreventura.github.io/medium-articles/association-rules/wolmart/"><img src="https://img.shields.io/badge/play-Wolmart-0E9384?style=flat-square" alt="Play Wolmart"/></a>
  <a href="association_rules.ipynb"><img src="https://img.shields.io/badge/notebook-Jupyter-F37626?style=flat-square&logo=jupyter&logoColor=white" alt="Jupyter notebook"/></a>
  <img src="https://img.shields.io/badge/made_with-mlxtend-2B2118?style=flat-square" alt="made with mlxtend"/>
  <a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-3DA639?style=flat-square" alt="MIT license"/></a>
</p>

</div>

Code and data for the article [Association rules: from shopping baskets to business decisions](https://medium.com/p/a02b2291e759).

## Contents

- `association_rules.ipynb` reproduces every number and chart in the article, in the same order. It opens with the cover of the article.
- `plot_style.py` defines the colors, fonts and sizes shared by all the charts.
- `data/small_shop.csv` has the ten receipts of the small shop, with one column per product.
- `data/clean/` has the Wolmart receipts already clean, in two tables. Its README explains why the cleaning code is not included.
- `wolmart/` is the Wolmart game: the web version, a notebook version, the simulator and the raw receipts. It has its own README.
- `requirements.txt` pins the library versions I used.
- `figures/` contains all the figures in the article.

## About the data

The ten receipts of the small shop are invented for the example.

The Wolmart receipts and customers are synthetic. I generated them from relationships between products that I chose, and I planted a few traps in the history. That makes the results easy to check, but cleaner than in a real store.

## How to run it

```bash
pip install -r requirements.txt
jupyter notebook association_rules.ipynb
```

Run the notebook from this folder, so that it finds `data/`, `wolmart/` and `plot_style.py`. It runs offline in a few seconds.

It prints every number in the article with four decimals, next to the rounded value that the article shows. It also overwrites the charts in `figures/` with the same images. The timings of Apriori and FP-Growth depend on your computer, so they will not match mine exactly.

The section "Try it yourself" has the code from the article, so you can run it on its own.

## Figures

The notebook draws every figure in the article. The only exception is the cover (`fig01_cover.png`), which was generated with AI.
