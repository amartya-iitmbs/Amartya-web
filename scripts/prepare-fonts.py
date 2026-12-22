"""Regenerate the checked-in web fonts after updating Fontsource.

After npm ci, use a Python 3.12 virtual environment:
    python -m pip install fonttools==4.69.1 brotli==1.2.1
    python scripts/prepare-fonts.py

The app and production build use the checked-in WOFF2 files directly.
"""

from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "node_modules/@fontsource-variable"
DEST = ROOT / "src/styles/fonts"


def prepare(family, style, weights):
    path = SOURCE / family / "files" / f"{family}-latin-wght-{style}.woff2"
    font = TTFont(path, recalcTimestamp=False)
    glyphs = len(font.getGlyphOrder())
    characters = set(font.getBestCmap())

    instantiateVariableFont(font, {"wght": weights}, inplace=True)
    if isinstance(weights, int):
        # The static italic face needs no PostScript glyph names on the web.
        font["post"].formatType = 3.0
        label = str(weights)
    else:
        label = f"{weights[0]}-{weights[1]}"

    output = DEST / f"{family}-{style}-{label}.woff2"
    font.save(output)
    with TTFont(output) as result:
        if len(result.getGlyphOrder()) != glyphs or set(result.getBestCmap()) != characters:
            raise ValueError(f"Changed glyph coverage in {output.name}")
    print(f"{output.name}  {output.stat().st_size:,} bytes")


if __name__ == "__main__":
    DEST.mkdir(parents=True, exist_ok=True)
    # Keep the original upper end of Inter's axis for exact interpolation of
    # the UI's intermediate weights. Fraunces uses just light and regular.
    prepare("inter", "normal", (400, 900))
    prepare("fraunces", "normal", (300, 400))
    prepare("fraunces", "italic", 300)

    # Both packages have identical OFL terms following their copyright lines.
    inter, terms = (SOURCE / "inter/LICENSE").read_text().split("\n", 1)
    fraunces, other_terms = (SOURCE / "fraunces/LICENSE").read_text().split("\n", 1)
    if terms != other_terms:
        raise ValueError("Font licenses changed. Review the terms before redistributing.")
    license_dir = ROOT / "public/fonts"
    license_dir.mkdir(exist_ok=True)
    (license_dir / "OFL.txt").write_text(f"{inter}\n{fraunces}\n{terms}")
