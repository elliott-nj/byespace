"""Generate simple Trim Copy icons (scissors-on-blue) using only stdlib."""
import os
import struct
import zlib

ICON_DIR = os.path.join(os.path.dirname(__file__), "icons")
os.makedirs(ICON_DIR, exist_ok=True)

# Walmart blue background, spark-yellow scissors-ish glyph.
BG = (0, 83, 226)        # #0053e2
FG = (255, 194, 32)      # #ffc220


def make_pixels(size: int):
    """Return a list of rows, each a bytes-like row of RGBA pixels."""
    rows = []
    cx, cy = size / 2, size / 2
    r_outer = size * 0.46
    # Two slanted "blades" forming an X (scissors-y vibe).
    for y in range(size):
        row = bytearray()
        for x in range(size):
            dx, dy = x - cx, y - cy
            in_circle = (dx * dx + dy * dy) <= r_outer * r_outer
            # Diagonal bands form the X.
            band = min(abs(dx - dy), abs(dx + dy))
            on_x = band < max(1.5, size * 0.08)
            if in_circle and on_x:
                row += bytes((*FG, 255))
            elif in_circle:
                row += bytes((*BG, 255))
            else:
                row += bytes((0, 0, 0, 0))  # transparent corners
        rows.append(bytes(row))
    return rows


def write_png(path: str, size: int) -> None:
    rows = make_pixels(size)
    raw = b"".join(b"\x00" + row for row in rows)  # filter byte per row
    compressed = zlib.compress(raw, 9)

    def chunk(tag: bytes, data: bytes) -> bytes:
        return (
            struct.pack(">I", len(data))
            + tag
            + data
            + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    sig = b"\x89PNG\r\n\x1a\n"
    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)  # 8-bit RGBA
    png = sig + chunk(b"IHDR", ihdr) + chunk(b"IDAT", compressed) + chunk(b"IEND", b"")

    with open(path, "wb") as f:
        f.write(png)


for s in (16, 48, 128):
    write_png(os.path.join(ICON_DIR, f"icon{s}.png"), s)
    print(f"wrote icon{s}.png")
