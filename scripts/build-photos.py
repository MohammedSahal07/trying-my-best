"""
Makes the app's food and equipment photos from the list in data/photos.json.

    pip install pillow opencv-python-headless numpy
    python3 scripts/build-photos.py            all photos
    python3 scripts/build-photos.py apple mat  only these

For each photo it downloads the original once into .photo-cache/, then crops it square, removes small maker
marks, evens out the light a little and saves two WebP files:

    public/photos/small/<name>.webp   160 px, for lists. Kept on the device so lists work offline.
    public/photos/large/<name>.webp   480 px, for the page of one food or exercise.

It also writes src/ui/photo-files.ts (the photos built into the phone apps) and src/library/photo-credits.json
(shown on the "Photo credits" page).

What can be set for a photo in data/photos.json (all numbers are parts of the picture, 0 to 1):
    crop    [middle x, middle y, size]: size 1 is the largest square that fits. "object" keeps the whole object
            of a product photo and puts it on the app's own light grey.
    erase   a list of small marks to paint over. Each one is
              [x, y, width, height]                  a box, filled from what is around it
              [x, y, width, height, right, down]     a box, filled with a copy of the part this far away
              [[x, y], [x, y], [x, y], ...]          a shape, filled from what is around it
    white   the same, but filled with white, for captions printed next to the object
    turn    turn the original by this many degrees, anticlockwise
"""
import io
import json
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageChops

ABO = 'https://amazon-berkeley-objects.s3.amazonaws.com/images/original/'
ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / '.photo-cache'
OUT = ROOT / 'public' / 'photos'
SIZES = {'small': (160, 66), 'large': (480, 64)}
GREY = (245, 245, 247)  # color.wash in src/ui/theme.ts
Image.MAX_IMAGE_PIXELS = None


def source_url(p):
    if p['from'] == 'abo':
        return ABO + p['path']
    return f"https://open-images-dataset.s3.amazonaws.com/{p['set']}/{p['id']}.jpg"


def original(p):
    file = CACHE / f"{p['id'].replace('/', '_')}.jpg"
    if not file.exists():
        CACHE.mkdir(exist_ok=True)
        with urllib.request.urlopen(source_url(p), timeout=60) as r:
            file.write_bytes(r.read())
    im = Image.open(io.BytesIO(file.read_bytes())).convert('RGB')
    if p.get('turn'):
        im = im.rotate(p['turn'], expand=True)
    im.thumbnail((1600, 1600), Image.LANCZOS)
    return im


def box(im, mark):
    x, y, w, h = mark[:4]
    return round(x * im.width), round(y * im.height), round((x + w) * im.width), round((y + h) * im.height)


def retouch(im, p):
    for mark in p.get('white', []):
        im.paste((255, 255, 255), box(im, mark))
    mask = np.zeros((im.height, im.width), np.uint8)
    for mark in p.get('erase', []):
        if isinstance(mark[0], list):
            cv2.fillPoly(mask, [np.array([[x * im.width, y * im.height] for x, y in mark], np.int32)], 255)
        elif len(mark) == 6:
            x0, y0, x1, y1 = box(im, mark)
            dx, dy = round(mark[4] * im.width), round(mark[5] * im.height)
            im.paste(im.crop((x0 + dx, y0 + dy, x1 + dx, y1 + dy)), (x0, y0))
        else:
            x0, y0, x1, y1 = box(im, mark)
            mask[y0:y1, x0:x1] = 255
    return Image.fromarray(cv2.inpaint(np.array(im), mask, 5, cv2.INPAINT_TELEA)) if mask.any() else im


def on_grey(im):
    """Trims the white around an object, centres it in a square and tints the white to the app's grey."""
    away = ImageChops.difference(im, Image.new('RGB', im.size, 'white')).convert('L').point(lambda v: 255 if v > 14 else 0)
    im = im.crop(away.getbbox() or (0, 0, *im.size))
    side = round(max(im.size) / 0.84)
    square = Image.new('RGB', (side, side), 'white')
    square.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
    return ImageChops.multiply(square, Image.new('RGB', square.size, GREY))


def cut(im, crop):
    if crop == 'object':
        return on_grey(im)
    cx, cy, size = crop
    w, h = im.size
    side = round(min(w, h) * size)
    x = min(max(round(cx * w - side / 2), 0), w - side)
    y = min(max(round(cy * h - side / 2), 0), h - side)
    return im.crop((x, y, x + side, y + side))


def even_light(im):
    """Lifts photos taken in dim light and stretches flat ones, so that they sit well next to each other."""
    a = np.asarray(im, np.float32) / 255
    grey = a @ np.array([0.299, 0.587, 0.114], np.float32)
    low, high = np.percentile(grey, [0.7, 99.3])
    low, high = min(low, 0.10), max(high, 0.80)
    a = np.clip((a - low) / (high - low), 0, 1)
    middle = float(np.median(np.clip((grey - low) / (high - low), 0, 1)))
    if middle < 0.42:
        a = a ** max(0.62, np.log(0.42) / np.log(max(middle, 0.05)))
    return Image.fromarray((a * 255 + 0.5).astype(np.uint8))


def build(item):
    name, p = item
    crop = p.get('crop', [0.5, 0.5, 1])
    im = cut(retouch(original(p), p), crop)
    if crop != 'object':
        im = even_light(im)
    for folder, (px, quality) in SIZES.items():
        im.resize((px, px), Image.LANCZOS).save(OUT / folder / f'{name}.webp', quality=quality, method=6)


def write_lists(photos):
    lines = [
        f"  '{name}': [require('../../public/photos/small/{name}.webp'), require('../../public/photos/large/{name}.webp')],"
        for name in photos
    ]
    (ROOT / 'src' / 'ui' / 'photo-files.ts').write_text(
        '// Made by scripts/build-photos.py. The photos built into the phone apps: small, large. Do not edit by hand.\n'
        'export const PHOTOS: Record<string, [number, number]> = {\n' + '\n'.join(lines) + '\n};\n'
    )
    # Several photos can come from one original, which is then listed once.
    credits = {}
    for name, p in photos.items():
        if p['from'] == 'open-images':
            title, by, page = p['title'], p['by'], p['page']
        else:
            title, by, page = name.replace('-', ' ').capitalize(), 'Amazon.com', ABO + p['path']
        credits.setdefault(page, {'title': title, 'by': by, 'page': page, 'photos': []})['photos'].append(name)
    rows = sorted(credits.values(), key=lambda r: (r['by'].lower(), r['title'].lower()))
    (ROOT / 'src' / 'library' / 'photo-credits.json').write_text(json.dumps(rows, ensure_ascii=False, separators=(',', ':')))


def main():
    photos = json.loads((ROOT / 'data' / 'photos.json').read_text())
    only = sys.argv[1:]
    todo = {k: photos[k] for k in only} if only else photos
    for folder in SIZES:
        (OUT / folder).mkdir(parents=True, exist_ok=True)
        if not only:
            for old in (OUT / folder).glob('*.webp'):
                if old.stem not in photos:
                    old.unlink()
    write_lists(photos)
    with ThreadPoolExecutor(8) as pool:
        list(pool.map(build, todo.items()))
    for folder in SIZES:
        files = list((OUT / folder).glob('*.webp'))
        print(f'{folder}: {len(files)} photos, {sum(f.stat().st_size for f in files) / 1e6:.1f} MB')


main()
