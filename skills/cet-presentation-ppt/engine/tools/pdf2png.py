"""PDF -> one PNG per page + a contact sheet. Usage: python pdf2png.py deck.pdf out_dir [scale]
Needs: pip install pypdfium2 pillow   (both permissively licensed)
"""
import os
import sys

import pypdfium2 as pdfium
from PIL import Image, ImageDraw


def main():
    pdf_path, out_dir = sys.argv[1], sys.argv[2]
    scale = float(sys.argv[3]) if len(sys.argv) > 3 else 1.2
    os.makedirs(out_dir, exist_ok=True)
    pdf = pdfium.PdfDocument(pdf_path)
    pages = []
    for i in range(len(pdf)):
        img = pdf[i].render(scale=scale).to_pil().convert("RGB")
        f = os.path.join(out_dir, f"slide-{i + 1:02d}.png")
        img.save(f)
        pages.append(img)
        print(f)
    # contact sheet: 3 columns
    tw = 560
    th = int(tw * pages[0].height / pages[0].width)
    cols = 3
    rows = (len(pages) + cols - 1) // cols
    pad = 16
    sheet = Image.new("RGB", (cols * (tw + pad) + pad, rows * (th + pad + 22) + pad), "#E9E9E9")
    d = ImageDraw.Draw(sheet)
    for i, p in enumerate(pages):
        t = p.resize((tw, th), Image.LANCZOS)
        x = pad + (i % cols) * (tw + pad)
        y = pad + (i // cols) * (th + pad + 22)
        sheet.paste(t, (x, y))
        d.text((x, y + th + 4), f"{i + 1}", fill="#333333")
    f = os.path.join(out_dir, "sheet.png")
    sheet.save(f)
    print(f)


if __name__ == "__main__":
    main()
