"""Build the portfolio and previews with ReportLab, Pillow, Sharp, Segoe UI and Poppler."""
import json
import subprocess
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory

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
application_pdf = PUBLIC / "Steve-Zhong-Application-Portfolio.pdf"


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


def photo(name, x, y, w, h, area=None, fill=False, jpeg=False):
    """Place an original asset, clipping the page viewport for detail views."""
    source = str(PUBLIC / "images" / name)
    if compact and (jpeg or name.endswith(".jpg")) and not area:
        # Limit full-frame photos to about 240 dpi for uploads. Keep line art lossless.
        encode = ("require('sharp')(process.argv[1]).resize({width:740,withoutEnlargement:true})"
                  ".jpeg({quality:88}).pipe(process.stdout)")
        img = ImageReader(BytesIO(subprocess.check_output(["node", "-e", encode, source], cwd=ROOT)))
    elif jpeg or name.endswith(".svg"):
        # ReportLab otherwise embeds decoded PNG/WebP photos as large RGB streams.
        # Keep full resolution and color detail for photos, and lossless diagrams.
        encode = (
            "require('sharp')(process.argv[1]).jpeg({quality: 97, chromaSubsampling: '4:4:4'})"
            if jpeg else "require('sharp')(process.argv[1], {density: 216}).png()"
        )
        data = subprocess.check_output(
            ["node", "-e", encode + ".pipe(process.stdout)", source], cwd=ROOT
        )
        img = ImageReader(BytesIO(data))
    else:
        img = ImageReader(source)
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


def start(title, context="", role="", section=""):
    n = c.getPageNumber()
    c.bookmarkPage(f"page{n}")
    c.addOutlineEntry(title, f"page{n}")
    if n == 1:
        return
    label(36, 30, "Steve Zhong     /     " + section)
    text(756, 30, f"Contents     /     {n:02d}   of   {len(pages):02d}", 10.5, BLUE, "bold", True)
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


# Record project pages in print order, excluding the cover and experience.
project_ids = []


def project_footer(key, title, skills):
    project_ids.append(key)
    footer(f"projects/{key}.html", title, skills)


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


def cover(summaries=None):
    start("Steve Zhong | Contents")
    label(36, 42, "Mechanical engineering portfolio", 12)
    text(33, 111, "Steve Zhong", 54, NAVY, "bold")
    text(36, 144, "Georgia Tech", 19, BLUE, "bold")
    text(36, 167, "B.S. in Mechanical Engineering  ·  Expected Dec 2028", 13)
    text(36, 190, "4.00 GPA    /    Certified SOLIDWORKS Associate", 12, MUTED)
    if summaries:
        label(36, 226, "Summer 2027 internships")
        paragraph(36, 250, "I’m seeking a mechanical design role in robotics or aerospace. I led about 10 students on a robotics team and built two dispensing modules in 36 hours at HackGT.", 305, 5, 14, 20)
    else:
        paragraph(36, 228, "I design and build mechanisms. For FIRST Robotics, I built a launcher that fired several balls at once. At HackGT, I had to release just one capsule at a time without jamming the dispenser.", 305, 5, 14, 20)
    photo("rescue-robot/exploded.png", 365, 29, 395, 288)
    caption(422, 317, "Rescue robot track  /  Drive, side plates and camera mount")
    box(36, 343, 720, 2, BLUE)
    label(36, 373, "Selected work" if summaries else "Contents")
    rows = len(pages) // 2
    for i, title in enumerate(pages[1:]):
        page = i + 2
        x, y = 36 + (i//rows)*369, 400 + (i%rows)*(50 if summaries else 29)
        text(x, y, f"{page:02d}", 12, BLUE, "bold")
        text(x+34, y, title, 13, NAVY, "bold")
        if summaries:
            text(x+34, y+17, summaries[title], 11, MUTED)
        link(x, y-16, 340, 40 if summaries else 25, page)
    box(36, 540, 720, 1, RULE)
    action(36, 578, EMAIL, "mailto:"+EMAIL, 12)
    action(240, 578, "LinkedIn", "https://www.linkedin.com/in/steve-zhong-gt/", 12)
    action(506, 578, "Interactive portfolio and CAD", "", 12)
    qr("")
    c.showPage()


def rescue():
    start("Multimodal Search and Rescue Robot", "Georgia Tech  /  ME 1670  /  Fall 2026",
          "Track system designer  ·  Team of three", "Robotics")
    facts("rescue-robot")
    block(214, "Design constraints", "The robot had to cross rubble in low light. Each track needed to support two legs and keep the camera and lights clear of the moving links.")
    block(302, "Track and drive", "I modeled 62 inner and 62 outer links in SOLIDWORKS. A keyed shaft connects the motor to two sprockets that drive the track.")
    block(391, "Mechanical integration", "I designed side plates to carry the motor and both leg mounts. A pivot above the front roller holds the camera and two lights.")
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
    result("Design review", "I revised both leg adapters after finding interference in CAD. I still need to check clearance through a full track cycle.")
    project_footer("rescue-robot", "Explore the 3D track, animation and drawings", "SOLIDWORKS   /   Sprocket drives   /   Assembly modeling   /   Clearance checks   /   GD&T")


def launcher():
    start("Robot Launcher Prototypes", "FIRST Robotics  /  Team 5160  /  2026",
          "Mechanical lead", "Robotics")
    facts("launcher")
    block(214, "Scoring strategy", "Our robot needed to score quickly. I built two launchers to explore how shot angle and the number of balls per cycle affected scoring.")
    block(302, "Prototype 01   /   Adjustable hood", "I designed the hood in Onshape so we could change the angle at which each ball left the launcher and adjust its trajectory.")
    block(391, "Prototype 02   /   Wider launcher", "I widened the mechanism to fire several balls together. I tested both designs and compared exit velocity and throughput.")
    photo("launcher/shooter.png", 352, 201, 184, 231, (270, 15, 570, 656))
    photo("launcher/wake-county.jpg", 549, 201, 207, 231, fill=True)
    caption(383, 450, "Launcher assembly")
    caption(549, 450, "Wake County  ·  Photo by Evan Garcia")
    link(549, 436, 207, 22, "https://www.instagram.com/p/DWK9KBPgEym/?img_index=3")
    result("Prototype comparison", "The hood let us tune the trajectory of each shot. The wider launcher fired several balls in a single cycle.")
    project_footer("launcher", "View the launcher in 3D and see match photos", "Onshape   /   Prototyping   /   Mechanism design   /   Performance testing")


def lamp():
    start("Lotus Pearl Wall Lamp", "Georgia Tech  /  ME 1670  /  Fall 2026",
          "Individual designer and fabricator", "Design and fabrication")
    facts("pearl-lotus")
    block(214, "Design constraints", "I wanted a dorm light that reflected my Chinese heritage. Zhou Dunyi’s essay On Loving the Lotus inspired the flat lily pad base and eight petals.")
    block(302, "Printing the petals", "I moved each petal’s mounting point in SOLIDWORKS to fit the print bed without losing the curve. I printed each part separately in PLA.")
    block(391, "Access to the LED", "I split the dragon pearl into two thin shells and chamfered the edges to guide the press fit. The LED stays accessible without moving the petals.")
    photo("lotus/prototype.png", 361, 199, 186, 144, fill=True, jpeg=True)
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
    project_footer("pearl-lotus", "See the sketches, drawings and 3D model", "SOLIDWORKS   /   GD&T   /   Fits and tolerances   /   FDM printing")


def timed():
    start("TiMED Modular Pill Dispenser", "HackGT 13  /  September 2026",
          "Mechanical lead  ·  Team of four", "Prototyping")
    facts("timed")
    block(214, "Mechanical packaging", "I designed seven parts for two printed modules. Magnets hold them above a shared base that houses the ESP32, breadboard and wiring.")
    block(302, "Fit and testing", "I adjusted disk clearance to prevent jams. I tested capsule sizes 000, 0E, 2 and 5, plus round and parallelogram-shaped tablets.")
    photo("timed/prototype.webp", 352, 201, 208, 154, fill=True, jpeg=True)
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
    project_footer("timed", "Explore the 3D dispenser and build photos", "SOLIDWORKS   /   Assembly modeling   /   FDM printing   /   Testing")


def climber():
    start("Cage Climbing Claw", "FIRST Robotics  /  Team 5160  /  2024–26",
          "Mechanical lead", "Robotics")
    facts("climber")
    block(214, "A moving target", "The cage could swing as our robot approached. I wanted the driver to capture it and start climbing in one approach.")
    block(302, "Passive engagement", "I modeled a claw in Onshape that used contact with the cage to engage the lock as the robot moved into position.")
    block(391, "Loading the pivot", "I calculated moments about the pivot to check which way the force on the claw would turn it as the robot put weight on the cage.")
    photo("claw-moment.svg", 359, 199, 395, 235)
    caption(376, 453, "Concept diagram  /  The moment arm is perpendicular to the force.")
    result("Match strategy", "The claw locked on contact. I weighed the points for climbing against what we could score in the remaining match time.")
    project_footer("climber", "Read the climbing claw design notes", "Onshape   /   Statics   /   Moment calculations   /   Mechanism design")


def handoff():
    start("Polycord Handoff (Serializer)", "FIRST Robotics  /  Team 5160  /  2024",
          "Mechanical team member", "Robotics")
    facts("handoff")
    block(214, "Intake to scoring", "The serializer carried game pieces from the intake to the scoring mechanism. A break in the drive material would interrupt that path.")
    block(302, "Material testing", "I tested several materials in the handoff to see how well they held up while transferring game pieces between the two mechanisms.")
    block(391, "Competition build", "I weighed the cost of each material against its durability and selected polycord for our competition robot.")
    photo("handoff/pembroke.jpg", 353, 201, 220, 230, fill=True)
    photo("handoff/side-plate.png", 582, 201, 174, 230, (383, 0, 860, 1280))
    caption(353, 450, "Pembroke, March 2024  ·  Chargers 5160")
    link(353, 435, 220, 22, "https://www.instagram.com/p/C4qRHuIrUQd/?img_index=1")
    caption(615, 450, "Serializer side plate")
    result("On the field", "The polycord ran through competition without breaking. The linked 3D model shows one of the serializer’s side plates.")
    project_footer("handoff", "View the serializer side plate in 3D", "Material selection   /   Design comparison   /   Prototyping   /   Testing")


def pump():
    start("Pump Flow Meshing", "Yellow Jacket Space Program  /  Georgia Tech  /  Fall 2026",
          "Turbomachinery engineer", "Rocketry")
    facts("pump-flow")
    block(214, "Engineering objective", "Before simulating propellant flow, we need a model of the space the fluid occupies. My first task was to prepare that region for meshing.")
    block(302, "Geometry preparation", "I worked through STAR-CCM+ tutorials with the turbomachinery team and prepared the geometry of the pump passages.")
    block(391, "Generating the mesh", "I generated practice meshes that divide the flow region into cells. The diagram shows how cells can follow a curved passage wall.")
    photo("mesh-concept.svg", 359, 199, 395, 235)
    caption(384, 453, "Concept diagram  /  Mesh cells along a curved flow passage")
    result("Next check", "Before running a simulation, I’d check how closely cells follow the walls and where the mesh needs more detail.")
    project_footer("pump-flow", "Explore the pump meshing project", "STAR-CCM+   /   Geometry preparation   /   Meshing   /   Computational fluid dynamics")


def ct_scans():
    start("CT Scan Classification", "Independent research  /  2023–24",
          "Python development and model evaluation", "Data analysis")
    facts("ct-scans")
    block(214, "Research question", "How did different image classifiers compare at detecting abnormalities in CT scans? I needed a consistent way to evaluate each model.")
    block(302, "Python pipeline", "I built a Python workflow for training and evaluating the classifiers. I kept the process the same as I changed models.")
    block(391, "Reporting the comparison", "I documented how I trained each classifier and presented the results together in a research paper that I submitted for review.")
    photo("ct-workflow.svg", 359, 199, 395, 235)
    caption(390, 453, "Workflow  /  Comparing classifiers on the same task")
    result("How this shaped my later research", "At the Akulian Lab I extended the comparison by changing the inputs to each model and measuring the effect.")
    project_footer("ct-scans", "Read the classification project notes", "Python   /   Image classification   /   Model evaluation   /   Technical writing")


def research():
    start("Predicting Pleural Fluid Culture Results", "Akulian Lab  /  UNC Chapel Hill  /  2025–26",
          "Research intern", "Data analysis")
    facts("model-comparison")
    block(214, "Research question", "Could fewer variables predict positive and negative cultures as well as the full set? I led a retrospective comparison of five classifiers.")
    block(302, "Preparing the data", "I excluded variables with more than 25% missing values and used chained equations to fill the remaining gaps.")
    block(391, "Feature selection", "I used Markov boundary feature selection to build three smaller sets. One retained just five of the 77 candidate variables.")
    label(378, 214, "Change in ROC AUC after feature selection")
    for i, (name, change) in enumerate([
        ("K-nearest neighbors", 6.3), ("Five-model mean", -2.9), ("Logistic regression", -6.9)
    ]):
        y = 251 + i*34
        text(378, y, name, 11, NAVY, "bold" if i == 1 else "reg")
        box(610+min(change, 0)*13, y-11, abs(change)*13, 13, BLUE if i == 1 else MUTED, 2)
        text(755, y, f"{change:+.1f}%", 11, NAVY, "bold", True)
    box(610, 232, 1, 94, NAVY)
    label(378, 357, "Model evaluation")
    paragraph(378, 379, "I retrained each classifier on all three subsets. I used bootstrap resampling to estimate 95% confidence intervals for ROC AUC, accuracy, precision, recall and F1 score.", 370, 4)
    result("Fewer predictors affected the models differently", "With all predictors, mean ROC AUC was 0.70. It fell 2.9% on average with fewer predictors, while KNN improved 6.3%.")
    action(322, 571, "Research abstract (PDF)", "Akulian-Lab-Abstract.pdf")
    project_footer("model-comparison", "Explore the five-model comparison", "Feature selection   /   Missing data imputation   /   Bootstrap resampling   /   Model evaluation")


def experience():
    start("Experience and Leadership", "Selected roles  /  2023–present",
          "Georgia Tech  ·  Mechanical engineering", "Experience")
    # Months since January 2023. The open end marks an ongoing role.
    roles = [
        ("Yellow Jacket Space Program", "Turbomachinery engineer", 44, None, "yjsp"),
        ("Champion Education", "Python instructor", 36, 41, "champion"),
        ("Akulian Lab", "Research intern", 28, 38, "akulian"),
        ("Carter Lab", "Research intern", 23, 37, "carter"),
        ("FIRST Robotics Team 5160", "Mechanical lead", 7, 41, "frc"),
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
    for i, (heading, note) in enumerate([
        ("Rocketry", "I helped assemble the engine model in CAD and reviewed the team’s flow and hot-fire test procedures."),
        ("Mechanical leadership", "I led about 10 students, assigned work around their availability and tracked manufacturing deadlines. I mentored new members and led design reviews."),
        ("Design decisions", "I worked with the electrical and programming teams to place motors and reserve space for wiring and electronics. We voted on final designs."),
    ]):
        x = 36 + i*247
        label(x, 392, heading)
        paragraph(x, 416, note, 222, 6, 12, 16.5)
    footer("#experience", "Explore my experience and coursework", "Mechanical design   /   Team leadership   /   Research   /   Teaching")


# Keep the PDF links, printed numbers and flipbook navigation in the same order.
chapters = [
    ("Cover and contents", cover),
    ("Search and rescue robot", rescue),
    ("Robot launcher prototypes", launcher),
    ("Lotus Pearl wall lamp", lamp),
    ("TiMED pill dispenser", timed),
    ("Polycord handoff", handoff),
    ("Pleural fluid culture prediction", research),
    ("Cage climbing claw", climber),
    ("Pump flow meshing", pump),
    ("CT scan classification", ct_scans),
    ("Experience and leadership", experience),
]
def build(selected, summaries=None):
    global c, pages, compact
    compact = bool(summaries)
    c = Canvas(BytesIO(), pagesize=(W, H), pageCompression=1, invariant=1)
    c.setTitle("Steve Zhong | " + ("Selected Mechanical Projects" if summaries else "Mechanical Engineering Portfolio"))
    c.setAuthor("Steve Zhong")
    project_ids.clear()
    pages = [title for title, _ in selected]
    for number, (title, render) in enumerate(selected, 1):
        if render is cover:
            cover(summaries)
        else:
            render()
        if c.getPageNumber() != number + 1:
            raise ValueError(f"{title} must occupy exactly one page")
    return c.getpdfdata(), pages, project_ids.copy()


summaries = {
    "Search and rescue robot": "124 links per track and eight engineering drawings",
    "Robot launcher prototypes": "Adjustable launch angle vs. multiple balls per shot",
    "Lotus Pearl wall lamp": "12 printed parts, press fits and GD&T",
    "TiMED pill dispenser": "Three iterations of a rotating dispensing disk",
    "Polycord handoff": "Material selection for a competition robot",
    "Experience and leadership": "Robotics, rocketry, research and teaching",
}
selection = [(title, render) for title, render in chapters if render is cover or title in summaries]
application, selected_pages, _ = build(selection, summaries)
application_pdf.write_bytes(application)
document, pages, full_ids = build(chapters)
previews = PUBLIC / "images/portfolio"
previews.mkdir(exist_ok=True)
# Poppler zero-pads names at ten pages. The website uses page-1.jpg, page-2.jpg, etc.
with TemporaryDirectory(dir=ROOT) as folder:
    tmp = Path(folder)
    source = tmp / pdf.name
    source.write_bytes(document)
    subprocess.run([
        "pdftoppm", "-scale-to", "1584", "-jpeg", "-jpegopt", "quality=93,optimize=y",
        str(source), str(tmp / "page"),
    ], check=True)
    rendered = {int(p.stem.split("-")[-1]): p for p in tmp.glob("page-*.jpg")}
    if set(rendered) != set(range(1, len(pages)+1)):
        raise ValueError("PDF page count does not match the portfolio contents")
    if not pdf.exists() or pdf.read_bytes() != document:
        source.replace(pdf)
    for number, preview in rendered.items():
        (previews / f"page-{number}.jpg").write_bytes(preview.read_bytes())

(ROOT / "src/data/portfolioPages.json").write_text(
    json.dumps({"bytes": len(document), "pages": pages, "projectIds": full_ids,
                "application": {"file": application_pdf.name, "pages": len(selected_pages), "bytes": len(application)}},
               indent=2, ensure_ascii=False) + "\n",
    encoding="utf-8",
)
