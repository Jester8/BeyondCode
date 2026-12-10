from pathlib import Path

from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn


ROOT = Path(r"C:\Users\Admin\Documents\GitHub\BeyondCode")
DOCX_PATH = ROOT / "output/pdf/Nigeria-SME-Website-Builder-Blueprint.docx"
GREEN = "155B45"
PALE = "EEF4F1"
WHITE = "FFFFFF"
doc = Document(DOCX_PATH)


def set_cell_text(cell, text, size=8.5, bold=False, color=None, alignment=None):
    cell.text = text
    for paragraph in cell.paragraphs:
        paragraph.paragraph_format.space_after = Pt(0)
        if alignment is not None:
            paragraph.alignment = alignment
        for run in paragraph.runs:
            run.font.name = "Manrope"
            run.font.size = Pt(size)
            run.font.bold = bold
            if color:
                run.font.color.rgb = RGBColor.from_string(color)


def set_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shading = tc_pr.find(qn("w:shd"))
    if shading is None:
        shading = OxmlElement("w:shd")
        tc_pr.append(shading)
    shading.set(qn("w:fill"), fill)


def format_table(table, widths, header_size=8.1, body_size=8.1, numeric_cols=()):
    table.autofit = False
    for col_idx, width in enumerate(widths):
        table.columns[col_idx].width = Inches(width)
    for row_idx, row in enumerate(table.rows):
        for col_idx, cell in enumerate(row.cells):
            cell.width = Inches(widths[col_idx])
            set_shading(cell, GREEN if row_idx == 0 else (PALE if row_idx % 2 == 1 else WHITE))
            align = 1 if col_idx in numeric_cols and row_idx > 0 else None
            set_cell_text(
                cell,
                cell.text,
                size=header_size if row_idx == 0 else body_size,
                bold=row_idx == 0,
                color=WHITE if row_idx == 0 else None,
                alignment=align,
            )


def set_paragraph(paragraph, text, size=9.5):
    paragraph.text = text
    for run in paragraph.runs:
        run.font.name = "Manrope"
        run.font.size = Pt(size)


def remove_paragraph(paragraph):
    paragraph._p.getparent().remove(paragraph._p)


# Page 4: show the requested billing choices, including the annual savings.
pricing = doc.tables[2]
pricing.add_column(Inches(0.92))
pricing.add_column(Inches(1.15))
pricing_rows = [
    ("Plan", "Monthly", "6 months prepaid", "Annual prepaid\n30% off", "Suggested included features"),
    ("Free", "₦0", "—", "—", "Platform subdomain, 3 pages, basic theme and editor, small monthly AI allowance, platform branding, simple contact links."),
    ("Starter", "₦20,000", "₦120,000", "₦168,000\nSave ₦72,000", "Custom branding, up to 5 pages, image library, social links, WhatsApp CTA, basic SEO, modest AI quota; domain extra."),
    ("Business", "₦50,000", "₦300,000", "₦420,000\nSave ₦180,000", "Up to 20 pages, forms and lead inbox, analytics, blog or updates, 2 collaborators, higher AI quota, priority support; domain extra."),
    ("Commerce", "₦70,000", "₦420,000", "₦588,000\nSave ₦252,000", "Product catalogue, enquiry/order flows, larger media and AI limits, advanced SEO, 5 collaborators, export and priority support; domain extra."),
]
while len(pricing.rows) < len(pricing_rows):
    pricing.add_row()
while len(pricing.rows) > len(pricing_rows):
    row = pricing.rows[-1]
    row._tr.getparent().remove(row._tr)
for row_idx, row_data in enumerate(pricing_rows):
    for col_idx, value in enumerate(row_data):
        set_cell_text(pricing.rows[row_idx].cells[col_idx], value, size=7.7 if row_idx == 0 else 8.0, bold=row_idx == 0, color=WHITE if row_idx == 0 else None, alignment=1 if col_idx in (1, 2, 3) and row_idx > 0 else None)
format_table(pricing, [0.70, 0.80, 0.90, 1.18, 2.92], header_size=7.5, body_size=7.8, numeric_cols=(1, 2, 3))

for paragraph in doc.paragraphs:
    if paragraph.text.startswith("Bill monthly first."):
        set_paragraph(
            paragraph,
            "Monthly plans renew every month. Six-month plans are prepaid at six times the monthly list price; annual plans are prepaid at twelve times the monthly price with 30% off the subscription fee. This draft assumes no extra discount on a six-month term. The domain and its renewal are separate pass-through charges at the registrar's live price; the annual discount does not apply to domains. Show the billing term, total due now, next renewal date, renewal setting, domain cost, and cancellation steps before checkout.",
        )
    elif paragraph.text.startswith("On a small phone, keep each step single-purpose"):
        set_paragraph(
            paragraph,
            paragraph.text + " Add short, captioned video guides at the point of need: choose a theme, edit text and images, add social or WhatsApp links, generate a first draft, publish, connect a domain, and understand billing. Target ten launch guides of one to three minutes each, with transcripts, compressed mobile playback, and no autoplay.",
        )
    elif paragraph.text.startswith("Use a TypeScript-first stack."):
        set_paragraph(
            paragraph,
            "Use a TypeScript-first stack. The current workspace already uses Next.js, React, and TypeScript, so keeping that foundation reduces setup time and lets the team reuse existing UI work. Build a modular monolith first: clear server-side modules for accounts, sites, content, billing, domains, AI, and support, plus a Node.js worker for slow tasks. Keep tenant authorization in the application and database access layer; use staging and production environments from the first deployment.",
        )
    elif paragraph.text.startswith("Start with one Nigerian payment gateway"):
        set_paragraph(
            paragraph,
            "Start with Paystack behind a payment-provider interface. Its current plan documentation lists monthly, biannually (every six months), and annual intervals. For Nigeria, the published subscriptions guide lists cards and Direct Debit; do not present one-time bank transfer or USSD as automatic renewal methods. Build separate plan records for each billing term, verify signed webhooks before changing access, reconcile invoices, and provide a clear payment-update path. The provider documentation says failed subscription charges are not retried automatically, so implement and test the recovery reminders and grace-period policy instead of assuming retries. Confirm channel availability and merchant eligibility during onboarding.",
        )
    elif paragraph.text.startswith("Create support articles and short setup videos"):
        set_paragraph(
            paragraph,
            "Create a mobile-first help centre and ten short launch video guides. Each guide should have captions, a transcript, a clear title and thumbnail, and a low-bandwidth playback option. Give owners help links inside the editor beside the task being explained. Add a staff tool to create, revise, order, publish, and retire guides, and track views and completions without collecting unnecessary personal data. Set response targets for domain and payment issues, then review tickets weekly to find confusing product flows.",
        )
    elif paragraph.text.startswith("Release in stages so the first customers can publish useful sites"):
        set_paragraph(
            paragraph,
            "Plan an eight-week MVP build from 8 December 2026 through 1 February 2027, followed by a controlled launch during 2–8 February. The schedule assumes a small cross-functional team, prompt partner selection, and a deliberately bounded first release: twenty responsive theme variants, structured editing, AI-assisted drafts, subdomain publishing, domain connection, paid plans, platform admin, and the video help library. If registrar automation is not ready, launch with guided manual DNS setup and keep sites publishable on platform subdomains.",
        )
    elif paragraph.text.startswith("Use a small pilot cohort and weekly review."):
        set_paragraph(
            paragraph,
            "Launch gates: no unresolved critical security issue or cross-tenant access defect; successful backup restore; verified payment webhooks; working publish and domain flows; all twenty themes usable on mobile; ten captioned guides available; and a staffed support channel. Track publish-within-24-hours, save/publish failures, renewal success, domain setup time, enquiry actions, support load, AI cost per published site, and video completion.",
        )

# Update the customer journey's final step to point to the in-product video help.
journey = doc.tables[3]
set_cell_text(
    journey.rows[7].cells[2],
    "Provide a simple checklist, reminders, in-context video guides, and usage insights.",
    size=8.1,
)
format_table(journey, [0.88, 2.72, 2.90], header_size=8.1, body_size=8.0)

# Page 11: sharpen the implementation stack and separate AI from payment details.
stack = doc.tables[7]
stack_data = [
    ("Layer", "Recommendation", "Reason"),
    ("Web app and public sites", "Next.js App Router, React, TypeScript", "One codebase for the dashboard, editor, and published sites; use server rendering for public pages and interactive components for editing."),
    ("UI and forms", "Tailwind CSS, accessible component primitives, React Hook Form, Zod", "Share design tokens across twenty themes; validate forms and preserve keyboard access."),
    ("App API and jobs", "Next.js route handlers/server actions plus a TypeScript Node.js worker", "Keep provider secrets server-side; run AI, image, email, and domain work outside user requests."),
    ("Data and tenancy", "Managed PostgreSQL with Drizzle ORM", "Keep workspaces, sites, content, billing, and audit data relational; enforce workspace access on every write."),
    ("Queue and cache", "Managed Redis or Valkey with BullMQ", "Run retryable background tasks with idempotency keys; keep PostgreSQL as the source of truth."),
    ("Media", "S3-compatible object storage plus image transformation and CDN", "Keep original uploads, serve responsive WebP/AVIF images, and avoid pushing large video files through the app server."),
    ("Domains and edge", "NiRA-accredited registrar partner; Cloudflare DNS/CDN/WAF or equivalent", "Support platform subdomains, guided custom DNS, domain verification, and managed certificates while the customer remains registrant."),
    ("Billing", "Paystack Subscriptions API with signed webhooks", "Model monthly, six-month, and annual plans separately; reconcile invoices and give owners a payment-recovery path."),
    ("AI generation", "OpenAI Responses API with strict JSON Schema output and a provider adapter", "Generate a validated editable site draft, keep generated code out of the runtime, and measure usage by plan."),
    ("Delivery and quality", "Africa-capable managed hosting, GitHub Actions, Vitest, Playwright, backups, and OpenTelemetry-compatible monitoring", "Use a Cape Town region as a candidate, then benchmark Nigerian networks and review transfer/security needs before selection."),
]
while len(stack.rows) < len(stack_data):
    stack.add_row()
while len(stack.rows) > len(stack_data):
    row = stack.rows[-1]
    row._tr.getparent().remove(row._tr)
for row_idx, values in enumerate(stack_data):
    for col_idx, value in enumerate(values):
        set_cell_text(stack.rows[row_idx].cells[col_idx], value, size=8.1 if row_idx == 0 else 7.6, bold=row_idx == 0, color=WHITE if row_idx == 0 else None)
format_table(stack, [1.20, 2.04, 3.16], header_size=8.1, body_size=7.55)

# Page 13: persist the help/video catalogue as managed product content.
data_model = doc.tables[9]
help_row = data_model.add_row().cells
set_cell_text(help_row[0], "Help and video guide", size=8.2)
set_cell_text(help_row[1], "Guide ID, title, topic, locale, video URL, captions/transcript, thumbnail, publish state, version, order, and aggregate views/completions.", size=8.2)
format_table(data_model, [2.20, 4.20], header_size=8.1, body_size=8.0)

# Page 16: give staff a controlled guide-management area.
admin = doc.tables[11]
guide_row = admin.add_row().cells
set_cell_text(guide_row[0], "Help and video guides", size=8.2)
set_cell_text(guide_row[1], "Create, revise, caption, order, publish, and retire guides; connect each guide to an editor task; review aggregate views and completions.", size=8.2)
format_table(admin, [1.70, 4.70], header_size=8.1, body_size=8.0)

# Page 19: replace the broad staged roadmap with dated, testable delivery weeks.
for paragraph in doc.paragraphs:
    if paragraph.style and paragraph.style.name == "Heading 1" and paragraph.text == "Delivery roadmap and measurable outcomes":
        set_paragraph(paragraph, "Eight-week build plan and February launch", size=15)
        break
roadmap = doc.tables[13]
schedule = [
    ("Week and dates", "Build focus", "Exit evidence"),
    ("1, 8–14 Dec", "SME discovery, MVP scope, flows, name and partner checks.", "Scope and acceptance agreed; payment and registrar paths identified."),
    ("2, 15–21 Dec", "App foundation, sign-in, workspaces, database schema, CI and staging.", "Staging deploy works; workspace access is enforced and checked."),
    ("3, 22–28 Dec", "Design system, content schema, twenty responsive theme variants and previews.", "All twenty themes preview cleanly on phone and desktop."),
    ("4, 29 Dec–4 Jan", "Page/section editor, image library, social links, preview, publish and subdomain.", "A pilot owner edits content and publishes a versioned site."),
    ("5, 5–11 Jan", "Prompt-to-site draft, structured validation, quotas, help centre and ten video guides.", "AI creates an editable draft; guides have captions, transcript and mobile playback."),
    ("6, 12–18 Jan", "Paystack monthly/six-month/annual plans, webhooks, invoices, registrar sandbox and DNS.", "Billing events reconcile; domain search and connect pass partner tests."),
    ("7, 19–25 Jan", "Superadmin, roles, audit, privacy/security, accessibility, performance and restore.", "Staff controls work; no cross-tenant access; backup restore and mobile checks pass."),
    ("8, 26 Jan–1 Feb", "Pilot with Nigerian SMEs, UAT, fixes, help content and launch rehearsal.", "No open critical defects; owner/support runbooks and launch checklist signed."),
    ("Launch, 2–8 Feb", "Controlled production release, daily monitoring and rapid support.", "Pilot sites remain publishable; rollback and customer-support routes are ready."),
]
while len(roadmap.rows) < len(schedule):
    roadmap.add_row()
while len(roadmap.rows) > len(schedule):
    row = roadmap.rows[-1]
    row._tr.getparent().remove(row._tr)
for row_idx, values in enumerate(schedule):
    for col_idx, value in enumerate(values):
        set_cell_text(roadmap.rows[row_idx].cells[col_idx], value, size=7.7 if row_idx == 0 else 7.4, bold=row_idx == 0, color=WHITE if row_idx == 0 else None)
format_table(roadmap, [1.05, 2.65, 2.70], header_size=7.7, body_size=7.35)

# Remove old scale-stage KPI bullets; the dated plan now has a compact launch-gates paragraph.
for paragraph in list(doc.paragraphs):
    if paragraph.text.startswith(("Activation:", "Quality:", "Commercial:", "Customer value:")):
        remove_paragraph(paragraph)

decisions = doc.tables[14]
for row in decisions.rows:
    label = row.cells[0].text.strip()
    if label == "Price points":
        set_cell_text(
            row.cells[1],
            "Starter: ₦20,000 monthly, ₦120,000 for six months, or ₦168,000 annually. Business: ₦50,000 monthly, ₦300,000 for six months, or ₦420,000 annually. Commerce: ₦70,000 monthly, ₦420,000 for six months, or ₦588,000 annually. Annual totals include 30% off subscription fees; domains are separate.",
            size=8.0,
        )
        break
launch_row = decisions.add_row().cells
set_cell_text(launch_row[0], "Launch target", size=8.0)
set_cell_text(launch_row[1], "Build complete by 1 February 2027; controlled production launch during 2–8 February, after pilot and partner sign-off.", size=8.0)
format_table(decisions, [1.78, 4.62], header_size=8.1, body_size=7.9)

# Keep Manrope and metadata consistent after adding new paragraphs/cells.
for table in doc.tables:
    for row in table.rows:
        for cell in row.cells:
            for paragraph in cell.paragraphs:
                for run in paragraph.runs:
                    run.font.name = "Manrope"

doc.core_properties.title = "BuildaSite, Nigeria-first Website Builder Blueprint"
doc.core_properties.subject = "Product, technical stack, pricing and launch plan for Nigerian SMEs"
doc.save(DOCX_PATH)
print(DOCX_PATH)
