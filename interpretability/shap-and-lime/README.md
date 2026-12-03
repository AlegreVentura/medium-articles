<div align="center">

<img src="figures/fig01_cover.png" alt="A husky looks at a photo of itself on a laptop, in the snow" width="100%"/>

<h1>SHAP and LIME: checking what your model is really learning</h1>

<p><em>How Shapley values and local straight lines explain one prediction, and what they found in a salary model trained without the sex column</em></p>

<p>
  <a href="https://medium.com/@319257836/shap-and-lime-checking-what-your-model-is-really-learning-dd2a5d2e709d"><img src="https://img.shields.io/badge/read_on-Medium-000000?style=flat-square&logo=medium&logoColor=white" alt="Read on Medium"/></a>
  <a href="shap_and_lime.ipynb"><img src="https://img.shields.io/badge/notebook-Jupyter-F37626?style=flat-square&logo=jupyter&logoColor=white" alt="Jupyter notebook"/></a>
  <img src="https://img.shields.io/badge/made_with-SHAP%2C_LIME-2B2118?style=flat-square" alt="made with SHAP, LIME"/>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-MIT-3DA639?style=flat-square" alt="MIT license"/></a>
</p>

</div>

Code and data for the article [SHAP and LIME: checking what your model is really learning](https://medium.com/@319257836/shap-and-lime-checking-what-your-model-is-really-learning-dd2a5d2e709d).

## Contents

- `shap_and_lime.ipynb` reproduces every number and chart in the article, in the same order. It opens with the cover of the article, the husky that stands for the classifier that learned the snow.
- `plot_style.py` defines the colors, fonts and sizes shared by all the charts.
- `data/salaries.csv` has the synthetic salaries of 20,000 employees. The notebook builds the data again with the same code and seed and checks that it matches the file.
- `requirements.txt` pins the library versions I used. With them, LIME gives the same values as the article.
- `figures/` contains all the figures in the article.

## About the data

The data is synthetic. Each salary depends on education, years of experience, hours worked per week and department, plus random noise. I built in a gap on purpose: a woman earns 12% less than a man with the same profile.

I chose 12% because the OECD reports gaps between 5% and 15% for most of its member countries, comparing the median salaries of men and women who work full time. That comparison does not adjust for education or experience, so the gap in this data is a simplified illustration, not an estimate for any real company.

## How to run it

```bash
pip install -r requirements.txt
jupyter notebook shap_and_lime.ipynb
```

Run the notebook from this folder, so that it finds `data/` and `plot_style.py`. It runs offline in about 3 minutes. Almost all of that time goes to SHAP for 500 employees.

It prints every number in the article with four decimals, next to the rounded value that the article shows. It also overwrites the charts in `figures/` with the same images.

The last section has the code from "Try it yourself" in the article, so you can run it on its own.

## Figures

The notebook draws every figure in the article. The only exception is the cover (`fig01_cover.png`), which was generated with AI.
