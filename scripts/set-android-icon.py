from pathlib import Path
from PIL import Image, ImageChops
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1]
source = root / "assets" / "icon.ico"
im = Image.open(source).convert("RGBA")
im = im.resize((512, 512), Image.Resampling.LANCZOS)
(root / "assets" / "icon.png").parent.mkdir(parents=True, exist_ok=True)
im.save(root / "assets" / "icon.png", optimize=True)

res = root / "android" / "app" / "src" / "main" / "res"
sizes = {"mdpi":48, "hdpi":72, "xhdpi":96, "xxhdpi":144, "xxxhdpi":192}
for density, size in sizes.items():
    folder = res / f"mipmap-{density}"
    folder.mkdir(parents=True, exist_ok=True)
    icon = im.resize((size, size), Image.Resampling.LANCZOS)
    icon.save(folder / "ic_launcher.png", optimize=True)
    icon.save(folder / "ic_launcher_round.png", optimize=True)

# Android adaptive icon: preserve the navy checkmark over a solid yellow background.
pix = im.load()
mask = Image.new("L", im.size, 0)
mp = mask.load()
for y in range(im.height):
    for x in range(im.width):
        r, g, b, a = pix[x, y]
        if a > 0 and r < 100 and g < 100 and b < 140:
            mp[x, y] = a
bbox = mask.getbbox()
mark = Image.new("RGBA", im.size, (0, 0, 0, 0))
navy = Image.new("RGBA", im.size, (25, 35, 72, 0))
navy.putalpha(mask)
mark.alpha_composite(navy)
mark = mark.crop(bbox)
canvas = Image.new("RGBA", (432, 432), (0, 0, 0, 0))
mark.thumbnail((300, 300), Image.Resampling.LANCZOS)
canvas.alpha_composite(mark, ((432-mark.width)//2, (432-mark.height)//2))
for density, size in {"mdpi":108,"hdpi":162,"xhdpi":216,"xxhdpi":324,"xxxhdpi":432}.items():
    folder = res / f"mipmap-{density}"
    canvas.resize((size,size), Image.Resampling.LANCZOS).save(folder / "ic_launcher_foreground.png", optimize=True)

adaptive = res / "mipmap-anydpi-v26"
adaptive.mkdir(parents=True, exist_ok=True)
xml = '''<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
'''
(adaptive / "ic_launcher.xml").write_text(xml, encoding="utf-8")
(adaptive / "ic_launcher_round.xml").write_text(xml, encoding="utf-8")
values = res / "values"
values.mkdir(parents=True, exist_ok=True)
(values / "ic_launcher_background.xml").write_text('''<?xml version="1.0" encoding="utf-8"?>
<resources><color name="ic_launcher_background">#F4D73D</color></resources>
''', encoding="utf-8")
print("Generated Android launcher icons from Delce's approved ICO.")
