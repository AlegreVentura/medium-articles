"""Shared plot style for the figures of the association rules article.

Figures are designed at 700 px, the width of a Medium column, and saved at
twice that resolution so they stay sharp on high density screens.
"""
from pathlib import Path

import matplotlib.pyplot as plt
from matplotlib import font_manager

# Market palette: warm colors that read well on white and with color blindness
INK = "#2B2118"
RED = "#D7263D"
TEAL = "#0E9384"
OCHRE = "#C98500"
PURPLE = "#7A4CC2"
LIGHT = "#D8CCBD"
FRAME = "#E6DCCF"
CREAM = "#FFF4E6"
MUTED = "#6B5D50"

WIDTH_PX = 700
DPI = 144

# Open Sans ships with the repository, so the figures look the same on any machine
FONT_DIR = next(p / "fonts" for p in Path(__file__).resolve().parents if (p / "fonts").is_dir())
for font_file in FONT_DIR.glob("*.ttf"):
    font_manager.fontManager.addfont(str(font_file))


def apply_style():
    """Set the fonts, sizes and colors used in the article."""
    plt.rcParams.update({
        "font.family": ["Open Sans", "DejaVu Sans"],
        "font.size": 15,
        "axes.labelsize": 15,
        "axes.titlesize": 16,
        "axes.titleweight": "bold",
        "xtick.labelsize": 14,
        "ytick.labelsize": 14,
        "legend.fontsize": 14,
        "lines.linewidth": 3.5,
        "axes.linewidth": 1.4,
        "xtick.major.width": 1.4,
        "ytick.major.width": 1.4,
        "xtick.major.size": 6,
        "ytick.major.size": 6,
        "axes.edgecolor": INK,
        "axes.labelcolor": INK,
        "xtick.color": INK,
        "ytick.color": INK,
        "axes.titlecolor": INK,
        "axes.grid": True,
        "axes.axisbelow": True,
        "grid.color": "#EFE8DE",
        "grid.linewidth": 1.0,
        "axes.spines.top": False,
        "axes.spines.right": False,
        "legend.frameon": False,
        "savefig.transparent": False,
        "figure.facecolor": "white"
    })


def new_figure(height_px, **kwargs):
    """Create a figure that is 700 px wide, with the given height in px."""
    return plt.subplots(figsize=(WIDTH_PX / 72, height_px / 72), **kwargs)


def save(fig, path):
    """Save a figure at 1400 px wide with a white background."""
    fig.savefig(path, dpi=DPI, facecolor="white")
