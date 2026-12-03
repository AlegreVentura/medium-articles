<div align="center">

<img src="figures/fig01_cover.png" alt="Two researchers watch a computer find a face in a street photo" width="100%"/>

<h1>Ensemble methods, part 2: Boosting, from AdaBoost to XGBoost</h1>

<p><em>How sample weights, residuals and learning rates turn a sequence of weak trees into a strong model</em></p>

<p>
  <a href="https://medium.com/@319257836/ensemble-methods-part-2-boosting-from-adaboost-to-xgboost-c08c1e897ac2"><img src="https://img.shields.io/badge/read_on-Medium-000000?style=flat-square&logo=medium&logoColor=white" alt="Read on Medium"/></a>
  <a href="boosting.ipynb"><img src="https://img.shields.io/badge/notebook-Jupyter-F37626?style=flat-square&logo=jupyter&logoColor=white" alt="Jupyter notebook"/></a>
  <img src="https://img.shields.io/badge/made_with-scikit--learn%2C_XGBoost%2C_LightGBM%2C_CatBoost-2E5BFF?style=flat-square" alt="made with scikit-learn, XGBoost, LightGBM, CatBoost"/>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-MIT-3DA639?style=flat-square" alt="MIT license"/></a>
</p>

<p><b>Ensemble methods series:</b> <a href="../part-1-bagging">Part 1</a> · Part 2 · <a href="../part-3-stacking">Part 3</a></p>

</div>

Code and data for the article [Ensemble methods, part 2: Boosting, from AdaBoost to XGBoost](https://medium.com/@319257836/ensemble-methods-part-2-boosting-from-adaboost-to-xgboost-c08c1e897ac2).

## Contents

- `boosting.ipynb` reproduces every number and chart in the article, in the same order.
- `plot_style.py` defines the colors, fonts and sizes shared by all the charts.
- `data/moons_train.csv` has 260 points of the two moons problem, used to train one stump, bagged stumps and boosted stumps.
- `data/moons_test.csv` has 4,000 new points from the same distribution, used to evaluate them.
- `data/classification_1500.csv` is a synthetic dataset with 1,500 rows and 25 features, used for the experiments on tree depth, margins, noisy labels and the number of trees.
- `data/adult.csv` is the Adult census dataset from the UCI Machine Learning Repository (Becker and Kohavi, 1996, CC BY 4.0), used for the comparison of XGBoost, LightGBM, CatBoost and scikit-learn, and for the code in "Try it yourself".
- `figures/` contains all the figures in the article.
- `class_slides_es.pdf` has the slides, in Spanish, of my data mining class on ensemble methods. They cover bagging, boosting and stacking.

## How to run it

```bash
pip install -r ../../requirements.txt
jupyter notebook boosting.ipynb
```

The notebook runs offline in about 35 minutes on a laptop. Most cells take a few seconds, but the census comparison takes about 20 minutes and the experiment with 1,000 trees about 10 more.

It prints every number in the article with four decimals, next to the rounded value that the article shows. It also overwrites the charts in `figures/` with the same images. The one exception is the time panel of `fig15_census_comparison`: training times depend on the machine, so your seconds will differ from the article. The accuracies do not change.

## Figures

The notebook generates the nine charts: `fig04_stump_boundaries`, `fig07_adaboost_rounds`, `fig10_gradient_boosting_fit`, `fig11_weak_model_depth`, `fig12_after_zero`, `fig13_noisy_labels`, `fig15_census_comparison`, `fig16_how_many_trees` and `fig17_learning_rates`.

The other figures are diagrams and formulas drawn for the article. The weights and vote weights behind the boosting diagram (`fig05_boosting_pipeline`) are printed in the notebook. The cover (`fig01_cover.png`) and the face in `fig02_haar_rules.png` were generated with AI.
