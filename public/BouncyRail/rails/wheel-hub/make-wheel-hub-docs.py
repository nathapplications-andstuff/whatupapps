# Shop set for the Wheel-Hub Rail (FR-WH1), same documents the other rails carry.
# Numbers are the study page: 450 mm arms at 27°, pivots 300 high and 3402 apart,
# perch B at 184 mm, 30 N/mm coils, 82 kg rider, 4 kN landing.
# Files land in fr-wh1/ so the wishbone shop set in this folder stays put.

import math
import struct
import zipfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont
from reportlab.lib.pagesizes import A3, landscape
from reportlab.pdfgen import canvas

OUT = Path(__file__).resolve().parent / "fr-wh1"
W, H = 3360, 2376

TH = math.radians(27.0)
ARM = 450.0
REACH = ARM * math.cos(TH)
RISE = ARM * math.sin(TH)
TIP_Y = 300.0 + RISE
RAIL_OFF = 50.0
PIPE_Y = TIP_Y + RAIL_OFF
PIPE_R = 30.15
PIPE_TOP = PIPE_Y + PIPE_R
PIV = 1701.0
HUB = 1931.0
TYRE_R = 318.0
TYRE_T = 240.0
PERCH = 184.0
SEAT_Y = 60.0
PRELOAD = 26.0
RAIL_LEN = 2640.0
TIE_LEN = 3100.0

MR = PERCH / ARM
KT = 30.0 * MR * MR
F0 = 30.0 * PRELOAD * MR
TRAVEL = (2000.0 - F0) / KT
ENERGY = 2.0 * (F0 * TRAVEL + 0.5 * KT * TRAVEL * TRAVEL) / 1000.0
RATE = 2.0 * KT
POP = 37.0 * ENERGY / 770.0

TH_L = math.asin((TIP_Y - TRAVEL - 300.0) / ARM)
REACH_L = ARM * math.cos(TH_L)
TIP_Y_L = 300.0 + ARM * math.sin(TH_L)
PIPE_Y_L = TIP_Y_L + RAIL_OFF

LEFT_TIP = -PIV + REACH
RIGHT_TIP = PIV - REACH
LEFT_TIP_L = -PIV + REACH_L
SEAT_X = PERCH * math.cos(TH)

D_OD, WALL = 60.3, 5.54
D_ID = D_OD - 2 * WALL
I_MM4 = math.pi / 64.0 * (D_OD**4 - D_ID**4)
STRESS = (4000.0 * 2600.0 / 4.0) * (D_OD / 2.0) / I_MM4

FONT = r"C:\Windows\Fonts\ARIALN.TTF"
FONTB = r"C:\Windows\Fonts\ARIALNB.TTF"
MONO = r"C:\Windows\Fonts\consola.ttf"


def font(size, bold=False, mono=False):
    return ImageFont.truetype(MONO if mono else (FONTB if bold else FONT), size)


WHITE = dict(
    bg=(255, 255, 255), ink=(18, 22, 26), muted=(70, 78, 86), line=(18, 22, 26),
    steel=(70, 78, 86), tyre=(42, 46, 50), coil=(32, 74, 148), bronze=(154, 104, 64),
    accent=(176, 72, 22), hatch=(120, 128, 136), paper=(255, 255, 255),
    band=(245, 247, 248), rule=(190, 198, 204), straw=(186, 140, 48),
)
BLUE = dict(
    bg=(16, 58, 112), ink=(236, 243, 248), muted=(176, 198, 216), line=(214, 228, 240),
    steel=(206, 218, 228), tyre=(8, 24, 52), coil=(150, 198, 230), bronze=(232, 196, 140),
    accent=(245, 208, 96), hatch=(150, 180, 206), paper=(16, 58, 112),
    band=(12, 46, 92), rule=(70, 110, 150), straw=(232, 196, 140),
)


def new_sheet(pal):
    img = Image.new("RGB", (W, H), pal["bg"])
    return img, ImageDraw.Draw(img)


def frame(d, pal):
    d.rectangle((28, 28, W - 28, H - 28), outline=pal["line"], width=6)
    d.rectangle((44, 44, W - 44, H - 44), outline=pal["line"], width=2)


def txt(d, xy, s, size, pal, fill=None, bold=False, mono=False, anchor="lt"):
    d.text(xy, s, font=font(size, bold, mono), fill=fill or pal["ink"], anchor=anchor)


def wrap(d, x, y, s, size, pal, chars, leading, fill=None, bold=False):
    words, line, lines = s.split(), "", []
    for word in words:
        trial = word if not line else line + " " + word
        if len(trial) > chars and line:
            lines.append(line)
            line = word
        else:
            line = trial
    if line:
        lines.append(line)
    for i, row in enumerate(lines):
        txt(d, (x, y + i * leading), row, size, pal, fill, bold)
    return y + max(1, len(lines)) * leading


def line(d, a, b, fill, width=4):
    d.line((a, b), fill=fill, width=width)


def dashed(d, a, b, fill, width=3, dash=16, gap=10):
    ax, ay = a
    bx, by = b
    dist = math.hypot(bx - ax, by - ay) or 1
    ux, uy = (bx - ax) / dist, (by - ay) / dist
    t = 0.0
    while t < dist:
        t2 = min(dist, t + dash)
        d.line([(ax + ux * t, ay + uy * t), (ax + ux * t2, ay + uy * t2)], fill=fill, width=width)
        t = t2 + gap


def arrow(d, x, y, direction, fill, size=16):
    s = size
    if direction == "r":
        pts = [(x, y), (x - s, y - s * 0.55), (x - s, y + s * 0.55)]
    elif direction == "l":
        pts = [(x, y), (x + s, y - s * 0.55), (x + s, y + s * 0.55)]
    elif direction == "d":
        pts = [(x, y), (x - s * 0.55, y - s), (x + s * 0.55, y - s)]
    else:
        pts = [(x, y), (x - s * 0.55, y + s), (x + s * 0.55, y + s)]
    d.polygon(pts, fill=fill)


def dim_h(d, x1, x2, y, label, pal, size=26):
    if x2 < x1:
        x1, x2 = x2, x1
    fill = pal["muted"]
    line(d, (x1, y), (x2, y), fill, 2)
    line(d, (x1, y - 12), (x1, y + 12), fill, 2)
    line(d, (x2, y - 12), (x2, y + 12), fill, 2)
    arrow(d, x1, y, "l", fill, 14)
    arrow(d, x2, y, "r", fill, 14)
    txt(d, ((x1 + x2) / 2, y - 8), label, size, pal, pal["ink"], True, anchor="mb")


def dim_v(d, x, y1, y2, label, pal, size=26):
    if y2 < y1:
        y1, y2 = y2, y1
    fill = pal["muted"]
    line(d, (x, y1), (x, y2), fill, 2)
    line(d, (x - 12, y1), (x + 12, y1), fill, 2)
    line(d, (x - 12, y2), (x + 12, y2), fill, 2)
    arrow(d, x, y1, "u", fill, 14)
    arrow(d, x, y2, "d", fill, 14)
    txt(d, (x + 16, (y1 + y2) / 2), label, size, pal, pal["ink"], True, anchor="lm")


def ground(d, x1, x2, y, pal):
    line(d, (x1, y), (x2, y), pal["muted"], 3)
    x = x1
    while x < x2:
        line(d, (x, y), (x + 14, y + 14), pal["hatch"], 2)
        x += 22


def title_block(d, pal, drawing, title, sheet, mass="≈ 145 kg"):
    x, y, w, h = W - 980, H - 250, 910, 180
    d.rectangle((x, y, x + w, y + h), outline=pal["line"], width=3)
    d.line((x, y + 70, x + w, y + 70), fill=pal["line"], width=2)
    d.line((x + 560, y, x + 560, y + h), fill=pal["line"], width=2)
    txt(d, (x + 24, y + 18), "WHEEL-HUB RAIL", 28, pal, bold=True)
    txt(d, (x + 24, y + 86), title, 32, pal, bold=True)
    txt(d, (x + 24, y + 132), drawing, 24, pal, pal["muted"], mono=True)
    txt(d, (x + 584, y + 16), "Flex Rail  ·  FR-WH1", 22, pal, pal["muted"])
    txt(d, (x + 584, y + 52), "Rev A  ·  2026-11-04", 22, pal, pal["muted"], mono=True)
    txt(d, (x + 584, y + 92), f"Sheet {sheet}   ·   mm", 22, pal, pal["muted"], mono=True)
    txt(d, (x + 584, y + 132), f"Mass {mass}", 26, pal, bold=True)


def balloon(d, x, y, n, pal):
    r = 22
    d.ellipse((x - r, y - r, x + r, y + r), outline=pal["accent"], width=3, fill=pal["paper"])
    txt(d, (x, y), str(n), 22, pal, pal["accent"], True, anchor="mm")


def hole_case(r_mm, stop=380.0):
    mr = r_mm / ARM
    kt = 30.0 * mr * mr
    f0 = 30.0 * PRELOAD * mr
    free = (2000.0 - f0) / kt
    hit = free > stop
    s = min(free, stop)
    energy = 2.0 * (f0 * s + 0.5 * kt * s * s) / 1000.0
    return {
        "mr": mr, "rate": 2.0 * kt, "travel": s, "hit": hit,
        "energy": energy, "pop": 37.0 * energy / 770.0,
    }


class Side:
    """World millimetres. x = 0 at midspan, y = 0 at the floor. Screen y grows down."""

    def __init__(self, ox, gy, scale):
        self.ox, self.gy, self.s = ox, gy, scale

    def p(self, x, y):
        return (self.ox + (x + 2300.0) * self.s, self.gy - y * self.s)

    def tyre(self, d, cx, pal):
        a = self.p(cx - TYRE_R, TYRE_T)
        b = self.p(cx + TYRE_R, 0)
        d.rounded_rectangle((a[0], a[1], b[0], b[1]), radius=18, fill=pal["tyre"], outline=pal["line"], width=3)
        rim_a = self.p(cx - 215, TYRE_T - 16)
        rim_b = self.p(cx + 215, 28)
        d.rectangle((rim_a[0], rim_a[1], rim_b[0], rim_b[1]), outline=pal["steel"], width=2)

    def plate(self, d, cx, pal):
        a = self.p(cx - 140, TYRE_T + 12)
        b = self.p(cx + 140, TYRE_T)
        d.rectangle((a[0], a[1], b[0], b[1]), fill=pal["band"], outline=pal["line"], width=3)

    def post(self, d, piv, pal):
        a = self.p(piv - 25, 530)
        b = self.p(piv + 25, TYRE_T)
        d.rectangle((a[0], a[1], b[0], b[1]), fill=pal["band"], outline=pal["line"], width=3)
        c = self.p(piv, 300)
        rad = max(6, 18 * self.s)
        d.ellipse((c[0] - rad, c[1] - rad, c[0] + rad, c[1] + rad), fill=pal["paper"], outline=pal["accent"], width=3)

    def stop(self, d, piv, sign, pal):
        contact = 0.72 * REACH
        top = TIP_Y - (1 - 0.72) * RISE + 30
        a = self.p(piv, 530)
        b = self.p(piv + sign * contact, 530)
        c = self.p(piv + sign * contact, top)
        d.line((a, b, c), fill=pal["bronze"], width=7)
        pad = self.p(piv + sign * contact, top)
        d.rectangle((pad[0] - 16, pad[1] - 8, pad[0] + 16, pad[1] + 10), fill=pal["bronze"])

    def bump(self, d, piv, sign, pal):
        x = piv + sign * 330
        a = self.p(x - 30, 180)
        b = self.p(x + 30, 60)
        d.rounded_rectangle((a[0], a[1], b[0], b[1]), radius=4, fill=pal["straw"], outline=pal["line"], width=2)

    def seat(self, d, piv, sign, pal):
        x = piv + sign * SEAT_X
        a = self.p(x - 80, SEAT_Y)
        b = self.p(x + 80, 8)
        d.rectangle((a[0], a[1], b[0], b[1]), fill=pal["band"], outline=pal["line"], width=3)

    def arm(self, d, piv, sign, reach, tip_y, pal, width=8, fill=None, dashed_line=False):
        a = self.p(piv, 300)
        b = self.p(piv + sign * reach, tip_y)
        if dashed_line:
            dashed(d, a, b, fill or pal["coil"], max(2, width))
        else:
            line(d, a, b, fill or pal["steel"], width)

    def coil(self, d, piv, sign, pal, width=4):
        x = piv + sign * SEAT_X
        y1 = 300 + PERCH * math.sin(TH) - 15
        n = 8
        pts = [self.p(x, SEAT_Y)]
        for i in range(1, n * 2):
            t = i / (n * 2)
            pts.append(self.p(x + (16 if i % 2 else -16), SEAT_Y + (y1 - SEAT_Y) * t))
        pts.append(self.p(x, y1))
        d.line(pts, fill=pal["coil"], width=width, joint="curve")

    def rail(self, d, x0, pipe_y, pal, ghost=False, length=None):
        length = RAIL_LEN if length is None else length
        a = self.p(x0, pipe_y + PIPE_R)
        b = self.p(x0 + length, pipe_y - PIPE_R)
        if ghost:
            top = self.p(x0, pipe_y + PIPE_R), self.p(x0 + length, pipe_y + PIPE_R)
            bot = self.p(x0, pipe_y - PIPE_R), self.p(x0 + length, pipe_y - PIPE_R)
            dashed(d, top[0], top[1], pal["coil"], 3)
            dashed(d, bot[0], bot[1], pal["coil"], 3)
        else:
            box = (min(a[0], b[0]), min(a[1], b[1]), max(a[0], b[0]), max(a[1], b[1]))
            d.rounded_rectangle(box, radius=6, fill=pal["band"], outline=pal["line"], width=4)

    def tie(self, d, pal):
        a = self.p(-TIE_LEN / 2, 58)
        b = self.p(TIE_LEN / 2, 4)
        d.rounded_rectangle((a[0], a[1], b[0], b[1]), radius=8, outline=pal["line"], width=3)

    def end_pair(self, d, pal, loaded=True):
        self.tie(d, pal)
        for piv, hub, sign in ((-PIV, -HUB, 1), (PIV, HUB, -1)):
            self.tyre(d, hub, pal)
            self.plate(d, hub, pal)
            self.seat(d, piv, sign, pal)
            self.bump(d, piv, sign, pal)
            self.post(d, piv, pal)
            self.stop(d, piv, sign, pal)
        if loaded:
            self.rail(d, LEFT_TIP_L - 20, PIPE_Y_L, pal, ghost=True)
            for piv, sign in ((-PIV, 1), (PIV, -1)):
                self.arm(d, piv, sign, REACH_L, TIP_Y_L, pal, 3, pal["coil"], dashed_line=True)
        for piv, sign in ((-PIV, 1), (PIV, -1)):
            self.coil(d, piv, sign, pal)
            self.arm(d, piv, sign, REACH, TIP_Y, pal, 8)
        self.rail(d, LEFT_TIP - 20, PIPE_Y, pal)


def end_view(d, cx, gy, s, pal):
    def p(z, y):
        return (cx + z * s, gy - y * s)

    a, b = p(-TYRE_R, TYRE_T), p(TYRE_R, 0)
    d.rounded_rectangle((a[0], a[1], b[0], b[1]), radius=16, fill=pal["tyre"], outline=pal["line"], width=3)
    plate = p(-140, TYRE_T + 14), p(140, TYRE_T)
    d.rectangle((plate[0][0], plate[0][1], plate[1][0], plate[1][1]), fill=pal["band"], outline=pal["line"], width=3)
    bar_a, bar_b = p(-600, 72), p(600, 8)
    d.rectangle((bar_a[0], bar_a[1], bar_b[0], bar_b[1]), outline=pal["bronze"], width=5)
    spring = [p(0, TYRE_T + 20)]
    for i in range(1, 9):
        spring.append(p(26 if i % 2 else -26, TYRE_T + 20 + (360 - TYRE_T - 20) * i / 9))
    spring.append(p(0, 360))
    d.line(spring, fill=pal["coil"], width=4, joint="curve")
    for z in (-100, 100):
        line(d, p(z, 300), p(0, TIP_Y), pal["steel"], 7)
        c = p(z, 300)
        d.ellipse((c[0] - 11, c[1] - 11, c[0] + 11, c[1] + 11), outline=pal["accent"], width=3)
    c = p(0, PIPE_Y)
    r = max(18, PIPE_R * s)
    d.ellipse((c[0] - r, c[1] - r, c[0] + r, c[1] + r), fill=pal["band"], outline=pal["line"], width=4)


def design_data(d, x, y, pal):
    txt(d, (x, y), "DESIGN DATA", 28, pal, bold=True)
    rows = [
        ("Rider / landing", "82 kg  ·  4.0 kN"),
        ("Arm", "450 mm at 27°"),
        ("Perch hole B", "184 mm  ·  ratio 0.41"),
        ("Rate at the rail", f"{RATE:.1f} N/mm"),
        ("Travel at 4 kN", f"{TRAVEL:.0f} mm"),
        ("Energy / pop", f"{ENERGY:.0f} J  ·  ≈ {POP:.0f} cm"),
        ("Pivot height", "300 mm"),
        ("Pivot centres", "3402 mm"),
        ("Hub centres", "3862 mm"),
        ("Lug centres", "2600 mm"),
        ("Rail", "60.3 × 5.54 × 2640 DOM"),
        ("Bending at 4 kN", f"{STRESS:.0f} MPa"),
        ("Rail top at rest", f"{PIPE_TOP:.0f} mm"),
        ("Right-hand slot", "21 × 120  ·  100 mm"),
        ("Mass", "≈ 145 kg"),
    ]
    yy = y + 44
    for name, value in rows:
        txt(d, (x, yy), name, 22, pal, pal["muted"])
        txt(d, (x + 280, yy), value, 22, pal, bold=True, mono=True)
        yy += 32
    return yy


def bom(d, x, y, pal):
    txt(d, (x, y), "PARTS", 28, pal, bold=True)
    rows = [
        ("1", "Wheel + tyre", "2", "flat, 15–20 psi"),
        ("2", "Hub bearing", "2", "4 bolts into the plate"),
        ("3", "Knuckle plate", "2", "12 mm"),
        ("4", "Lever", "2", "A-frame, 450 mm"),
        ("5", "Car coil", "2", "30 N/mm, hole B"),
        ("6", "Rail", "1", "sch 80 DOM × 2640"),
        ("7", "Tie pipe", "1", "sch 40 × 3100"),
        ("8", "Outrigger", "2", "80×40×3 × 1200"),
        ("9", "Stops, pins", "1", "top stop, bump, slot"),
    ]
    yy = y + 40
    txt(d, (x, yy), "#", 20, pal, pal["muted"], mono=True)
    txt(d, (x + 50, yy), "PART", 20, pal, pal["muted"], mono=True)
    txt(d, (x + 280, yy), "QTY", 20, pal, pal["muted"], mono=True)
    txt(d, (x + 380, yy), "NOTE", 20, pal, pal["muted"], mono=True)
    yy += 30
    line(d, (x, yy), (x + 820, yy), pal["rule"], 2)
    for n, name, qty, note in rows:
        yy += 8
        txt(d, (x, yy), n, 22, pal, mono=True)
        txt(d, (x + 50, yy), name, 22, pal, bold=True)
        txt(d, (x + 280, yy), qty, 22, pal, mono=True)
        txt(d, (x + 380, yy), note, 22, pal, pal["muted"])
        yy += 28
    yy += 6
    line(d, (x, yy), (x + 820, yy), pal["rule"], 2)
    txt(d, (x, yy + 10), "Line items 143 kg. Finish, shims, bushes.", 22, pal, pal["muted"])
    txt(d, (x + 680, yy + 8), "≈ 145 kg", 26, pal, bold=True)
    return yy + 48


def notes_block(d, x, y, pal):
    txt(d, (x, y), "NOTES", 28, pal, bold=True)
    items = [
        "1  Units mm. Solid = rest. Dashed = the 4 kN landing.",
        "2  Hole B, 184 mm on the 450 mm arm. Motion ratio 0.41. A 30 N/mm coil then feels like 10 N/mm.",
        "3  Travel 335 mm, about 780 J, pop about 37 cm. Hole A hits the bump. Hole C is stiffer.",
        "4  Each wheel lies flat. Run 15–20 psi. The hub stays, bolted to the 12 mm plate.",
        "5  Pivot is 300 above the floor and 230 inboard of the hub centre.",
        "6  Pin the left lug. The right lug slides in a 21 × 120 slot, about 100 mm as the arms swing in.",
        "7  Only the rail is DOM. 217 MPa at 4 kN on the 2600 mm lug span. The tie pipe can be ordinary pipe.",
        "8  Outriggers stay pinned while anyone rides. Bare tyres tip at about 0.4 kN sideways.",
        "9  Jack the lever onto the top stop before the coil goes in. Preload is 26 mm.",
        "10 Proof: 150 kg static, a straightedge, then drops. One rail, before anyone grinds it.",
    ]
    yy = y + 40
    for item in items:
        yy = wrap(d, x, yy, item, 22, pal, 78, 28)
        yy += 2
    return yy


def draw_ga(pal, drawing="FR-WH1-001", sheet="1 / 1"):
    img, d = new_sheet(pal)
    frame(d, pal)
    txt(d, (80, 64), "WHEEL-HUB RAIL", 52, pal, bold=True)
    txt(d, (80, 124), "General arrangement  ·  flat wheels as feet  ·  car coils on 450 mm levers  ·  2 in sch 80 rail", 26, pal, pal["muted"])
    txt(d, (80, 176), "SIDE ELEVATION", 28, pal, bold=True)
    txt(d, (360, 180), "solid = rest  ·  dashed = 4 kN  ·  same scale as the plan", 22, pal, pal["muted"])

    side = Side(120, 860, 0.32)
    ground(d, 80, 1680, 860, pal)
    side.end_pair(d, pal, loaded=True)
    dim_h(d, side.p(LEFT_TIP - 20, 0)[0], side.p(LEFT_TIP - 20 + RAIL_LEN, 0)[0], 250, "rail 2640", pal, 22)
    dim_h(d, side.p(LEFT_TIP, 0)[0], side.p(RIGHT_TIP, 0)[0], 320, "lugs 2600", pal, 22)
    dim_h(d, side.p(-PIV, 0)[0], side.p(PIV, 0)[0], 400, "pivots 3402", pal, 22)
    dim_h(d, side.p(-HUB, 0)[0], side.p(HUB, 0)[0], 480, "hubs 3862", pal, 22)
    dim_v(d, 86, side.p(0, 0)[1], side.p(0, 300)[1], "300 pivot", pal, 20)
    dim_v(d, 1620, side.p(0, 0)[1], side.p(0, PIPE_TOP)[1], f"{PIPE_TOP:.0f} rail top", pal, 20)
    txt(d, side.p(0, PIPE_TOP + 36), "2 in sch 80 DOM", 22, pal, bold=True, anchor="mm")
    txt(d, side.p(0, PIPE_Y_L - 46), "4 kN", 20, pal, pal["coil"], True, anchor="mm")
    txt(d, side.p(-HUB, -28), "wheel foot", 20, pal, pal["muted"], anchor="mt")
    txt(d, side.p(HUB, -28), "wheel foot", 20, pal, pal["muted"], anchor="mt")
    txt(d, side.p(0, 70), "tie pipe", 20, pal, pal["muted"], True, anchor="mm")
    txt(d, side.p(RIGHT_TIP + 80, PIPE_Y + 20), "slot", 20, pal, pal["accent"], True, anchor="lm")
    for x, y, n in (
        (-HUB, 100, 1),
        (-HUB + 80, TYRE_T + 36, 2),
        (-PIV + REACH * 0.45, 300 + RISE * 0.45 + 36, 4),
        (-PIV + SEAT_X + 70, 220, 5),
        (0, PIPE_Y, 6),
        (-PIV + SEAT_X, 100, 8),
    ):
        balloon(d, *side.p(x, y), n, pal)

    txt(d, (1880, 200), "END  ·  along the rail, at rest", 26, pal, bold=True)
    end_view(d, 2580, 860, 0.70, pal)
    txt(d, (2580, 360), "outrigger 1200 across  ·  A-frame closes on the lug", 20, pal, pal["muted"], anchor="mm")
    dim_h(d, 2580 - 600 * 0.70, 2580 + 600 * 0.70, 940, "1200 outrigger", pal, 20)

    txt(d, (80, 1020), "PLAN  ·  looking down  ·  same length scale", 28, pal, bold=True)
    plan = Side(120, 1280, 0.32)
    for hub in (-HUB, HUB):
        c = plan.p(hub, 0)
        rad = TYRE_R * 0.32
        d.ellipse((c[0] - rad, 1280 - rad, c[0] + rad, 1280 + rad), fill=pal["tyre"], outline=pal["line"], width=3)
    pa, pb = plan.p(LEFT_TIP - 20, 0), plan.p(LEFT_TIP - 20 + RAIL_LEN, 0)
    d.rounded_rectangle((pa[0], 1268, pb[0], 1292), radius=8, fill=pal["band"], outline=pal["line"], width=3)
    for piv, sign in ((-PIV, 1), (PIV, -1)):
        tip = plan.p(piv + sign * REACH, 0)
        for z, yy in ((-100, 1248), (100, 1312)):
            bush = (plan.p(piv, 0)[0], yy)
            line(d, bush, (tip[0], 1280), pal["steel"], 4)
            d.ellipse((bush[0] - 7, bush[1] - 7, bush[0] + 7, bush[1] + 7), outline=pal["accent"], width=3)
        seat = plan.p(piv + sign * SEAT_X, 0)
        d.line([(seat[0], 1280 - 190), (seat[0], 1280 + 190)], fill=pal["bronze"], width=5)
    txt(d, (plan.p(0, 0)[0], 1500), "outriggers 1200, pinned at the coil seats  ·  rail sits on the two lugs", 22, pal, pal["muted"], anchor="mm")

    notes_block(d, 80, 1540, pal)
    design_data(d, 1880, 980, pal)
    title_block(d, pal, drawing, "General arrangement", sheet)
    return img


def draw_parts(pal):
    img, d = new_sheet(pal)
    frame(d, pal)
    txt(d, (80, 70), "WHEEL-HUB RAIL  ·  PARTS AND MATERIALS", 48, pal, bold=True)
    txt(d, (80, 130), "Junkyard wheels, hubs, and a matched pair of rear coils. The levers, plates, and pipes are made. Not to scale.", 26, pal, pal["muted"])

    txt(d, (80, 190), "ONE END, IN THE ORDER IT GOES TOGETHER. The other end is the same, except its lug slides.", 26, pal, bold=True)
    blocks = [
        (100, "1", "Wheel", "flat foot"),
        (460, "2", "Hub", "4 bolts"),
        (820, "3", "Plate", "12 mm"),
        (1180, "4", "Lever", "450 mm"),
        (1540, "5", "Coil", "30 N/mm"),
        (1900, "9", "Stops", "pad + bump"),
        (2260, "8", "Outrigger", "1200 mm"),
        (2620, "6", "Rail", "sch 80"),
        (2980, "7", "Tie", "sch 40"),
    ]
    ground(d, 80, 3280, 560, pal)
    for x, n, name, note in blocks:
        d.rounded_rectangle((x, 280, x + 250, 520), radius=12, outline=pal["line"], width=3, fill=pal["band"])
        balloon(d, x + 36, 250, n, pal)
        txt(d, (x + 125, 360), name, 28, pal, bold=True, anchor="mm")
        txt(d, (x + 125, 420), note, 22, pal, pal["muted"], anchor="mm")

    txt(d, (80, 640), "WHERE EACH PART GOES", 28, pal, bold=True)
    mapping = [
        ("Wheel", "Lies flat. 15–20 psi, so the tyre is a soft foot and still holds its shape. The two tyres are also the transport wheels."),
        ("Hub", "Stays in the wheel. Its four bolts clamp the knuckle plate. The dust shield can stay in the sandwich. It carries nothing."),
        ("Plate", "12 mm, drilled to that bolt pattern. Pivot posts, the top-stop finger, and the drop to the coil seat are welded to it."),
        ("Lever", "Two RHS 60×40×4, 450 mm pivot to tip, closing to a lug. Holes A B C at 165, 184, and 205. Use hole B."),
        ("Coil", "A rear coil, 25–35 N/mm, free about 320–350. The damper is left at the yard. Jack the lever down, drop the coil in, let it rise."),
        ("Rail", "The only DOM tube. 60.3 × 5.54 × 2640. Left lug pinned. Right lug in a 21 × 120 slot."),
        ("Tie pipe", "2 in sch 40, about 3100, welded between the coil seats so the pivots stay 3402 apart."),
        ("Outrigger", "RHS 80×40×3 × 1200, one at each coil seat, pinned. In for riding. Out, and the rail tips onto its tyres to roll."),
        ("Stops", "Top pad holds the 27° rest and the 26 mm preload. Urethane bump meets the arm near full travel. Ø25 pivots, Ø20 rail pins."),
    ]
    yy = 690
    for name, sentence in mapping:
        txt(d, (80, yy), name, 24, pal, bold=True)
        yy = wrap(d, 280, yy, sentence, 24, pal, 112, 30)
        yy += 8

    txt(d, (80, 1680), "BUY AND MAKE", 28, pal, bold=True)
    buy = [
        ("Wheels, hubs, coils", "one donor car", "matched pair, dampers stay behind"),
        ("Rail 60.3 × 5.54 × 2640", "steel shop", "sch 80 DOM, the grind surface"),
        ("Tie 60.3 × 3.91 × 3100", "steel shop", "sch 40 is enough"),
        ("Levers and plates", "the bench", "RHS, 12 mm plate, the stops"),
        ("Outriggers, pins, bushes", "hardware", "80×40×3, Ø25 pivots, Ø20 pins, PU"),
    ]
    yy = 1736
    for name, source, note in buy:
        txt(d, (80, yy), name, 24, pal, bold=True)
        txt(d, (560, yy), source, 24, pal, pal["accent"])
        txt(d, (980, yy), note, 24, pal, pal["muted"])
        yy += 44
    wrap(
        d, 80, yy + 8,
        "No spring shop. The coils are bought and measured, then matched as a pair. "
        "Shop build about $1,000–1,900 CAD before a margin. Hand calculation: proof-test one rail before anyone grinds it.",
        24, pal, 120, 32, pal["muted"],
    )
    title_block(d, pal, "FR-WH1-002", "Parts and materials", "1 / 1")
    return img


def blueprint_lever(pal):
    img, d = new_sheet(pal)
    frame(d, pal)
    txt(d, (80, 70), "LEVER  ·  PERCH HOLES A, B, AND C", 48, pal, bold=True)
    txt(d, (80, 130), "Same 450 mm arm as the coil-spring rail. Hole B is the one that pops. Hole A meets the bump before the landing is done.", 26, pal, pal["muted"])

    txt(d, (80, 210), "ONE LEVER AT REST  ·  27°  ·  pivot on the left", 28, pal, bold=True)
    ox, gy, s = 180, 980, 1.35
    piv = (ox, gy - 300 * s)
    tip = (ox + REACH * s, gy - TIP_Y * s)
    line(d, piv, tip, pal["steel"], 16)
    line(d, (piv[0], piv[1] - 28), (tip[0], tip[1] - 28), pal["steel"], 10)
    d.ellipse((piv[0] - 22, piv[1] - 22, piv[0] + 22, piv[1] + 22), fill=pal["paper"], outline=pal["accent"], width=4)
    d.rounded_rectangle((tip[0] - 10, tip[1] - 70, tip[0] + 36, tip[1] + 16), radius=4, outline=pal["line"], width=3)
    ground(d, 80, 1100, gy, pal)
    for dist, name in ((165, "A"), (184, "B"), (205, "C")):
        x = ox + dist * math.cos(TH) * s
        y = gy - (300 + dist * math.sin(TH)) * s
        d.ellipse((x - 14, y - 14, x + 14, y + 14), outline=pal["accent"], width=4)
        txt(d, (x, y - 28), name, 28, pal, pal["accent"], True, anchor="mb")
    dim_h(d, piv[0], tip[0], gy + 70, "450 pivot to tip", pal)
    dim_v(d, ox - 70, gy, piv[1], "300", pal, 22)
    txt(d, (ox + 80, piv[1] + 50), "27°", 28, pal, pal["accent"], True)
    txt(d, ((piv[0] + tip[0]) / 2, (piv[1] + tip[1]) / 2 - 70), "2 × RHS 60×40×4", 26, pal, bold=True, anchor="mm")
    txt(d, (tip[0] + 20, tip[1] - 90), "lug to the rail pin", 22, pal, pal["muted"])

    txt(d, (1280, 210), "SAME 82 kg, SAME 4 kN, COIL 30 N/mm", 28, pal, bold=True)
    headers = ["Hole", "Along arm", "Rate", "Travel", "Pop", "At 4 kN"]
    xs = [1280, 1460, 1720, 1960, 2200, 2400]
    yy = 280
    for x, name in zip(xs, headers):
        txt(d, (x, yy), name, 22, pal, pal["muted"], mono=True)
    yy += 36
    line(d, (1280, yy), (3200, yy), pal["rule"], 2)
    for dist, name in ((165, "A"), (184, "B"), (205, "C")):
        spec = hole_case(dist)
        yy += 16
        verdict = "on the bump" if spec["hit"] else ("the pop" if name == "B" else "stiffer")
        pop_s = "bump" if spec["hit"] else f"≈ {spec['pop']:.0f} cm"
        vals = [
            name,
            f"{dist:.0f} mm",
            f"{spec['rate']:.1f} N/mm",
            f"{spec['travel']:.0f} mm",
            pop_s,
            verdict,
        ]
        for x, val in zip(xs, vals):
            txt(d, (x, yy), val, 26, pal, pal["accent"] if name == "B" else pal["ink"], True, mono=True)
        yy += 48
    yy += 20
    wrap(
        d, 1280, yy,
        "Rate at the rail is two coils times the motion ratio squared. "
        "Hole B is 184 / 450 = 0.41, so 30 N/mm becomes 10.0 N/mm and the landing has room to travel. "
        "Energy is force times travel, and the landing force is fixed, so the softer hole stores more until it hits the stop. "
        "Build the three holes. Ride hole B. Move the perch if the coils you found are not 30 N/mm.",
        26, pal, 62, 36,
    )

    txt(d, (80, 1120), "SECTION AT A HOLE", 28, pal, bold=True)
    cx, cy = 360, 1500
    d.rectangle((cx - 80, cy - 220, cx + 80, cy + 220), outline=pal["line"], width=4)
    d.rectangle((cx - 200, cy - 150, cx - 80, cy + 150), outline=pal["line"], width=4)
    d.rectangle((cx + 80, cy - 150, cx + 200, cy + 150), outline=pal["line"], width=4)
    d.ellipse((cx - 36, cy - 36, cx + 36, cy + 36), outline=pal["accent"], width=4)
    dim_h(d, cx - 200, cx + 200, cy + 280, "two legs, about 200 at the pivot", pal, 22)
    dim_v(d, cx + 260, cy - 150, cy + 150, "60", pal, 22)
    txt(d, (cx, cy - 260), "Ø20 perch pin through both legs", 24, pal, pal["muted"], anchor="mm")

    wrap(
        d, 900, 1180,
        "The coil cup sits on the pin. The seat on the plate is a 160 mm plate, 60 above the floor. "
        "At rest the cup is directly above that seat, so the coil stands straight. "
        "As the arm swings down the cup moves inboard and the coil leans. That is why the right rail lug is slotted: "
        "the tips come closer together, up to about 100 mm.",
        26, pal, 62, 36,
    )
    title_block(d, pal, "FR-WH1-101", "Lever and perch", "2 / 4")
    return img


def blueprint_end(pal):
    img, d = new_sheet(pal)
    frame(d, pal)
    txt(d, (80, 70), "ONE WHEEL END", 48, pal, bold=True)
    txt(d, (80, 130), "Hub bolts to the plate. Pivot 230 inboard of the hub and 300 off the floor. Coil just inboard of the tyre.", 26, pal, pal["muted"])

    side = Side(160, 1680, 0.85)
    ground(d, 80, 1750, 1680, pal)
    piv, hub, sign = -PIV, -HUB, 1
    side.tyre(d, hub, pal)
    side.plate(d, hub, pal)
    side.post(d, piv, pal)
    side.stop(d, piv, sign, pal)
    side.seat(d, piv, sign, pal)
    side.bump(d, piv, sign, pal)
    side.coil(d, piv, sign, pal)
    side.arm(d, piv, sign, REACH, TIP_Y, pal, 12)
    side.rail(d, LEFT_TIP - 20, PIPE_Y, pal, length=780)
    dim_h(d, side.p(hub, 0)[0], side.p(piv, 0)[0], 1760, "230", pal, 22)
    dim_v(d, side.p(hub - TYRE_R, 0)[0] - 30, side.p(0, 0)[1], side.p(0, 300)[1], "300", pal, 22)
    dim_v(d, side.p(LEFT_TIP + 80, 0)[0], side.p(0, 0)[1], side.p(0, PIPE_TOP)[1], f"{PIPE_TOP:.0f}", pal, 22)
    txt(d, side.p(hub, TYRE_T / 2), "tyre 15–20 psi", 22, pal, pal["ink"], True, anchor="mm")
    txt(d, side.p(hub, TYRE_T + 48), "hub + 12 mm plate", 22, pal, bold=True, anchor="mb")
    txt(d, side.p(piv + SEAT_X, 24), "coil seat", 22, pal, pal["muted"], anchor="mt")
    txt(d, side.p(piv + 0.72 * REACH, 560), "top stop", 22, pal, pal["bronze"], True, anchor="mb")
    txt(d, side.p(piv + 330, 200), "bump", 22, pal, pal["straw"], True, anchor="mb")

    txt(d, (1880, 200), "WELDMENT ON THE PLATE", 28, pal, bold=True)
    lines = [
        "Trace the hub's four bolts from the dust shield and drill the 12 mm plate.",
        "Pivot posts: 50×50, pivot centreline 300 above the floor.",
        "Posts sit 230 inboard of the hub centre, on the plate.",
        "Top-stop finger leaves the post and ends in a pad on the arm at 27°.",
        "Coil seat is a 160 plate at the floor, under hole B.",
        "A short drop from the plate ties that seat back to the posts.",
        "Bump is urethane, under the arm, meeting it near 335 mm of travel.",
        "Then the tie pipe welds to both seats. Pivots end up 3402 apart.",
    ]
    yy = 260
    for i, sentence in enumerate(lines, 1):
        txt(d, (1880, yy), f"{i}", 24, pal, pal["accent"], True, mono=True)
        yy = wrap(d, 1940, yy, sentence, 24, pal, 48, 32)
        yy += 14

    txt(d, (1880, 1280), "TYRE AS A FOOT", 28, pal, bold=True)
    wrap(
        d, 1880, 1340,
        "Ø636 × 240 is the tyre drawn here, a 17–18 in wheel lying on its side. "
        "Fully flat, the end rocks. At 15–20 psi it grips and still carries the plate. "
        "The hub bearing can spin under the plate. The tie pipe and the other end stop the frame from turning. "
        "If that spin bothers you, tack one wheel nut to the plate. "
        "Unpin the outriggers, tip the rail 90°, and these two tyres roll it.",
        24, pal, 52, 34,
    )
    title_block(d, pal, "FR-WH1-102", "Wheel end", "3 / 4")
    return img


def blueprint_rail(pal):
    img, d = new_sheet(pal)
    frame(d, pal)
    txt(d, (80, 70), "RAIL, SLOT, AND TIE PIPE", 48, pal, bold=True)
    txt(d, (80, 130), "The grind pipe is the only one that has to be DOM. The tie pipe just holds the two ends apart.", 26, pal, pal["muted"])

    txt(d, (80, 210), "SECTION  ·  2 in SCH 80", 28, pal, bold=True)
    cx, cy, s = 420, 620, 8.0
    ro, ri = (D_OD / 2) * s, (D_ID / 2) * s
    d.ellipse((cx - ro, cy - ro, cx + ro, cy + ro), outline=pal["line"], width=8)
    d.ellipse((cx - ri, cy - ri, cx + ri, cy + ri), outline=pal["line"], width=3)
    dim_h(d, cx - ro, cx + ro, cy + ro + 50, "60.3 OD", pal, 22)
    dim_h(d, cx - ri, cx + ri, cy + ro + 110, f"{D_ID:.1f} ID", pal, 22)
    txt(d, (cx, cy - ro - 36), "wall 5.54", 26, pal, bold=True, anchor="mb")
    txt(d, (80, 980), f"Simply supported on the lugs, 2600 apart, 4 kN at centre: {STRESS:.0f} MPa. DOM, not plumbing pipe.", 24, pal)

    txt(d, (980, 210), "RIGHT LUG  ·  SLOT 21 × 120", 28, pal, bold=True)
    x0, y0 = 1100, 340
    d.rounded_rectangle((x0, y0, x0 + 860, y0 + 220), radius=8, outline=pal["line"], width=4)
    d.rounded_rectangle((x0 + 80, y0 + 70, x0 + 680, y0 + 150), radius=20, outline=pal["accent"], width=6)
    d.ellipse((x0 + 120, y0 + 78, x0 + 196, y0 + 142), fill=pal["paper"], outline=pal["line"], width=4)
    dim_h(d, x0 + 80, x0 + 680, y0 + 280, "120 slot", pal, 22)
    dim_v(d, x0 + 760, y0 + 70, y0 + 150, "21", pal, 22)
    txt(d, (x0 + 160, y0 + 40), "Ø20 pin", 22, pal, pal["accent"], True, anchor="mm")
    wrap(
        d, 980, 760,
        "The left pin is fixed in its lug. The right pin starts at the outer end of the slot. "
        "At rest the lugs are 2600 apart. When both arms are level they are about 100 mm closer, and the pipe has followed the left pin, so the right pin uses the full slot. "
        "A 120 slot with a 20 pin gives that 100 mm.",
        24, pal, 78, 34,
    )

    txt(d, (2100, 210), "TIE PIPE", 28, pal, bold=True)
    wrap(
        d, 2100, 270,
        "60.3 × 3.91 × 3100, sch 40. Welded to the two coil seats. "
        "It sees little of the landing. Its job is to keep the pivots 3402 apart and to stop one wheel spinning the frame. "
        "Ordinary pipe is fine here.",
        24, pal, 42, 34,
    )
    d.rounded_rectangle((2140, 560, 3200, 640), radius=16, fill=pal["band"], outline=pal["line"], width=4)
    dim_h(d, 2140, 3200, 700, "3100 between the seats", pal, 22)

    txt(d, (80, 1280), "TRANSPORT  ·  OUTRIGGERS OFF, TIPPED 90°", 28, pal, bold=True)
    ground(d, 80, 1600, 1900, pal)
    for cx in (480, 1180):
        d.ellipse((cx - 150, 1900 - 300, cx + 150, 1900), fill=pal["tyre"], outline=pal["line"], width=4)
        d.ellipse((cx - 90, 1900 - 240, cx + 90, 1900 - 60), outline=pal["steel"], width=3)
    d.rounded_rectangle((360, 1560, 1320, 1640), radius=10, fill=pal["band"], outline=pal["line"], width=4)
    txt(d, (840, 1520), "rail and levers lie at hub height", 22, pal, pal["muted"], anchor="mb")
    txt(d, (840, 1960), "one person at each tyre", 24, pal, bold=True, anchor="mt")
    wrap(
        d, 1700, 1360,
        "Pull the four outrigger pins. Tip toward the side the pipes are on. "
        "The tyres stand up in line and the hub bearings do the rolling. "
        "Two people, one at each end. Pin the outriggers back in before anyone rides: "
        "with them out, a small sideways push tips the rail.",
        26, pal, 54, 36,
    )
    title_block(d, pal, "FR-WH1-103", "Rail and tie", "4 / 4")
    return img


def panel(d, box, pal):
    d.rectangle(box, outline=pal["rule"], width=3)


def assembly_pages(pal):
    pages = []
    specs = [
        ("FR-WH1-201", "Junkyard, then the plates", "1 / 4",
         [("1  Junkyard", "Two matching wheels, two hub units with their bolts, two rear coils from one car. Leave the dampers. Measure the coils and keep them as a pair."),
          ("2  Plates", "Trace the four hub bolts. Drill 12 mm plate. Bolt it on with the wheel lying flat. The dust shield can stay in the joint.")]),
        ("FR-WH1-202", "End frames, then the tie", "2 / 4",
         [("3  End frames", "Weld the pivot posts, the top-stop finger, and the coil-seat drop onto each plate. Pivot centreline 300 above the floor, 230 inboard of the hub."),
          ("4  Tie", "Weld the sch 40 pipe between the two coil seats. Pivots 3402 apart when it is done. This pipe stops the frame spinning on the hub bearings.")]),
        ("FR-WH1-203", "Levers, then the coils", "3 / 4",
         [("5  Levers", "Two RHS 60×40×4 per side, 450 from pivot to lug. Drill A, B, and C at 165, 184, and 205. Bush the pivot with PU."),
          ("6  Coils", "Jack each lever down onto the bump side, set the coil on hole B, and let the arm rise onto the top stop. That rise is the 26 mm preload.")]),
        ("FR-WH1-204", "Rail and outriggers, then proof", "4 / 4",
         [("7  Rail", "Pin the left lug. Slide the right pin into the 21 × 120 slot, at the outer end while the arms are up. Pin both outriggers in."),
          ("8  Proof", "150 kg static at midspan, a straightedge on the pipe, then drops. Check the tyres do not walk. Nobody grinds it until that is done.")]),
    ]
    for dwg, title, sheet, steps in specs:
        img, d = new_sheet(pal)
        frame(d, pal)
        txt(d, (80, 70), "ASSEMBLY", 28, pal, pal["accent"], True)
        txt(d, (80, 114), title, 44, pal, bold=True)
        for i, (head, body) in enumerate(steps):
            top = 210 + i * 900
            panel(d, (80, top, W - 80, top + 840), pal)
            txt(d, (120, top + 28), head, 40, pal, bold=True)
            wrap(d, 120, top + 100, body, 32, pal, 62, 44)
            sketch_assembly(d, i + int(sheet[0]) * 2 - 1, (1680, top + 80, W - 140, top + 760), pal)
        title_block(d, pal, dwg, "Assembly", sheet, mass="≈ 145 kg")
        pages.append(img)
    return pages


def sketch_assembly(d, step, box, pal):
    x0, y0, x1, y1 = box
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2 + 30
    if step == 1:
        d.rounded_rectangle((cx - 280, cy - 40, cx + 280, cy + 160), radius=24, fill=pal["tyre"], outline=pal["line"], width=4)
        d.ellipse((cx - 70, cy + 20, cx + 70, cy + 120), outline=pal["steel"], width=4)
        d.ellipse((cx + 120, cy - 180, cx + 220, cy + 20), outline=pal["coil"], width=6)
        txt(d, (cx, y0 + 16), "wheel, hub, coil  ·  damper stays", 24, pal, pal["muted"], anchor="mt")
    elif step == 2:
        d.rounded_rectangle((cx - 260, cy + 20, cx + 260, cy + 180), radius=20, fill=pal["tyre"], outline=pal["line"], width=4)
        d.rectangle((cx - 180, cy - 40, cx + 180, cy + 20), fill=pal["band"], outline=pal["line"], width=4)
        for dx in (-90, -30, 30, 90):
            d.ellipse((cx + dx - 12, cy - 22, cx + dx + 12, cy + 2), outline=pal["accent"], width=3)
        txt(d, (cx, y0 + 16), "plate drilled to the hub bolts", 24, pal, pal["muted"], anchor="mt")
    elif step == 3:
        ground(d, x0 + 40, x1 - 40, cy + 180, pal)
        d.rounded_rectangle((cx - 240, cy + 40, cx + 40, cy + 180), radius=16, fill=pal["tyre"], outline=pal["line"], width=3)
        d.rectangle((cx - 40, cy - 160, cx + 20, cy + 50), outline=pal["line"], width=4)
        d.ellipse((cx - 28, cy - 20, cx + 8, cy + 16), outline=pal["accent"], width=4)
        line(d, (cx + 20, cy - 80), (cx + 220, cy - 80), pal["bronze"], 8)
        txt(d, (cx, y0 + 16), "post, stop finger, coil seat", 24, pal, pal["muted"], anchor="mt")
    elif step == 4:
        ground(d, x0 + 40, x1 - 40, cy + 180, pal)
        d.rounded_rectangle((x0 + 80, cy + 40, x0 + 280, cy + 180), radius=12, fill=pal["tyre"])
        d.rounded_rectangle((x1 - 280, cy + 40, x1 - 80, cy + 180), radius=12, fill=pal["tyre"])
        d.rounded_rectangle((x0 + 200, cy + 90, x1 - 200, cy + 140), radius=16, outline=pal["line"], width=4)
        txt(d, (cx, cy + 70), "tie", 22, pal, pal["accent"], True, anchor="mb")
        txt(d, (cx, y0 + 16), "pivots 3402 when the tie is in", 24, pal, pal["muted"], anchor="mt")
    elif step == 5:
        line(d, (x0 + 120, cy + 80), (x1 - 160, cy - 140), pal["steel"], 14)
        line(d, (x0 + 160, cy + 120), (x1 - 120, cy - 100), pal["steel"], 8)
        d.ellipse((x0 + 100, cy + 60, x0 + 150, cy + 110), outline=pal["accent"], width=4)
        for t, name in ((0.37, "A"), (0.45, "B"), (0.52, "C")):
            x = x0 + 120 + (x1 - x0 - 280) * t
            y = cy + 80 - 220 * t
            d.ellipse((x - 10, y - 10, x + 10, y + 10), outline=pal["accent"], width=3)
            txt(d, (x, y - 18), name, 22, pal, pal["accent"], True, anchor="mb")
        txt(d, (cx, y0 + 16), "hole B is the pop", 24, pal, pal["muted"], anchor="mt")
    elif step == 6:
        ground(d, x0 + 40, x1 - 40, cy + 180, pal)
        line(d, (x0 + 140, cy + 40), (x1 - 180, cy - 120), pal["steel"], 12)
        pts = []
        for i in range(16):
            t = i / 15
            px = x0 + 280 + 80 * t
            py = cy + 40 - 200 * t
            pts.append((px + (18 if i % 2 else -18), py))
        d.line(pts, fill=pal["coil"], width=5)
        txt(d, (cx, y0 + 16), "jack down, drop the coil, let it rise", 24, pal, pal["muted"], anchor="mt")
    elif step == 7:
        d.rounded_rectangle((x0 + 80, cy - 20, x1 - 80, cy + 24), radius=12, fill=pal["band"], outline=pal["line"], width=4)
        line(d, (x0 + 160, cy + 24), (x0 + 160, cy + 120), pal["accent"], 8)
        d.rounded_rectangle((x1 - 360, cy + 8, x1 - 120, cy + 48), radius=8, outline=pal["accent"], width=4)
        txt(d, (x0 + 160, cy + 140), "pin", 22, pal, pal["accent"], True, anchor="mt")
        txt(d, (x1 - 240, cy + 70), "slot", 22, pal, pal["accent"], True, anchor="mt")
        txt(d, (cx, y0 + 16), "left fixed  ·  right slides", 24, pal, pal["muted"], anchor="mt")
    else:
        d.rounded_rectangle((x0 + 70, cy - 16, x1 - 70, cy + 16), radius=10, fill=pal["band"], outline=pal["line"], width=4)
        d.rectangle((cx - 36, cy - 160, cx + 36, cy - 20), outline=pal["line"], width=3)
        txt(d, (cx, cy - 176), "150 kg", 28, pal, bold=True, anchor="mb")
        line(d, (x0 + 70, cy - 40), (x1 - 70, cy - 40), pal["accent"], 3)
        txt(d, (cx, cy + 48), "straightedge on the pipe", 24, pal, pal["accent"], True, anchor="mt")


def save_pdf(path, images):
    c = canvas.Canvas(str(path), pagesize=landscape(A3))
    c.setTitle("Wheel-Hub Rail")
    c.setAuthor("Bouncy Rail")
    pw, ph = landscape(A3)
    for img in images:
        tmp = path.with_suffix(".page.png")
        img.save(tmp, "PNG")
        c.drawImage(str(tmp), 0, 0, pw, ph, preserveAspectRatio=True, anchor="c")
        c.showPage()
        tmp.unlink()
    c.save()


def save_svg():
    s = 0.22
    ox, gy = 70, 560

    def xy(x, y):
        return ox + (x + 2300) * s, gy - y * s

    def pair(x, y):
        a, b = xy(x, y)
        return f"{a:.1f}", f"{b:.1f}"

    tyres = []
    arms = []
    coils = []
    for piv, hub, sign in ((-PIV, -HUB, 1), (PIV, HUB, -1)):
        x1, y1 = xy(hub - TYRE_R, TYRE_T)
        x2, y2 = xy(hub + TYRE_R, 0)
        tyres.append(
            f'<rect x="{x1:.1f}" y="{y1:.1f}" width="{x2 - x1:.1f}" height="{y2 - y1:.1f}" rx="8" fill="#2a2e32" stroke="#111"/>'
        )
        a = pair(piv, 300)
        b = pair(piv + sign * REACH, TIP_Y)
        arms.append(f'<line x1="{a[0]}" y1="{a[1]}" x2="{b[0]}" y2="{b[1]}" stroke="#24303a" stroke-width="6"/>')
        seat = xy(piv + sign * SEAT_X, SEAT_Y)
        top = xy(piv + sign * SEAT_X, 300 + PERCH * math.sin(TH) - 15)
        coils.append(
            f'<line x1="{seat[0]:.1f}" y1="{seat[1]:.1f}" x2="{top[0]:.1f}" y2="{top[1]:.1f}" stroke="#2c5a9a" stroke-width="4"/>'
        )
    rail = xy(LEFT_TIP - 20, PIPE_Y + PIPE_R), xy(LEFT_TIP - 20 + RAIL_LEN, PIPE_Y - PIPE_R)
    tie = xy(-TIE_LEN / 2, 58), xy(TIE_LEN / 2, 4)
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="1680" height="900" viewBox="0 0 1680 900">
<rect width="1680" height="900" fill="#fff"/>
<rect x="16" y="16" width="1648" height="868" fill="none" stroke="#111" stroke-width="2"/>
<text x="40" y="54" font-family="Arial, sans-serif" font-size="28" font-weight="700">WHEEL-HUB RAIL</text>
<text x="40" y="84" font-family="Consolas, monospace" font-size="16">SIDE ELEVATION · flat wheels · levers at 27° · to scale · FR-WH1</text>
<text x="40" y="114" font-family="Arial, sans-serif" font-size="16">pivots 3402 · hubs 3862 · lugs 2600 · rail 2640 · rail top {PIPE_TOP:.0f} · sch 80 DOM · slot 100 mm</text>
<text x="40" y="144" font-family="Arial, sans-serif" font-size="16">Hole B · 10.0 N/mm at the rail · travel {TRAVEL:.0f} mm · pop ≈ {POP:.0f} cm · mass ≈ 145 kg · outriggers pinned to ride</text>
<line x1="40" y1="{gy}" x2="1600" y2="{gy}" stroke="#333"/>
{''.join(tyres)}
<rect x="{tie[0][0]:.1f}" y="{tie[0][1]:.1f}" width="{tie[1][0] - tie[0][0]:.1f}" height="{tie[1][1] - tie[0][1]:.1f}" fill="none" stroke="#24303a"/>
{''.join(arms)}
{''.join(coils)}
<rect x="{rail[0][0]:.1f}" y="{rail[0][1]:.1f}" width="{rail[1][0] - rail[0][0]:.1f}" height="{rail[1][1] - rail[0][1]:.1f}" fill="#e7ebef" stroke="#111"/>
<text x="40" y="860" font-family="Arial" font-size="15">Left lug pinned. Right lug slides. Outrigger 1200 at each coil seat. Proof at 150 kg before anyone grinds it.</text>
</svg>
'''
    (OUT / "side-elevation.svg").write_text(svg, encoding="utf-8")


def add(tris, a, b, c):
    tris.append((a, b, c))


def cyl_y(tris, cx, cz, r, y0, y1, n=28):
    ring = []
    for i in range(n):
        a = 2 * math.pi * i / n
        ring.append((cx + r * math.cos(a), cz + r * math.sin(a)))
    top = (cx, y1, cz)
    bot = (cx, y0, cz)
    for i in range(n):
        x0, z0 = ring[i]
        x1, z1 = ring[(i + 1) % n]
        add(tris, (x0, y0, z0), (x0, y1, z0), (x1, y1, z1))
        add(tris, (x0, y0, z0), (x1, y1, z1), (x1, y0, z1))
        add(tris, top, (x1, y1, z1), (x0, y1, z0))
        add(tris, bot, (x0, y0, z0), (x1, y0, z1))


def tube_x(tris, x0, x1, y, z, ro, ri, n=24):
    for i in range(n):
        a0 = 2 * math.pi * i / n
        a1 = 2 * math.pi * (i + 1) / n
        c0, s0, c1, s1 = math.cos(a0), math.sin(a0), math.cos(a1), math.sin(a1)
        o0 = (x0, y + ro * c0, z + ro * s0)
        o1 = (x0, y + ro * c1, z + ro * s1)
        o2 = (x1, y + ro * c1, z + ro * s1)
        o3 = (x1, y + ro * c0, z + ro * s0)
        i0 = (x0, y + ri * c0, z + ri * s0)
        i1 = (x0, y + ri * c1, z + ri * s1)
        i2 = (x1, y + ri * c1, z + ri * s1)
        i3 = (x1, y + ri * c0, z + ri * s0)
        add(tris, o0, o1, o2)
        add(tris, o0, o2, o3)
        add(tris, i0, i2, i1)
        add(tris, i0, i3, i2)
        add(tris, o0, i0, i1)
        add(tris, o0, i1, o1)
        add(tris, o3, o2, i2)
        add(tris, o3, i2, i3)


def box(tris, p, q, yu, zu):
    p = tuple(p)
    q = tuple(q)
    d = [q[i] - p[i] for i in range(3)]
    length = math.sqrt(sum(v * v for v in d)) or 1
    x = [v / length for v in d]
    up = (0, 1, 0) if abs(x[1]) < 0.85 else (0, 0, 1)
    z = [
        x[1] * up[2] - x[2] * up[1],
        x[2] * up[0] - x[0] * up[2],
        x[0] * up[1] - x[1] * up[0],
    ]
    zn = math.sqrt(sum(v * v for v in z)) or 1
    z = [v / zn * zu for v in z]
    y = [
        z[1] * x[2] - z[2] * x[1],
        z[2] * x[0] - z[0] * x[2],
        z[0] * x[1] - z[1] * x[0],
    ]
    yn = math.sqrt(sum(v * v for v in y)) or 1
    y = [v / yn * yu for v in y]
    corners = []
    for sx in (0, 1):
        base = [p[i] + d[i] * sx for i in range(3)]
        for sy in (-1, 1):
            for sz in (-1, 1):
                corners.append(tuple(base[i] + y[i] * sy + z[i] * sz for i in range(3)))
    faces = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    for a, b, c, e in faces:
        add(tris, corners[a], corners[b], corners[c])
        add(tris, corners[a], corners[c], corners[e])


def helix(tris, x, z, y0, y1, radius, wire, turns=6, n=10):
    steps = turns * n
    rings = []
    for i in range(steps + 1):
        t = i / steps
        ang = t * turns * 2 * math.pi
        rings.append((x + radius * math.cos(ang), y0 + (y1 - y0) * t, z + radius * math.sin(ang), ang))
    for i in range(steps):
        x0, y_a, z0, a0 = rings[i]
        x1, y_b, z1, a1 = rings[i + 1]
        for k in range(8):
            b0 = 2 * math.pi * k / 8
            b1 = 2 * math.pi * (k + 1) / 8

            def pt(cx, cy, cz, ang, b):
                return (
                    cx + wire * math.cos(b) * math.cos(ang),
                    cy + wire * math.sin(b),
                    cz + wire * math.cos(b) * math.sin(ang),
                )

            add(tris, pt(x0, y_a, z0, a0, b0), pt(x1, y_b, z1, a1, b0), pt(x1, y_b, z1, a1, b1))
            add(tris, pt(x0, y_a, z0, a0, b0), pt(x1, y_b, z1, a1, b1), pt(x0, y_a, z0, a0, b1))


def write_stl(path, tris, name):
    raw = name.encode("ascii", "replace")[:80]
    with path.open("wb") as f:
        f.write(raw.ljust(80, b" "))
        f.write(struct.pack("<I", len(tris)))
        for a, b, c in tris:
            ux, uy, uz = b[0] - a[0], b[1] - a[1], b[2] - a[2]
            vx, vy, vz = c[0] - a[0], c[1] - a[1], c[2] - a[2]
            nx, ny, nz = uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx
            mag = math.sqrt(nx * nx + ny * ny + nz * nz) or 1
            f.write(struct.pack("<12fH", nx / mag, ny / mag, nz / mag, *a, *b, *c, 0))


def scale_tris(tris, k):
    return [tuple(tuple(c * k for c in p) for p in tri) for tri in tris]


def place(tris, origin, mirror=1):
    ox, oy, oz = origin
    return [tuple((ox + mirror * p[0], oy + p[1], oz + p[2]) for p in tri) for tri in tris]


def stl_pack():
    folder = OUT / "_stl"
    folder.mkdir(exist_ok=True)
    rail, tie, lever, plate, hub, coil, wheel, outrigger, bump, stop = (
        [] for _ in range(10)
    )
    tube_x(rail, -RAIL_LEN / 2, RAIL_LEN / 2, 0, 0, PIPE_R, D_ID / 2)
    tube_x(tie, -TIE_LEN / 2, TIE_LEN / 2, 0, 0, 30.15, 26.24)
    box(lever, (0, 0, -100), (REACH, RISE, -16), 30, 20)
    box(lever, (0, 0, 100), (REACH, RISE, 16), 30, 20)
    box(plate, (-140, 0, 0), (140, 0, 0), 6, 110)
    cyl_y(hub, 0, 0, 80, 0, 40, 24)
    helix(coil, 0, 0, 0, 308, 55, 11, 6, 8)
    cyl_y(wheel, 0, 0, TYRE_R, 0, TYRE_T, 36)
    box(outrigger, (0, 40, -600), (0, 40, 600), 40, 20)
    box(bump, (0, 60, 0), (0, 180, 0), 30, 40)
    contact = 0.72 * REACH
    pad_y = 0.72 * RISE + 30
    box(stop, (0, 230, 0), (contact, 230, 0), 8, 16)
    box(stop, (contact, pad_y, 0), (contact, 230, 0), 14, 16)
    files = {
        "01_rail_60.3x5.54x2640_x1.stl": rail,
        "02_tie_pipe_60.3x3.91x3100_x1.stl": tie,
        "03_lever_aframe_x2.stl": lever,
        "04_knuckle_plate_x2.stl": plate,
        "05_hub_bearing_x2.stl": hub,
        "06_coil_dummy_x2.stl": coil,
        "07_wheel_disc_x2.stl": wheel,
        "08_outrigger_1200_x2.stl": outrigger,
        "09_bump_stop_x2.stl": bump,
        "10_top_stop_x2.stl": stop,
    }
    assembly = place(rail, (0, PIPE_Y, 0))
    assembly += place(tie, (0, 30, 0))
    for piv, hub_x, sign in ((-PIV, -HUB, 1), (PIV, HUB, -1)):
        assembly += place(wheel, (hub_x, 0, 0))
        assembly += place(plate, (hub_x, 246, 0))
        assembly += place(hub, (hub_x, 252, 0))
        assembly += place(lever, (piv, 300, 0), sign)
        assembly += place(stop, (piv, 300, 0), sign)
        assembly += place(coil, (piv + sign * SEAT_X, SEAT_Y, 0))
        assembly += place(outrigger, (piv + sign * SEAT_X, 0, 0))
        assembly += place(bump, (piv + sign * 330, 0, 0))
    files["00_assembly_1to1_reference.stl"] = assembly
    files["00_model_1to10.stl"] = scale_tris(assembly, 0.1)
    readme = f"""Wheel-Hub Rail  FR-WH1
STL pack. Units are millimetres.

The 1:1 files are the real sizes. The rail is 2640 mm long and will not fit a printer.
Print 00_model_1to10.stl. It is one tenth of the rail, about 450 mm across the tyres.

01_rail is sch 80 DOM, 60.3 × 5.54 × 2640. That is the grind surface.
02_tie_pipe is sch 40, 60.3 × 3.91 × 3100, between the coil seats.
03_lever is the A-frame, 450 mm pivot to tip. Drill holes at 165, 184, and 205. Ride hole B.
The wheels, hubs, and coils are stand-ins for the donor parts.
08_outrigger is 1200 mm. Pin both in before anyone rides.
Left lug is fixed. Right lug slides about 100 mm.
Pop about {POP:.0f} cm. Mass about 145 kg.
Proof-test at 150 kg before anyone grinds it.
"""
    pack = OUT / "stl-pack.zip"
    with zipfile.ZipFile(pack, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("Wheel-Hub-Rail_STL/README.txt", readme)
        for name, tris in files.items():
            path = folder / name
            write_stl(path, tris, name)
            z.write(path, f"Wheel-Hub-Rail_STL/{name}")
            path.unlink()
    folder.rmdir()


def main():
    assert 334 < TRAVEL < 337, TRAVEL
    assert 9.9 < RATE < 10.2, RATE
    assert 36 < POP < 38, POP
    assert 216 < STRESS < 219, STRESS
    assert abs(PIPE_TOP - 584) < 1, PIPE_TOP
    assert abs((RIGHT_TIP - LEFT_TIP) - 2600) < 1
    OUT.mkdir(exist_ok=True)
    drawing = draw_ga(WHITE)
    drawing.save(OUT / "drawing.png", "PNG")
    parts = draw_parts(WHITE)
    parts.save(OUT / "parts.png", "PNG")
    sheets = [
        draw_ga(BLUE, "FR-WH1-100", "1 / 4"),
        blueprint_lever(BLUE),
        blueprint_end(BLUE),
        blueprint_rail(BLUE),
    ]
    for i, sheet in enumerate(sheets, 1):
        sheet.save(OUT / f"blueprint-sheet-{i}.png", "PNG")
    save_pdf(OUT / "blueprints.pdf", sheets)
    steps = assembly_pages(WHITE)
    for i, sheet in enumerate(steps, 1):
        sheet.save(OUT / f"assembly-step-{i}.png", "PNG")
    save_pdf(OUT / "assembly-steps.pdf", steps)
    save_svg()
    stl_pack()
    print(f"travel {TRAVEL:.1f} mm  rate {RATE:.2f}  pop {POP:.1f} cm  stress {STRESS:.1f} MPa  top {PIPE_TOP:.1f}")
    print("wrote wheel-hub shop set", OUT)


if __name__ == "__main__":
    main()
