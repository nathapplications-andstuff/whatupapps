# Shop set for Wishbone Wheel-Hub, same documents the other rails carry:
# drawing, parts sheet, four blueprint sheets, assembly sheets, elevation, STL pack.
# Numbers are the factory-eye case in wishbone-calc.js (82 kg, 4 kN, 30 N/mm, sch 40).

import math
import struct
import zipfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont
from reportlab.lib.pagesizes import A3, landscape
from reportlab.pdfgen import canvas

OUT = Path(__file__).resolve().parent
W, H = 3360, 2376

ARM = 430.0
TH = math.radians(27.0)
REACH = ARM * math.cos(TH)
RISE = ARM * math.sin(TH)
TIP_Y = 225.0 + RISE
PIPE_Y = TIP_Y + 36.0
PIPE_R = 30.15
PIPE_TOP = PIPE_Y + PIPE_R
LEFT_K, RIGHT_K = 500.0, 2500.0
LEFT_PIV = LEFT_K - REACH
RIGHT_PIV = RIGHT_K + REACH
EYE_X = 0.65 * REACH
EYE_Y = 225.0 + 0.65 * RISE
POST_X = -40.0
POST_TOP = 480.0
CONTACT_X = 0.5 * REACH
CONTACT_Y = 225.0 + 0.5 * RISE
TRAVEL = 117.79
TH_L = math.radians(10.37)
REACH_L = ARM * math.cos(TH_L)
TIP_Y_L = 225.0 + ARM * math.sin(TH_L)
PIPE_Y_L = TIP_Y_L + 36.0
SHIFT_L = (LEFT_PIV + REACH_L) - LEFT_K

FONT = r"C:\Windows\Fonts\ARIALN.TTF"
FONTB = r"C:\Windows\Fonts\ARIALNB.TTF"
MONO = r"C:\Windows\Fonts\consola.ttf"


def font(size, bold=False, mono=False):
    return ImageFont.truetype(MONO if mono else (FONTB if bold else FONT), size)


WHITE = dict(
    bg=(255, 255, 255), ink=(18, 22, 26), muted=(70, 78, 86), line=(18, 22, 26),
    steel=(70, 78, 86), tyre=(42, 46, 50), coil=(32, 74, 148), bronze=(154, 104, 64),
    accent=(176, 72, 22), hatch=(120, 128, 136), paper=(255, 255, 255),
    band=(245, 247, 248), rule=(190, 198, 204),
)
BLUE = dict(
    bg=(16, 58, 112), ink=(236, 243, 248), muted=(176, 198, 216), line=(214, 228, 240),
    steel=(206, 218, 228), tyre=(8, 24, 52), coil=(150, 198, 230), bronze=(232, 196, 140),
    accent=(245, 208, 96), hatch=(150, 180, 206), paper=(16, 58, 112),
    band=(12, 46, 92), rule=(70, 110, 150),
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
    return y + len(lines) * leading


def line(d, a, b, fill, width=4):
    d.line((a, b), fill=fill, width=width)


def poly(d, pts, fill, outline, width=4):
    d.polygon(pts, fill=fill, outline=outline)
    if width > 1:
        d.line(pts + [pts[0]], fill=outline, width=width)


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


def title_block(d, pal, drawing, title, sheet, mass="≈ 92 kg"):
    x, y, w, h = W - 980, H - 250, 910, 180
    d.rectangle((x, y, x + w, y + h), outline=pal["line"], width=3)
    d.line((x, y + 70, x + w, y + 70), fill=pal["line"], width=2)
    d.line((x + 560, y, x + 560, y + h), fill=pal["line"], width=2)
    txt(d, (x + 24, y + 18), "WISHBONE WHEEL-HUB", 28, pal, bold=True)
    txt(d, (x + 24, y + 86), title, 32, pal, bold=True)
    txt(d, (x + 24, y + 132), drawing, 24, pal, pal["muted"], mono=True)
    txt(d, (x + 584, y + 16), "Flex Rail  ·  FR-WH2", 22, pal, pal["muted"])
    txt(d, (x + 584, y + 52), "Rev A  ·  2026-11-03", 22, pal, pal["muted"], mono=True)
    txt(d, (x + 584, y + 92), f"Sheet {sheet}   ·   mm", 22, pal, pal["muted"], mono=True)
    txt(d, (x + 584, y + 132), f"Mass {mass}", 26, pal, bold=True)


def balloon(d, x, y, n, pal):
    r = 22
    d.ellipse((x - r, y - r, x + r, y + r), outline=pal["accent"], width=3, fill=pal["paper"])
    txt(d, (x, y), str(n), 22, pal, pal["accent"], True, anchor="mm")


class Side:
    def __init__(self, ox, ground_y, scale):
        self.ox, self.gy, self.s = ox, ground_y, scale

    def p(self, x, y):
        return (self.ox + x * self.s, self.gy - y * self.s)

    def coil(self, d, x, y0, y1, pal, width=4):
        n = 7
        pts = [self.p(x, y0)]
        for i in range(1, n * 2):
            t = i / (n * 2)
            yy = y0 + (y1 - y0) * t
            xx = x + (18 if i % 2 else -18)
            pts.append(self.p(xx, yy))
        pts.append(self.p(x, y1))
        d.line(pts, fill=pal["coil"], width=width, joint="curve")

    def wheel(self, d, cx, pal):
        a = self.p(cx - 315, 225)
        b = self.p(cx + 315, 0)
        d.rectangle((a[0], a[1], b[0], b[1]), fill=pal["tyre"], outline=pal["line"], width=3)
        rim = self.p(cx - 180, 225)
        rim2 = self.p(cx + 180, 200)
        d.rectangle((rim[0], rim[1], rim2[0], rim2[1]), outline=pal["steel"], width=2)

    def arm(self, d, piv, sign, reach, tip_y, pal, width=8, fill=None):
        line(d, self.p(piv, 225), self.p(piv + sign * reach, tip_y), fill or pal["steel"], width)

    def upper(self, d, piv, sign, pal, width=7):
        foot = self.p(piv + sign * CONTACT_X, 225)
        top = self.p(piv + sign * CONTACT_X, CONTACT_Y)
        d.line((foot, top), fill=pal["bronze"], width=width)

    def knuckle(self, d, x, pipe_y, pal):
        a = self.p(x - 40, pipe_y + 55)
        b = self.p(x + 40, pipe_y - 55)
        d.rectangle((min(a[0], b[0]), min(a[1], b[1]), max(a[0], b[0]), max(a[1], b[1])), outline=pal["line"], width=3)

    def pipe(self, d, x0, x1, pipe_y, pal, dashed=False):
        a = self.p(x0, pipe_y + PIPE_R)
        b = self.p(x1, pipe_y - PIPE_R)
        box = (min(a[0], b[0]), min(a[1], b[1]), max(a[0], b[0]), max(a[1], b[1]))
        if dashed:
            d.rounded_rectangle(box, radius=8, outline=pal["coil"], width=3)
        else:
            d.rounded_rectangle(box, radius=8, fill=pal["band"], outline=pal["line"], width=4)

    def assembly(self, d, pal, loaded=True):
        self.wheel(d, LEFT_PIV + 125, pal)
        self.wheel(d, RIGHT_PIV - 125, pal)
        self.pipe(d, 0, 3000, PIPE_Y, pal)
        for piv, sign in ((LEFT_PIV, 1), (RIGHT_PIV, -1)):
            self.arm(d, piv, sign, REACH, TIP_Y, pal)
            self.upper(d, piv, sign, pal)
            self.coil(d, piv + sign * EYE_X, 225, EYE_Y, pal)
            kx = piv + sign * REACH
            self.knuckle(d, kx, PIPE_Y, pal)
        bolt = self.p(LEFT_K, PIPE_Y)
        line(d, (bolt[0], bolt[1] - 36), (bolt[0], bolt[1] + 36), pal["accent"], 6)
        if loaded:
            self.pipe(d, SHIFT_L, 3000 + SHIFT_L, PIPE_Y_L, pal, dashed=True)
            for piv, sign in ((LEFT_PIV, 1), (RIGHT_PIV, -1)):
                self.arm(d, piv, sign, REACH_L, TIP_Y_L, pal, 3, pal["coil"])


def end_view(d, cx, gy, s, pal):
    """Looking along the pipe. The stop is a bar across both legs of the A."""
    def p(z, y):
        return (cx + z * s, gy - y * s)

    a, b = p(-315, 225), p(315, 0)
    d.ellipse((min(a[0], b[0]), min(a[1], b[1]), max(a[0], b[0]), max(a[1], b[1])), fill=pal["tyre"], outline=pal["line"], width=3)
    rim = [p(-150, 200), p(150, 50)]
    d.ellipse((min(rim[0][0], rim[1][0]), min(rim[0][1], rim[1][1]), max(rim[0][0], rim[1][0]), max(rim[0][1], rim[1][1])), outline=pal["steel"], width=3)
    for z in (-130, 130):
        c = p(z, 225)
        d.ellipse((c[0] - 14, c[1] - 14, c[0] + 14, c[1] + 14), outline=pal["accent"], width=4)
        line(d, p(z, 225), p(0, TIP_Y), pal["steel"], 6)
    line(d, p(-90, CONTACT_Y), p(90, CONTACT_Y), pal["bronze"], 8)
    line(d, p(0, 225), p(0, CONTACT_Y), pal["bronze"], 5)
    line(d, p(0, TIP_Y), p(0, PIPE_Y), pal["steel"], 6)
    c = p(0, PIPE_Y)
    r = max(8, PIPE_R * s)
    d.ellipse((c[0] - r, c[1] - r, c[0] + r, c[1] + r), fill=pal["band"], outline=pal["line"], width=4)
    spring = [p(0, 225)]
    for i in range(1, 13):
        spring.append(p(22 if i % 2 else -22, 225 + (EYE_Y - 225) * i / 13))
    spring.append(p(0, EYE_Y))
    d.line(spring, fill=pal["coil"], width=4)
    seat = p(0, 225)
    d.ellipse((seat[0] - 26, seat[1] - 8, seat[0] + 26, seat[1] + 8), outline=pal["accent"], width=4)


def bore_detail(d, box, pal, scale=4.2):
    x0, y0, x1, y1 = box
    d.rectangle(box, outline=pal["rule"], width=2)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2 + 10
    bore, pipe, wall = 80 * scale, 60.3 * scale, 3.91 * scale
    d.rounded_rectangle((cx - 150, cy - bore / 2 - 36, cx + 150, cy + bore / 2 + 36), radius=8, outline=pal["line"], width=3)
    d.ellipse((cx - bore / 2, cy - bore / 2, cx + bore / 2, cy + bore / 2), outline=pal["bronze"], width=8)
    d.ellipse((cx - pipe / 2, cy - pipe / 2, cx + pipe / 2, cy + pipe / 2), outline=pal["line"], width=max(3, int(wall)))
    d.ellipse((cx - pipe / 2 + wall, cy - pipe / 2 + wall, cx + pipe / 2 - wall, cy + pipe / 2 - wall), outline=pal["line"], width=2)
    txt(d, (x0 + 24, y0 + 16), "PIPE IN THE BORE  ·  example bore 80 mm", 26, pal, bold=True)
    txt(d, (x0 + 24, y0 + 52), "Sleeve wall = (bore − 60.3) / 2 = 9.85 mm. Split it, and pinch it with a bolt.", 22, pal, pal["muted"])
    dim_h(d, cx - pipe / 2, cx + pipe / 2, cy + bore / 2 + 70, "60.3", pal, 22)
    dim_h(d, cx - bore / 2, cx + bore / 2, cy + bore / 2 + 120, "80 bore", pal, 22)


def notes_block(d, x, y, pal, width_chars=108):
    txt(d, (x, y), "NOTES", 28, pal, bold=True)
    items = [
        "1  Units mm. Solid = rest. Dashed = factory eye at 4 kN.",
        "2  Factory eye, 65% of the 430 mm arm, 27° at rest. Travel 118 mm. Pop ≈ 14 cm.",
        "3  The 41% hole is an energy-model option (≈ 37 cm). That stroke puts the knuckle into the mag. Leave the factory eye.",
        "4  The hub bearing stays in the pile. Each mag lies flat and is the height.",
        "5  The 2 in pipe, 60.3 mm, passes the knuckle bore. A split sleeve is the one custom piece.",
        "6  Cross-bolt the left sleeve to the pipe. The right bore slides about 110 mm.",
        "7  Drain the shock. Leave the 3 mm hole open. The body stays as the coil support. Catch the oil.",
        "8  Press the bush rubber out. Soft solder will not hold a landing. No welds on the pipe.",
        "9  Proof: 150 kg static, a straightedge, then drops. Same 4 kN case as the Wheel-Hub Rail.",
        "10 Jack the arm down before you unbolt the stop bracket. Preload is about 26 mm.",
    ]
    yy = y + 40
    for item in items:
        yy = wrap(d, x, yy, item, 22, pal, width_chars, 30, pal["ink"])
        yy += 4
    return yy


def bom(d, x, y, pal):
    txt(d, (x, y), "PARTS", 28, pal, bold=True)
    rows = [
        ("1", "Mag + tyre", "2", "flat base, 15–20 psi"),
        ("2", "Knuckle", "2", "bore takes the pipe"),
        ("3", "Lower arm", "2", "rubber pressed out"),
        ("4", "Stop bracket", "2", "bar across both legs"),
        ("5", "Shock body", "2", "oil drained"),
        ("6", "Coil", "2", "20–40 N/mm"),
        ("7", "Bush brackets", "set", "sawn off the subframe"),
        ("8", "Split sleeve", "2", "custom, to the bore"),
        ("9", "Rail, 2 in × 3000", "1", "sch 40 is 16 kg"),
    ]
    yy = y + 44
    txt(d, (x, yy), "#", 20, pal, pal["muted"], mono=True)
    txt(d, (x + 50, yy), "PART", 20, pal, pal["muted"], mono=True)
    txt(d, (x + 280, yy), "QTY", 20, pal, pal["muted"], mono=True)
    txt(d, (x + 380, yy), "NOTE", 20, pal, pal["muted"], mono=True)
    yy += 32
    line(d, (x, yy), (x + 760, yy), pal["rule"], 2)
    for n, name, qty, note in rows:
        yy += 8
        txt(d, (x, yy), n, 22, pal, mono=True)
        txt(d, (x + 50, yy), name, 22, pal, bold=True)
        txt(d, (x + 280, yy), qty, 22, pal, mono=True)
        txt(d, (x + 380, yy), note, 22, pal, pal["muted"])
        yy += 30
    yy += 8
    line(d, (x, yy), (x + 760, yy), pal["rule"], 2)
    txt(d, (x, yy + 12), "Assembled, sch 40 pipe", 22, pal, pal["muted"])
    txt(d, (x + 620, yy + 12), "≈ 92 kg", 26, pal, bold=True)
    return yy + 50


def design_data(d, x, y, pal):
    txt(d, (x, y), "DESIGN DATA", 28, pal, bold=True)
    rows = [
        ("Rider / landing", "82 kg  ·  4.0 kN"),
        ("Eye on the arm", "factory  ·  65%"),
        ("Arm, sleeve to pin", "430 mm at 27°"),
        ("Rate at the rail", "25.4 N/mm"),
        ("Travel at 4 kN", "118 mm"),
        ("Energy / pop", "295 J  ·  ≈ 14 cm"),
        ("Knuckle centres", "2000 mm"),
        ("Overhang, each end", "500 mm"),
        ("Pipe", "60.3 × 3.91 × 3000"),
        ("Stress, sch 40 / 80", "218 / 167 MPa"),
        ("Welds on the pipe", "0"),
        ("Rail top at rest", "486 mm"),
        ("Eye above the mag", "127 mm"),
        ("Right-hand slide", "about 110 mm"),
    ]
    yy = y + 46
    for name, value in rows:
        txt(d, (x, yy), name, 22, pal, pal["muted"])
        txt(d, (x + 360, yy), value, 22, pal, bold=True, mono=True)
        yy += 32
    return yy


def draw_ga(pal, drawing="FR-WH2-001", sheet="1 / 1"):
    img, d = new_sheet(pal)
    frame(d, pal)
    txt(d, (80, 70), "WISHBONE WHEEL-HUB", 54, pal, bold=True)
    txt(d, (80, 132), "General arrangement  ·  factory shock eye  ·  pipe through the knuckle bore  ·  shock drained", 26, pal, pal["muted"])
    txt(d, (80, 188), "SIDE ELEVATION", 28, pal, bold=True)
    txt(d, (330, 192), "to scale with the plan  ·  solid = rest  ·  dashed = 4 kN", 22, pal, pal["muted"])

    side = Side(150, 860, 0.68)
    ground(d, 80, 2280, 860, pal)
    side.assembly(d, pal)
    dim_h(d, side.p(0, 0)[0], side.p(3000, 0)[0], 250, "pipe 3000", pal)
    dim_h(d, side.p(LEFT_K, 0)[0], side.p(RIGHT_K, 0)[0], 310, "knuckles 2000", pal)
    dim_h(d, side.p(0, 0)[0], side.p(LEFT_K, 0)[0], 370, "500", pal)
    dim_h(d, side.p(RIGHT_K, 0)[0], side.p(3000, 0)[0], 370, "500", pal)
    dim_v(d, 80, side.p(0, 0)[1], side.p(0, 225)[1], "225 mag", pal, 22)
    dim_v(d, 2220, side.p(0, 0)[1], side.p(0, PIPE_TOP)[1], "486 rail top", pal, 22)
    txt(d, side.p(1500, PIPE_TOP + 70), "2 in through the bores", 24, pal, bold=True, anchor="mm")
    txt(d, side.p(LEFT_K, PIPE_Y + 90), "bolt", 22, pal, pal["accent"], True, anchor="mt")
    txt(d, side.p(RIGHT_K, PIPE_Y + 90), "slides", 22, pal, pal["accent"], True, anchor="mt")
    txt(d, side.p(LEFT_PIV + 40, 160), "mag", 22, pal, pal["ink"], True, anchor="mm")
    txt(d, side.p(1100, PIPE_Y_L - 28), "4 kN", 20, pal, pal["coil"], True, anchor="mm")
    txt(d, side.p(LEFT_PIV + CONTACT_X, CONTACT_Y + 48), "stop", 22, pal, pal["bronze"], True, anchor="mb")
    for x, y, n in (
        (LEFT_PIV + 125, 80, 1),
        (LEFT_K, PIPE_Y, 2),
        (LEFT_PIV + REACH * 0.45, 300, 3),
        (LEFT_PIV + CONTACT_X - 20, CONTACT_Y + 50, 4),
        (LEFT_PIV + EYE_X, 280, 6),
        (1500, PIPE_Y, 9),
    ):
        balloon(d, *side.p(x, y), n, pal)

    txt(d, (80, 900), "PLAN  ·  looking down  ·  same length scale", 28, pal, bold=True)
    plan = Side(150, 1180, 0.68)
    for cx in (LEFT_PIV + 125, RIGHT_PIV - 125):
        c = plan.p(cx, 0)
        r = 315 * 0.42
        d.ellipse((c[0] - r, 1040 - r * 0.72, c[0] + r, 1040 + r * 0.72), fill=pal["tyre"], outline=pal["line"], width=3)
    pa, pb = plan.p(0, 0), plan.p(3000, 0)
    d.rounded_rectangle((pa[0], 1028, pb[0], 1052), radius=8, fill=pal["band"], outline=pal["line"], width=3)
    for piv, sign in ((LEFT_PIV, 1), (RIGHT_PIV, -1)):
        tip = plan.p(piv + sign * REACH, 0)
        for z, yy in ((-130, 990), (130, 1090)):
            bush = (plan.p(piv, 0)[0], yy)
            line(d, bush, (tip[0], 1040), pal["steel"], 4)
            d.ellipse((bush[0] - 8, bush[1] - 8, bush[0] + 8, bush[1] + 8), outline=pal["accent"], width=3)
        mid_x = (plan.p(piv, 0)[0] + tip[0]) / 2
        line(d, (mid_x, 1015), (mid_x, 1065), pal["bronze"], 6)
    txt(d, (plan.p(LEFT_PIV, 0)[0], 1148), "bushes 260 apart", 22, pal, pal["muted"], anchor="mt")

    txt(d, (2420, 188), "END VIEW  ·  along the pipe, at rest", 26, pal, bold=True)
    end_view(d, 2860, 820, 0.95, pal)
    dim_h(d, 2860 - 130 * 0.95, 2860 + 130 * 0.95, 860, "260", pal, 22)
    txt(d, (2860, 300), "corners and the coil foot on the mag", 22, pal, pal["muted"], anchor="mm")

    bore_detail(d, (2420, 920, 3280, 1280), pal, 3.2)
    design_data(d, 2420, 1320, pal)
    bom(d, 80, notes_block(d, 80, 1310, pal) + 24, pal)
    title_block(d, pal, drawing, "General arrangement", sheet)
    return img


def draw_parts(pal):
    img, d = new_sheet(pal)
    frame(d, pal)
    txt(d, (80, 70), "WISHBONE WHEEL-HUB  ·  PARTS AND MATERIALS", 48, pal, bold=True)
    txt(d, (80, 130), "Scrapyard corner, both sides. The hub stays in the pile. Not to scale.", 26, pal, pal["muted"])

    # Exploded strip along the top.
    y = 430
    txt(d, (80, 190), "EXPLODED  ·  one end. The other end is the same, except its bore slides.", 26, pal, bold=True)
    blocks = [
        (120, "1", "Mag", "flat wheel"),
        (430, "7", "Brackets", "260 apart"),
        (700, "3", "Lower arm", "430 mm"),
        (1020, "4", "Stop", "on the arm"),
        (1340, "5", "Shock", "drained"),
        (1640, "6", "Coil", "on the seats"),
        (1940, "2", "Knuckle", "bore open"),
        (2280, "8", "Sleeve", "split"),
        (2580, "9", "Pipe", "60.3 × 3000"),
    ]
    ground(d, 80, 3200, 560, pal)
    for x, n, name, note in blocks:
        d.rounded_rectangle((x, 300, x + 220, 520), radius=12, outline=pal["line"], width=3, fill=pal["band"])
        balloon(d, x + 36, 270, n, pal)
        txt(d, (x + 110, 360), name, 28, pal, bold=True, anchor="mm")
        txt(d, (x + 110, 410), note, 22, pal, pal["muted"], anchor="mm")
        if x < 2500:
            arrow(d, x + 250, 410, "r", pal["accent"], 18)
    txt(d, (2860, 400), "bolt\nleft", 24, pal, pal["accent"], True, anchor="mm")

    txt(d, (80, 620), "WHERE EACH DONOR PART GOES", 28, pal, bold=True)
    mapping = [
        ("Mag", "The height. Two bolt-ons on its top face: the wishbone's two bottom corners, and the bottom of the coil casing."),
        ("Knuckle bore", "The hole the hub bearing came out of. The pipe slides through it. That hole replaces a welded clevis."),
        ("Lower arm", "The lever. Bushes bolt to the mag. Press the rubber out and grease the steel sleeve."),
        ("Stop bracket", "40×40×5 bolted to the mag. The bar sits across both legs, on the middle of the wishbone. The upper control arm stays in the pile."),
        ("Shock body", "Keep the seats and the rod. Drill a 3 mm hole in the bottom, pump the oil out, and leave the hole open."),
        ("Coil", "Stays on the shock seats. At the factory eye the eye is about 127 mm above the mag. Check the donor fits that."),
        ("Radius rod, anti-roll", "Leave both on the car. A radius rod on the moving arm locks the swing."),
        ("Pipe", "One 2 in × 3 m pipe through both bores. Left sleeve cross-bolted. Right bore free."),
    ]
    yy = 670
    for name, sentence in mapping:
        txt(d, (80, yy), name, 24, pal, bold=True)
        yy = wrap(d, 420, yy, sentence, 24, pal, 88, 30)
        yy += 12

    txt(d, (80, 1560), "BUY AND MAKE", 28, pal, bold=True)
    buy = [
        ("Donor, two corners", "wrecker or the pile", "arms, knuckles, mags, shocks, coils"),
        ("2 in pipe × 3000", "steel shop", "sch 40, or sch 80 if you want 167 MPa"),
        ("Split sleeve × 2", "the one custom piece", "turn the OD to the measured bore"),
        ("Bolts, grease", "hardware", "cross-bolt, sleeve pinch, bracket bolts"),
        ("Stop brackets", "40×40×5 angle, two", "bar across both legs, bolted, not welded"),
    ]
    yy = 1620
    for name, source, note in buy:
        txt(d, (80, yy), name, 24, pal, bold=True)
        txt(d, (520, yy), source, 24, pal, pal["accent"])
        txt(d, (1100, yy), note, 24, pal, pal["muted"])
        yy += 48
    wrap(
        d, 80, yy + 10,
        "No spring shop and no welds on the pipe. Soft solder will not hold a landing. "
        "Prices move. A cheap donor, the pipe, a turned sleeve, and bolts are the whole bill. "
        "Hand calculation: proof-test one rail before anyone grinds it.",
        24, pal, 110, 32, pal["muted"],
    )
    title_block(d, pal, "FR-WH2-002", "Parts and materials", "1 / 1")
    return img


def blueprint_sleeve(pal):
    img, d = new_sheet(pal)
    frame(d, pal)
    txt(d, (80, 70), "PIPE, BORE, AND SPLIT SLEEVE", 48, pal, bold=True)
    txt(d, (80, 130), "The sleeve is the only piece you make. Everything else is a donor part or a bought pipe.", 26, pal, pal["muted"])

    # Longitudinal section
    txt(d, (80, 210), "LONGITUDINAL SECTION  ·  left end locked, right end free", 28, pal, bold=True)
    x0, pipe_y, s = 160, 520, 0.85
    def X(mm):
        return x0 + mm * s
    ground(d, 80, 3000, 700, pal)
    d.rounded_rectangle((X(0), pipe_y - 26, X(3000), pipe_y + 26), radius=10, fill=pal["band"], outline=pal["line"], width=4)
    for kx, label in ((500, "LEFT  ·  cross-bolt"), (2500, "RIGHT  ·  slides")):
        d.rounded_rectangle((X(kx - 50), pipe_y - 90, X(kx + 50), pipe_y + 90), outline=pal["line"], width=4)
        d.rounded_rectangle((X(kx - 36), pipe_y - 40, X(kx + 36), pipe_y + 40), outline=pal["bronze"], width=6)
        txt(d, (X(kx), pipe_y - 120), label, 24, pal, pal["accent"], True, anchor="mb")
    line(d, (X(500), pipe_y - 70), (X(500), pipe_y + 70), pal["accent"], 8)
    dim_h(d, X(0), X(3000), 250, "3000 pipe", pal)
    dim_h(d, X(500), X(2500), 320, "2000 knuckle centres", pal)
    dim_h(d, X(2500), X(2610), 780, "slide ≈ 110", pal, 22)
    txt(d, (X(1500), pipe_y), "60.3 OD  ·  sch 40 wall 3.91", 24, pal, bold=True, anchor="mm")

    txt(d, (80, 860), "SLEEVE SECTION  ·  drawn on an 80 mm bore", 28, pal, bold=True)
    bore_detail(d, (80, 900, 1560, 1640), pal, 4.6)
    txt(d, (80, 1700), "MACHINE", 28, pal, bold=True)
    for i, line_s in enumerate([
        "Measure the knuckle bore. A hub bore is often 72–85 mm. Under 61 mm will not pass this pipe.",
        "OD = the measured bore. ID = 60.3 mm. Length about 70 mm, split along one side.",
        "The pinch bolt closes the split so the sleeve stays in the knuckle and the pipe stays centred.",
        "One cross-bolt locks the left sleeve to the pipe. Do not bolt the right sleeve to the pipe.",
        "At 4 kN, sch 40 is about 218 MPa. That is yield territory for ordinary A53. Sch 80 is about 167 MPa.",
        "Knuckles at the very ends of a sch 40 pipe are about 327 MPa, and the pipe takes a set. Keep the 500 mm overhang.",
    ]):
        txt(d, (80, 1756 + i * 36), line_s, 24, pal)

    txt(d, (1680, 920), "STRESS AT 4 kN", 28, pal, bold=True)
    rows = [
        ("Span 2000, sch 40", "218 MPa"),
        ("Span 2000, sch 80", "167 MPa"),
        ("Span 3000, sch 40", "327 MPa"),
        ("Governing moment", "2.0 kN·m"),
        ("Why 2000 mm", "moments match"),
    ]
    yy = 990
    for name, value in rows:
        d.rectangle((1680, yy, 3200, yy + 64), outline=pal["rule"], width=2)
        txt(d, (1700, yy + 32), name, 26, pal, anchor="lm")
        txt(d, (3160, yy + 32), value, 26, pal, bold=True, mono=True, anchor="rm")
        yy += 64
    wrap(d, 1680, yy + 30, "A landing in the middle and a landing on a pipe end bend the pipe by the same amount when the knuckles are 2000 mm apart on a 3000 mm pipe.", 24, pal, 52, 32)
    title_block(d, pal, "FR-WH2-101", "Pipe and split sleeve", "2 / 4")
    return img


def blueprint_mounts(pal):
    img, d = new_sheet(pal)
    frame(d, pal)
    txt(d, (80, 70), "MOUNTS ON THE MAG", 48, pal, bold=True)
    txt(d, (80, 130), "Two bolt-ons on each mag: the wishbone's bottom corners, and the bottom of the coil casing.", 26, pal, pal["muted"])
    txt(d, (80, 200), "END  ·  the A on the mag, pipe in the bore", 26, pal, bold=True)
    end_view(d, 780, 1080, 1.25, pal)
    dim_h(d, 780 - 130 * 1.25, 780 + 130 * 1.25, 1140, "260 mm bushes", pal)
    dim_v(d, 180, 1080, 1080 - 225 * 1.25, "225 mag", pal, 22)
    txt(d, (1580, 220), "BOLT PATTERN ON THE TOP FACE", 28, pal, bold=True)
    rows = [
        ("Bush, left corner", "on the mag, sleeve axis across the pipe"),
        ("Bush, right corner", "260 mm from the other bush"),
        ("Coil-casing foot", "beside the corners, under the factory eye"),
        ("Stop bracket", "bar across both legs, on the middle of the wishbone"),
        ("Knuckle to the mag", "through the lug holes, bore along the rail"),
    ]
    yy = 430
    for i, (name, note) in enumerate(rows, 1):
        balloon(d, 1500, yy + 16, i, pal)
        txt(d, (1560, yy), name, 26, pal, bold=True)
        txt(d, (1560, yy + 34), note, 22, pal, pal["muted"])
        yy += 90
    txt(d, (80, 1260), "ARM AT REST  ·  the bracket stops the wishbone", 28, pal, bold=True)
    side = Side(420, 1980, 1.0)
    ground(d, 80, 1100, 1750, pal)
    side.wheel(d, 125, pal)
    side.arm(d, 0, 1, REACH, TIP_Y, pal, 10)
    side.upper(d, 0, 1, pal, 8)
    side.coil(d, EYE_X, 225, EYE_Y, pal, 5)
    side.knuckle(d, REACH, PIPE_Y, pal)
    side.pipe(d, REACH - 80, REACH + 160, PIPE_Y, pal)
    dim_h(d, side.p(0, 0)[0], side.p(REACH, 0)[0], 1320, "430 to the pin", pal, 22)
    dim_h(d, side.p(0, 0)[0], side.p(EYE_X, 0)[0], 1380, "eye at 65%", pal, 22)
    txt(d, (1280, 1500), "The eye sits about 127 mm above the mag.", 26, pal)
    txt(d, (1280, 1550), "Confirm the donor coil and the shock fit that gap.", 26, pal)
    txt(d, (1280, 1620), "The bar sits across both legs, on the middle of the wishbone.", 26, pal)
    txt(d, (1280, 1670), "That is the top stop. It holds about 26 mm of coil preload.", 26, pal)
    txt(d, (1280, 1740), "Press the bush rubber out. The sleeve swings about 17° at this eye.", 26, pal)
    txt(d, (1280, 1810), "Do not drill the 41% hole for this mount. The knuckle meets the mag.", 26, pal)
    title_block(d, pal, "FR-WH2-102", "Mag mounts", "3 / 4")
    return img


def blueprint_shock(pal):
    img, d = new_sheet(pal)
    frame(d, pal)
    txt(d, (80, 70), "SHOCK, TOP STOP, AND PROOF", 48, pal, bold=True)
    txt(d, (80, 130), "The shock body stays. The oil goes. A bracket on the mag is the stop.", 26, pal, pal["muted"])

    d.rounded_rectangle((160, 280, 280, 780), radius=20, outline=pal["line"], width=6)
    d.rectangle((200, 250, 240, 820), outline=pal["coil"], width=4)
    d.ellipse((188, 800, 252, 860), outline=pal["accent"], width=4)
    txt(d, (300, 820), "3 mm hole, left open", 26, pal, pal["accent"], True)
    txt(d, (300, 860), "Catch the oil. A gas-charged shock can puff.", 24, pal, pal["muted"])
    txt(d, (160, 220), "DRAIN", 28, pal, bold=True)
    for i, step in enumerate([
        "Keep the body, both seats, and the rod.",
        "Drill 3 mm at the bottom of the tube.",
        "Point the hole down and pump the rod.",
        "Stop when the oil stops.",
        "Do not plug the hole. A closed shock eats the pop.",
    ]):
        txt(d, (520, 300 + i * 70), f"{i + 1}   {step}", 28, pal)

    txt(d, (80, 980), "TOP STOP", 28, pal, bold=True)
    side = Side(220, 1520, 0.72)
    ground(d, 80, 900, 1520, pal)
    side.arm(d, 0, 1, REACH, TIP_Y, pal, 10)
    side.upper(d, 0, 1, pal, 8)
    side.coil(d, EYE_X, 225, EYE_Y, pal, 5)
    txt(d, (side.p(CONTACT_X, CONTACT_Y + 40)[0], side.p(CONTACT_X, CONTACT_Y + 40)[1]), "stop bracket", 22, pal, pal["bronze"], True, anchor="mb")
    txt(d, (980, 1100), "Bolt the bracket to the mag so its bar", 26, pal)
    txt(d, (980, 1148), "sits across both legs, on the middle of the wishbone.", 26, pal)
    txt(d, (980, 1220), "The coil is already squeezed about 26 mm.", 26, pal)
    txt(d, (980, 1290), "Jack the arm down before you unbolt that bracket.", 26, pal, pal["accent"], True)

    txt(d, (80, 1600), "PROOF", 28, pal, bold=True)
    proof = [
        "Build one end first. Swing it by hand through the bump and watch the sleeve, the ball joint, and the cross-bolt.",
        "Then pin the second end. Put 150 kg static at mid-span. Lay a straightedge on the pipe.",
        "Drops come after the static hold. A kink means the wall was too thin for the landing you just did.",
        "On the tyres alone, a sideways push of about 0.3 kN at hip height will tip it. A 1.2 m bar pinned through the wheel base raises that to about 1.1 kN.",
        "The stop bracket does not widen the stance. Soft solder will not hold a landing.",
    ]
    yy = 1660
    for item in proof:
        yy = wrap(d, 80, yy, item, 24, pal, 120, 32)
        yy += 10
    title_block(d, pal, "FR-WH2-103", "Shock, stop, and proof", "4 / 4")
    return img


def panel(d, box, pal):
    d.rectangle(box, outline=pal["rule"], width=3)


def assembly_pages(pal):
    pages = []
    specs = [
        ("FR-WH2-201", "Pull the corners, then drain the shock", "1 / 4",
         [("1  Pull both corners", "Lower arms, knuckles, wheels, and the shocks with their coils. Leave the hub bearings, the upper control arms, the anti-roll bar, and any radius rod."),
          ("2  Drain the shock", "Keep the body, the seats, and the rod. Drill a 3 mm hole at the bottom, point it down, and pump until the oil stops. The hole stays open. Catch the oil.")]),
        ("FR-WH2-202", "Mags flat, then the pipe through the bores", "2 / 4",
         [("3  Mags", "Each wheel lies flat. That thickness is the height. Press the bearing out of the knuckle and bolt the knuckle through the lug holes, bore along the rail."),
          ("4  Pipe", "Slide the 2 in pipe through both bores. Fit a split sleeve in each bore and pinch it. Cross-bolt the left sleeve to the pipe. Leave the right bore free.")]),
        ("FR-WH2-203", "Wishbone corners, then the coil casing", "3 / 4",
         [("5  Wishbone corners", "Saw the bush brackets off the subframe and bolt both bottom corners to the mag, 260 mm apart, sleeve axis across the pipe. Press the rubber out and grease the sleeves."),
          ("6  Coil casing", "Bolt the bottom of the drained shock to the same mag, next to those corners. The factory eye stays on the lower arm, about 65% of the way to the pin.")]),
        ("FR-WH2-204", "Top stop, then proof", "4 / 4",
         [("7  Top stop", "Bolt a 40×40×5 bracket to the mag so its bar sits across both legs, on the middle of the wishbone. The legs bear up against it with the coil already squeezed about 26 mm."),
          ("8  Proof", "150 kg static at mid-span, a straightedge on the pipe, then drops. Jack the arm down before you unbolt the stop bracket. Do not move the eye to 41% on this mount.")]),
    ]
    for dwg, title, sheet, steps in specs:
        img, d = new_sheet(pal)
        frame(d, pal)
        txt(d, (80, 70), "ASSEMBLY", 28, pal, pal["accent"], True)
        txt(d, (80, 110), title, 44, pal, bold=True)
        for i, (head, body) in enumerate(steps):
            top = 220 + i * 900
            panel(d, (80, top, W - 80, top + 840), pal)
            txt(d, (120, top + 30), head, 40, pal, bold=True)
            wrap(d, 120, top + 100, body, 32, pal, 70, 42)
            sketch_assembly(d, i + int(sheet[0]) * 2 - 1, (1500, top + 80, W - 140, top + 780), pal)
        title_block(d, pal, dwg, "Assembly", sheet)
        pages.append(img)
    return pages


def sketch_assembly(d, step, box, pal):
    x0, y0, x1, y1 = box
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2 + 40
    if step == 1:
        d.ellipse((cx - 220, cy - 40, cx + 220, cy + 140), fill=pal["tyre"], outline=pal["line"], width=4)
        line(d, (cx - 180, cy + 40), (cx + 160, cy - 180), pal["steel"], 10)
        line(d, (cx - 200, cy - 20), (cx - 40, cy - 220), pal["bronze"], 8)
        txt(d, (cx, y0 + 20), "take the corner  ·  leave hub, anti-roll, radius rod", 24, pal, pal["muted"], anchor="mt")
    elif step == 2:
        d.rounded_rectangle((cx - 50, cy - 220, cx + 50, cy + 180), radius=16, outline=pal["line"], width=6)
        d.ellipse((cx - 16, cy + 180, cx + 16, cy + 220), fill=pal["accent"])
        txt(d, (cx + 80, cy + 180), "3 mm, leave open", 26, pal, pal["accent"], True)
        txt(d, (cx, y0 + 20), "oil out  ·  seats and rod stay", 24, pal, pal["muted"], anchor="mt")
    elif step == 3:
        d.ellipse((cx - 260, cy - 80, cx + 260, cy + 180), fill=pal["tyre"], outline=pal["line"], width=4)
        d.rounded_rectangle((cx - 40, cy - 200, cx + 40, cy - 40), outline=pal["line"], width=4)
        arrow(d, cx + 180, cy - 120, "r", pal["accent"], 28)
        txt(d, (cx, y0 + 20), "knuckle bolted through the lug holes", 24, pal, pal["muted"], anchor="mt")
    elif step == 4:
        d.rounded_rectangle((x0 + 40, cy - 24, x1 - 40, cy + 24), radius=12, fill=pal["band"], outline=pal["line"], width=4)
        d.rounded_rectangle((cx - 360, cy - 80, cx - 250, cy + 80), outline=pal["line"], width=4)
        d.rounded_rectangle((cx + 180, cy - 80, cx + 290, cy + 80), outline=pal["line"], width=4)
        line(d, (cx - 305, cy - 60), (cx - 305, cy + 60), pal["accent"], 8)
        txt(d, (cx - 305, cy + 110), "bolt", 24, pal, pal["accent"], True, anchor="mt")
        txt(d, (cx + 235, cy + 110), "slides", 24, pal, pal["accent"], True, anchor="mt")
    elif step == 5:
        ground(d, x0 + 40, x1 - 40, cy + 160, pal)
        d.rectangle((x0 + 80, cy + 20, x1 - 80, cy + 160), fill=pal["tyre"], outline=pal["line"], width=3)
        for dx in (-180, 180):
            d.ellipse((cx + dx - 18, cy + 2, cx + dx + 18, cy + 38), outline=pal["accent"], width=4)
        line(d, (cx - 180, cy + 20), (cx, cy - 180), pal["steel"], 8)
        line(d, (cx + 180, cy + 20), (cx, cy - 180), pal["steel"], 8)
        txt(d, (cx, y0 + 10), "260 mm  ·  rubber pressed out", 24, pal, pal["muted"], anchor="mt")
    elif step == 6:
        ground(d, x0 + 40, x1 - 40, cy + 180, pal)
        d.rectangle((x0 + 80, cy + 40, x1 - 80, cy + 180), fill=pal["tyre"])
        line(d, (x0 + 140, cy + 40), (x1 - 160, cy - 160), pal["steel"], 8)
        pts = []
        foot = (cx - 20, cy + 40)
        eye = (cx + 80, cy - 80)
        for i in range(16):
            t = i / 15
            px = foot[0] + (eye[0] - foot[0]) * t
            py = foot[1] + (eye[1] - foot[1]) * t
            px += 22 if i % 2 else -22
            pts.append((px, py))
        d.line(pts, fill=pal["coil"], width=4)
        d.ellipse((cx - 50, cy + 20, cx + 10, cy + 56), outline=pal["accent"], width=4)
        txt(d, (cx, y0 + 10), "coil foot on the same face  ·  eye at 65%", 24, pal, pal["muted"], anchor="mt")
    elif step == 7:
        ground(d, x0 + 40, x1 - 40, cy + 180, pal)
        line(d, (x0 + 160, cy + 80), (x1 - 180, cy - 80), pal["steel"], 10)
        line(d, (x0 + 220, cy + 80), (x1 - 120, cy - 80), pal["steel"], 6)
        mx = (x0 + x1 - 20) / 2
        d.line([(mx, cy + 70), (mx, cy)], fill=pal["bronze"], width=8)
        d.line([(mx - 16, cy), (mx + 76, cy)], fill=pal["bronze"], width=8)
        txt(d, (mx, cy - 36), "stop bracket", 26, pal, pal["bronze"], True, anchor="mb")
        txt(d, (cx, y0 + 10), "bar across both legs", 24, pal, pal["muted"], anchor="mt")
    else:
        d.rounded_rectangle((x0 + 60, cy - 20, x1 - 60, cy + 16), radius=10, fill=pal["band"], outline=pal["line"], width=4)
        line(d, (x0 + 60, cy - 50), (x1 - 60, cy - 50), pal["accent"], 3)
        d.rectangle((cx - 40, cy - 150, cx + 40, cy - 24), outline=pal["line"], width=3)
        txt(d, (cx, cy - 170), "150 kg", 28, pal, bold=True, anchor="mb")
        txt(d, (cx, cy + 50), "straightedge on the pipe", 24, pal, pal["accent"], True, anchor="mt")


def save_pdf(path, images):
    c = canvas.Canvas(str(path), pagesize=landscape(A3))
    c.setTitle(path.stem.replace("-", " ") + " · Wishbone Wheel-Hub FR-WH2")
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
    s = 0.42
    ox, gy = 90, 620

    def p(x, y):
        return f"{ox + x * s:.1f},{gy - y * s:.1f}"

    def wheel(cx):
        x1, y1 = ox + (cx - 315) * s, gy - 225 * s
        x2, y2 = ox + (cx + 315) * s, gy
        return f'<rect x="{x1:.1f}" y="{y1:.1f}" width="{x2 - x1:.1f}" height="{y2 - y1:.1f}" fill="#2a2e32" stroke="#111"/>'

    arms = []
    for piv, sign in ((LEFT_PIV, 1), (RIGHT_PIV, -1)):
        arms.append(f'<line x1="{p(piv, 225).split(",")[0]}" y1="{p(piv, 225).split(",")[1]}" x2="{p(piv + sign * REACH, TIP_Y).split(",")[0]}" y2="{p(piv + sign * REACH, TIP_Y).split(",")[1]}" stroke="#24303a" stroke-width="6"/>')
        a = p(piv + sign * CONTACT_X, 225)
        b = p(piv + sign * CONTACT_X, CONTACT_Y)
        arms.append(f'<line x1="{a.split(",")[0]}" y1="{a.split(",")[1]}" x2="{b.split(",")[0]}" y2="{b.split(",")[1]}" stroke="#8a5a3c" stroke-width="5"/>')
    pipe = p(0, PIPE_Y + PIPE_R).split(","), p(3000, PIPE_Y - PIPE_R).split(",")
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="1680" height="900" viewBox="0 0 1680 900">
<rect width="1680" height="900" fill="#fff"/>
<rect x="16" y="16" width="1648" height="868" fill="none" stroke="#111" stroke-width="2"/>
<text x="40" y="54" font-family="Arial, sans-serif" font-size="28" font-weight="700">WISHBONE WHEEL-HUB</text>
<text x="40" y="82" font-family="Consolas, monospace" font-size="16">SIDE ELEVATION · factory shock eye · to scale · FR-WH2</text>
<text x="40" y="112" font-family="Arial, sans-serif" font-size="16">2 in pipe through the knuckle bore. Split sleeve. Left bolt, right bore slides. Shock drained. Pop ≈ 14 cm. Mass ≈ 92 kg.</text>
<text x="40" y="138" font-family="Arial, sans-serif" font-size="16">Soft solder will not hold a landing. No welds on the pipe. Hub stays in the pile.</text>
<line x1="40" y1="{gy}" x2="1560" y2="{gy}" stroke="#333"/>
{wheel(LEFT_PIV + 125)}
{wheel(RIGHT_PIV - 125)}
<rect x="{pipe[0][0]}" y="{pipe[0][1]}" width="{float(pipe[1][0]) - float(pipe[0][0]):.1f}" height="{float(pipe[1][1]) - float(pipe[0][1]):.1f}" fill="#e7ebef" stroke="#111"/>
{''.join(arms)}
<text x="{ox + 1500 * s:.0f}" y="{gy - (PIPE_TOP + 36) * s:.0f}" text-anchor="middle" font-family="Arial" font-size="16">pipe 3000 · knuckles 2000 · overhang 500 · rail top 486</text>
<text x="40" y="860" font-family="Arial" font-size="15">Mag height 225. Eye about 127 above the mag. A stop bracket holds the wishbone. Factory eye only: the 41% hole meets the mag.</text>
</svg>'''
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


def tube_x(tris, x0, x1, y, z, ro, ri, n=28):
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


def helix(tris, x, z, y0, y1, radius, wire, turns=6, n=12):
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
    pipe, sleeve, bolt, arm, upper, shock, coil, knuckle, mag = [], [], [], [], [], [], [], [], []
    tube_x(pipe, -1500, 1500, 0, 0, 30.15, 26.24)
    tube_x(sleeve, -35, 35, 0, 0, 40, 30.15, 24)
    cyl_y(bolt, 0, 0, 6, -55, 55, 16)
    box(arm, (0, 0, -130), (REACH, RISE, 0), 11, 8)
    box(arm, (0, 0, 130), (REACH, RISE, 0), 11, 8)
    lip = 0.5 * RISE + 12
    box(upper, (CONTACT_X, 0, 0), (CONTACT_X, lip, 0), 8, 8)
    box(upper, (CONTACT_X, lip, -65), (CONTACT_X, lip, 65), 6, 10)
    for z in (-65, 65):
        box(upper, (CONTACT_X - 45, lip, z), (CONTACT_X + 45, lip, z), 10, 25)
    cyl_y(shock, 0, 0, 28, 0, 127, 20)
    helix(coil, 0, 0, 0, 127, 48, 8, 6, 10)
    tube_x(knuckle, -40, 40, 0, 0, 46, 40, 24)
    cyl_y(mag, 0, 0, 315, 0, 225, 36)
    files = {
        "01_pipe_60.3x3000_x1.stl": pipe,
        "02_split_sleeve_bore80_x2.stl": sleeve,
        "03_cross_bolt_dummy_x1.stl": bolt,
        "04_lower_arm_dummy_x2.stl": arm,
        "05_stop_bracket_x2.stl": upper,
        "06_shock_body_dummy_x2.stl": shock,
        "07_coil_dummy_x2.stl": coil,
        "08_knuckle_collar_x2.stl": knuckle,
        "09_mag_disc_x2.stl": mag,
    }
    assembly = place(pipe, (0, PIPE_Y, 0))
    for x in (-1000, 1000):
        assembly += place(knuckle, (x, PIPE_Y, 0))
        assembly += place(sleeve, (x, PIPE_Y, 0))
    assembly += [tuple((-1000 + p[0], PIPE_Y + p[2], p[1]) for p in tri) for tri in bolt]
    for piv, sign in ((-(1000 + REACH), 1), (1000 + REACH, -1)):
        assembly += place(arm, (piv, 225, 0), sign)
        assembly += place(upper, (piv, 225, 0), sign)
        assembly += place(shock, (piv + sign * EYE_X, 225, 0))
        assembly += place(coil, (piv + sign * EYE_X, 225, 0))
        assembly += place(mag, (piv + sign * 125, 0, 0))
    files["00_assembly_1to1_reference.stl"] = assembly
    files["00_model_1to10.stl"] = scale_tris(assembly, 0.1)
    readme = """Wishbone Wheel-Hub  FR-WH2
STL pack. Units are millimetres.

The 1:1 files are the real sizes. The pipe is 3000 mm long and will not fit a printer.
Print 00_model_1to10.stl. It is one tenth of the rail, about 320 mm long.

02_split_sleeve_bore80 is the one custom piece, drawn for an 80 mm knuckle bore.
Turn the outside to the bore you measured. Wall = (bore - 60.3) / 2.
Leave the sleeve split so a bolt can pinch it.

The arms, knuckle, mag, shock, and coil are stand-ins for scrapyard parts.
The hub bearing and the upper control arm are not in this pack. The wheel is only a base.
05_stop_bracket is the bar across both legs. It holds the wishbone down.

Left bore: cross-bolt the sleeve to the pipe.
Right bore: free to slide about 110 mm.
Drain the shock and leave the 3 mm hole open.
Factory shock eye. Pop about 14 cm. Mass about 92 kg.
Soft solder will not hold a landing. No welds on the pipe.
"""
    pack = OUT / "stl-pack.zip"
    with zipfile.ZipFile(pack, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("Wishbone-Wheel-Hub_STL/README.txt", readme)
        for name, tris in files.items():
            path = folder / name
            write_stl(path, tris, name)
            z.write(path, f"Wishbone-Wheel-Hub_STL/{name}")
            path.unlink()
    folder.rmdir()


def main():
    drawing = draw_ga(WHITE)
    drawing.save(OUT / "drawing.png", "PNG")
    parts = draw_parts(WHITE)
    parts.save(OUT / "parts.png", "PNG")
    sheets = [
        draw_ga(BLUE, "FR-WH2-100", "1 / 4"),
        blueprint_sleeve(BLUE),
        blueprint_mounts(BLUE),
        blueprint_shock(BLUE),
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
    print("wrote wishbone shop set")


if __name__ == "__main__":
    main()
