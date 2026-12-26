"""Makes every file in public/samples and the list of them in src/lib/qubit/samples-made.js.

Everything is drawn, played or written here, so the files are ours to give away. Run it again only to change them:
  pip install pillow pillow-heif numpy imageio-ffmpeg py7zr python-docx openpyxl python-pptx reportlab
  python scripts/make-samples.py            (all)
  python scripts/make-samples.py pictures   (one part: pictures sound video documents data archives list)
"""
import bz2, csv, gzip, io, json, lzma, math, os, random, shutil, sqlite3, struct, subprocess, sys, tarfile, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "samples"
OUT.mkdir(parents=True, exist_ok=True)
MB = 1024 * 1024
random.seed(7)


def save(name, data):
    (OUT / name).write_bytes(data if isinstance(data, bytes) else data.encode("utf-8"))


def ffmpeg(*args):
    import imageio_ffmpeg
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error", "-threads", "2", *map(str, args)], check=True)


# ---------- Pictures ----------
def scene(w, h, label=True, shift=0.0):
    from PIL import Image, ImageDraw, ImageFont, ImageFilter
    im = Image.new("RGB", (w, h))
    d = ImageDraw.Draw(im)
    top, low = (36, 74, 140), (255, 186, 120)
    for y in range(h):
        k = min(1, y / (h * 0.75))
        d.line([(0, y), (w, y)], fill=tuple(int(a + (b - a) * k) for a, b in zip(top, low)))
    r = h * 0.11
    cx, cy = w * (0.68 + 0.1 * math.sin(shift)), h * 0.42
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 236, 190))
    for i, tone in enumerate([(120, 110, 150), (74, 92, 120), (40, 74, 82), (22, 48, 52)]):
        base, pts = h * (0.55 + 0.11 * i), [(0, h)]
        for x in range(0, w + 8, max(4, w // 240)):
            t = x / w * 6.28
            pts.append((x, base + h * 0.05 * math.sin(t * (1.3 + i * 0.7) + i * 2 + shift) + h * 0.025 * math.sin(t * (4 + i) + i)))
        d.polygon(pts + [(w, h)], fill=tone)
    if label:
        f = ImageFont.load_default(max(14, h // 16))
        d.text((w * 0.04, h * 0.05), f"Sample {w} x {h}", fill=(255, 255, 255), font=f)
    return im


def pictures():
    from PIL import Image, ImageDraw
    import pillow_heif
    pillow_heif.register_heif_opener()
    small, mid, big = scene(640, 360), scene(1280, 720), scene(1920, 1080)
    huge = scene(3840, 2160)
    for ext, kw in (("jpg", dict(quality=86)), ("webp", dict(quality=82)), ("png", {})):
        fmt = {"jpg": "JPEG"}.get(ext, ext.upper())
        for im, n in ((small, "640x360"), (mid, "1280x720"), (big, "1920x1080"), (huge, "3840x2160")):
            if ext == "png" and n == "3840x2160":
                continue
            im.save(OUT / f"sample-{n}.{ext}", fmt, **kw)
    small.save(OUT / "sample-640x360.jpeg", "JPEG", quality=86)
    big.save(OUT / "sample-1920x1080.jpeg", "JPEG", quality=90)
    small.save(OUT / "sample-640x360.jfif", "JPEG", quality=86)
    mid.save(OUT / "sample-1280x720.jfif", "JPEG", quality=88)
    small.convert("P", palette=Image.ADAPTIVE).save(OUT / "sample-640x360.gif")
    frames = [scene(480, 270, shift=i * 6.283 / 16).convert("P", palette=Image.ADAPTIVE, colors=64) for i in range(16)]
    frames[0].save(OUT / "sample-animated-480x270.gif", save_all=True, append_images=frames[1:], duration=90, loop=0)
    small.save(OUT / "sample-640x360.bmp")
    mid.resize((320, 180)).save(OUT / "sample-320x180.bmp")
    small.save(OUT / "sample-640x360.tiff", compression="tiff_lzw")
    mid.save(OUT / "sample-1280x720.tiff", compression="tiff_lzw")
    pages = [scene(640, 360, shift=i) for i in range(3)]
    pages[0].save(OUT / "sample-3-pages.tiff", save_all=True, append_images=pages[1:], compression="tiff_lzw")
    for im, n in ((mid, "1280x720"), (big, "1920x1080")):
        im.save(OUT / f"sample-{n}.heic", quality=70)
    pillow_heif.register_avif_opener() if hasattr(pillow_heif, "register_avif_opener") else None
    for im, n in ((small, "640x360"), (big, "1920x1080")):
        im.save(OUT / f"sample-{n}.avif", quality=60)
    small.save(OUT / "sample-640x360.jp2", quality_mode="rates", quality_layers=[30])
    small.resize((320, 180)).save(OUT / "sample-320x180.tga")
    small.resize((320, 180)).save(OUT / "sample-320x180.ppm")
    small.save(OUT / "sample-640x360.eps")
    logo = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
    d = ImageDraw.Draw(logo)
    d.rounded_rectangle([24, 24, 488, 488], 110, fill=(29, 78, 216, 255))
    d.ellipse([140, 140, 372, 372], fill=(255, 214, 90, 255))
    logo.save(OUT / "sample-transparent-512x512.png")
    logo.save(OUT / "sample.ico", sizes=[(16, 16), (32, 32), (48, 48), (256, 256)])
    logo.save(OUT / "sample-transparent-512x512.webp")
    hills = lambda y, a: " ".join(f"{x},{y + a * math.sin(x / 70 + y):.0f}" for x in range(0, 641, 20))
    save("sample.svg", '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360" role="img" aria-label="Hills at sunset">\n  <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#244a8c"/><stop offset="1" stop-color="#ffba78"/></linearGradient></defs>\n  <rect width="640" height="360" fill="url(#sky)"/>\n  <circle cx="430" cy="150" r="40" fill="#ffecbe"/>\n' + "".join(f'  <polygon points="0,360 {hills(y, 16)} 640,360" fill="{c}"/>\n' for y, c in ((210, "#786e96"), (250, "#4a5c78"), (295, "#163034"))) + '  <text x="24" y="44" font-family="sans-serif" font-size="24" fill="#fff">Sample SVG</text>\n</svg>\n')
    save("sample-icon.svg", '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/></svg>\n')
    save("sample-animated.svg", '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240"><circle cx="60" cy="60" r="44" fill="none" stroke="#dbe4ff" stroke-width="12"/><path d="M60 16a44 44 0 0 1 44 44" fill="none" stroke="#1d4ed8" stroke-width="12" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" from="0 60 60" to="360 60 60" dur="1.2s" repeatCount="indefinite"/></path></svg>\n')


# ---------- Sound ----------
def tune(seconds, rate=44100):
    """A soft little tune: plucked notes of a pentatonic scale over a slow bass."""
    import numpy as np
    rng = np.random.default_rng(4)
    n = int(seconds * rate)
    out = np.zeros((n + rate * 3, 2))
    scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25]
    at, i = 0.0, 3
    while at < seconds:
        i = int(np.clip(i + rng.integers(-2, 3), 0, 7))
        t = np.arange(int(rate * 1.6)) / rate
        note = sum(np.sin(2 * np.pi * scale[i] * k * t) / k ** 2 for k in (1, 2, 3)) * np.exp(-3.2 * t) * 0.24
        s, pan = int(at * rate), 0.3 + 0.4 * rng.random()
        out[s:s + len(note), 0] += note * (1 - pan)
        out[s:s + len(note), 1] += note * pan
        at += rng.choice([0.25, 0.25, 0.5])
    for b in range(int(seconds // 2) + 1):
        t = np.arange(int(rate * 2)) / rate
        f = [65.41, 87.31, 98.0, 73.42][b % 4]
        s = int(b * 2 * rate)
        out[s:s + len(t)] += (np.sin(2 * np.pi * f * t) * np.exp(-1.2 * t) * 0.22)[:, None]
    out = out[:n]
    fade = np.linspace(1, 0, int(rate * 0.8))
    out[-len(fade):] *= fade[:, None]
    return (np.clip(out / max(1e-6, abs(out).max()) * 0.85, -1, 1) * 32767).astype("<i2")


def wav(path, seconds, rate=44100, mono=False):
    import wave
    data = tune(seconds, rate)
    if mono:
        data = data.mean(axis=1).astype("<i2")
    with wave.open(str(path), "wb") as f:
        f.setnchannels(1 if mono else 2); f.setsampwidth(2); f.setframerate(rate); f.writeframes(data.tobytes())


def midi():
    ev = b"\x00\xff\x51\x03\x07\xa1\x20\x00\xc0\x00"
    for n in (60, 62, 64, 67, 69, 67, 64, 62, 60, 64, 67, 72, 69, 67, 64, 60):
        ev += bytes([0, 0x90, n, 90, 0x81, 0x70, 0x80, n, 0])
    ev += b"\x00\xff\x2f\x00"
    return b"MThd" + struct.pack(">IHHH", 6, 0, 1, 480) + b"MTrk" + struct.pack(">I", len(ev)) + ev


def sound():
    a, b, c = OUT / "_10.wav", OUT / "_60.wav", OUT / "_180.wav"
    wav(a, 10); wav(b, 60); wav(c, 180)
    wav(OUT / "sample-5s-mono.wav", 5, 16000, True)
    shutil.copy(a, OUT / "sample-10s.wav")
    ffmpeg("-i", a, "-b:a", "128k", OUT / "sample-10s-128kbps.mp3")
    ffmpeg("-i", b, "-b:a", "128k", OUT / "sample-60s-128kbps.mp3")
    ffmpeg("-i", c, "-b:a", "192k", OUT / "sample-3min-192kbps.mp3")
    for name, args in {
        "sample-10s.ogg": ["-c:a", "libvorbis"], "sample-10s.flac": [], "sample-10s.aac": ["-c:a", "aac", "-b:a", "128k"],
        "sample-10s.m4a": ["-c:a", "aac", "-b:a", "128k"], "sample-10s.opus": ["-c:a", "libopus", "-b:a", "96k"],
        "sample-10s.wma": ["-c:a", "wmav2", "-b:a", "128k"], "sample-10s.aiff": [], "sample-10s.ac3": ["-c:a", "ac3", "-b:a", "192k"],
    }.items():
        ffmpeg("-i", a, *args, OUT / name)
    for name, args in {"sample-60s.ogg": ["-c:a", "libvorbis"], "sample-60s.m4a": ["-c:a", "aac", "-b:a", "128k"], "sample-60s.opus": ["-c:a", "libopus", "-b:a", "96k"]}.items():
        ffmpeg("-i", b, *args, OUT / name)
    save("sample.mid", midi())
    for f in (a, b, c):
        f.unlink()


# ---------- Video ----------
def video():
    snd = OUT / "_v.wav"
    wav(snd, 30)

    def make(name, w, h, secs, *codec, audio=("-c:a", "aac", "-b:a", "96k"), rate=25, grain=False):
        src = f"gradients=s={w}x{h}:r={rate}:d={secs}:c0=0x244a8c:c1=0xffba78:c2=0x163034:nb_colors=3:speed=0.02:seed=5" + (",noise=alls=9:allf=t" if grain else "")
        ffmpeg("-f", "lavfi", "-i", src, "-i", snd, "-t", secs, "-pix_fmt", "yuv420p", *codec, *(audio or ("-an",)), OUT / name)

    def pad(name, size):
        """An mp4 may hold a 'free' box, which players skip: it brings the file to an exact size."""
        f = OUT / name
        left = size - f.stat().st_size
        if left < 8:
            raise SystemExit(f"{name} is already {f.stat().st_size} bytes")
        with f.open("ab") as o:
            o.write(struct.pack(">I", left) + b"free" + bytes(left - 8))

    x264 = lambda k: ("-c:v", "libx264", "-preset", "veryfast", "-b:v", f"{k}k", "-maxrate", f"{k}k", "-bufsize", f"{k}k", "-movflags", "+faststart")
    make("sample-1mb.mp4", 640, 360, 10, *x264(640), grain=True); pad("sample-1mb.mp4", MB)
    make("sample-5mb.mp4", 1280, 720, 15, *x264(2400), grain=True); pad("sample-5mb.mp4", 5 * MB)
    make("sample-10mb.mp4", 1920, 1080, 20, *x264(3700), grain=True); pad("sample-10mb.mp4", 10 * MB)
    small = ("-b:v", "500k")
    make("sample-640x360.webm", 640, 360, 8, "-c:v", "libvpx", *small, audio=("-c:a", "libvorbis"))
    make("sample-640x360.mov", 640, 360, 8, *x264(500))
    make("sample-640x360.m4v", 640, 360, 8, *x264(500))
    make("sample-640x360.mkv", 640, 360, 8, "-c:v", "libx264", "-preset", "veryfast", *small)
    make("sample-640x360.avi", 640, 360, 8, "-c:v", "mpeg4", *small, audio=("-c:a", "libmp3lame", "-b:a", "96k"))
    make("sample-640x360.flv", 640, 360, 8, "-c:v", "flv1", *small, audio=("-c:a", "libmp3lame", "-b:a", "96k"))
    make("sample-640x360.wmv", 640, 360, 8, "-c:v", "wmv2", *small, audio=("-c:a", "wmav2", "-b:a", "96k"))
    make("sample-640x360.mpg", 640, 360, 8, "-c:v", "mpeg1video", *small, audio=("-c:a", "mp2", "-b:a", "128k"))
    make("sample-640x360.ts", 640, 360, 8, "-c:v", "libx264", "-preset", "veryfast", *small)
    make("sample-352x288.3gp", 352, 288, 8, "-c:v", "h263", "-b:v", "200k", audio=("-c:a", "aac", "-b:a", "64k", "-ac", "1"))
    make("sample-640x360.ogv", 640, 360, 8, "-c:v", "libtheora", *small, audio=("-c:a", "libvorbis"))
    make("sample-silent-640x360.mp4", 640, 360, 5, *x264(300), audio=None)
    make("sample-vertical-720x1280.mp4", 720, 1280, 8, *x264(1200))
    snd.unlink()


# ---------- Documents ----------
TITLE = "The lighthouse at Kestrel Point"
STORY = [
    "The lighthouse at Kestrel Point was built in 1872, on a rock so small that the builders slept on their boats. It took three summers. In the winters the sea came back and took away what it could.",
    "Its first keeper was a quiet man who wrote down the weather four times a day. His notebooks fill a whole shelf. Most lines say the same thing: wind from the west, light burning well.",
    "The lamp burned oil at first, then gas, and from 1931 electricity. Each change made the light brighter and the work shorter, until one day there was no work left and the last keeper rowed home.",
    "Today the light turns by itself. Small boats still use it to find the harbour, and on the first Sunday of the month visitors can climb the 143 steps to the top.",
    "From up there the coast looks like a map someone has coloured in. On a clear day you can count eleven islands. On a grey one you can hear them, because the birds never stop talking.",
]
HEADS = ["How it began", "The first keeper", "Three kinds of light", "The lighthouse today", "The view"]
TABLE = [["Year", "What changed", "Seen from (km)"], ["1872", "Oil lamp lit for the first time", "19"], ["1904", "Gas lamp and a bigger lens", "27"], ["1931", "Electric light", "34"], ["1986", "Turns without a keeper", "34"]]


def documents():
    from docx import Document
    from docx.shared import Inches
    from pptx import Presentation
    from pptx.util import Inches as PInches
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import getSampleStyleSheet
    from reportlab.platypus import Image as RImage, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table

    pic = io.BytesIO(); scene(960, 540, False).save(pic, "JPEG", quality=82)

    def pdf(name, pages, image=True):
        s, flow = getSampleStyleSheet(), []
        for p in range(pages):
            flow += [Paragraph(TITLE if p == 0 else HEADS[p % 5], s["Title"])]
            for h, t in zip(HEADS, STORY):
                flow += [Paragraph(h, s["Heading2"]), Paragraph(t, s["BodyText"])]
            if image and p == 0:
                flow += [Spacer(1, 12), RImage(io.BytesIO(pic.getvalue()), 400, 225)]
            if p == 1:
                flow += [Spacer(1, 12), Table(TABLE, style=[("GRID", (0, 0), (-1, -1), 0.5, "#999999"), ("BACKGROUND", (0, 0), (-1, 0), "#DCE6F5")])]
            if p < pages - 1:
                flow += [PageBreak()]
        SimpleDocTemplate(str(OUT / name), pagesize=A4, title=TITLE, author="Sample").build(flow)

    pdf("sample-1-page.pdf", 1); pdf("sample-3-pages.pdf", 3); pdf("sample-20-pages.pdf", 20); pdf("sample-text-only.pdf", 2, False)

    def word(name, times, image):
        d = Document(); d.core_properties.author = "Sample"; d.add_heading(TITLE, 0)
        for n in range(times):
            for h, t in zip(HEADS, STORY):
                d.add_heading(h, 1); d.add_paragraph(t)
        if image:
            d.add_picture(io.BytesIO(pic.getvalue()), width=Inches(5.5))
            t = d.add_table(rows=0, cols=3); t.style = "Light Grid Accent 1"
            for r in TABLE:
                for c, v in zip(t.add_row().cells, r): c.text = v
        d.save(OUT / name)

    word("sample.docx", 1, False); word("sample-with-table-and-picture.docx", 1, True); word("sample-long.docx", 12, True)
    p = Presentation(); p.slide_width, p.slide_height = PInches(13.333), PInches(7.5)
    s = p.slides.add_slide(p.slide_layouts[0]); s.shapes.title.text = TITLE; s.placeholders[1].text = "A sample presentation"
    for h, t in zip(HEADS, STORY):
        s = p.slides.add_slide(p.slide_layouts[1]); s.shapes.title.text = h
        s.placeholders[1].text = "\n".join(x.strip() + "." for x in t.split(".") if x.strip())
    s = p.slides.add_slide(p.slide_layouts[6]); s.shapes.add_picture(io.BytesIO(pic.getvalue()), 0, 0, p.slide_width)
    p.save(OUT / "sample.pptx")

    md = f"# {TITLE}\n\n" + "\n\n".join(f"## {h}\n\n{t}" for h, t in zip(HEADS, STORY)) + "\n\n## In numbers\n\n" + "\n".join("| " + " | ".join(r) + " |" + ("\n| --- | --- | --- |" if i == 0 else "") for i, r in enumerate(TABLE)) + "\n\n- [x] Built\n- [ ] Painted again\n\n> Wind from the west, light burning well.\n\n```js\nconsole.log(\"143 steps\");\n```\n"
    save("sample.md", md)
    save("sample.txt", TITLE + "\n\n" + "\n\n".join(STORY) + "\n")
    esc = lambda x: x.replace("&", "&amp;")
    save("sample.html", f'<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>{TITLE}</title>\n<style>body{{font:18px/1.6 Georgia,serif;max-width:40rem;margin:2rem auto;padding:0 1rem}}table{{border-collapse:collapse}}td,th{{border:1px solid #999;padding:.4rem .7rem}}</style>\n</head>\n<body>\n<h1>{TITLE}</h1>\n' + "\n".join(f"<h2>{h}</h2>\n<p>{esc(t)}</p>" for h, t in zip(HEADS, STORY)) + "\n<table>\n" + "\n".join("<tr>" + "".join(f"<{'td' if i else 'th'}>{c}</{'td' if i else 'th'}>" for c in r) + "</tr>" for i, r in enumerate(TABLE)) + "\n</table>\n</body>\n</html>\n")
    save("sample.rtf", "{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Calibri;}}\\fs36\\b " + TITLE + "\\b0\\par\\fs24\n" + "\n".join(f"\\par\\b {h}\\b0\\par {t}\\par" for h, t in zip(HEADS, STORY)) + "}")
    save("sample.tex", "\\documentclass{article}\n\\title{" + TITLE + "}\n\\begin{document}\n\\maketitle\n" + "\n".join(f"\\section{{{h}}}\n{t}\n" for h, t in zip(HEADS, STORY)) + "\\[ d \\approx 3.57\\sqrt{h} \\]\n\\end{document}\n")

    def book(name, mime, parts):
        with zipfile.ZipFile(OUT / name, "w", zipfile.ZIP_DEFLATED) as z:
            z.writestr(zipfile.ZipInfo("mimetype"), mime, zipfile.ZIP_STORED)
            for n, t in parts: z.writestr(n, t)

    chapters = [(f"c{i}.xhtml", f'<?xml version="1.0" encoding="UTF-8"?><html xmlns="http://www.w3.org/1999/xhtml"><head><title>{h}</title></head><body><h1>{h}</h1><p>{t}</p></body></html>') for i, (h, t) in enumerate(zip(HEADS, STORY), 1)]
    nav = '<?xml version="1.0" encoding="UTF-8"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>Contents</title></head><body><nav epub:type="toc"><ol>' + "".join(f'<li><a href="c{i}.xhtml">{h}</a></li>' for i, h in enumerate(HEADS, 1)) + "</ol></nav></body></html>"
    opf = f'<?xml version="1.0" encoding="UTF-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">urn:uuid:0f7a5d5e-5f5f-4a63-9a53-1f1f2b6a1872</dc:identifier><dc:title>{TITLE}</dc:title><dc:language>en</dc:language><meta property="dcterms:modified">2026-01-01T00:00:00Z</meta></metadata><manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>' + "".join(f'<item id="c{i}" href="c{i}.xhtml" media-type="application/xhtml+xml"/>' for i in range(1, 6)) + "</manifest><spine>" + "".join(f'<itemref idref="c{i}"/>' for i in range(1, 6)) + "</spine></package>"
    book("sample.epub", "application/epub+zip", [("META-INF/container.xml", '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'), ("OEBPS/content.opf", opf), ("OEBPS/nav.xhtml", nav), *[("OEBPS/" + n, t) for n, t in chapters]])
    ns = 'xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0" office:version="1.2"'
    man = lambda m: f'<?xml version="1.0" encoding="UTF-8"?><manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2"><manifest:file-entry manifest:full-path="/" manifest:media-type="{m}"/><manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/></manifest:manifest>'
    odt, ods = "application/vnd.oasis.opendocument.text", "application/vnd.oasis.opendocument.spreadsheet"
    book("sample.odt", odt, [("content.xml", f'<?xml version="1.0" encoding="UTF-8"?><office:document-content {ns}><office:body><office:text><text:h text:outline-level="1">{TITLE}</text:h>' + "".join(f'<text:h text:outline-level="2">{h}</text:h><text:p>{t}</text:p>' for h, t in zip(HEADS, STORY)) + "</office:text></office:body></office:document-content>"), ("META-INF/manifest.xml", man(odt))])
    cell = lambda v: f'<table:table-cell office:value-type="float" office:value="{v}"><text:p>{v}</text:p></table:table-cell>' if isinstance(v, (int, float)) else f'<table:table-cell office:value-type="string"><text:p>{v}</text:p></table:table-cell>'
    book("sample-100-rows.ods", ods, [("content.xml", f'<?xml version="1.0" encoding="UTF-8"?><office:document-content {ns}><office:body><office:spreadsheet><table:table table:name="Orders">' + "".join("<table:table-row>" + "".join(cell(v) for v in r) + "</table:table-row>" for r in orders(100)) + "</table:table></office:spreadsheet></office:body></office:document-content>"), ("META-INF/manifest.xml", man(ods))])
    import openpyxl
    from openpyxl.styles import Font
    for n in (100, 1000, 10000):
        wb = openpyxl.Workbook(); ws = wb.active; ws.title = "Orders"
        for r in orders(n): ws.append(r)
        for c in ws[1]: c.font = Font(bold=True)
        if n == 100:
            s = wb.create_sheet("Totals"); s.append(["Orders", "=COUNTA(Orders!A2:A101)"]); s.append(["Money", "=SUM(Orders!G2:G101)"])
        wb.save(OUT / f"sample-{n}-rows.xlsx")


# ---------- Tables, code and other text ----------
GOODS = [("Desk lamp", 34.5), ("Notebook", 4.2), ("Water bottle", 18), ("Backpack", 59.9), ("Wall clock", 27), ("Tea pot", 31.75), ("Umbrella", 22), ("Bike bell", 9.5)]
TOWNS = ["Lisbon", "Osaka", "Pune", "Leeds", "Quito", "Oslo", "Austin", "Perth", "Nairobi", "Lyon"]
FIRST = "Ada Ben Chitra Diego Elif Farah Goran Hana Ivan Juno Kofi Lena Mateo Nia Omar Priya Quinn Rosa Sami Tara".split()
LAST = "Almeida Baker Chen Dutta Evans Fischer Gupta Haddad Ito Jensen Khan Lopez Mwangi Novak Okafor Patel Rossi Silva Tanaka Weber".split()


def orders(n):
    rng = random.Random(11)
    yield ["order", "date", "customer", "town", "item", "quantity", "total"]
    for i in range(1, n + 1):
        g, price = rng.choice(GOODS); q = rng.randint(1, 9)
        yield [i, f"2025-{rng.randint(1, 12):02}-{rng.randint(1, 28):02}", f"{rng.choice(FIRST)} {rng.choice(LAST)}", rng.choice(TOWNS), g, q, round(price * q, 2)]


def data():
    def table(name, n, sep=","):
        s = io.StringIO(); csv.writer(s, delimiter=sep, lineterminator="\n").writerows(orders(n)); save(name, s.getvalue())
    for n in (100, 1000, 10000): table(f"sample-{n}-rows.csv", n)
    table("sample-100-rows.tsv", 100, "\t")
    rows = list(orders(1000)); head = rows[0]; objs = [dict(zip(head, r)) for r in rows[1:]]
    save("sample-100-objects.json", json.dumps(objs[:100], indent=2) + "\n")
    save("sample-1000-objects.json", json.dumps(objs) + "\n")
    save("sample-nested.json", json.dumps({"shop": "Corner Store", "open": True, "address": {"town": "Leeds", "location": {"lat": 53.8, "lon": -1.55}}, "tags": ["books", "tea"], "owner": None, "orders": objs[:5]}, indent=2) + "\n")
    save("sample-1000-lines.ndjson", "\n".join(map(json.dumps, objs)) + "\n")
    save("sample-100-records.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<orders>\n' + "\n".join("  <order id=\"%s\">%s</order>" % (o["order"], "".join(f"<{k}>{v}</{k}>" for k, v in o.items() if k != "order")) for o in objs[:100]) + "\n</orders>\n")
    save("sample.yaml", "# A sample settings file\nname: corner-store\nversion: 1.4.0\ndebug: false\nserver:\n  host: localhost\n  port: 8080\ntags:\n  - books\n  - tea\ndescription: |\n  Two lines\n  kept as they are.\n")
    save("sample.toml", '# A sample settings file\nname = "corner-store"\nversion = "1.4.0"\ndebug = false\n\n[server]\nhost = "localhost"\nport = 8080\n\n[[items]]\nname = "Desk lamp"\nprice = 34.5\n')
    save("sample.ini", "; A sample settings file\n[app]\nname=corner-store\ndebug=false\n\n[server]\nhost=localhost\nport=8080\n")
    save("sample.env", "# Sample values only\nAPP_NAME=corner-store\nPORT=8080\nDEBUG=false\n")
    save("sample.sql", "CREATE TABLE orders (\n  id INTEGER PRIMARY KEY,\n  day DATE NOT NULL,\n  customer VARCHAR(80) NOT NULL,\n  town VARCHAR(40),\n  item VARCHAR(40),\n  quantity INTEGER,\n  total DECIMAL(8, 2)\n);\n\nINSERT INTO orders VALUES\n" + ",\n".join("  (%d, '%s', '%s', '%s', '%s', %d, %.2f)" % tuple(o.values()) for o in objs[:100]) + ";\n")
    db = OUT / "sample.sqlite"; db.unlink(missing_ok=True)
    c = sqlite3.connect(db); c.execute("create table orders (id integer primary key, day text, customer text, town text, item text, quantity integer, total real)"); c.executemany("insert into orders values (?,?,?,?,?,?,?)", rows[1:]); c.commit(); c.close()
    rng = random.Random(3)
    save("sample-1000-lines.log", "".join(f"2025-06-{1 + i // 60:02}T{i % 24:02}:{rng.randint(0, 59):02}:{rng.randint(0, 59):02}Z {rng.choice(['INFO', 'INFO', 'INFO', 'WARN', 'ERROR'])} request id={1000 + i} path=/{rng.choice(['', 'cart', 'search', 'login', 'orders'])} ms={rng.randint(4, 900)}\n" for i in range(1000)))
    places = [("Lisbon", 38.72, -9.14), ("Pune", 18.52, 73.86), ("Quito", -0.18, -78.47)]
    save("sample.geojson", json.dumps({"type": "FeatureCollection", "features": [{"type": "Feature", "properties": {"name": n}, "geometry": {"type": "Point", "coordinates": [lo, la]}} for n, la, lo in places]}, indent=2) + "\n")
    save("sample.kml", '<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Sample places</name>\n' + "\n".join(f"<Placemark><name>{n}</name><Point><coordinates>{lo},{la},0</coordinates></Point></Placemark>" for n, la, lo in places) + "\n</Document></kml>\n")
    save("sample.gpx", '<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Sample" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>Morning walk</name><trkseg>\n' + "\n".join(f'<trkpt lat="{18.52 + math.sin(i / 8) / 200:.6f}" lon="{73.85 + i / 5000:.6f}"><ele>{560 + i % 9}</ele><time>2025-06-01T06:{i:02}:00Z</time></trkpt>' for i in range(60)) + "\n</trkseg></trk></gpx>\n")
    crlf = lambda s: s.replace("\n", "\r\n")
    save("sample.ics", crlf("BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Sample//EN\nBEGIN:VEVENT\nUID:sample-1@example.com\nDTSTAMP:20250101T000000Z\nDTSTART:20300601T090000Z\nDTEND:20300601T100000Z\nSUMMARY:Sample meeting\nLOCATION:Room 1\nEND:VEVENT\nEND:VCALENDAR\n"))
    save("sample.vcf", crlf("BEGIN:VCARD\nVERSION:3.0\nN:Baker;Ada;;;\nFN:Ada Baker\nORG:Corner Store\nTEL;TYPE=CELL:+1-202-555-0147\nEMAIL:ada@example.com\nEND:VCARD\n"))
    save("sample.eml", crlf("From: Ada Baker <ada@example.com>\nTo: Ben Chen <ben@example.com>\nSubject: Lunch on Friday\nDate: Mon, 02 Jun 2025 09:30:00 +0000\nMIME-Version: 1.0\nContent-Type: text/plain; charset=utf-8\n\nHi Ben,\n\nShall we have lunch on Friday? The new place by the bridge is open.\n\nAda\n"))
    lines = ["Good morning, Kestrel Point.", "The wind is from the west.", "And the light is burning well.", "See you at the top."]
    save("sample.srt", "\n".join(f"{i}\n00:00:{3 * i - 3:02},000 --> 00:00:{3 * i - 1:02},500\n{t}\n" for i, t in enumerate(lines, 1)))
    save("sample.vtt", "WEBVTT\n\n" + "\n".join(f"00:00:{3 * i - 3:02}.000 --> 00:00:{3 * i - 1:02}.500\n{t}\n" for i, t in enumerate(lines, 1)))
    save("sample.css", ":root { --ink: #14213d; --sun: #ffba78; }\n\nbody { margin: 0; font: 1rem/1.6 system-ui, sans-serif; color: var(--ink); }\n\n.card { padding: 1rem; border: 1px solid #ddd; border-radius: .75rem; }\n.card:hover { background: var(--sun); }\n\n@media (min-width: 48rem) { .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; } }\n")
    save("sample.js", "// Adds up the orders of each town.\nconst orders = [{ town: 'Pune', total: 12.5 }, { town: 'Oslo', total: 40 }, { town: 'Pune', total: 7.5 }];\n\nfunction totals(list) {\n  const out = {};\n  for (const { town, total } of list) out[town] = (out[town] ?? 0) + total;\n  return out;\n}\n\nconsole.log(totals(orders)); // { Pune: 20, Oslo: 40 }\n")
    save("sample.py", '"""Adds up the orders of each town."""\nfrom collections import defaultdict\n\norders = [("Pune", 12.5), ("Oslo", 40), ("Pune", 7.5)]\n\n\ndef totals(rows):\n    out = defaultdict(float)\n    for town, total in rows:\n        out[town] += total\n    return dict(out)\n\n\nif __name__ == "__main__":\n    print(totals(orders))  # {\'Pune\': 20.0, \'Oslo\': 40.0}\n')
    save("sample.java", "import java.util.Map;\nimport java.util.TreeMap;\n\npublic class Sample {\n    public static void main(String[] args) {\n        Map<String, Integer> steps = new TreeMap<>();\n        steps.merge(\"Monday\", 4200, Integer::sum);\n        steps.merge(\"Monday\", 800, Integer::sum);\n        steps.forEach((day, n) -> System.out.println(day + \": \" + n)); // Monday: 5000\n    }\n}\n")
    save("sample.c", "#include <stdio.h>\n\n/* Greatest common divisor */\nint gcd(int a, int b) { return b ? gcd(b, a % b) : a; }\n\nint main(void) {\n    printf(\"%d\\n\", gcd(84, 36)); /* 12 */\n    return 0;\n}\n")
    save("sample.php", "<?php\n// Prints a times table.\n$n = 7;\nforeach (range(1, 10) as $i) {\n    echo \"$n x $i = \" . $n * $i . PHP_EOL;\n}\n")


# ---------- Archives ----------
def archives():
    import py7zr
    inside = {"readme.txt": "A sample archive with three files.\n", "notes/story.txt": "\n\n".join(STORY) + "\n", "data/orders.csv": "\n".join(",".join(map(str, r)) for r in orders(300)) + "\n"}
    with zipfile.ZipFile(OUT / "sample.zip", "w", zipfile.ZIP_DEFLATED) as z:
        for n, t in inside.items(): z.writestr(n, t)
    raw = io.BytesIO()
    with tarfile.open(fileobj=raw, mode="w") as t:
        for n, x in inside.items():
            i = tarfile.TarInfo(n); i.size = len(x.encode()); i.mtime = 1735689600; t.addfile(i, io.BytesIO(x.encode()))
    raw = raw.getvalue()
    save("sample.tar", raw); save("sample.tar.gz", gzip.compress(raw, mtime=0)); save("sample.tar.bz2", bz2.compress(raw)); save("sample.tar.xz", lzma.compress(raw))
    save("sample.txt.gz", gzip.compress(inside["notes/story.txt"].encode(), mtime=0))
    with py7zr.SevenZipFile(OUT / "sample.7z", "w") as z:
        for n, t in inside.items(): z.writestr(t, n)


def listing():
    files = sorted((p.name, p.stat().st_size) for p in OUT.iterdir() if not p.name.startswith("_"))
    body = ",\n".join(f'  [{json.dumps(n)}, {s}]' for n, s in files)
    (ROOT / "src/lib/qubit/samples-made.js").write_text(f"// Made by scripts/make-samples.py: every file in public/samples with its size in bytes. Do not edit by hand.\nexport const MADE = [\n{body}\n];\n", encoding="utf-8", newline="\n")
    print(len(files), "files,", round(sum(s for _, s in files) / MB, 1), "MB")


PARTS = {"pictures": pictures, "sound": sound, "video": video, "documents": documents, "data": data, "archives": archives, "list": listing}
if __name__ == "__main__":
    for name in sys.argv[1:] or PARTS:
        PARTS[name]()
