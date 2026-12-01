from io import BytesIO
from pathlib import Path

from pypdf import PdfReader, PdfWriter
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfgen import canvas
from reportlab.platypus import PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
import pdfplumber


ROOT = Path.cwd()
BASE = ROOT / "output" / "pdf" / "Beyond_Code_2027_Sponsorship_and_Partnership_Proposal_Greenwood_Valencia.pdf"
TEMP = ROOT / "tmp" / "pdfs"
OVERLAY = TEMP / "greenwood_tone_overlay.pdf"
OUTPUT = TEMP / "greenwood_tone_updated.pdf"
TEMP.mkdir(parents=True, exist_ok=True)
BACKGROUND_PAGES = []

PAGE_W, PAGE_H = A4
LEFT = RIGHT = 52
BODY_W = PAGE_W - LEFT - RIGHT

INK = colors.HexColor("#211E2A")
MUTED = colors.HexColor("#666171")
PURPLE = colors.HexColor("#7738D9")
DEEP = colors.HexColor("#0B0811")
GREEN = colors.HexColor("#B5E900")
PALE = colors.HexColor("#F4F1F8")
RULE = colors.HexColor("#DED9E6")
WHITE = colors.white

S = {
    "h1": ParagraphStyle("H1", fontName="Helvetica-Bold", fontSize=19, leading=23, textColor=INK, spaceAfter=7, keepWithNext=True),
    "h2": ParagraphStyle("H2", fontName="Helvetica-Bold", fontSize=12.5, leading=15.4, textColor=INK, spaceBefore=5, spaceAfter=4, keepWithNext=True),
    "h3": ParagraphStyle("H3", fontName="Helvetica-Bold", fontSize=9.6, leading=11.8, textColor=PURPLE, spaceBefore=3, spaceAfter=3, keepWithNext=True),
    "body": ParagraphStyle("Body", fontName="Helvetica", fontSize=8.85, leading=11.6, textColor=INK, alignment=TA_LEFT, spaceAfter=4),
    "body-tight": ParagraphStyle("BodyTight", fontName="Helvetica", fontSize=8.25, leading=10.55, textColor=INK, alignment=TA_LEFT, spaceAfter=3),
    "small": ParagraphStyle("Small", fontName="Helvetica", fontSize=7.7, leading=9.7, textColor=MUTED, alignment=TA_LEFT, spaceAfter=3),
    "bullet": ParagraphStyle("Bullet", fontName="Helvetica", fontSize=8.65, leading=11.2, textColor=INK, leftIndent=13, firstLineIndent=-11, bulletIndent=0, bulletFontName="Helvetica", bulletFontSize=8.4, bulletColor=PURPLE, spaceAfter=2.5),
    "table": ParagraphStyle("Table", fontName="Helvetica", fontSize=7.65, leading=9.35, textColor=INK, alignment=TA_LEFT),
    "table-bold": ParagraphStyle("TableBold", fontName="Helvetica-Bold", fontSize=7.65, leading=9.35, textColor=INK, alignment=TA_LEFT),
    "table-head": ParagraphStyle("TableHead", fontName="Helvetica-Bold", fontSize=7.5, leading=9.1, textColor=WHITE, alignment=TA_LEFT),
    "tier": ParagraphStyle("Tier", fontName="Helvetica", fontSize=6.85, leading=8.25, textColor=INK, alignment=TA_LEFT),
    "tier-bold": ParagraphStyle("TierBold", fontName="Helvetica-Bold", fontSize=6.85, leading=8.25, textColor=INK, alignment=TA_LEFT),
    "tier-head": ParagraphStyle("TierHead", fontName="Helvetica-Bold", fontSize=6.95, leading=8.3, textColor=WHITE, alignment=TA_LEFT),
}


def P(text, style="body"):
    return Paragraph(text, S[style])


def bullets(items, style="bullet"):
    return [Paragraph(item, S[style], bulletText="-") for item in items]


def table(rows, widths, *, compact=False):
    data = []
    for ri, row in enumerate(rows):
        built = []
        for ci, value in enumerate(row):
            if isinstance(value, Paragraph):
                built.append(value)
            elif ri == 0:
                built.append(P(str(value), "table-head"))
            elif ci == 0:
                built.append(P(str(value), "tier-bold" if compact else "table-bold"))
            else:
                built.append(P(str(value), "tier" if compact else "table"))
        data.append(built)
    obj = Table(data, colWidths=widths, hAlign="LEFT", repeatRows=1, splitByRow=1)
    obj.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 5.5 if compact else 6.5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5.5 if compact else 6.5),
        ("TOPPADDING", (0, 0), (-1, -1), 3.8 if compact else 4.8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3.8 if compact else 4.8),
        ("GRID", (0, 0), (-1, -1), 0.4, RULE),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [WHITE, PALE]),
        ("BACKGROUND", (0, 0), (-1, 0), DEEP),
        ("LINEBELOW", (0, 0), (-1, 0), 1.7, GREEN),
    ]))
    return obj


def draw_branded_background(c, doc):
    c.saveState()
    c.drawImage(str(BACKGROUND_PAGES[doc.page - 1]), 0, 0, width=PAGE_W, height=PAGE_H)
    c.setFillColor(WHITE)
    c.rect(0, 55, PAGE_W, 705, fill=1, stroke=0)
    c.restoreState()


story = []

# Page 2: strategic context and tailored partnership approach.
story += [P("A strategic community partnership", "h1")]
story += [P(
    "Beyond Code 2027: The Business of Tech is a free, one-day gathering scheduled for Saturday, "
    "3 April 2027 in Ibadan. The event will convene approximately 200 technology professionals, "
    "including founders, engineers, developers, product managers, designers, growth professionals, "
    "data and AI specialists, investors and operators. Its focus is the work that follows the code: "
    "building trust, communicating value, reaching customers and growing sustainable businesses."
)]
at_glance = [
    ["EVENT AT A GLANCE", "DETAIL"],
    ["Date and programme", "Saturday, 3 April 2027; 11:00 am to 3:00 pm"],
    ["Location", "Ibadan, Oyo State"],
    ["Audience", "Approximately 200 technology professionals, with investors and operators invited"],
    ["Entry", "Free, with registration"],
    ["Programme", "Perception Marketing; The Build: Shipping Faster with AI; Communication and Ethics; The Honest Panel"],
    ["Event features", "Live AI build, demo corner, question board and open networking"],
]
story += [table(at_glance, [112, BODY_W - 112]), Spacer(1, 7)]
story += [P("Why this partnership is relevant", "h2")]
story += [P(
    "Greenwood British School's technology and robotics activities, together with Valencia Schools' "
    "emphasis on innovation, leadership and creativity, provide a strong basis for collaboration. "
    "The proposed partnership would connect these interests with practitioners and businesses "
    "working across Nigeria's technology ecosystem."
)]
story += [P(
    "We propose Greenwood British School and Valencia Schools as Beyond Code 2027's <b>Official "
    "Community and Student Innovation Partner</b>. This route is designed around outreach, student "
    "participation and shared visibility rather than a fixed cash contribution. The schools may "
    "consider an optional sponsorship tier or in-kind contribution if that better suits their plans."
)]
story += [P("Partnership objective", "h2")]
story += [P(
    "The collaboration will give school communities a defined route to attend, volunteer and "
    "present selected student work, while helping Beyond Code extend its reach and deliver a more "
    "representative event. Both teams will agree the scope and practical arrangements in advance."
)]
story.append(PageBreak())

# Page 3: operational partnership solutions.
story += [P("Proposed partnership solutions", "h1")]
story += [P(
    "The partnership is organised around practical workstreams. The precise activity, timing and "
    "level of participation will be confirmed jointly, based on the schools' capacity and the event plan."
)]
workstreams = [
    ["WORKSTREAM", "SCHOOL ROLE", "BEYOND CODE ROLE"],
    ["Community outreach", "Share approved event announcements and the registration link through appropriate student and school channels when registration opens in January 2027.", "Provide final promotional copy, approved graphics, key dates and the live registration link."],
    ["Student engagement", "Identify relevant student communities and a school liaison for questions, registrations and project submissions.", "Provide clear participation information and coordinate any campus-facing outreach with the school liaison."],
    ["Volunteer mobilisation", "Invite suitable students to express interest in registration, hospitality and ushering roles; identify the appropriate school contact for the group.", "Provide role descriptions, expected time commitment, briefing information and a named event-day liaison."],
    ["Student project showcase", "Encourage students to submit products, prototypes or projects for consideration at the demo corner.", "Set the submission process and criteria, review proposals, and confirm selection, space, equipment and setup times."],
    ["Programme contribution", "Where useful, suggest an educator, student project representative or community contributor for a relevant programme moment.", "Confirm relevance, availability, session format, preparation and timing before any role is announced."],
]
story += [table(workstreams, [BODY_W * .205, BODY_W * .395, BODY_W * .40], compact=True), Spacer(1, 7)]
story += [P("Participation and delivery principles", "h2")]
story += bullets([
    "Participation is voluntary. The schools are not expected to guarantee attendance, volunteer numbers or project submissions. Any targets will be agreed jointly and reflect available capacity.",
    "Student roles will be age-appropriate. The schools will identify suitable participants and supervision arrangements; Beyond Code will brief volunteers and coordinate their event-day roles.",
    "Demo-corner participation is subject to review, event capacity and agreed display requirements. Selected projects, equipment, access and timing will be confirmed before the event.",
    "Use of school names, logos, student names, photographs or project details will follow the relevant approval and permission process.",
])
story += [P("Proposed coordination schedule", "h2")]
timeline = [
    ["WHEN", "JOINT ACTION"],
    ["December 2026", "Meet with the school executive team and confirm the preferred partnership route and points of contact."],
    ["January 2027", "Release the registration link and begin agreed outreach."],
    ["February-March 2027", "Confirm volunteer roles, student project submissions, approved assets and event-day arrangements."],
    ["3 April 2027", "Deliver the event and agreed student participation and partner recognition."],
    ["Within 30 days", "Review participation, feedback and agreed partnership outcomes."],
]
story += [table(timeline, [96, BODY_W - 96], compact=True)]
story.append(PageBreak())

# Page 4: reciprocal value and continuation.
story += [P("Value for Greenwood and Valencia", "h1")]
story += [P(
    "The proposed partnership is intended to create practical value for the schools and their "
    "students, while supporting Beyond Code's goal of connecting technology practice with business "
    "and community participation. Benefits are proposed for discussion and will be confirmed in the "
    "final activity brief."
)]
story += [P("Proposed value for the schools", "h2")]
story += bullets([
    "Recognition as Official Community and Student Innovation Partner on agreed Beyond Code communications, including the event website, social media announcements and event-day acknowledgements.",
    "A clear route for students and staff to register for a free event featuring practical sessions, a live AI build and conversations with technology professionals.",
    "An opportunity for selected student projects to be presented at the demo corner, subject to review, space and agreed technical requirements.",
    "A structured volunteer opportunity with defined roles, a briefing plan and event-day coordination agreed with the school contact.",
    "Opportunities for school representatives and participants to engage with founders, engineers, product and growth professionals, investors and operators.",
])
story += [P("Value for Beyond Code", "h2")]
story += [P(
    "The schools' participation can help extend approved event information into student and school "
    "communities, introduce student work to a wider professional audience and strengthen the event's "
    "connection to learning and talent development in Ibadan. Participation and outcomes will be "
    "reported as delivered; the proposal does not guarantee a particular attendance level, lead count, "
    "funding result or paid opportunity."
)]
story += [P("Opportunities beyond the 2027 event", "h2")]
story += [P(
    "If the first collaboration is useful to both teams, they may explore campus engagement, "
    "practical workshops, student showcases, career conversations or mentorship activities. Each "
    "future activity would be scoped separately through a brief setting out its purpose, audience, "
    "roles, communications, dates, resources and expected outputs. The 2027 partnership does not "
    "automatically commit either party to future events, funding, exclusivity or other resources."
)]
story += [P("Review and continuation", "h2")]
story += [P(
    "Following the event, the teams may review outreach, student participation, volunteer experience, "
    "demo activity and feedback. Any continuation, expansion or change in scope will be agreed in "
    "writing by both organisations. Either team may propose an activity for consideration; neither is "
    "obligated to proceed unless it has been expressly agreed."
)]
story.append(PageBreak())

# Page 5: existing sponsorship terms, presented as optional.
story += [P("Optional sponsorship and in-kind pathways", "h1")]
story += [P(
    "The community partnership is the recommended starting point. If Greenwood British School and "
    "Valencia Schools wish to extend their involvement through financial sponsorship, the following "
    "packages are available as indicative starting points. Each package and benefit will be confirmed "
    "in writing before the partnership is finalized."
)]
tiers = [
    ["BENEFIT", "TITLE PARTNER<br/>NGN 400,000<br/>1 available", "GOLD PARTNER<br/>NGN 200,000<br/>3 available", "SILVER PARTNER<br/>NGN 150,000<br/>5 available"],
    ["Presented by naming", "Yes", "-", "-"],
    ["Named programme moment", "One session", "One moment", "-"],
    ["Stage acknowledgement", "Opening and closing", "Opening and closing", "At the break"],
    ["Speaking or demo slot", "10 minutes", "5 minutes", "-"],
    ["Booth or display position", "Entrance", "Networking area", "Shared table"],
    ["Logo on badges and lanyards", "Yes", "Yes", "-"],
    ["Logo on stage backdrop", "Primary placement", "Yes", "Yes"],
    ["Website and social visibility", "Featured", "Yes", "Yes"],
    ["Attendee pack insert", "Yes", "Yes", "Yes"],
    ["Attendee contact details", "Only where attendees opt in", "Only where attendees opt in", "-"],
    ["Reserved partner registrations", "20", "10", "5"],
    ["Post-event appreciation", "Feature", "Post", "Post"],
    ["Renewal discussion for next edition", "First right", "First right", "-"],
]
story += [table(tiers, [BODY_W * .265, BODY_W * .245, BODY_W * .245, BODY_W * .245], compact=True)]
story += [Spacer(1, 6), P(
    "Registration remains free for attendees; reserved partner registrations are places held for "
    "nominated guests or team members. Within a tier, competing brands will not be assigned the same "
    "programme moment. Partner activity and recognition will follow the agreed delivery plan.", "small"
)]
story += [P("In-kind participation", "h2")]
story += [P(
    "The schools may also prefer to support a defined event requirement rather than select a cash "
    "tier. Possible contributions include venue or AV support where suitable and available, printing "
    "and badges, refreshments, student demo materials or prizes, photography and video, or streaming. "
    "Any contribution will be valued and matched to a recognition package by mutual agreement."
)]
story += [P(
    "All amounts are starting points. A community partnership may stand alone. Speaking, display, "
    "naming and data-sharing benefits require advance agreement and remain subject to availability, "
    "attendee choice and the final programme plan.", "small"
)]
story.append(PageBreak())

# Page 6: transparent budget and funding scenario.
story += [P("Event budget and use of funds", "h1")]
story += [P(
    "The current estimated delivery budget for Beyond Code 2027 is <b>NGN 2,000,000 "
    "(Two Million Naira)</b>. The budget supports the venue, production, speakers, attendee "
    "experience, event branding, communications and delivery requirements."
)]
budget = [
    ["BUDGET ITEM", "AMOUNT", "PLANNED USE"],
    ["Venue and hosting", "NGN 350,000", "Venue, facilities and hosting needs"],
    ["AV, sound, screens and power", "NGN 300,000", "Audio, display and reliable event power"],
    ["Speaker transport, accommodation and honoraria", "NGN 350,000", "Speaker travel and agreed participation costs"],
    ["Food and refreshments", "NGN 300,000", "Meals and refreshments for the event day"],
    ["Branding, badges, banners and printing", "NGN 150,000", "Event identity, badges and printed materials"],
    ["Photography and video", "NGN 200,000", "Event documentation and selected post-event assets"],
    ["Marketing and communications", "NGN 50,000", "Registration promotion and event updates"],
    ["Games and prizes", "NGN 150,000", "Participation activities and prizes"],
    ["Contingency", "NGN 150,000", "Unplanned delivery needs"],
    ["TOTAL EVENT BUDGET", "NGN 2,000,000", "Two Million Naira"],
]
budget_table = table(budget, [BODY_W * .36, BODY_W * .21, BODY_W * .43])
budget_table.setStyle(TableStyle([("BACKGROUND", (0, -1), (-1, -1), colors.HexColor("#EEE7F8")), ("LINEABOVE", (0, -1), (-1, -1), 1.7, GREEN)]))
story += [budget_table, Spacer(1, 8)]
story += [P("Illustrative sponsorship funding scenario", "h2")]
story += [P(
    "One Title Partner at NGN 400,000, one Gold Partner at NGN 200,000 and one Silver Partner "
    "at NGN 150,000 would contribute <b>NGN 750,000 (Seven Hundred and Fifty Thousand Naira)</b>. "
    "This is an illustrative mix, not a request that Greenwood or Valencia select a particular tier. "
    "Additional partners, custom packages and in-kind contributions may help meet the remaining "
    "funding requirement."
)]
story += [P("How contributions will be applied", "h2")]
story += [P(
    "Cash contributions will be recorded against the agreed package and event budget. In-kind "
    "support will be valued in advance, linked to the relevant budget item and recognized at a level "
    "agreed by both teams. The post-event summary will report partnership activity and available "
    "outcomes; it will not promise a financial return or a fixed number of leads."
)]
story += [P(
    "Budget figures are estimates and may be updated as venue, production and supplier costs are "
    "confirmed. Any material change to the proposed contribution or its benefits will be agreed "
    "before the partnership is finalized.", "small"
)]
story.append(PageBreak())

# Page 7: delivery, measurement, data, agreement and conclusion.
story += [P("Delivery, outcomes and next steps", "h1")]
story += [P("Roles and coordination", "h2")]
roles = [
    ["PARTY", "RESPONSIBILITY"],
    ["Beyond Code", "Appoint a partnership contact; provide approved event copy and assets; manage registration, volunteer briefings and demo-corner logistics; coordinate agreed event-day recognition; share a post-event summary."],
    ["Greenwood and Valencia", "Identify a school liaison; circulate approved announcements; coordinate student volunteer and demo interest; confirm school approvals for logos and student materials; advise on suitable student participation."],
]
story += [table(roles, [108, BODY_W - 108], compact=True)]
story += [P("Measurement and reporting", "h2")]
measures = [
    ["MEASURE", "TARGET OR REPORTING"],
    ["Attendance", "Approximately 200 people present on the day."],
    ["Useful connections", "Target of three new useful contacts per attendee, self-reported at exit."],
    ["Follow-up", "Five or more useful follow-up meetings within 30 days."],
    ["Practical learning", "Attendees identify one thing they plan to apply."],
    ["School partnership activity", "Report outreach reach or referral registrations where measurable, volunteer interest and participation, demo applications and selected projects, agreed recognition and student feedback."],
]
story += [table(measures, [137, BODY_W - 137], compact=True)]
story += [P("Data, consent and safeguarding", "h2")]
story += [P(
    "Attendee contact details will not be distributed as a general list or transferred simply because "
    "the partnership exists. Contact information will be shared with a partner only for attendees who "
    "opt in to that specific purpose, following clear notice and the agreed data-handling process under "
    "the Nigeria Data Protection Act 2023. Student participation, names, images and project information "
    "will be handled through the school's approval and safeguarding arrangements.", "body-tight"
)]
story += [P("The event team", "h2")]
story += [P(
    "<b>Olusanya Samuel, Convener:</b> overall responsibility for the event, speakers and partner relationships.<br/>"
    "<b>Abimbola Babatunde, Operations Lead:</b> logistics, communications and delivery plan.<br/>"
    "<b>Daniel Aboderin, Partnerships Lead:</b> partner engagement, coordination and communications.<br/>"
    "Ibadan-based volunteers support registration, hospitality, stage management and sponsor liaison.", "body-tight"
)]
story += [P("Agreement and next steps", "h2")]
story += bullets([
    "Meet with the Chairperson / Proprietor and school executive team to confirm the preferred community-partner route and discuss any optional sponsorship or in-kind support.",
    "Agree the activities, recognition, responsibilities, contacts, student permissions, data handling, dates and review process in a short written partnership agreement.",
    "Coordinate promotion, volunteer briefings and demo-corner participation against the agreed schedule.",
])
story += [P(
    "This proposal is a framework for discussion and is not, by itself, a binding contract or a guarantee "
    "of specific outcomes. Neither organisation is committed to a financial contribution, future activity, "
    "exclusivity or resource commitment unless it is expressly agreed in writing.", "small"
)]
story += [P(
    "We would be pleased to welcome Greenwood British School and Valencia Schools as Beyond Code "
    "2027's Official Community and Student Innovation Partner. We look forward to meeting with your "
    "executive team and agreeing the form of participation that best serves both organisations.", "body-tight"
)]
story += [P(
    "<b>Daniel Aboderin</b> | Partnerships Lead | aboderindaniel482@gmail.com<br/>"
    "<b>Olusanya Samuel</b> | Convener | WhatsApp: 0805 967 4789<br/>"
    "Beyond Code 2027: The Business of Tech", "small"
)]

with pdfplumber.open(str(BASE)) as source_pdf:
    for page_number, page in enumerate(source_pdf.pages[1:], start=1):
        bg_path = TEMP / f"greenwood_branded_background_{page_number}.png"
        page.to_image(resolution=180).save(str(bg_path), format="PNG")
        BACKGROUND_PAGES.append(bg_path)

doc = SimpleDocTemplate(str(OVERLAY), pagesize=A4, leftMargin=LEFT, rightMargin=RIGHT, topMargin=92, bottomMargin=64)
doc.build(story, onFirstPage=draw_branded_background, onLaterPages=draw_branded_background)

base = PdfReader(str(BASE))
over = PdfReader(str(OVERLAY))
if len(base.pages) != 7 or len(over.pages) != 6:
    raise RuntimeError(f"Expected 7 source pages and 6 replacement pages; got {len(base.pages)} and {len(over.pages)}")
writer = PdfWriter()
writer.add_page(base.pages[0])
for composite_page in over.pages:
    writer.add_page(composite_page)
writer.add_metadata({
    "/Title": "Beyond Code 2027 Sponsorship and Community Partnership Proposal - Greenwood British School and Valencia Schools",
    "/Author": "Beyond Code 2027: The Business of Tech",
})
with OUTPUT.open("wb") as stream:
    writer.write(stream)
print(f"Created {OUTPUT}")
