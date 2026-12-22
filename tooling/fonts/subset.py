"""Cut Inter and JetBrains Mono into slices a browser downloads one at a time.

    npm pack @ponchia/ui@0.20.0 && tar -xzf ponchia-ui-0.20.0.tgz
    uv run --no-project --with fonttools==4.62.1 --with brotli==1.2.0 \\
      python tooling/fonts/subset.py package/fonts

The argument is a directory with the complete faces. That release is the last
one that shipped them, and each file is checked by SHA-256. Every axis and OpenType feature is kept, so text looks the
same; only the split is ours. The script writes `fonts/` and the `@font-face`
rules of both leaves, so a slice and its `unicode-range` cannot disagree.
"""

import hashlib
import pathlib
import sys
from concurrent.futures import ProcessPoolExecutor

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parents[2]


def span(*pairs):
    return {code for first, last in pairs for code in range(first, last + 1)}


# What an interface in a Western European language draws: Latin-1, typographic
# punctuation, arrows, and the symbols buttons and badges use as glyphs.
LATIN = span(
    (0x0, 0xFF), (0x131, 0x131), (0x152, 0x153), (0x2BB, 0x2BC), (0x2C6, 0x2C6),
    (0x2DA, 0x2DA), (0x2DC, 0x2DC), (0x300, 0x304), (0x308, 0x308),
    (0x2000, 0x206F), (0x20AC, 0x20AC), (0x2122, 0x2122), (0x2190, 0x2199),
    (0xFEFF, 0xFEFF), (0xFFFD, 0xFFFD),
) | {ord(char) for char in "−≈≠≤≥∞√∑∂∆Δµπ✓✗●○◆◇■□▪▲△▶▷►▼▽◀◁⌘⇧⌥⌃⏎⌫⎋⇥⇒⇐⇔↩↪↵↻↺★☆№"}
LATIN_EXT = span(
    (0x100, 0x2FF), (0x300, 0x36F), (0x1E00, 0x1EFF), (0x20A0, 0x20CF),
    (0x2C60, 0x2C7F), (0xA700, 0xA7FF),
)
# A terminal paints on a canvas, which never repaints when a face arrives late,
# so its boxes, blocks and prompt symbols travel with the first slice.
TERMINAL = span((0x2000, 0x2BFF), (0xE000, 0xF8FF))

FACES = {
    "inter-variable": ("Inter", "normal", "100 900", "693b77d4f32ee9b8bfc995589b5fad5e99adf2832738661f5402f9978429a8e3"),
    "inter-variable-italic": ("Inter", "italic", "100 900", "e564f652916db6c139570fefb9524a77c4d48f30c92928de9db19b6b5c7a262a"),
    "jetbrains-mono-400": ("'JetBrains Mono'", "normal", "400", "a9cb1cd82332b23a47e3a1239d25d13c86d16c4220695e34b243effa999f45f2"),
    "jetbrains-mono-700": ("'JetBrains Mono'", "normal", "700", "c503cc5ec5f8b2c7666b7ecda1adf44bd45f2e6579b2eba0fc292150416588a2"),
    "jetbrains-mono-400-italic": ("'JetBrains Mono'", "italic", "400", "cb6a1b246318ed3885d7dffa14a2609297fe80e9b8e500bea33b52fa312a36a4"),
    "jetbrains-mono-700-italic": ("'JetBrains Mono'", "italic", "700", "3a013466c0eee979fb9d42c2d7a8887cd3645dc8b897cfc5b71781cf982efc5a"),
}
SLICES = ("latin", "latin-ext", "other")


def slices(cmap, mono):
    first = (LATIN | (TERMINAL if mono else set())) & cmap
    extended = (LATIN_EXT & cmap) - first
    return dict(zip(SLICES, (first, extended, cmap - first - extended), strict=True))


def unicode_range(codes, cmap):
    """Runs of `codes`, bridging short gaps the face has no glyph for anyway."""
    runs = []
    for code in sorted(codes):
        gap = range(runs[-1][1] + 1, code) if runs else None
        if gap is not None and len(gap) <= 32 and not any(c in cmap for c in gap):
            runs[-1][1] = code
        else:
            runs.append([code, code])
    return [f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in runs]


def cut(job):
    source, face, name = job
    font = TTFont(source / f"{face}.woff2")
    cmap = set(font.getBestCmap())
    codes = slices(cmap, "mono" in face)[name]
    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    options.notdef_outline = True
    tool = subset.Subsetter(options)
    tool.populate(unicodes=codes)
    tool.subset(font)
    font.flavor = "woff2"
    font.save(ROOT / "fonts" / f"{face}-{name}.woff2")
    return face, name, unicode_range(codes, cmap)


def rule(face, name, ranges):
    family, style, weight, _ = FACES[face]
    return f"""@font-face {{
  font-family: {family};
  font-style: {style};
  font-weight: {weight};
  font-display: swap;
  src: url('../fonts/{face}-{name}.woff2') format('woff2');
  unicode-range: {", ".join(ranges).lower().replace("u+", "U+")};
}}
"""


def main():
    source = pathlib.Path(sys.argv[1])
    for face, (*_, digest) in FACES.items():
        found = hashlib.sha256((source / f"{face}.woff2").read_bytes()).hexdigest()
        if found != digest:
            sys.exit(f"{face}.woff2 is not the expected file: {found}")
    jobs = [(source, face, name) for face in FACES for name in SLICES]
    with ProcessPoolExecutor(4) as pool:
        rules = [(face, rule(face, name, ranges)) for face, name, ranges in pool.map(cut, jobs)]
    for leaf, prefix in (("fonts-inter", "inter"), ("fonts-jetbrains-mono", "jetbrains")):
        path = ROOT / "css" / f"{leaf}.css"
        head = path.read_text().split("@font-face", 1)[0]
        path.write_text(head + "\n".join(text for face, text in rules if face.startswith(prefix)))


if __name__ == "__main__":
    main()
