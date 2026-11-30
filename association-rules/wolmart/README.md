# Wolmart

Wolmart is a game about association rules. Wolmart, an invented Mexican supermarket chain, is opening a new store, and you decide where each of its 16 products goes. The 3,000 customers of opening day walk through your store, pick up their shopping lists and buy other products on impulse when they see them next to something that goes with what they carry. The layout with the highest margin wins.

I built it for a data mining class on association rules. My students mined one year of receipts in a notebook and then arranged the store on a web page. This folder is the public version, with the same receipts and the same customers. It goes with the article in the folder above.

## Two ways to play

* In your browser: https://alegreventura.github.io/medium-articles/association-rules/wolmart/
* In a notebook: open `wolmart.ipynb`, mine the receipts and score your layout with `wolmart_sim.py`.

Both use the same simulator and give the same margin for the same layout, to the last peso.

## What is in this folder

* `index.html`, `style.css`, `app.js`, `sim.js` and `fonts/`: the web game. It has no server, and the simulator runs in the browser.
* `data/simdata.js`: the store, the walking routes and the customers for the web game.
* `wolmart.ipynb`: the notebook version of the game.
* `wolmart_sim.py`: the simulator in Python, for the notebook.
* `data/tickets.csv`: one year of receipts from three branches, 96,866 lines. The column and product names are in Spanish, as in class.
* `data/products.csv`: the 16 products with their English names, prices and margins in Mexican pesos.
* `data/simulator.npz`: the store, the walking routes and the 3,000 opening-day customers for the notebook.
* `data/benchmarks.json`: 500 random layouts, three layouts built with different methods, the best layout found and the results of my class.
* `tests/`: checks that the web simulator and the Python simulator give the margins of the class simulator.
* `tools/export_data.py`: the script that exported the data from the class version of the game.

## Before you start

The receipts are not clean, and some patterns in them look like strong rules and are not. That is part of the game. The data and the customers are synthetic: I generated them from relationships between products that I chose, so the results are easy to check but cleaner than in a real store.

## Running the checks

From this folder:

```
python -c "import json; from wolmart_sim import Simulator; s = Simulator(); c = json.load(open('tests/expected.json')); print(sum(s.simulate(x['layout'])['total'] == x['total'] for x in c), 'of', len(c))"
node tests/check_sim.js
```

## Credits

Made by Roberto Jhoshua Alegre Ventura. The font is Figtree, under the SIL Open Font License, included in `fonts/`. The code is under the MIT license of this repository.
