<div align="center">

<img src="figures/fig01_hero.png" alt="A crowd at a country fair guesses the weight of an ox" width="100%"/>

<h1>Ensemble methods, part 1: Bagging and random forests</h1>

<p><em>How bootstrap samples, out-of-bag error and random forests turn unstable models into stable ones</em></p>

<p>
  <a href="https://medium.com/@319257836/ensemble-methods-part-1-bagging-and-random-forests-d44cb6bd019c"><img src="https://img.shields.io/badge/read_on-Medium-000000?style=flat-square&logo=medium&logoColor=white" alt="Read on Medium"/></a>
  <a href="bagging.ipynb"><img src="https://img.shields.io/badge/notebook-Jupyter-F37626?style=flat-square&logo=jupyter&logoColor=white" alt="Jupyter notebook"/></a>
  <img src="https://img.shields.io/badge/made_with-scikit--learn-F7931E?style=flat-square&logo=scikitlearn&logoColor=white" alt="made with scikit-learn"/>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-MIT-3DA639?style=flat-square" alt="MIT license"/></a>
</p>

<p><b>Ensemble methods series:</b> Part 1 · <a href="../part-2-boosting">Part 2</a> · <a href="../part-3-stacking">Part 3</a></p>

</div>

Code and data for the article [Ensemble methods, part 1: Bagging and random forests](https://medium.com/@319257836/ensemble-methods-part-1-bagging-and-random-forests-d44cb6bd019c).

## Contents

- `bagging.ipynb` reproduces every number and chart in the article, in the same order.
- `plot_style.py` defines the colors, fonts and sizes shared by all the charts.
- `data/classification_1500.csv` is a synthetic dataset with 1,500 rows and 25 features, used for the model comparison and the OOB curves.
- `data/moons_train.csv` has 260 points of a two-class problem, used to train the models in the decision boundary comparison.
- `data/moons_test.csv` has 4,000 new points from the same distribution, used to evaluate them.
- `figures/` contains all the figures in the article.
- `class_slides_es.pdf` has the slides, in Spanish, of my data mining class on ensemble methods. They cover bagging, boosting and stacking.

## How to run it

```bash
pip install -r ../../requirements.txt
jupyter notebook bagging.ipynb
```

The notebook runs offline in a few minutes on a laptop and overwrites the charts in `figures/` with the same images.

## Figures

The notebook generates the five charts: `fig02_crowd_error`, `fig07_base_models`, `fig08_variance_band`, `fig10_boundaries` and `fig11_oob_curve`.

The other figures are diagrams and formulas drawn for the article. The data behind them, such as the bootstrap sample and the out-of-bag matrix, is printed in the notebook. The cover illustration (`fig01_hero.png`) was generated with AI.
