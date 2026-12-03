# Clean Wolmart receipts

These two tables are the Wolmart receipts after cleaning. The notebook of the article uses them to reproduce its numbers.

## Why the cleaning code is not here

Wolmart is a practice that I give in my data mining class. Cleaning the receipts is part of the exercise, and my cleaning code is the answer key. I keep it private so that I can give the same practice to future groups.

## Before you use these files

If you want to play Wolmart or find the traps in the history yourself, do not use these files. They already solve part of the game.

Start instead from the raw receipts in [`wolmart/data/tickets.csv`](../../wolmart/data/tickets.csv).

## What the tables contain

Both tables have one row per receipt:

- `receipt` is the receipt ID from the raw file.
- `branch` is the branch where the receipt was printed: North, Center or South. The raw file calls them Norte, Centro and Sur.
- Each product column is 1 if the product is on the receipt and 0 if it is not.

The two tables differ in how much cleaning they have:

- `baskets_with_bag.csv` has 19,926 receipts. The product names are fixed, and test receipts, duplicated receipts, returns and receipts with impossible dates are removed. The plastic bag is still here, in the column `Bag`.
- `baskets.csv` has 19,720 receipts and the 16 products of the store. It is the table behind the rules in the article. The bag is removed, together with other receipts that would distort the rules.
