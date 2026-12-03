<div align="center">

<img src="figures/fig01_cover.png" alt="A team of analysts whose screens feed one five-star rating" width="100%"/>

<h1>Ensemble methods, part 3: Voting and stacking</h1>

<p><em>How votes, out-of-fold predictions and a final model combine different kinds of models into one</em></p>

<p>
  <a href="https://medium.com/@319257836/ensemble-methods-part-3-voting-and-stacking-3abff3e20f94"><img src="https://img.shields.io/badge/read_on-Medium-000000?style=flat-square&logo=medium&logoColor=white" alt="Read on Medium"/></a>
  <a href="stacking.ipynb"><img src="https://img.shields.io/badge/notebook-Jupyter-F37626?style=flat-square&logo=jupyter&logoColor=white" alt="Jupyter notebook"/></a>
  <img src="https://img.shields.io/badge/made_with-scikit--learn-F7931E?style=flat-square&logo=scikitlearn&logoColor=white" alt="made with scikit-learn"/>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-MIT-3DA639?style=flat-square" alt="MIT license"/></a>
</p>

<p><b>Ensemble methods series:</b> <a href="../part-1-bagging">Part 1</a> · <a href="../part-2-boosting">Part 2</a> · Part 3</p>

</div>

Code and data for the article [Ensemble methods, part 3: Voting and stacking](https://medium.com/@319257836/ensemble-methods-part-3-voting-and-stacking-3abff3e20f94).

## Contents

- `stacking.ipynb` reproduces every number and chart in the article, in the same order.
- `plot_style.py` defines the colors, fonts and sizes shared by all the charts.
- `data/adult.csv` is the Adult census dataset from the UCI Machine Learning Repository (Becker and Kohavi, 1996, CC BY 4.0), used for the comparison on census data. The handwritten digits come with scikit-learn.
- `figures/` contains all the figures in the article.
- `class_slides_es.pdf` has the slides, in Spanish, of my data mining class on ensemble methods. They cover bagging, boosting and stacking.

## How to run it

```bash
pip install -r ../../requirements.txt
jupyter notebook stacking.ipynb
```

The notebook runs offline, with every model on one processor core. It took about 10 minutes on the computer where I ran it. The digits comparison and the census comparison take most of that time.

It prints every number in the article with four decimals, next to the rounded value that the article shows. It also overwrites the charts in `figures/` with the same images.

## Figures

The notebook generates the four charts: `fig06_leakage_noise`, `fig07_two_datasets`, `fig08_shared_errors` and `fig09_final_model_weights`. It also checks the counts behind the vote grid in `fig02_error_grid`.

The other figures are diagrams and formulas drawn for the article. The cover (`fig01_cover.png`) was generated with AI.
