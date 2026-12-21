"""Builds Jaskaran-Singh-Resume.docx. Run: python build_resume.py

Content mirrors the portfolio (content/profile/*.json and content/projects/*.mdx).
Phone number and home address are intentionally omitted.
"""
from docx import Document
from docx.enum.section import WD_ORIENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

ACCENT = RGBColor(0x1D, 0x4E, 0xD8)
DARK = RGBColor(0x0F, 0x17, 0x2A)
MUTED = RGBColor(0x47, 0x55, 0x69)
FONT = "Calibri"

doc = Document()

# ---- page setup (A4) ------------------------------------------------------
sec = doc.sections[0]
sec.orientation = WD_ORIENT.PORTRAIT
sec.page_width, sec.page_height = Inches(8.27), Inches(11.69)
sec.left_margin = sec.right_margin = Inches(0.75)
sec.top_margin, sec.bottom_margin = Inches(0.65), Inches(0.65)
CONTENT_W = 8.27 - 1.5

# ---- base styles ------------------------------------------------------------
normal = doc.styles["Normal"]
normal.font.name = FONT
normal.font.size = Pt(10)
normal.font.color.rgb = DARK
normal.element.rPr.rFonts.set(qn("w:eastAsia"), FONT)
normal.paragraph_format.space_after = Pt(0)
normal.paragraph_format.space_before = Pt(0)
normal.paragraph_format.line_spacing = 1.08

bullet = doc.styles["List Bullet"]
bullet.font.name = FONT
bullet.font.size = Pt(10)


def run(p, text, bold=False, italic=False, size=None, color=None):
    r = p.add_run(text)
    r.bold = bold
    r.italic = italic
    r.font.name = FONT
    r._element.rPr.rFonts.set(qn("w:eastAsia"), FONT)
    if size:
        r.font.size = Pt(size)
    if color is not None:
        r.font.color.rgb = color
    return r


def bottom_border(p, color="1D4ED8", sz=8):
    pPr = p._p.get_or_add_pPr()
    borders = OxmlElement("w:pBdr")
    b = OxmlElement("w:bottom")
    b.set(qn("w:val"), "single")
    b.set(qn("w:sz"), str(sz))
    b.set(qn("w:space"), "1")
    b.set(qn("w:color"), color)
    borders.append(b)
    pPr.append(borders)


def section_heading(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.keep_with_next = True
    run(p, text.upper(), bold=True, size=10.5, color=ACCENT)
    bottom_border(p)
    return p


def para(text="", *, bold=False, italic=False, size=None, color=None, after=0, before=0, align=None, keep=False):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.space_before = Pt(before)
    p.paragraph_format.keep_with_next = keep
    if align:
        p.alignment = align
    if text:
        run(p, text, bold=bold, italic=italic, size=size, color=color)
    return p


def job(title, org, dates, summary=None, bullets=()):
    """Title + dates on one line (right tab), organisation below, optional summary and bullets."""
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(7)
    p.paragraph_format.keep_with_next = True
    p.paragraph_format.tab_stops.add_tab_stop(Inches(CONTENT_W), WD_TAB_ALIGNMENT.RIGHT)
    run(p, title, bold=True, size=10.5)
    run(p, "\t" + dates, size=9.5, color=MUTED)
    p2 = doc.add_paragraph()
    p2.paragraph_format.space_after = Pt(2)
    p2.paragraph_format.keep_with_next = True
    run(p2, org, bold=True, color=ACCENT)
    if summary:
        ps = doc.add_paragraph()
        ps.paragraph_format.space_after = Pt(2)
        run(ps, summary, italic=True, color=MUTED)
    for b in bullets:
        add_bullet(b)


def add_bullet(text, bold_lead=None):
    p = doc.add_paragraph(style="List Bullet")
    pf = p.paragraph_format
    pf.left_indent = Inches(0.2)
    pf.first_line_indent = Inches(-0.17)
    pf.space_after = Pt(1.5)
    if bold_lead:
        run(p, bold_lead, bold=True)
    run(p, text)
    return p


def project(name, meta, desc, tech):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(5)
    p.paragraph_format.keep_with_next = True
    run(p, name, bold=True, size=10.5)
    run(p, "  |  " + meta, size=9.5, color=MUTED)
    d = doc.add_paragraph()
    d.paragraph_format.keep_with_next = tech is not None
    run(d, desc)
    if tech is None:
        d.paragraph_format.space_after = Pt(1)
        return
    t = doc.add_paragraph()
    t.paragraph_format.space_after = Pt(1)
    run(t, "Tech: ", bold=True, size=9.5, color=MUTED)
    run(t, tech, size=9.5, color=MUTED)


# ---- header -----------------------------------------------------------------
p = para(align=WD_ALIGN_PARAGRAPH.LEFT)
run(p, "Jaskaran Singh", bold=True, size=26, color=DARK)
p = para(after=3)
run(p, "Software Architect & Technology Consultant", bold=True, size=12.5, color=ACCENT)
p = para(after=2)
run(p, "Amritsar, Punjab, India  |  karansamra@gmail.com", color=MUTED)
p = para(after=2)
run(p, "linkedin.com/in/er-jaskaran-singh", color=MUTED)
run(p, "  |  ", color=MUTED)
run(p, "stackoverflow.com/users/1412313/jaskaran-singh", color=MUTED)
bottom_border(p, sz=12)

# ---- summary ----------------------------------------------------------------
section_heading("Professional summary")
para(
    "Software architect and engineering leader with 16+ years of full-stack experience, specialising in JavaScript "
    "technologies such as React and Node.js. I lead project analysis, planning and setup, architectural decisions, "
    "technology integration and code review, and I help teams deliver quality software on schedule. Recent work "
    "centres on AI-enabled products (AI-assisted telehealth call handling, clinical-note automation) and on the "
    "engineering practices that let teams deliver reliably: coding standards, code review, security and technical "
    "hiring. Most recently Head of Engineering; experienced in managing remote teams of up to 13+ engineers.",
    after=2,
)

# ---- career highlights ------------------------------------------------------
section_heading("Career highlights")
add_bullet(
    " iLook (professional networking), Aithentic (AI-powered IT asset intelligence, taken from MVP to Beta) and "
    "Yieldz (regulated tokenized real-world-asset platform), as technical lead.",
    bold_lead="Led the delivery of three products:",
)
add_bullet(
    " Set technical strategy, engineering procedures, security measures and coding standards across projects, "
    "including technical hiring and technology selection (Dec 2023 – Nov 2026).",
    bold_lead="Head of Engineering:",
)
add_bullet(
    " Twice awarded a Certificate of Excellence (best employee of the team) at Seasia Infotech while leading iLook; "
    "promoted for repeatedly releasing projects ahead of schedule.",
    bold_lead="Recognised for delivery:",
)

# ---- skills -----------------------------------------------------------------
section_heading("Technical expertise")
skills = [
    ("Frontend", "JavaScript, TypeScript, React, Next.js, Gatsby, Redux Toolkit, Material UI, Styled Components, HTML5 & CSS3, Electron"),
    ("Backend & APIs", "Node.js, Express.js, Laravel, PHP, REST APIs, GraphQL, Strapi, JWT authentication, Keycloak"),
    ("Data & search", "MySQL, PostgreSQL, MongoDB, Redis, OpenSearch, Sequelize, schema design"),
    ("Cloud & DevOps", "AWS, Docker, DigitalOcean, Azure Blob Storage, Git; exploring Terraform, Jenkins and Python"),
    ("AI integration", "Azure OpenAI, Google Gemini, Twilio, call transcription & summarisation, AI workflow design"),
    ("Leadership", "Technical strategy, architecture planning, code review, coding standards, SonarQube, Agile, release strategy, mentoring, technical hiring"),
]
for label, items in skills:
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.left_indent = Inches(1.15)
    p.paragraph_format.first_line_indent = Inches(-1.15)
    p.paragraph_format.tab_stops.add_tab_stop(Inches(1.15))
    run(p, label, bold=True)
    run(p, "\t" + items)

# ---- experience -------------------------------------------------------------
section_heading("Professional experience")

job(
    "Head of Engineering",
    "Debut Infotech  |  Amritsar, Punjab (Remote)",
    "Dec 2023 – Nov 2026",
    bullets=[
        "Provided technical leadership, architectural direction and end-to-end engineering oversight across multiple projects.",
        "Defined scalable application architectures and made critical technology decisions; selected and deployed new technologies and validated prototypes.",
        "Established engineering standards, procedures and coding patterns; enforced manual and automated code reviews and software security measures.",
        "Oversaw the delivery lifecycle across development, QA and UAT: release planning, CI/CD, infrastructure coordination, deployment readiness and production handover.",
        "Led and mentored development teams; conducted technical hiring, allocated resources across projects and created training documentation.",
    ],
)
job(
    "Sr. Technical Project Lead, Software Development",
    "Seasia Infotech  |  Mohali, Punjab",
    "May 2022 – Nov 2023",
    bullets=[
        "Managed the technical side of software delivery for a team and unblocked colleagues on critical problems.",
        "Raised quality through linting set up at project start, the DRY approach, separation of concerns, design patterns and programming principles.",
        "Planned, designed, led and executed technical solutions; led code review and quality efforts and handled deployments.",
        "Mentored and trained developers while working as a full-stack developer.",
    ],
)
job(
    "Principal Consultant, Software Development",
    "Seasia Infotech  |  Mohali, Punjab",
    "Jul 2018 – May 2022",
    bullets=[
        "Responsible for the technical aspects of the software development flow in a team, while continuing to program as a full-stack developer.",
        "Planned, designed, led and executed technical solutions and improvements; introduced new technologies to the team.",
        "Led code review and quality efforts; implemented linters at project setup so the team wrote clean code.",
    ],
)
job(
    "Associate, Engineering",
    "RoundGlass  |  Mohali, Punjab",
    "Mar 2018 – Jul 2018",
    bullets=["Software engineer in the product engineering team."],
)
job(
    "Team Lead, Software Development",
    "TBL Tech Nerds, LLC  |  Denver, Colorado (Remote)",
    "Sep 2017 – Feb 2018",
    bullets=[
        "Delivered features end to end: technical design, development, testing, deployment and maintenance.",
        "Worked with product managers to turn requirements into engineering specifications; mentored junior engineers and led code review.",
    ],
)
job(
    "Principal Consultant, Software Development",
    "Seasia Infotech  |  Mohali, Punjab",
    "Feb 2012 – Aug 2017",
    summary="Joined as Associate Consultant; promoted to Senior Consultant and then Principal Consultant.",
    bullets=[
        "Managed the technical flow of software development for a team; designed database schemas and programmed as a full-stack developer.",
        "Planned, designed, led and executed technical solutions; visited other teams to solve their technical problems; led code review.",
    ],
)
job(
    "Software Developer",
    "Tranceserve IT Solutions Pvt. Ltd.  |  Amritsar, Punjab",
    "Jan 2011 – Feb 2012",
    bullets=["Full-stack development and deployment, bug resolution on existing projects and direct client interaction."],
)
job(
    "Trainee",
    "HCL Infosystems  |  Noida, Uttar Pradesh",
    "Jun 2010 – Dec 2010",
    bullets=["Programming and development of web applications, working closely with senior engineers and leads."],
)

# ---- selected projects ------------------------------------------------------
section_heading("Selected projects")
para(
    "Delivered while employed at the companies above; confidential details omitted.",
    italic=True, size=9.5, color=MUTED, after=1,
)
project(
    "Yieldz — Tokenized real-world-asset platform",
    "Fintech / Blockchain  |  Led technical delivery",
    "Regulated platform where investors discover, buy and trade tokenized real-world assets and earn WBTC-denominated yield. "
    "Delivered a public website, an investor app and an issuer portal on one platform of seven independent services, with "
    "an on-chain order book, KYC and accreditation, automated monthly yield distribution and passkey / one-time-code sign-in.",
    "Next.js, React, TypeScript, Node.js, PostgreSQL, Prisma, Redis, BullMQ, Socket.IO, ethers.js, AWS, Kubernetes",
)
project(
    "Aithentic — AI-powered IT asset intelligence",
    "SaaS / AI  |  Tech Lead, Architecture Planning, Client Communication  |  Team of 10",
    "Single view of an organisation's hardware, software, subscriptions, cloud assets and IT contracts. Built and launched the MVP, "
    "delivered the Beta in Q1 2024 and continued development; added bulk asset management, licence tracking, renewal alerts and "
    "analytics and forecasting dashboards.",
    "Next.js, React, TypeScript, Laravel, Spring, Keycloak, MySQL, Redis, OpenSearch, AWS, Docker",
)
project(
    "iLook — Professional networking & careers platform",
    "Social / Careers  |  Tech Lead, Client Communication",
    "Professional network connecting industry experts to network, find roles and grow their careers, with a visual wall, job search, "
    "chat, learning and an AI assistant. Tech lead and main point of contact for the client.",
    None,
)
project(
    "GuardianVets — AI telehealth support",
    "Veterinary healthcare / AI  |  Solution Architecture, Tech Lead, AI Workflow Design  |  Team of 6+",
    "AI-first call handling for veterinary hospitals: instant call pickup, symptom and emergency triage, live-summary handover to staff, "
    "and automatic transcripts and summaries, cutting wait times and missed calls.",
    "React, Next.js, Node.js, Express.js, Retell AI, Twilio, Google Gemini, AWS",
)
project(
    "Sonar Informatics — AI prescription notes automation",
    "Healthcare / AI  |  System Design, AI Pipeline Integration, Backend  |  Team of 4+  |  2 weeks",
    "NLP pipeline integrated into an EHR that turns telehealth consultation audio into structured clinical notes for pharmacist "
    "review and sign-off, reducing documentation time and increasing pharmacist availability.",
    "FastAPI, PostgreSQL, Azure OpenAI, Azure Blob Storage, DigitalOcean",
)
project(
    "EXO — RFID expedited checkout",
    "RetailTech  |  Tech Lead, Frontend Architecture, Client Communication  |  Team of 10",
    "RFID-based contactless checkout platform that automates product detection and billing, with web and native desktop interfaces.",
    "React, TypeScript, Material UI, Redux Toolkit, Electron",
)
p = para(before=5, after=1)
run(p, "Other projects: ", bold=True)
run(
    p,
    "ThinkWhy (HR tech, team lead), GAA Kiosk App (self-service match ticketing, solo full-stack), The Voting Vault "
    "(online elections), Ceros (interactive content platform, backend and performance), North American Aircraft Services "
    "(aircraft maintenance ERP) and Hypergiant (enterprise AI, tech lead). Full case studies are on my portfolio website.",
)

# ---- recommendations --------------------------------------------------------
section_heading("Recommendations")
p = para(after=3)
run(
    p,
    "“A skilled software architect with strong full-stack experience in Node.js and React.js, he designs practical, "
    "scalable and maintainable solutions that serve long-term business needs.”",
    italic=True,
)
run(p, "  — Sachin Ahuja, Founder, Intellizap", size=9.5, color=MUTED)
p = para(after=1)
run(
    p,
    "“In short, one of the best professionals I have ever worked with and I would strongly recommend him for any of "
    "his areas of skillset and domain expertise.”",
    italic=True,
)
run(p, "  — Saravana Rajan, Founder, iLook.com (client)", size=9.5, color=MUTED)

# ---- education / certifications / awards ------------------------------------
section_heading("Education & certifications")
p = doc.add_paragraph()
p.paragraph_format.space_after = Pt(2)
p.paragraph_format.tab_stops.add_tab_stop(Inches(CONTENT_W), WD_TAB_ALIGNMENT.RIGHT)
run(p, "Bachelor of Technology, Information Technology", bold=True)
run(p, "\t2010", size=9.5, color=MUTED)
p = doc.add_paragraph()
p.paragraph_format.space_after = Pt(4)
run(p, "Amritsar College of Engineering and Technology (Punjab Technical University), First Division", color=MUTED)
for name, issuer, year in [
    ("Claude Code in Action", "Anthropic", "2026"),
    ("Introduction to Model Context Protocol", "Anthropic", ""),
    ("Oracle9i Database Administrator Certified Associate", "Oracle", "2009"),
]:
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.tab_stops.add_tab_stop(Inches(CONTENT_W), WD_TAB_ALIGNMENT.RIGHT)
    run(p, name, bold=True)
    run(p, "  —  " + issuer)
    if year:
        run(p, "\t" + year, size=9.5, color=MUTED)

section_heading("How I work")
for lead, text in [
    ("Fix the root cause. ", "I do not believe in workarounds; I look for the underlying problem and apply the correct solution."),
    ("Understand before adopting. ", "I learn a technology properly before applying it to a project."),
    ("Build quality in from day one. ", "Linters at project setup, code reviews, coding standards and sound design principles."),
    ("Communicate clearly. ", "Accurate, to-the-point communication and careful planning, with extensive experience managing remote teams."),
]:
    add_bullet(text, bold_lead=lead)

# ---- core properties --------------------------------------------------------
doc.core_properties.author = "Jaskaran Singh"
doc.core_properties.title = "Jaskaran Singh — Resume"
doc.core_properties.subject = "Software Architect & Technology Consultant"

import sys

out = sys.argv[1] if len(sys.argv) > 1 else "Jaskaran-Singh-Resume.docx"
doc.save(out)
print("saved", out)
