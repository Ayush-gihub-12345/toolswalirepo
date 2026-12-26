"""Adds up the orders of each town."""
from collections import defaultdict

orders = [("Pune", 12.5), ("Oslo", 40), ("Pune", 7.5)]


def totals(rows):
    out = defaultdict(float)
    for town, total in rows:
        out[town] += total
    return dict(out)


if __name__ == "__main__":
    print(totals(orders))  # {'Pune': 20.0, 'Oslo': 40.0}
