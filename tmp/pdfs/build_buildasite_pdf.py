from html import escape
from pathlib import Path

from docx import Document
from docx.oxml.ns import qn
from docx.oxml.text.paragraph import CT_P
from docx.oxml.table import CT_Tbl
from docx.text.paragraph import Paragraph
from docx.table import Table as DocxTable
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont as PdfTTFont
from reportlab.platypus import BaseDocTemplate, Frame, PageBreak, PageTemplate, Paragraph as PdfParagraph, Spacer, Table, TableStyle
from reportlab.pdfgen.canvas import Canvas


ROOT = Path(r"C:\Users\Admin\Documents\GitHub\BeyondCode")
DOCX_PATH = ROOT / "output/pdf/Nigeria-SME-Website-Builder-Blueprint.docx"
PDF_PATH = ROOT / "output/pdf/Nigeria-SME-Website-Builder-Blueprint.pdf"
TEMP_DIR = ROOT / "tmp/pdfs"
FONT_WOFF2 = ROOT / "node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2"
FONT_REGULAR = TEMP_DIR / "BuildaSite-Manrope-Regular.ttf"
FONT_BOLD = TEMP_DIR / "BuildaSite-Manrope-Bold.ttf"
FONT_NAIRA = Path(r"C:\Windows\Fonts\arial.ttf")

GREEN = colors.HexColor("#155B45")
DARK = colors.HexColor("#1D2A25")
BODY = colors.HexColor("#35423C")
MUTED = colors.HexColor("#66736D")
PALE = colors.HexColor("#EEF4F1")
LINE = colors.HexColor("#D9E4DE")
AMBER = colors.HexColor("#C38426")
CREAM = colors.HexColor("#FFF8EA")
WHITE = colors.white


def set_font_names(font, subfamily, unique_id, postscript_name):
    values = {
        1: "Manrope", 2: subfamily, 3: unique_id,
        4: f"Manrope {subfamily}", 6: postscript_name,
        16: "Manrope", 17: subfamily,
    }
    for name_id, value in values.items():
        font["name"].setName(value, name_id, 3, 1, 0x409)
        font["name"].setName(value, name_id, 1, 0, 0)


def make_static_font(weight, destination, subfamily, unique_id, postscript_name):
    font = TTFont(FONT_WOFF2)
    font = instantiateVariableFont(font, {"wght": weight}, inplace=False)
    font.flavor = None
    set_font_names(font, subfamily, unique_id, postscript_name)
    font.save(destination)


TEMP_DIR.mkdir(parents=True, exist_ok=True)
make_static_font(400, FONT_REGULAR, "Regular", "BuildaSiteManropeRegular2026", "Manrope-Regular")
make_static_font(700, FONT_BOLD, "Bold", "BuildaSiteManropeBold2026", "Manrope-Bold")
pdfmetrics.registerFont(PdfTTFont("Manrope", str(FONT_REGULAR)))
pdfmetrics.registerFont(PdfTTFont("Manrope-Bold", str(FONT_BOLD)))
pdfmetrics.registerFont(PdfTTFont("ArialNaira", str(FONT_NAIRA)))
pdfmetrics.registerFontFamily("Manrope", normal="Manrope", bold="Manrope-Bold", italic="Manrope", boldItalic="Manrope-Bold")


def styles():
    result = getSampleStyleSheet()
    result.add(ParagraphStyle("BodyBuilda", fontName="Manrope", fontSize=9.4, leading=13.1, textColor=BODY, spaceAfter=5.0, allowWidows=0, allowOrphans=0))
    result.add(ParagraphStyle("BodyCompact", fontName="Manrope", fontSize=7.8, leading=9.7, textColor=DARK, spaceAfter=0.5))
    result.add(ParagraphStyle("PageKicker", fontName="Manrope-Bold", fontSize=7.5, leading=9, textColor=GREEN, spaceAfter=5, tracking=0.5))
    result.add(ParagraphStyle("Eyebrow", fontName="Manrope-Bold", fontSize=8.1, leading=10, textColor=AMBER, spaceAfter=12, tracking=1.0))
    result.add(ParagraphStyle("CoverTitle", fontName="Manrope-Bold", fontSize=31, leading=34, textColor=GREEN, spaceAfter=5))
    result.add(ParagraphStyle("CoverSubTitle", fontName="Manrope-Bold", fontSize=17, leading=21, textColor=DARK, spaceAfter=7))
    result.add(ParagraphStyle("CoverDeck", fontName="Manrope", fontSize=10.3, leading=14, textColor=MUTED, spaceAfter=12))
    result.add(ParagraphStyle("CoverCallout", fontName="Manrope", fontSize=8.8, leading=12.0, textColor=BODY, spaceAfter=0))
    result.add(ParagraphStyle("HeadingBuilda", fontName="Manrope-Bold", fontSize=14.7, leading=17.4, textColor=DARK, spaceBefore=1, spaceAfter=7, keepWithNext=True))
    result.add(ParagraphStyle("SubHeadingBuilda", fontName="Manrope-Bold", fontSize=10.4, leading=12.8, textColor=GREEN, spaceBefore=5, spaceAfter=4, keepWithNext=True))
    result.add(ParagraphStyle("ReferenceBuilda", fontName="Manrope", fontSize=7.9, leading=10.1, textColor=GREEN, spaceAfter=2.5))
    result.add(ParagraphStyle("BulletBuilda", fontName="Manrope", fontSize=9.4, leading=13.0, textColor=BODY, leftIndent=13, firstLineIndent=-8, bulletIndent=0, bulletFontName="Manrope", bulletFontSize=9.4, bulletColor=GREEN, spaceAfter=3.2))
    result.add(ParagraphStyle("TableHeadBuilda", fontName="Manrope-Bold", fontSize=7.8, leading=9.5, textColor=WHITE, spaceAfter=0))
    return result


STYLE = styles()


def paragraph_markup(paragraph):
    pieces = []

    def run_markup(run, url=None):
        fragments = []
        for node in run.iter():
            if node.tag == qn("w:t"):
                fragments.append(escape(node.text or ""))
            elif node.tag in (qn("w:br"), qn("w:cr")):
                fragments.append("<br/>")
        text = "".join(fragments)
        if not text:
            return ""
        text = text.replace("₦", '<font name="ArialNaira">₦</font>')
        text = text.replace("\n", "<br/>").replace("\t", " &nbsp; ")
        rpr = run.find(qn("w:rPr"))
        b = rpr.find(qn("w:b")) if rpr is not None else None
        i = rpr.find(qn("w:i")) if rpr is not None else None
        u = rpr.find(qn("w:u")) if rpr is not None else None
        if b is not None and b.get(qn("w:val"), "1") != "0":
            text = f"<b>{text}</b>"
        if i is not None and i.get(qn("w:val"), "1") != "0":
            text = f"<i>{text}</i>"
        if u is not None and u.get(qn("w:val"), "single") != "none":
            text = f"<u>{text}</u>"
        if url:
            text = f'<link href="{escape(url, quote=True)}" color="#155B45">{text}</link>'
        return text

    for child in paragraph._p.iterchildren():
        if child.tag == qn("w:r"):
            pieces.append(run_markup(child))
        elif child.tag == qn("w:hyperlink"):
            rel_id = child.get(qn("r:id"))
            url = paragraph.part.rels[rel_id].target_ref if rel_id and rel_id in paragraph.part.rels else None
            for run in child.findall(qn("w:r")):
                pieces.append(run_markup(run, url))
    return "".join(pieces).strip() or "&nbsp;"


TABLE_PROPORTIONS = {
    0: [0.34, 0.66],
    1: [0.50, 0.50],
    2: [0.12, 0.13, 0.14, 0.17, 0.44],
    3: [0.18, 0.40, 0.42],
    4: [0.34, 0.66],
    5: [0.18, 0.31, 0.51],
    6: [0.18, 0.31, 0.51],
    7: [0.19, 0.32, 0.49],
    8: [0.24, 0.35, 0.41],
    9: [0.34, 0.66],
    10: [0.30, 0.70],
    11: [0.27, 0.73],
    12: [0.34, 0.66],
    13: [0.16, 0.40, 0.44],
    14: [0.29, 0.71],
}


def make_table(docx_table, width, index, cover=False):
    proportions = TABLE_PROPORTIONS.get(index, [1 / len(docx_table.columns)] * len(docx_table.columns))
    col_widths = [width * p for p in proportions]
    data = []
    for ri, row in enumerate(docx_table.rows):
        row_data = []
        for ci, cell in enumerate(row.cells):
            contents = "<br/>".join(paragraph_markup(p) for p in cell.paragraphs if p.text or p._p.xpath('.//w:hyperlink'))
            if not contents:
                contents = "&nbsp;"
            if index == 2 and ri > 0:
                cell_style = ParagraphStyle("PricingCell", parent=STYLE["BodyCompact"], fontSize=7.2, leading=8.4, alignment=1 if ci in (1, 2, 3) else 0)
            elif index == 13 and ri > 0:
                cell_style = ParagraphStyle("PlanCell", parent=STYLE["BodyCompact"], fontSize=7.25, leading=8.65)
            elif index == 7 and ri > 0:
                cell_style = ParagraphStyle("StackCell", parent=STYLE["BodyCompact"], fontSize=7.3, leading=8.8)
            else:
                cell_style = STYLE["TableHeadBuilda"] if ri == 0 else STYLE["BodyCompact"]
            if ri == 0:
                cell_style = ParagraphStyle("HeaderCell", parent=STYLE["TableHeadBuilda"], fontSize=7.15 if index == 2 else (7.3 if index == 13 else 7.8), leading=8.4 if index in (2, 13) else 9.4)
            row_data.append(PdfParagraph(contents, cell_style))
        data.append(row_data)
    table = Table(data, colWidths=col_widths, repeatRows=1, hAlign="LEFT", splitByRow=1)
    cmds = [
        ("BACKGROUND", (0, 0), (-1, 0), GREEN),
        ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 6 if index in (2, 7, 13) else 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6 if index in (2, 7, 13) else 7),
        ("TOPPADDING", (0, 0), (-1, -1), 4.4 if index in (2, 7, 13) else 5.0),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4.4 if index in (2, 7, 13) else 5.0),
        ("LINEBELOW", (0, 0), (-1, 0), 0.7, GREEN),
        ("LINEBELOW", (0, 1), (-1, -1), 0.35, LINE),
        ("BOX", (0, 0), (-1, -1), 0.45, LINE),
    ]
    for ri in range(1, len(data)):
        if ri % 2 == 1:
            cmds.append(("BACKGROUND", (0, ri), (-1, ri), PALE))
    if cover:
        cmds.extend([("LEFTPADDING", (0, 0), (-1, -1), 8), ("RIGHTPADDING", (0, 0), (-1, -1), 8), ("TOPPADDING", (0, 0), (-1, -1), 6), ("BOTTOMPADDING", (0, 0), (-1, -1), 6)])
    table.setStyle(TableStyle(cmds))
    return table


def callout(items, width, background, border):
    inner = [PdfParagraph(item, STYLE["CoverCallout"]) for item in items if item]
    box = Table([[inner]], colWidths=[width], hAlign="LEFT")
    box.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), background), ("BOX", (0, 0), (-1, -1), 0.65, border),
        ("LINEBEFORE", (0, 0), (0, -1), 3, border), ("LEFTPADDING", (0, 0), (-1, -1), 10),
        ("RIGHTPADDING", (0, 0), (-1, -1), 10), ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
    ]))
    return box


def story_for(document, width):
    story = []
    cover = True
    cover_summary = []
    table_index = 0
    body = document.element.body
    for child in body.iterchildren():
        if isinstance(child, CT_P):
            paragraph = Paragraph(child, document)
            has_break = bool(paragraph._p.xpath('.//w:br[@w:type="page"]'))
            text = paragraph.text.strip()
            if cover and has_break:
                if cover_summary:
                    story.append(callout(cover_summary, width, PALE, GREEN))
                    story.append(Spacer(1, 9))
                story.append(PageBreak())
                cover = False
                continue
            if not text:
                if has_break:
                    story.append(PageBreak())
                continue
            markup = paragraph_markup(paragraph)
            style_name = paragraph.style.name if paragraph.style else "Normal"
            if cover:
                if text.startswith("PAGE 01,"):
                    story.append(PdfParagraph(markup, STYLE["PageKicker"]))
                elif text == "PRODUCT AND TECHNICAL BLUEPRINT":
                    story.append(PdfParagraph(markup, STYLE["Eyebrow"]))
                elif style_name == "Title" or text.startswith("BuildaSite\n"):
                    story.append(PdfParagraph("BuildaSite", STYLE["CoverTitle"]))
                    story.append(PdfParagraph("Nigeria-first website builder", STYLE["CoverSubTitle"]))
                elif style_name == "Subtitle":
                    story.append(PdfParagraph(markup, STYLE["CoverDeck"]))
                elif text.startswith("Chosen working brand:"):
                    if cover_summary:
                        story.append(callout(cover_summary, width, PALE, GREEN))
                        story.append(Spacer(1, 9))
                        cover_summary.clear()
                    note = (
                        '<b>Working name:</b> BuildaSite · <b>Tagline:</b> Your business online, in minutes.<br/>'
                        '<b>Name check:</b> A similarly named website builder is active at '
                        '<link href="https://www.buildasite.co/" color="#155B45">buildasite.co</link>. '
                        'Treat BuildaSite as provisional until Nigerian company-name, trademark, domain, '
                        'and social-handle checks clear it.'
                    )
                    story.append(callout([note], width, CREAM, AMBER))
                    story.append(Spacer(1, 9))
                else:
                    cover_summary.append(markup)
                continue

            if text.startswith("PAGE "):
                story.append(Spacer(1, 1))
                story.append(PdfParagraph(markup, STYLE["PageKicker"]))
            elif style_name == "Heading 1":
                story.append(PdfParagraph(markup, STYLE["HeadingBuilda"]))
            elif style_name == "Heading 2":
                story.append(PdfParagraph(markup, STYLE["SubHeadingBuilda"]))
            elif style_name.startswith("List Bullet"):
                story.append(PdfParagraph(markup, STYLE["BulletBuilda"], bulletText="•"))
            elif text.startswith("Reference:") or text.startswith("-"):
                story.append(PdfParagraph(markup, STYLE["ReferenceBuilda"]))
            else:
                story.append(PdfParagraph(markup, STYLE["BodyBuilda"]))
            if has_break:
                story.append(PageBreak())
        elif isinstance(child, CT_Tbl):
            table = DocxTable(child, document)
            story.append(make_table(table, width, table_index, cover=cover))
            story.append(Spacer(1, 8 if cover else (3.5 if table_index in (2, 7, 13) else 5.2)))
            table_index += 1
    return story


class NumberedCanvas(Canvas):
    def __init__(self, *args, **kwargs):
        Canvas.__init__(self, *args, **kwargs)
        self.states = []

    def showPage(self):
        self.states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        total = len(self.states)
        for state in self.states:
            self.__dict__.update(state)
            self.draw_footer(total)
            Canvas.showPage(self)
        Canvas.save(self)

    def draw_footer(self, total):
        self.saveState()
        width, _ = letter
        left, right = 0.78 * inch, width - 0.78 * inch
        self.setStrokeColor(LINE)
        self.setLineWidth(0.55)
        self.line(left, 0.62 * inch, right, 0.62 * inch)
        self.setFillColor(MUTED)
        self.setFont("Manrope", 7.4)
        self.drawString(left, 0.42 * inch, "Product and technical blueprint  ·  December 2026")
        self.setFont("Manrope-Bold", 7.4)
        self.setFillColor(GREEN)
        self.drawRightString(right, 0.42 * inch, f"{self._pageNumber:02d}  /  {total:02d}")
        self.restoreState()


def draw_header(canvas, doc):
    canvas.saveState()
    width, height = letter
    left, right = doc.leftMargin, width - doc.rightMargin
    canvas.setFillColor(GREEN)
    if doc.page == 1:
        canvas.roundRect(left, height - 0.47 * inch, right - left, 4, 2, fill=1, stroke=0)
    else:
        canvas.setFont("Manrope-Bold", 7.5)
        canvas.drawString(left, height - 0.48 * inch, "BUILDASITE")
        canvas.setFont("Manrope", 7.3)
        canvas.setFillColor(MUTED)
        canvas.drawRightString(right, height - 0.48 * inch, "NIGERIA SME WEBSITE BUILDER")
        canvas.setStrokeColor(LINE)
        canvas.setLineWidth(0.55)
        canvas.line(left, height - 0.58 * inch, right, height - 0.58 * inch)
    canvas.restoreState()


document = Document(DOCX_PATH)
pdf = BaseDocTemplate(
    str(PDF_PATH), pagesize=letter, leftMargin=0.78 * inch, rightMargin=0.78 * inch,
    topMargin=0.78 * inch, bottomMargin=0.82 * inch,
    title="BuildaSite | Nigeria SME Website Builder Blueprint",
    author="BuildaSite product planning",
    subject="Product, technical stack, pricing and launch plan for Nigerian SMEs",
)
frame = Frame(pdf.leftMargin, pdf.bottomMargin, pdf.width, pdf.height, id="main", leftPadding=0, rightPadding=0, topPadding=0.04 * inch, bottomPadding=0)
pdf.addPageTemplates([PageTemplate(id="branded", frames=[frame], onPage=draw_header)])
pdf.build(story_for(document, pdf.width), canvasmaker=NumberedCanvas)
print(PDF_PATH)
