"""Build the portfolio and its web previews with ReportLab, Pillow, Segoe UI and Poppler."""
import json
import subprocess
from pathlib import Path

from reportlab import rl_config
from reportlab.graphics import renderPDF
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader, simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
FACTS = json.loads((ROOT / "src/data/projectHighlights.json").read_text("utf-8"))
SITE = "https://stevezhong08.github.io/"
EMAIL = "szhong78@gatech.edu"
W, H = 792, 612
NAVY, BLUE, BODY, MUTED, SOFT, RULE = map(HexColor, (
    "#103969", "#065cc2", "#253f5e", "#506984", "#edf5ff", "#cdddee"))
rl_config.useA85 = 0
for key, face in [("reg", "segoeui"), ("bold", "segoeuib")]:
    pdfmetrics.registerFont(TTFont(key, f"C:/Windows/Fonts/{face}.ttf"))
pdf = PUBLIC / "Steve-Zhong-Portfolio.pdf"
c = Canvas(str(pdf), pagesize=(W, H), pageCompression=1, invariant=1)
c.setTitle("Steve Zhong | Mechanical Engineering Portfolio")
c.setAuthor("Steve Zhong")


# Coordinates throughout are measured from the top left of a landscape letter page.
def text(x, y, s, size=12, color=BODY, font="reg", right=False):
    w = pdfmetrics.stringWidth(s, font, size)
    start = x - w if right else x
    assert start >= 0 and start + w <= W - 25, s
    c.setFillColor(color)
    c.setFont(font, size)
    c.drawString(start, H-y, s)
    return w


def label(x, y, s, size=10):
    return text(x, y, s.upper(), size, BLUE, "bold")


def box(x, y, w, h, color=SOFT, r=0):
    c.setFillColor(color)
    c.roundRect(x, H-y-h, w, h, r, stroke=0, fill=1)


def paragraph(x, y, s, w, limit, size=12.5, leading=17.5):
    lines = simpleSplit(s, "reg", size, w)
    assert len(lines) <= limit, (s, lines)
    for i, line in enumerate(lines):
        text(x, y+i*leading, line, size)


def link(x, y, w, h, target):
    bounds = (x, H-y-h, x+w, H-y)
    if isinstance(target, int):
        c.linkRect("", f"page{target}", bounds, relative=0, thickness=0)
    else:
        url = target if target.startswith(("https:", "mailto:")) else SITE+target
        c.linkURL(url, bounds, thickness=0)


def action(x, y, title, target, size=11):
    w = text(x, y, title, size, BLUE, "bold")
    box(x, y+3, w, .6, BLUE)
    link(x, y-size-2, w, size+9, target)


def photo(name, x, y, w, h, area=None, fill=False):
    """Place an original asset, clipping the page viewport for detail views."""
    img = ImageReader(str(PUBLIC / "images" / name))
    iw, ih = img.getSize()
    left, top, width, height = area or (0, 0, iw, ih)
    ratio = (max if fill else min)(w/width, h/height)
    ox = x + (w-width*ratio)/2 - left*ratio
    oy = y + (h-height*ratio)/2 - top*ratio
    c.saveState()
    clip = c.beginPath()
    cw, ch = min(w, width*ratio), min(h, height*ratio)
    clip.rect(x+(w-cw)/2, H-y-(h+ch)/2, cw, ch)
    c.clipPath(clip, stroke=0)
    c.drawImage(img, ox, H-oy-ih*ratio, iw*ratio, ih*ratio, mask="auto")
    c.restoreState()
    link(x, y, w, h, "images/"+name)


def qr(target):
    code = QrCodeWidget(SITE+target, barWidth=53, barHeight=53, barFillColor=NAVY)
    graphic = Drawing(53, 53)
    graphic.add(code)
    renderPDF.draw(graphic, c, 707, 8)
    link(707, 551, 53, 53, target)


def project(key):
    return f"projects/{key}.html"


def start(title, context="", role="", section=""):
    n = c.getPageNumber()
    c.bookmarkPage(f"page{n}")
    c.addOutlineEntry(title, f"page{n}")
    if n == 1:
        return
    label(36, 30, "Steve Zhong     /     " + section)
    text(756, 30, f"Contents     /     {n:02d}   of   08", 10.5, BLUE, "bold", True)
    link(635, 13, 122, 25, 1)
    box(36, 41, 720, 2, BLUE)
    text(35, 78, title, 29, NAVY, "bold")
    width = text(36, 102, context, 12, MUTED)
    assert width + text(756, 102, role, 12, BLUE, "bold", True) < 710


def footer(target, title, skills):
    box(36, 545, 720, 1, RULE)
    action(36, 571, title, target)
    text(36, 590, skills, 10, MUTED)
    action(561, 580, "stevezhong08.github.io", "", 10)
    qr(target)
    c.showPage()


def facts(key, y=122):
    box(36, y, 720, 62, SOFT, 7)
    for i, (value, caption) in enumerate(FACTS[key]):
        x = 53 + i*240
        text(x, y+28, value, 20, NAVY, "bold")
        text(x, y+47, caption, 11, BODY)
        if i:
            box(x-17, y+13, .9, 36, RULE)


def block(y, title, body, lines=3):
    label(36, y, title)
    paragraph(36, y+21, body, 300, lines)


def result(title, body):
    box(36, 477, 3, 49, BLUE)
    text(51, 494, title, 12.5, NAVY, "bold")
    paragraph(51, 514, body, 699, 1, 12)


def caption(x, y, title):
    text(x, y, title, 9.5, MUTED)


def cover():
    start("Steve Zhong | Contents")
    label(36, 42, "Mechanical engineering portfolio", 12)
    text(33, 111, "Steve Zhong", 54, NAVY, "bold")
    text(36, 144, "Georgia Tech", 19, BLUE, "bold")
    text(36, 167, "B.S. in Mechanical Engineering  ·  Expected May 2029", 13)
    text(36, 190, "4.00 GPA    /    Certified SOLIDWORKS Associate", 12, MUTED)
    paragraph(36, 240, "I design and build mechanisms for robots. At Georgia Tech, I’m also learning how engineers model propellant flow through rocket pumps.", 305, 4, 14, 20)
    photo("rescue-robot/exploded.png", 365, 29, 395, 288)
    caption(422, 317, "Rescue robot track  /  Drive, side plates and camera mount")
    box(36, 343, 720, 2, BLUE)
    label(36, 373, "Contents")
    entries = [
        ("Search and rescue robot", 2), ("Robot launcher prototypes", 3),
        ("Lotus Pearl wall lamp", 4), ("TiMED pill dispenser", 5),
        ("Climbing claw and polycord handoff", 6),
        ("Experience and pump flow meshing", 7),
        ("Culture prediction and CT classification", 8),
    ]
    for i, (title, page) in enumerate(entries):
        x, y = 36 + (i//4)*369, 405 + (i%4)*33
        text(x, y, f"{page:02d}", 12, BLUE, "bold")
        text(x+34, y, title, 13, NAVY, "bold")
        link(x, y-16, 340, 25, page)
    box(36, 540, 720, 1, RULE)
    action(36, 578, EMAIL, "mailto:"+EMAIL, 12)
    action(240, 578, "LinkedIn", "https://www.linkedin.com/in/steve-zhong-gt/", 12)
    action(506, 578, "Interactive portfolio and CAD", "", 12)
    qr("")
    c.showPage()
    return ["Cover and contents", *(title for title, _ in entries)]


def rescue():
    start("Multimodal Search and Rescue Robot", "Georgia Tech  /  ME 1670  /  Fall 2026",
          "Track system designer  ·  Team of three", "Robotics")
    facts("rescue-robot")
    block(214, "Design constraints", "The robot had to cross rubble in low light. Each track needed to support two legs and keep the camera and lights clear of the moving links.")
    block(302, "Drive and load path", "I modeled the entire track in SOLIDWORKS. A keyed shaft drives two sprockets, and the side plates support the motor and both leg mounts.")
    block(391, "Camera clearance", "I mounted the camera and two lights on a pivot above the front roller. After spotting interference in CAD, I revised both leg adapters.")
    photo("rescue-robot/track.jpg", 364, 191, 390, 150, (15, 36, 790, 400))
    # Place the labels outside the CAD silhouette, pointing at the housing and tread.
    for title, x, y, end_x, end_y in [
        ("Camera + lights", 366, 212, 456, 228),
        ("Tread links", 694, 207, 639, 206),
    ]:
        width = text(x, y, title, 10, BLUE, "bold")
        c.setStrokeColor(BLUE)
        c.setLineWidth(1)
        c.line(x+width+3 if x < end_x else x-4, H-y+3, end_x, H-end_y)
        c.circle(end_x, H-end_y, 2.5, stroke=0, fill=1)
    caption(496, 352, "My track assembly")
    photo("rescue-robot/robot.png", 364, 358, 179, 88)
    photo("rescue-robot/exploded.png", 559, 358, 195, 88)
    caption(405, 459, "Team assembly")
    caption(603, 459, "Exploded drive")
    result("Design review", "I integrated the track into the team’s CAD assembly. Clearance through a full track cycle still needs verification.")
    footer(project("rescue-robot"), "Explore the 3D track, animation and drawings", "SOLIDWORKS   /   Mechanisms   /   Assembly modeling   /   Engineering drawings")


def launcher():
    start("Robot Launcher Prototypes", "FIRST Robotics  /  Team 5160  /  2026",
          "Mechanical lead", "Robotics")
    facts("launcher")
    block(214, "Design question", "Our robot had to score quickly. What could we gain by changing the launch angle or by firing several game pieces in one cycle?")
    block(302, "Prototype 01   /   Adjustable hood", "I modeled a hood in Onshape that let us change the angle at which the ball left the launcher.")
    block(391, "Prototype 02   /   Wider launcher", "I built a wider mechanism that could launch several balls together. I compared exit velocity and throughput across both designs.")
    photo("launcher/shooter.png", 352, 201, 184, 231, (270, 15, 570, 656))
    photo("launcher/wake-county.jpg", 549, 201, 207, 231, fill=True)
    caption(383, 450, "Launcher assembly")
    caption(549, 450, "Wake County  ·  Photo by Evan Garcia")
    link(549, 436, 207, 22, "https://www.instagram.com/p/DWK9KBPgEym/?img_index=3")
    result("What the tests showed", "We could tune the shot angle with the hood and fire multiple balls in one cycle with the wider launcher.")
    footer(project("launcher"), "View the launcher in 3D and see match photos", "Onshape   /   Prototyping   /   Mechanism design   /   Performance testing")


def lamp():
    start("Lotus Pearl Wall Lamp", "Georgia Tech  /  ME 1670  /  Fall 2026",
          "Individual designer and fabricator", "Design and fabrication")
    facts("pearl-lotus")
    block(214, "Design constraints", "I wanted a dorm light that reflected my Chinese heritage. A lotus gave me a flat base for the wall and a place to hide the LED inside a dragon pearl.")
    block(302, "Printing the petals", "I moved each petal’s mounting point in SOLIDWORKS to fit the print bed without losing the curve. I printed each part separately in PLA.")
    block(391, "Access to the LED", "I split the pearl into two shells and chamfered their edges to guide the press fit. The pearl opens without disturbing the eight petals.")
    photo("lotus/prototype.png", 361, 199, 186, 144, fill=True)
    photo("lotus/cad.png", 556, 199, 200, 144, (76, 0, 803, 601))
    caption(361, 357, "Assembled PLA prototype")
    caption(598, 357, "LED seat inside the pearl")
    photo("lotus/base.png", 360, 369, 177, 94, (297, 440, 400, 232))
    label(549, 386, "GD&T   /   Lily pad base")
    text(549, 408, "Flatness", 11, NAVY, "bold")
    text(549, 422, "Mounting face, 0.0197 in", 10.5)
    text(549, 442, "Parallelism", 11, NAVY, "bold")
    text(549, 456, "Top face, 0.0197 in to datum A", 10.5)
    result("Prototype evaluation", "All 12 pieces fit together. On the next build, I’d test the joint and light transmission on a small print first.")
    action(322, 571, "Design report (PDF)", "Lotus-Pearl-Wall-Lamp-Design-Report.pdf")
    footer(project("pearl-lotus"), "See the sketches, drawings and 3D model", "SOLIDWORKS   /   GD&T   /   Fits and tolerances   /   FDM printing")


def timed():
    start("TiMED Modular Pill Dispenser", "HackGT 13  /  September 2026",
          "Mechanical lead  ·  Team of four", "Prototyping")
    facts("timed")
    block(214, "Design constraint", "The rotating disk had to isolate one pill at a time without jamming. I designed seven parts for two printed modules that mount with magnets.")
    block(302, "Fit and testing", "I adjusted the clearance between the disk and its housing over three iterations. I tested four capsule sizes and two tablet shapes.")
    photo("timed/prototype.webp", 352, 201, 208, 154, fill=True)
    photo("timed/section.png", 574, 201, 182, 154, (440, 53, 602, 829))
    caption(352, 371, "Prototype and collection tray")
    caption(590, 371, "Hoppers and dispensing disks")
    label(36, 396, "System architecture")
    for i, (name, note) in enumerate([
        ("Voice app", "Sends a dispense request"),
        ("ESP32", "Drives the selected servo"),
        ("Rotating disk", "Releases a pill into the chute"),
        ("Beam-break sensor", "Counts pills as they pass"),
    ]):
        x = 36 + i*185
        text(x, 422, name, 13, NAVY, "bold")
        text(x, 441, note, 10.5)
        if i < 3:
            text(x+155, 425, "→", 20, BLUE, "bold")
    result("Demo results", "Both modules dispensed successfully in every demo. Six of the ten planned capsule sizes still need testing.")
    footer(project("timed"), "Explore the 3D dispenser and build photos", "SOLIDWORKS   /   Assembly modeling   /   FDM printing   /   Testing")


def frc():
    start("Competition Robot Mechanisms", "FIRST Robotics  /  Team 5160  /  2024–26",
          "Mechanical team member, subteam lead and mechanical lead", "Robotics")
    photo("handoff/pembroke.jpg", 36, 129, 205, 197, fill=True)
    photo("handoff/side-plate.png", 243, 129, 133, 197, (383, 0, 860, 1280))
    caption(36, 342, "Pembroke, 2024  ·  Chargers 5160")
    link(36, 329, 195, 20, "https://www.instagram.com/p/C4qRHuIrUQd/?img_index=1")
    caption(252, 342, "Serializer side plate")
    label(399, 148, "2024   /   Material selection")
    text(399, 178, "Polycord Handoff (Serializer)", 20, NAVY, "bold")
    paragraph(399, 207, "The handoff had to carry game pieces from the intake to the scoring mechanism. I tested several materials and chose polycord for its balance of cost and durability.", 350, 4)
    paragraph(399, 291, "The polycord lasted through competition without breaking.", 346, 2)
    action(399, 340, "View the side plate in 3D", project("handoff"))
    box(36, 363, 720, 1, RULE)
    label(36, 390, "2024–26   /   Statics and mechanism design")
    text(36, 421, "Cage Climbing Claw", 20, NAVY, "bold")
    paragraph(36, 450, "To catch a swinging cage, I calculated how the claw would rotate under load and modeled a passive lock in Onshape.", 330, 4)
    text(399, 419, "When was climbing worth it?", 15, NAVY, "bold")
    paragraph(399, 450, "The claw locked on contact. I compared the points from climbing with the points we could earn by continuing to score. That helped the team decide when to climb.", 354, 4)
    action(36, 520, "Read the claw design notes", project("climber"))
    footer("experience/frc.html", "See my work with Team 5160", "Onshape   /   Moment calculations   /   Material selection   /   Testing")


def experience():
    start("Engineering and Teaching Experience", "Selected roles  /  2023–present",
          "Georgia Tech  ·  Mechanical engineering", "Experience")
    # Months since January 2023. The open end marks an ongoing role.
    roles = [
        ("Yellow Jacket Space Program", "Turbomachinery engineer", 44, None, "yjsp"),
        ("Champion Education", "Python instructor", 36, 41, "champion"),
        ("Akulian Lab", "Research intern", 28, 38, "akulian"),
        ("Carter Lab", "Research intern", 23, 37, "carter"),
        ("FIRST Robotics Team 5160", "Mechanical team", 7, 41, "frc"),
        ("Cary Chinese School", "Math instructor and TA", 7, 29, "cary"),
    ]
    for i in range(4):
        x = 354 + i*100
        text(x, 142, str(2023+i), 11, MUTED, "bold")
        box(x, 151, .7, 169, RULE)
    def bar(start, end, y, color):
        box(354+start*100/12, y-9, (end-start)*100/12, 9, color, 4.5)

    for i, (org, role, start_month, stop_month, slug) in enumerate(roles):
        y = 168 + i*29
        text(36, y, org, 10.6, NAVY, "bold")
        text(202, y, role, 10.6)
        link(36, y-14, 306, 21, "experience/"+slug+".html")
        if slug == "frc":
            bar(start_month, 20, y, RULE)
            start_month = 19
        bar(start_month, stop_month or 48, y, BLUE)
        if not stop_month:
            c.setFillColor(BLUE)
            c.circle(753, H-y+4.5, 6, fill=1, stroke=0)
    caption(36, 343, "Team 5160  /  The lighter segment marks my first year as a member. I later led a subteam and then the mechanical team.")
    box(36, 362, 720, 1, RULE)
    label(36, 390, "Yellow Jacket Space Program   /   Fall 2026")
    text(36, 421, "Pump Flow Meshing", 21, NAVY, "bold")
    paragraph(36, 450, "On Georgia Tech’s turbomachinery team, I worked through STAR-CCM+ tutorials and prepared solid pump geometry for a propellant flow study.", 338, 4)
    text(405, 418, "Next step  /  Mesh quality", 15, NAVY, "bold")
    paragraph(405, 450, "I generated the mesh for practice. Before I can use it to simulate flow, I need to check the quality of the mesh elements.", 333, 4)
    footer(project("pump-flow"), "Read the pump meshing notes", "STAR-CCM+   /   Meshing   /   Turbomachinery")


def research():
    start("Predicting Pleural Fluid Culture Results", "Akulian Lab  /  UNC Chapel Hill  /  2025–26",
          "Research intern", "Data analysis")
    facts("model-comparison")
    block(216, "Research question", "Could we use fewer predictors to distinguish positive from negative cultures? I led a retrospective study comparing five classifiers.")
    block(307, "Method", "I retrained each classifier on three reduced sets of predictors and used bootstrap resampling to estimate 95% confidence intervals.")
    action(36, 390, "Read the research abstract (PDF)", "Akulian-Lab-Abstract.pdf")
    label(378, 216, "Change in ROC AUC after feature selection")
    for i, (name, change) in enumerate([
        ("K-nearest neighbors", 6.3), ("Five-model mean", -2.9), ("Logistic regression", -6.9)
    ]):
        y = 251 + i*34
        text(378, y, name, 11, NAVY, "bold" if i == 1 else "reg")
        box(610+min(change, 0)*13, y-11, abs(change)*13, 13, BLUE if i == 1 else MUTED, 2)
        text(755, y, f"{change:+.1f}%", 11, NAVY, "bold", True)
    box(610, 232, 1, 94, NAVY)
    paragraph(378, 353, "Mean ROC AUC was 0.70 with all predictors. Reducing the feature set improved KNN performance but lowered logistic regression performance.", 377, 3, 12, 16)
    box(36, 413, 720, 1, RULE)
    label(36, 441, "Independent research   /   2023–24")
    text(36, 473, "CT Scan Classification", 20, NAVY, "bold")
    action(36, 506, "Read the project notes", project("ct-scans"))
    paragraph(365, 451, "I built a Python pipeline to train and evaluate image classifiers for detecting abnormalities in CT scans. I used the same workflow for each model and submitted a paper describing the methods and results for review.", 391, 5)
    footer(project("model-comparison"), "Explore the five-model comparison", "Python   /   Feature selection   /   Model evaluation   /   Statistics")


pages = cover()
rescue()
launcher()
lamp()
timed()
frc()
experience()
research()
document = c.getpdfdata()
if not pdf.exists() or pdf.read_bytes() != document:
    pdf.write_bytes(document)

# Render on PDF regeneration so the static website needs no PDF runtime.
previews = PUBLIC / "images/portfolio"
previews.mkdir(exist_ok=True)
subprocess.run([
    "pdftoppm", "-scale-to", "1584", "-jpeg", "-jpegopt", "quality=93,optimize=y",
    str(pdf), str(previews / "page"),
], check=True)
(ROOT / "src/data/portfolioPages.json").write_text(
    json.dumps({"bytes": len(document), "pages": pages}, indent=2, ensure_ascii=False) + "\n",
    encoding="utf-8",
)
