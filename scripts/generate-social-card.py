"""Render the portfolio's typographic share card using the bundled fonts (Pillow)."""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
SCALE = 2
image = Image.new("RGB", (1200 * SCALE, 630 * SCALE), "#080a0c")
draw = ImageDraw.Draw(image)


def text(position, content, size, font="barlow-regular.ttf", color="#f7f7f7"):
    face = ImageFont.truetype(str(ROOT / "public/fonts" / font), size * SCALE)
    draw.text(tuple(value * SCALE for value in position), content, font=face, fill=color, anchor="lt")


text((62, 46), "arv.", 42, "barlow-bold.ttf", "#f7941d")
text((845, 56), "myadenarevan.site", 28)
text((54, 142), "ADENA REIS", 190, "barlow-condensed-bold.ttf")
text((54, 319), "VANRIKA", 190, "barlow-condensed-bold.ttf")
text((64, 548), "Full-stack Web Developer", 36, "barlow-medium.ttf", "#f7941d")
text((905, 557), "Jakarta, Indonesia", 25, color="#bcc0c4")

target = ROOT / "public/social/portfolio-card.png"
target.parent.mkdir(parents=True, exist_ok=True)
image.resize((1200, 630), Image.Resampling.LANCZOS).save(target, optimize=True)
print(f"Generated {target.relative_to(ROOT)} (1200 x 630)")
