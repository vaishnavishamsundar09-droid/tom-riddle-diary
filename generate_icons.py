from PIL import Image, ImageDraw

def make_icon(size, path):
    img = Image.new("RGB", (size, size), (5, 8, 6))
    d = ImageDraw.Draw(img)

    # vignette-ish radial darkening via concentric circles
    cx, cy = size / 2, size / 2
    max_r = size * 0.75
    steps = 60
    for i in range(steps, 0, -1):
        r = max_r * i / steps
        t = i / steps
        shade = int(5 + (18 * (1 - t)))
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(shade, shade + 4, shade + 2))

    # book cover shape
    margin = size * 0.16
    d.rounded_rectangle(
        [margin, margin * 1.1, size - margin, size - margin * 1.1],
        radius=size * 0.06,
        fill=(8, 10, 8),
        outline=(30, 110, 70),
        width=max(2, size // 60),
    )

    # spine line
    spine_x = margin + (size - 2 * margin) * 0.12
    d.line([spine_x, margin * 1.1, spine_x, size - margin * 1.1], fill=(20, 60, 42), width=max(1, size // 120))

    # serpent-esque "S" curve using arcs, in glowing green
    green = (46, 204, 120)
    glow = (20, 90, 55)
    cx2, cy2 = size * 0.56, size * 0.5
    r = size * 0.16
    bbox_top = [cx2 - r, cy2 - r * 1.6, cx2 + r, cy2 + r * 0.4]
    bbox_bot = [cx2 - r, cy2 - r * 0.4, cx2 + r, cy2 + r * 1.6]
    width = max(3, size // 22)
    d.arc(bbox_top, start=200, end=380, fill=glow, width=width + 4)
    d.arc(bbox_bot, start=20, end=200, fill=glow, width=width + 4)
    d.arc(bbox_top, start=200, end=380, fill=green, width=width)
    d.arc(bbox_bot, start=20, end=200, fill=green, width=width)

    img.save(path, "PNG")

make_icon(180, "icons/apple-touch-icon.png")
make_icon(192, "icons/icon-192.png")
make_icon(512, "icons/icon-512.png")
make_icon(32, "icons/favicon-32.png")
print("icons generated")
