<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Beyond Code Academy: Brand Guidelines</title>
<style>
@font-face { font-family: 'Manrope'; font-weight: 200 800; src: url('../../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2') format('woff2'); }
@font-face { font-family: 'Chakra Petch'; font-weight: 700; src: url('../../node_modules/@fontsource/chakra-petch/files/chakra-petch-latin-700-normal.woff2') format('woff2'); }
@font-face { font-family: 'JetBrains Mono'; font-weight: 400; src: url('../../node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2') format('woff2'); }
:root { --ink:#0b0a12; --text:#2a2833; --muted:#65616f; --rule:#e4e1ea; --soft:#f7f5fb; --paper:#f4f4f1; --violet:#7f3aed; --vtext:#6d28d9; --tang:#ff4733; --lime:#94cd01; --lilac:#efe8fd; --peach:#ffe9e5; --mint:#eff8d3; }
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font: 500 10pt/1.6 Manrope, 'Segoe UI', sans-serif; color: var(--text); background: #d9d6e0; }
p { margin: 0; } ul { margin: 0; padding: 0; list-style: none; } b, strong { font-weight: 800; color: var(--ink); }
img { display: block; }

.page { width: 210mm; height: 297mm; margin: 8mm auto; background: #fff; position: relative; overflow: hidden; padding: 34mm 20mm 24mm; display: flex; flex-direction: column; break-after: page; }
.page:last-child { break-after: auto; }
@media print { body { background: none; } .page { margin: 0; } }
.page > * { flex-shrink: 0; }
.head { position: absolute; left: 20mm; right: 20mm; top: 13mm; display: flex; justify-content: space-between; align-items: center; }
.head img { height: 7mm; }
.head span, .foot { font-size: 7.8pt; font-weight: 700; color: var(--muted); }
.foot { position: absolute; left: 20mm; right: 20mm; bottom: 12mm; display: flex; justify-content: space-between; border-top: 0.3mm solid var(--rule); padding-top: 3.5mm; }

.num { font: 700 9pt 'Chakra Petch', sans-serif; letter-spacing: 0.14em; color: var(--vtext); margin-bottom: 1.5mm; }
h2 { font-size: 25pt; line-height: 1.12; letter-spacing: -0.02em; font-weight: 800; color: var(--ink); margin: 0 0 4mm; }
.lead { font-size: 11pt; line-height: 1.6; margin-bottom: 7mm; max-width: 160mm; }
h3 { font-size: 12.5pt; line-height: 1.3; letter-spacing: -0.01em; font-weight: 800; color: var(--ink); margin: 8mm 0 3mm; }
h3.first { margin-top: 0; }
.fine { font-size: 8.4pt; line-height: 1.55; color: var(--muted); }
.label { font: 700 7.5pt 'Chakra Petch', sans-serif; letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted); }
.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; } .grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5mm; } .grid4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4mm; }
.card { background: var(--soft); padding: 5.5mm; font-size: 9.2pt; line-height: 1.55; }
.card h4 { margin: 0 0 1.6mm; font-size: 11.5pt; font-weight: 800; color: var(--ink); line-height: 1.3; }
.card.v { background: var(--lilac); } .card.t { background: var(--peach); } .card.l { background: var(--mint); } .card.k { background: var(--ink); color: #cfcbdc; } .card.k h4 { color: #fff; }
.list li { position: relative; padding-left: 5mm; margin-bottom: 1.5mm; } .list li:last-child { margin-bottom: 0; }
.list li::before { content: ''; position: absolute; left: 0; top: 0.6em; width: 1.8mm; height: 1.8mm; background: var(--violet); }
.call { margin-top: auto; background: var(--ink); color: #dedbe8; padding: 6mm 7mm; font-size: 9.8pt; line-height: 1.6; }
.call b { color: #fff; display: block; font-size: 11.5pt; margin-bottom: 1mm; }
.stripe { display: flex; height: 3mm; } .stripe i { flex: 1; } .stripe i:nth-child(1) { background: var(--violet); } .stripe i:nth-child(2) { background: var(--tang); } .stripe i:nth-child(3) { background: var(--lime); }

/* cover */
.cover { padding: 0; background: var(--ink); color: #fff; display: block; }
.cover .glow { position: absolute; right: -60mm; top: -40mm; width: 190mm; height: 190mm; background: radial-gradient(circle, rgba(127,58,237,.45), rgba(127,58,237,0) 65%); }
.cover .big { position: absolute; right: -26mm; top: 34mm; width: 150mm; opacity: .95; }
.cover .lock { position: absolute; left: 20mm; top: 20mm; width: 64mm; }
.cover .in { position: absolute; left: 20mm; right: 20mm; top: 190mm; }
.cover h1 { font-size: 46pt; line-height: 1.02; letter-spacing: -0.035em; font-weight: 800; margin: 0 0 5mm; }
.cover .sub { font-size: 15pt; line-height: 1.4; font-weight: 700; color: var(--lime); max-width: 140mm; }
.cover .base { position: absolute; left: 20mm; right: 20mm; bottom: 16mm; display: flex; justify-content: space-between; font-size: 9pt; font-weight: 600; color: #a9a4ba; }
.cover .stripe { position: absolute; left: 0; right: 0; bottom: 0; height: 4mm; }

/* contents */
.toc li { display: grid; grid-template-columns: 14mm 1fr auto; align-items: baseline; border-bottom: 0.3mm solid var(--rule); padding: 2.6mm 0; font-weight: 700; color: var(--ink); font-size: 10.5pt; }
.toc li i { font: 700 9pt 'Chakra Petch', sans-serif; font-style: normal; color: var(--vtext); }
.toc li span { font-size: 8.6pt; color: var(--muted); font-weight: 600; }

/* family tree */
.tree { display: grid; grid-template-columns: 1fr 14mm 1fr; align-items: center; background: var(--paper); padding: 8mm; }
.tree .box { background: #fff; padding: 6mm; text-align: center; min-height: 40mm; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 3mm; }
.tree .box svg { width: 40mm; height: 16mm; } .tree .box img { width: 60mm; }
.tree .arrow { height: 0.6mm; background: var(--ink); position: relative; } .tree .arrow::after { content: ''; position: absolute; right: -0.5mm; top: -1.5mm; border: solid var(--ink); border-width: 0.6mm 0.6mm 0 0; width: 2.6mm; height: 2.6mm; transform: rotate(45deg); }

/* logo stage */
.stage { background: var(--paper); display: flex; align-items: center; justify-content: center; }
.parts { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 5mm; margin-top: 5mm; }
.parts div { border-top: 1mm solid var(--violet); padding-top: 2.5mm; font-size: 8.8pt; line-height: 1.5; } .parts div:nth-child(2) { border-color: var(--tang); } .parts div:nth-child(3) { border-color: var(--lime); }
.parts b { display: block; font-size: 10pt; margin-bottom: 0.8mm; }
.versions { display: grid; grid-template-columns: 1.5fr 1fr 0.7fr; gap: 4mm; }
.versions > div > div { height: 46mm; display: flex; align-items: center; justify-content: center; background: var(--paper); margin-bottom: 2mm; }
.versions .fine { font-size: 8pt; }

/* clear space */
.clear { position: relative; display: inline-block; padding: calc(110mm * 0.098044); outline: 0.3mm dashed var(--violet); background: repeating-linear-gradient(45deg, #f1ebfe 0 1.2mm, #fff 1.2mm 2.4mm); }
.clear img { width: 110mm; background: #fff; }
.clear i { position: absolute; width: calc(110mm * 0.098044); height: calc(110mm * 0.098044); background: rgba(127,58,237,.18); display: flex; align-items: center; justify-content: center; font: 700 9pt 'Chakra Petch'; font-style: normal; color: var(--vtext); }
.sizes { display: flex; gap: 8mm; align-items: flex-end; }
.sizes div { font-size: 8pt; color: var(--muted); font-weight: 700; } .sizes img { margin-bottom: 2mm; }
.bgs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4mm; }
.bgs > div { height: 34mm; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; }
.bgs > div img { width: 70%; position: relative; }
.bgs > div span { position: absolute; left: 3mm; bottom: 2.2mm; font-size: 7.4pt; font-weight: 700; }
.photo { background-size: cover; background-position: center; }
.photo::before { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(11,10,18,.82), rgba(11,10,18,.35)); }

/* don'ts */
.donts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5mm; }
.donts > div > div { height: 38mm; background: var(--paper); display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; }
.donts > div > div::after { content: ''; position: absolute; right: 2.5mm; top: 2.5mm; width: 6mm; height: 6mm; border-radius: 50%; background: var(--tang) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3.2' stroke-linecap='round'%3E%3Cpath d='M7 7l10 10M17 7 7 17'/%3E%3C/svg%3E") center / 3.6mm no-repeat; }
.donts img { width: 72%; }
.donts p { font-size: 8.8pt; line-height: 1.45; margin-top: 2mm; } .donts p b { display: block; }
.retype { display: flex; align-items: center; gap: 3mm; } .retype img { width: 11mm !important; } .retype span { font: italic 700 15pt Georgia, serif; color: var(--ink); }

/* colour */
.swatches { display: grid; grid-template-columns: 1.4fr 1fr 1fr 1fr; gap: 4mm; }
.sw { display: flex; flex-direction: column; }
.sw .chip { height: 44mm; padding: 4mm; display: flex; flex-direction: column; justify-content: flex-end; font-weight: 800; font-size: 12pt; }
.sw .meta { font: 400 7.6pt/1.65 'JetBrains Mono', monospace; color: var(--text); padding-top: 2.2mm; }
.sw .meta b { font: 800 8.6pt Manrope; display: block; margin-bottom: .6mm; }
.tints { display: grid; grid-template-columns: repeat(6, 1fr); gap: 3mm; }
.tints .chip { height: 15mm; } .tints .meta { font: 400 7pt/1.5 'JetBrains Mono', monospace; padding-top: 1.5mm; } .tints .meta b { font: 800 7.8pt Manrope; display: block; }
.mix { display: flex; height: 9mm; } .mix i { display: flex; align-items: center; padding-left: 2mm; font: 700 7pt Manrope; font-style: normal; }
table { width: 100%; border-collapse: collapse; font-size: 8.8pt; line-height: 1.45; }
th { text-align: left; font-size: 8.2pt; font-weight: 800; color: #fff; background: var(--ink); padding: 2.3mm 3mm; }
td { padding: 1.5mm 3mm; border-bottom: 0.3mm solid var(--rule); vertical-align: middle; }
.pair { display: inline-block; padding: 0.4mm 3mm; font-weight: 800; font-size: 9pt; min-width: 30mm; }
.ok { color: #3f5a00; font-weight: 800; } .meh { color: #a1400a; font-weight: 800; } .bad { color: #b3261e; font-weight: 800; }

/* type */
.font { display: grid; grid-template-columns: 52mm 1fr; gap: 6mm; padding: 5mm 0; border-bottom: 0.3mm solid var(--rule); align-items: center; }
.font .sample { font-size: 44pt; line-height: 1; color: var(--ink); }
.font p { font-size: 9pt; line-height: 1.55; }
.scale td:first-child { width: 30mm; color: var(--muted); font-size: 8pt; font-weight: 700; }
.scale td:last-child { width: 50mm; white-space: nowrap; font: 400 7.6pt 'JetBrains Mono', monospace; color: var(--muted); }

/* voice */
.dd { display: grid; grid-template-columns: 1fr 1fr; border-bottom: 0.3mm solid var(--rule); }
.dd > div { padding: 2.6mm 3.5mm; font-size: 9.2pt; line-height: 1.5; }
.dd .y { background: var(--mint); } .dd .n { background: #fff; color: var(--muted); text-decoration: line-through; text-decoration-color: rgba(179,38,30,.5); }
.ddh { display: grid; grid-template-columns: 1fr 1fr; } .ddh div { font: 700 7.5pt 'Chakra Petch'; letter-spacing: .12em; padding: 2mm 3.5mm; color: #fff; } .ddh div:first-child { background: #4b6900; } .ddh div:last-child { background: #b3261e; }

/* imagery */
.photos { display: grid; grid-template-columns: 1.3fr 1fr 1fr; grid-template-rows: 34mm 34mm; gap: 3mm; }
.photos div { background-size: cover; background-position: center; } .photos div:first-child { grid-row: span 2; }
.icons { display: flex; gap: 2.2mm; flex-wrap: wrap; }
.icons span { width: 11mm; height: 11mm; display: flex; align-items: center; justify-content: center; background: var(--lilac); color: var(--vtext); border-radius: 2.5mm; }
.icons span:nth-child(3n+2) { background: var(--peach); color: #c9301f; } .icons span:nth-child(3n) { background: var(--mint); color: #4b6900; }
.icons svg { width: 5.6mm; height: 5.6mm; fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
.code-badge { display: inline-block; font: 700 8pt 'Chakra Petch'; letter-spacing: .04em; background: var(--violet); color: #fff; padding: 0.6mm 1.8mm; border-radius: 1mm; }
.prog { display: flex; gap: 4mm; align-items: center; }
.prog svg { width: 18mm; height: 18mm; }

/* mockups */
.post { width: 78mm; height: 78mm; position: relative; background: url('https://images.unsplash.com/photo-1655720357872-ce227e4164ba?auto=format&fit=crop&w=900&h=900&q=80') center / cover; color: #fff; overflow: hidden; }
.post::before { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(11,10,18,.15) 20%, rgba(11,10,18,.92) 75%); }
.post > * { position: absolute; left: 5.5mm; right: 5.5mm; }
.post img { top: 5mm; width: 34mm; }
.post h5 { bottom: 15mm; margin: 0; font-size: 18pt; line-height: 1.05; letter-spacing: -0.03em; font-weight: 800; } .post h5 em { font-style: normal; color: var(--lime); }
.post .btn { bottom: 5.5mm; right: auto; background: var(--lime); color: var(--ink); font-weight: 800; font-size: 8pt; padding: 1.4mm 3.5mm; }
.cert { border: 0.6mm solid var(--ink); padding: 6mm 7mm 0; background: #fff; position: relative; display: flex; flex-direction: column; height: 78mm; }
.cert img { width: 42mm; }
.cert .t { font: 700 7.5pt 'Chakra Petch'; letter-spacing: .16em; color: var(--vtext); margin-top: 6mm; }
.cert .who { font-size: 17pt; font-weight: 800; letter-spacing: -0.02em; color: var(--ink); line-height: 1.2; margin-top: 1mm; }
.cert .what { font-size: 8.4pt; line-height: 1.5; margin-top: 1mm; }
.cert .meta { display: flex; justify-content: space-between; margin-top: auto; padding-bottom: 4mm; font-size: 7.4pt; color: var(--muted); } .cert .meta b { display: block; font-size: 8pt; }
.cert .stripe { margin: 0 -7mm; height: 2.2mm; }
.badge { width: 54mm; height: 80mm; background: #fff; border: 0.3mm solid var(--rule); display: flex; flex-direction: column; overflow: hidden; }
.badge .top { background: var(--violet); height: 30mm; display: flex; align-items: center; justify-content: center; position: relative; }
.badge .top::before { content: ''; position: absolute; top: 3mm; width: 10mm; height: 2mm; border-radius: 1mm; background: rgba(255,255,255,.5); }
.badge .top img { width: 16mm; }
.badge .body { padding: 5mm 5mm 0; text-align: center; flex: 1; }
.badge .role { font: 700 8pt 'Chakra Petch'; letter-spacing: .18em; color: var(--vtext); }
.badge .nm { font-size: 14pt; font-weight: 800; color: var(--ink); margin-top: 1mm; line-height: 1.2; }
.badge .fld { font-size: 8pt; color: var(--muted); margin-top: 1mm; }
.badge .stripe { height: 2.2mm; }
.sig { background: #fff; border: 0.3mm solid var(--rule); padding: 5mm; font-size: 8.6pt; line-height: 1.5; }
.sig .row { display: flex; gap: 4mm; align-items: center; border-top: 0.3mm solid var(--rule); padding-top: 3mm; margin-top: 3mm; }
.sig .row img { width: 9mm; }
.tabbar { background: #e9e7ee; border-radius: 2mm 2mm 0 0; padding: 2mm 2mm 0; display: flex; gap: 1mm; }
.tabbar span { background: #fff; border-radius: 1.6mm 1.6mm 0 0; padding: 1.8mm 3mm; font-size: 7.6pt; font-weight: 700; display: flex; align-items: center; gap: 2mm; color: var(--ink); width: 66mm; white-space: nowrap; }
.tabbar span.off { background: transparent; color: var(--muted); width: auto; }
.tabbar img { width: 3.6mm; }
.appicons { background: linear-gradient(160deg, #241a3b, #0b0a12); padding: 6mm; display: flex; gap: 5mm; align-items: flex-end; }
.appicons div { text-align: center; font-size: 7pt; color: #cfcbdc; font-weight: 700; }
.appicons img { border-radius: 22%; margin: 0 auto 1.5mm; }

/* files */
.files td:first-child { font: 400 8pt 'JetBrains Mono', monospace; color: var(--ink); white-space: nowrap; }
</style>
</head>
<body>

<svg width="0" height="0" style="position:absolute"><defs>
<symbol id="parent" viewBox="17 18 1570 625"><g fill-rule="evenodd">
<path fill="currentColor" d="M17 136H249V226L229 252L249 280V369H17ZM71 190V226H186L196 213V190ZM71 280V315H196V292L186 280Z"/>
<path fill="currentColor" d="M284 136H517V190H337V226H517V280H337V315H517V369H284Z"/>
<path fill="currentColor" d="M1083 136H1147L1262 295V136H1316V369H1251L1137 211V369H1083Z"/>
<path fill="currentColor" d="M1354 136H1535L1587 209V369H1354ZM1408 190V315H1533V231L1504 190Z"/>
<path fill="currentColor" d="M821 410H1002L1054 483V643H821ZM875 464V590H1000V505L971 464Z"/>
<path fill="currentColor" d="M1086 410H1320V464H1140V500H1320V554H1140V590H1320V643H1086Z"/>
<path fill="#7F3AED" d="M550 18H604V103L633 144H699L729 103V18H783V126L731 198H699V252H645V198H601L550 126ZM550 293H783V347H604V472H783V526H550Z"/>
<path fill="#FF4733" d="M821 136H1054V369H821ZM875 190V315H1000V190Z"/>
<path fill="#94CD01" d="M284 409H517V642H463V497L322 640L284 603L420 463H284Z"/></g></symbol>
</defs></svg>

<!-- 1 cover -->
<section class="page cover">
  <div class="glow"></div>
  <img class="big" src="../../../Beyond-code-academy/public/brand/academy-mark-violet.svg" alt="">
  <img class="lock" src="../../../Beyond-code-academy/public/brand/academy-logo-dark.svg" alt="Beyond Code Academy">
  <div class="in">
    <div class="num" style="color:#a9a4ba">BRAND GUIDELINES · VERSION 1.0</div>
    <h1>How the Academy<br>looks and sounds</h1>
    <p class="sub">The logo, colours, type, voice and pictures of Beyond Code Academy, and how to use them.</p>
  </div>
  <div class="base"><span>Learn the skill. Learn how to sell it.</span><span>December 2026</span></div>
  <div class="stripe"><i></i><i></i><i></i></div>
</section>

<!-- 2 contents + brand -->
<section class="page">
  <div class="head"><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt=""><span>Brand guidelines</span></div>
  <div class="num">01 · THE BRAND</div>
  <h2>A place to learn a tech skill, and how to earn from it</h2>
  <p class="lead">Beyond Code Academy is the learning platform of Beyond Code. Many people finish a tech course and still cannot earn from it. So every tech course at the Academy comes with the marketing and sales that suit that kind of product. Students finish with a skill, a portfolio and practice at winning a client.</p>
  <div class="grid2">
    <div class="card v"><h4>What we promise</h4><p><b>Learn the skill. Learn how to sell it.</b> This line sits under everything we make. If a page, post or class does not help someone learn or earn, it does not belong.</p></div>
    <div class="card"><h4>Who it is for</h4><p>Young Nigerians and Africans starting or switching into tech: students, graduates, career changers and freelancers. Many learn on a phone, on mobile data, in their spare time.</p></div>
  </div>
  <h3>Our personality</h3>
  <div class="grid4">
    <div class="card"><h4>Practical</h4><p>We show how. Real projects, real clients, real prices in Naira.</p></div>
    <div class="card t"><h4>Encouraging</h4><p>We cheer people on and never make them feel slow.</p></div>
    <div class="card l"><h4>Clear</h4><p>Plain English. Short sentences. No jargon without a meaning.</p></div>
    <div class="card k"><h4>Ambitious</h4><p>We aim high for our students: work, income, a career.</p></div>
  </div>
  <h3>How it fits with Beyond Code</h3>
  <div class="tree">
    <div class="box"><svg style="color:var(--ink)"><use href="#parent"/></svg><span class="fine"><b>Beyond Code 2027</b><br>The event. Talks, workshops and people.</span></div>
    <div class="arrow"></div>
    <div class="box"><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt=""><span class="fine"><b>Beyond Code Academy</b><br>Where the learning carries on, all year.</span></div>
  </div>
  <p class="fine" style="margin-top:3mm">The Academy is part of the Beyond Code family. It shares the parent's colours and letter shapes, so the two always look related, but it has its own logo so people can tell the event from the courses.</p>
  <div class="foot"><span>Beyond Code Academy · Brand guidelines</span><span>2</span></div>
</section>

<!-- 3 logo -->
<section class="page">
  <div class="head"><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt=""><span>Brand guidelines</span></div>
  <div class="num">02 · THE LOGO</div>
  <h2>An arrow, a square and a name</h2>
  <p class="lead">The logo is made of three parts. All of them come from the Beyond Code logo, so the Academy belongs to the family at a glance.</p>
  <div class="stage" style="height:54mm"><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt="Beyond Code Academy logo" style="width:140mm"></div>
  <div class="parts">
    <div><b>The arrow</b>The lime arrow from Beyond Code's logo. It stands for the learner, moving up and forward.</div>
    <div><b>The square</b>The tangerine "O" from Beyond Code. It is the goal: a skill you can use and sell. The arrow meets it at the centre of the tile.</div>
    <div><b>The name</b>"BEYOND CODE" over "ACADEMY", drawn on the same grid and with the same cut corners as the Beyond Code letters. It is drawn, not typed.</div>
  </div>
  <h3>Versions</h3>
  <div class="versions">
    <div><div><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt="" style="width:62mm"></div><p class="fine"><b>Horizontal (main logo).</b> Use it first: website header, documents, slides, banners.</p></div>
    <div><div><img src="../../../Beyond-code-academy/public/brand/academy-logo-stacked.svg" alt="" style="width:40mm"></div><p class="fine"><b>Stacked.</b> For square or tall spaces: posters, certificates, merch.</p></div>
    <div><div><img src="../../../Beyond-code-academy/public/brand/academy-mark.svg" alt="" style="width:22mm"></div><p class="fine"><b>Mark.</b> Where the name is already clear: app icon, favicon, avatars.</p></div>
  </div>
  <div class="call"><b>Never rebuild the logo</b>Always use the files in <span style="font-family:'JetBrains Mono';color:#fff">public/brand</span> in the beyond-code-academy repo. Do not type the name in a font next to the mark, or redraw any part of it.</div>
  <div class="foot"><span>Beyond Code Academy · Brand guidelines</span><span>3</span></div>
</section>

<!-- 4 using the logo -->
<section class="page">
  <div class="head"><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt=""><span>Brand guidelines</span></div>
  <div class="num">03 · USING THE LOGO</div>
  <h2>Give it room, keep it readable</h2>
  <p class="lead">Keep a clear space around the logo equal to <b>X</b>, the height of the letters in "ACADEMY". Nothing else (text, edges, other logos) goes inside it.</p>
  <div style="display:flex;justify-content:center">
    <div class="clear"><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt="">
      <i style="left:0;top:0">X</i><i style="right:0;top:0">X</i><i style="left:0;bottom:0">X</i><i style="right:0;bottom:0">X</i></div>
  </div>
  <h3>Smallest sizes</h3>
  <div class="sizes">
    <div><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt="" style="width:32mm">Horizontal: 32 mm wide in print, 140 px on screen</div>
    <div><img src="../../../Beyond-code-academy/public/brand/academy-logo-stacked.svg" alt="" style="width:22mm">Stacked: 22 mm, 90 px</div>
    <div><img src="../../../Beyond-code-academy/public/brand/academy-mark.svg" alt="" style="width:6mm">Mark: 6 mm, 16 px</div>
  </div>
  <h3>On different backgrounds</h3>
  <div class="bgs">
    <div style="background:#fff;border:0.3mm solid var(--rule)"><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt=""><span>White: main logo</span></div>
    <div style="background:var(--paper)"><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt=""><span>Paper: main logo</span></div>
    <div style="background:var(--ink)"><img src="../../../Beyond-code-academy/public/brand/academy-logo-dark.svg" alt=""><span style="color:#cfcbdc">Ink: dark version</span></div>
    <div style="background:var(--violet)"><img src="../../../Beyond-code-academy/public/brand/academy-logo-white.svg" alt=""><span style="color:#fff">Violet: one-colour white</span></div>
    <div class="photo" style="background-image:url('https://images.unsplash.com/photo-1573164574511-73c773193279?auto=format&fit=crop&w=700&q=70')"><img src="../../../Beyond-code-academy/public/brand/academy-logo-dark.svg" alt=""><span style="color:#fff;z-index:1">Photo: dark version on a dark fade</span></div>
    <div style="background:#fff;border:0.3mm solid var(--rule)"><img src="../../../Beyond-code-academy/public/brand/academy-logo-black.svg" alt=""><span>One colour (stamps, single-colour print)</span></div>
  </div>
  <div class="foot"><span>Beyond Code Academy · Brand guidelines</span><span>4</span></div>
</section>

<!-- 5 don'ts -->
<section class="page">
  <div class="head"><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt=""><span>Brand guidelines</span></div>
  <div class="num">04 · LOGO DON'TS</div>
  <h2>Please don't do this</h2>
  <p class="lead">A logo only works if it looks the same everywhere. These are the mistakes we see most often.</p>
  <div class="donts">
    <div><div><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt="" style="transform:scale(1.25,0.7)"></div><p><b>Don't stretch or squash it</b>Resize from a corner so it keeps its shape.</p></div>
    <div><div><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt="" style="transform:rotate(-10deg)"></div><p><b>Don't tilt it</b>The arrow already shows movement.</p></div>
    <div><div><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt="" style="filter:hue-rotate(150deg)"></div><p><b>Don't change the colours</b>Use only the versions in the logo files.</p></div>
    <div><div class="retype"><img src="../../../Beyond-code-academy/public/brand/academy-mark.svg" alt=""><span>Beyond Code Academy</span></div><p><b>Don't retype the name</b>The letters are drawn. A font is never the logo.</p></div>
    <div><div><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt="" style="filter:drop-shadow(1.2mm 1.2mm 0 #ff4733) drop-shadow(0 0 2mm rgba(0,0,0,.4))"></div><p><b>Don't add effects</b>No shadows, glows, outlines or 3D.</p></div>
    <div><div style="background:var(--violet)"><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt=""></div><p><b>Don't use it where it can't be read</b>On colour or dark, use the dark or white version.</p></div>
    <div><div class="photo" style="background-image:url('https://images.unsplash.com/photo-1744973149714-46786187c6aa?auto=format&fit=crop&w=600&q=70')"><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt="" style="position:relative"></div><p><b>Don't put it on a busy photo</b>Add a dark fade first, then use the dark version.</p></div>
    <div><div><img src="../../../Beyond-code-academy/public/brand/academy-mark.svg" alt="" style="width:15mm;transform:scaleX(-1)"></div><p><b>Don't flip or turn the mark</b>The arrow always points up and to the right.</p></div>
    <div><div style="flex-direction:column;gap:2mm"><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt="" style="width:62%"><span style="font:800 10pt Manrope;color:var(--tang)">Lagos campus</span></div><p><b>Don't add words to it</b>Put extra words in the layout, outside the clear space.</p></div>
  </div>
  <div class="foot"><span>Beyond Code Academy · Brand guidelines</span><span>5</span></div>
</section>

<!-- 6 colour -->
<section class="page">
  <div class="head"><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt=""><span>Brand guidelines</span></div>
  <div class="num">05 · COLOUR</div>
  <h2>Ink and paper, with three bright accents</h2>
  <p class="lead">These are Beyond Code's colours. Most of a page is paper or white with ink text. Violet leads; tangerine and lime are for small, bright moments: a badge, a button, a line.</p>
  <div class="swatches" id="main"></div>
  <h3>How much of each</h3>
  <div class="mix">
    <i style="flex:55;background:var(--paper);color:var(--ink)">Paper and white 55%</i>
    <i style="flex:25;background:var(--ink);color:#fff">Ink 25%</i>
    <i style="flex:10;background:var(--violet);color:#fff">Violet 10%</i>
    <i style="flex:5;background:var(--tang)"></i><i style="flex:5;background:var(--lime)"></i>
  </div>
  <p class="fine" style="margin-top:1.5mm">Tangerine 5%, lime 5%.</p>
  <h3>Soft tints and text colours</h3>
  <div class="tints" id="tints"></div>
  <p class="fine" style="margin-top:3mm">Use the soft tints for card backgrounds. Use the text colours for coloured words on white, because the bright colours are too light for small text. Print values (CMYK) are a starting point: ask the printer for a proof.</p>
  <div class="foot"><span>Beyond Code Academy · Brand guidelines</span><span>6</span></div>
</section>

<!-- 7 colour pairs -->
<section class="page">
  <div class="head"><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt=""><span>Brand guidelines</span></div>
  <div class="num">05 · COLOUR</div>
  <h2>Colours that are easy to read</h2>
  <p class="lead">Many students read on a phone, outside, on a cheap screen. Text must stand out from its background. The numbers below are contrast ratios: 4.5 or more is fine for any text, 3 or more only for big, bold text (18 pt and up).</p>
  <table>
    <thead><tr><th>Text on background</th><th>Ratio</th><th>Use it for</th></tr></thead>
    <tbody id="pairs"></tbody>
  </table>
  <div class="call"><b>The short rule</b>Ink or white text on most backgrounds. Ink, never white, on lime and tangerine. Bright tangerine and lime are never used for small text on white.</div>
  <div class="foot"><span>Beyond Code Academy · Brand guidelines</span><span>7</span></div>
</section>

<!-- 8 type -->
<section class="page">
  <div class="head"><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt=""><span>Brand guidelines</span></div>
  <div class="num">06 · TYPE</div>
  <h2>Three free fonts, each with one job</h2>
  <p class="lead">All three are free from Google Fonts and already used on the website. Install them before designing anything.</p>
  <div class="font"><div class="sample" style="font-weight:800;letter-spacing:-0.03em">Aa</div><p><b style="font-size:12pt">Manrope</b><br>For almost everything. ExtraBold (800) for headings, Medium (500) for body text, Bold (700) for buttons. Friendly, clear and easy to read on small screens.</p></div>
  <div class="font"><div class="sample" style="font-family:'Chakra Petch';font-weight:700">FE101</div><p><b style="font-size:12pt">Chakra Petch Bold</b><br>For short labels only: course codes, small capitals over a heading, tags on badges. Its squared shape echoes the logo letters. Never for sentences.</p></div>
  <div class="font"><div class="sample" style="font-family:'JetBrains Mono';font-size:30pt">{ }</div><p><b style="font-size:12pt">JetBrains Mono</b><br>For code in lessons, and for numbers that should line up, such as colour codes and file names.</p></div>
  <h3>Sizes</h3>
  <table class="scale">
    <tbody>
      <tr><td>Display</td><td style="font-size:26pt;font-weight:800;letter-spacing:-0.03em;line-height:1.1;color:var(--ink)">Learn the skill.</td><td>Manrope 800 · 56 px</td></tr>
      <tr><td>Heading 1</td><td style="font-size:20pt;font-weight:800;letter-spacing:-0.02em;color:var(--ink)">Live classes</td><td>Manrope 800 · 40 px</td></tr>
      <tr><td>Heading 2</td><td style="font-size:15pt;font-weight:800;color:var(--ink)">What you will learn</td><td>Manrope 800 · 28 px</td></tr>
      <tr><td>Heading 3</td><td style="font-size:12pt;font-weight:800;color:var(--ink)">Week 1: Your first web page</td><td>Manrope 800 · 20 px</td></tr>
      <tr><td>Body</td><td>Every tech course comes with the marketing and sales that suit it.</td><td>Manrope 500 · 16 px / 1.6</td></tr>
      <tr><td>Small</td><td style="font-size:8.4pt;color:var(--muted)">About 2 hours a week, for 6 weeks.</td><td>Manrope 500 · 14 px</td></tr>
      <tr><td>Label</td><td><span class="label" style="color:var(--vtext)">Learn how to sell it</span></td><td>Chakra Petch 700 · 12 px · caps</td></tr>
    </tbody>
  </table>
  <p class="fine" style="margin-top:3mm">Headings use sentence case ("What you will learn", not "What You Will Learn"). Keep body lines to about 70 characters.</p>
  <div class="foot"><span>Beyond Code Academy · Brand guidelines</span><span>8</span></div>
</section>

<!-- 9 voice -->
<section class="page">
  <div class="head"><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt=""><span>Brand guidelines</span></div>
  <div class="num">07 · HOW WE WRITE</div>
  <h2>Write like a good tutor talks</h2>
  <p class="lead">Simple words, short sentences, and "you". Say what happens next. Many of our students read English as a second language, and all of them are busy.</p>
  <div class="grid2" style="margin-bottom:6mm">
    <ul class="list">
      <li><b>Plain English.</b> "Use" not "utilise". "Start" not "commence".</li>
      <li><b>One idea per sentence.</b> Most sentences under 20 words.</li>
      <li><b>Explain tech words</b> the first time you use them.</li>
      <li><b>Be specific.</b> Times in Lagos time ("6:00 pm WAT"), prices in Naira (₦0, ₦25,000).</li>
    </ul>
    <ul class="list">
      <li><b>Kind, never cute.</b> Cheer real progress; no jokes in error messages.</li>
      <li><b>Buttons say what they do:</b> "Save my seat", not "Submit".</li>
      <li><b>Sentence case</b> everywhere, including buttons.</li>
      <li><b>No hype.</b> No "revolutionary", "world-class" or "guaranteed job".</li>
    </ul>
  </div>
  <div class="ddh"><div>WRITE THIS</div><div>NOT THIS</div></div>
  <div class="dd"><div class="y">Learn a tech skill and how to sell it, week by week.</div><div class="n">Unlock your potential with our cutting-edge, industry-leading curriculum.</div></div>
  <div class="dd"><div class="y">The join link appears 15 minutes before the class starts.</div><div class="n">Access credentials will be provisioned prior to session commencement.</div></div>
  <div class="dd"><div class="y">That email and password don't match. Try again, or reset your password.</div><div class="n">Error 401: Authentication failed.</div></div>
  <div class="dd"><div class="y">You finished week 2. Next: build your first page.</div><div class="n">Congratulations!!! You're crushing it! 🚀🔥</div></div>
  <div class="dd"><div class="y">Free with a promo code from Beyond Code 2027.</div><div class="n">Exclusive limited-time offer for VIP attendees only!</div></div>
  <h3>Lines we use</h3>
  <div class="grid3">
    <div class="card v"><p class="label" style="color:var(--vtext)">Tagline</p><p style="font-weight:800;color:var(--ink);font-size:11pt;margin-top:1mm">Learn the skill. Learn how to sell it.</p></div>
    <div class="card t"><p class="label" style="color:#c9301f">Call to action</p><p style="font-weight:800;color:var(--ink);font-size:11pt;margin-top:1mm">Browse free courses</p></div>
    <div class="card l"><p class="label" style="color:#4b6900">Short description</p><p style="font-weight:800;color:var(--ink);font-size:11pt;margin-top:1mm">Free tech courses, with the marketing and sales to go with them.</p></div>
  </div>
  <div class="foot"><span>Beyond Code Academy · Brand guidelines</span><span>9</span></div>
</section>

<!-- 10 imagery -->
<section class="page">
  <div class="head"><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt=""><span>Brand guidelines</span></div>
  <div class="num">08 · PICTURES AND SHAPES</div>
  <h2>Real people, real work</h2>
  <p class="lead">Show African learners and tutors doing real things: working together, presenting, building on a laptop. Natural light and real places. No posed stock smiles, no floating 3D robots, no code rain.</p>
  <div class="photos">
    <div style="background-image:url('https://images.unsplash.com/photo-1655720357872-ce227e4164ba?auto=format&fit=crop&w=800&q=70')"></div>
    <div style="background-image:url('https://images.unsplash.com/photo-1744973149714-46786187c6aa?auto=format&fit=crop&w=600&q=70')"></div>
    <div style="background-image:url('https://images.unsplash.com/photo-1645620766046-b129a9c5f658?auto=format&fit=crop&w=600&q=70');background-position:40% 70%"></div>
    <div style="background-image:url('https://images.unsplash.com/photo-1573164574511-73c773193279?auto=format&fit=crop&w=600&q=70')"></div>
    <div style="background-image:url('https://images.unsplash.com/photo-1612832164313-ac0d7e07b5ce?auto=format&fit=crop&w=600&q=70')"></div>
  </div>
  <p class="fine" style="margin-top:2mm">Photos from Unsplash (free licence) by Iwaria Inc., Lisa Marie Theck, Francis Odeyemi, Christina @ wocintechchat.com and Surface. Credit photographers where there is room. Replace them with photos from our own classes and events as soon as we have them.</p>
  <h3>Shapes and details</h3>
  <div class="grid3">
    <div class="card"><h4>Line icons</h4><div class="icons">
      <span><svg viewBox="0 0 24 24"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg></span>
      <span><svg viewBox="0 0 24 24"><path d="M3 10v4a1 1 0 0 0 1 1h3l8 5V4L7 9H4a1 1 0 0 0-1 1Z"/><path d="M7 15l1.5 5.5M19 9a3.5 3.5 0 0 1 0 6"/></svg></span>
      <span><svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></span>
      <span><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M8.2 8.2a5.4 5.4 0 0 0 0 7.6M15.8 8.2a5.4 5.4 0 0 1 0 7.6M5.3 5.3a9.5 9.5 0 0 0 0 13.4M18.7 5.3a9.5 9.5 0 0 1 0 13.4"/></svg></span>
      <span><svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="6"/><path d="m8.5 13.8-1.5 7.2 5-3 5 3-1.5-7.2"/></svg></span>
      <span><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg></span>
    </div><p style="margin-top:3mm">Rounded line icons, 2 px lines, on a soft tint square. One icon for each field of study.</p></div>
    <div class="card"><h4>The progress square</h4><div class="prog">
      <svg viewBox="0 0 100 100" fill="none" stroke-width="13"><path d="M50 7H93V93H7V7Z" stroke="#dedcd6"/><path d="M50 7H93V93H7V7Z" stroke="#FF4733" pathLength="100" stroke-dasharray="60 100"/></svg>
      <svg viewBox="0 0 100 100" fill="none" stroke-width="13"><path d="M50 7H93V93H7V7Z" stroke="#94CD01"/></svg>
    </div><p style="margin-top:3mm">The square from the logo fills in tangerine as a course goes on, and turns lime when it is done.</p></div>
    <div class="card"><h4>Codes and the stripe</h4><p style="margin-bottom:3mm"><span class="code-badge">FE101</span> <span class="code-badge" style="background:var(--tang)">MK101</span> <span class="code-badge" style="background:var(--lime);color:var(--ink)">DA101</span></p><div class="stripe" style="margin-bottom:3mm"><i></i><i></i><i></i></div><p>Course codes sit in Chakra Petch badges. The three-colour stripe closes covers, certificates and badges.</p></div>
  </div>
  <div class="foot"><span>Beyond Code Academy · Brand guidelines</span><span>10</span></div>
</section>

<!-- 11 in use -->
<section class="page">
  <div class="head"><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt=""><span>Brand guidelines</span></div>
  <div class="num">09 · IN USE</div>
  <h2>What it looks like out in the world</h2>
  <p class="lead">A few examples to copy. Names on them are made up.</p>
  <div style="display:grid;grid-template-columns:78mm 1fr;gap:6mm">
    <div><div class="post"><img src="../../../Beyond-code-academy/public/brand/academy-logo-dark.svg" alt=""><h5>Learn the skill.<br><em>Learn how to sell it.</em></h5><span class="btn">Browse free courses →</span></div><p class="fine" style="margin-top:2mm"><b>Social post, 1080 × 1080.</b> Photo with a dark fade, dark logo top left, one line, one button.</p></div>
    <div><div class="cert"><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt=""><div class="t">CERTIFICATE OF COMPLETION</div><div class="who">Adaeze Okafor</div><div class="what">finished <b>Frontend Development (FE101)</b> with <b>Marketing Yourself and Your Work (MK101)</b>, and built a portfolio project.</div><div class="meta"><span><b>Lead tutor</b>Beyond Code Academy</span><span><b>Date</b>12 June 2027</span><span><b>Certificate ID</b>BCA-27-0142</span></div><div class="stripe"><i></i><i></i><i></i></div></div><p class="fine" style="margin-top:2mm"><b>Certificate, A4 landscape.</b> White, ink border, the stripe along the bottom.</p></div>
  </div>
  <div style="display:grid;grid-template-columns:54mm 1fr;gap:6mm;margin-top:6mm">
    <div><div class="badge"><div class="top"><img src="../../../Beyond-code-academy/public/brand/academy-mark.svg" alt=""></div><div class="body"><div class="role">TUTOR</div><div class="nm">Tobi Adeyemi</div><div class="fld">UI/UX Design</div></div><div class="stripe"><i></i><i></i><i></i></div></div><p class="fine" style="margin-top:2mm"><b>Event badge.</b> Role in Chakra Petch.</p></div>
    <div style="display:flex;flex-direction:column;gap:5mm">
      <div><div class="tabbar"><span><img src="../../../Beyond-code-academy/public/brand/academy-mark.svg" alt="">Live classes | Beyond Code Academy</span><span class="off">New tab</span></div>
      <div class="appicons"><div><img src="../../../Beyond-code-academy/public/brand/academy-mark.svg" alt="" style="width:16mm">App icon</div><div><img src="../../../Beyond-code-academy/public/brand/png/social-avatar-1080.png" alt="" style="width:16mm;border-radius:50%">Social avatar</div><div><img src="../../../Beyond-code-academy/public/brand/academy-mark.svg" alt="" style="width:8mm">Small</div></div>
      <p class="fine" style="margin-top:2mm"><b>Browser tab, app icon and avatar.</b> The mark alone, where the name is shown next to it.</p></div>
      <div><div class="sig"><b style="font-size:10pt">Tobi Adeyemi</b><br>Tutor, UI/UX Design<div class="row"><img src="../../../Beyond-code-academy/public/brand/academy-mark.svg" alt=""><span><b>Beyond Code Academy</b><br><span style="color:var(--muted)">Learn the skill. Learn how to sell it.</span></span></div></div><p class="fine" style="margin-top:2mm"><b>Email signature.</b> Plain text plus the small mark.</p></div>
    </div>
  </div>
  <div class="foot"><span>Beyond Code Academy · Brand guidelines</span><span>11</span></div>
</section>

<!-- 12 files -->
<section class="page">
  <div class="head"><img src="../../../Beyond-code-academy/public/brand/academy-logo.svg" alt=""><span>Brand guidelines</span></div>
  <div class="num">10 · FILES</div>
  <h2>Which file to use</h2>
  <p class="lead">Every file is in <b>public/brand</b> in the beyond-code-academy repo. SVG files stay sharp at any size and open in Figma, Canva, Illustrator and browsers. Use PNG files where SVG is not accepted (Word, WhatsApp, most social sites).</p>
  <table class="files">
    <thead><tr><th>File</th><th>What it is</th><th>Use it for</th></tr></thead>
    <tbody>
      <tr><td>academy-logo.svg / .png</td><td>Main logo</td><td>Light backgrounds: website, documents, slides</td></tr>
      <tr><td>academy-logo-dark.svg / .png</td><td>Main logo, dark version</td><td>Ink backgrounds and photos with a dark fade</td></tr>
      <tr><td>academy-logo-stacked.svg / .png</td><td>Stacked logo</td><td>Posters, certificates, square spaces</td></tr>
      <tr><td>academy-logo-stacked-dark.svg / .png</td><td>Stacked, dark version</td><td>The same, on dark backgrounds</td></tr>
      <tr><td>academy-logo-black.svg / .png</td><td>One colour, ink</td><td>Stamps, receipts, one-colour print</td></tr>
      <tr><td>academy-logo-white.svg / .png</td><td>One colour, white</td><td>Violet or coloured backgrounds, video overlays</td></tr>
      <tr><td>academy-mark.svg</td><td>Mark on an ink tile</td><td>Favicon, app icon, small spaces</td></tr>
      <tr><td>academy-mark-violet.svg</td><td>Mark on a violet tile</td><td>On dark backgrounds</td></tr>
      <tr><td>academy-mark-black / -white.svg</td><td>Mark, one colour</td><td>Embossing, single-colour merch</td></tr>
      <tr><td>png/academy-mark-1024, 512, 192.png</td><td>Mark, square PNGs</td><td>App stores, web app icons</td></tr>
      <tr><td>png/apple-touch-icon.png</td><td>Mark, 180 px, full bleed</td><td>iPhone home screen</td></tr>
      <tr><td>png/social-avatar-1080.png</td><td>Mark on violet, full bleed</td><td>Profile pictures (shown in a circle)</td></tr>
    </tbody>
  </table>
  <div class="grid2" style="margin-top:7mm">
    <div class="card v"><h4>Changing the logo</h4><p>The files are made by <b>scripts/brand.mjs</b>. Change the letter or colour values there and run <span style="font-family:'JetBrains Mono';font-size:8pt">npm run brand</span> in the Academy repo. It rebuilds every file, including the browser tab icon.</p></div>
    <div class="card"><h4>Printing</h4><p>Send printers the SVG files and the colour page of this guide. Ask for a proof: violet and lime look duller in print than on screen.</p></div>
  </div>
  <div class="foot"><span>Beyond Code Academy · Brand guidelines</span><span>12</span></div>
</section>

<script>
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (h) => { const [r, g, b] = hex(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const cmyk = (h) => { const [r, g, b] = hex(h).map((v) => v / 255); const k = 1 - Math.max(r, g, b); if (k === 1) return '0 0 0 100'; return [r, g, b].map((v) => Math.round(((1 - v - k) / (1 - k)) * 100)).concat(Math.round(k * 100)).join(' '); };
const meta = (name, h) => `<b>${name}</b>${h}<br>RGB ${hex(h).join(' ')}<br>CMYK ${cmyk(h)}`;

const MAIN = [['Ink', '#0B0A12', '#fff', 'Text, dark backgrounds'], ['Violet', '#7F3AED', '#fff', 'Lead colour'], ['Tangerine', '#FF4733', '#0B0A12', 'Highlights'], ['Lime', '#94CD01', '#0B0A12', 'Highlights, success']];
document.getElementById('main').innerHTML = MAIN.map(([n, h, t, use]) => `<div class="sw"><div class="chip" style="background:${h};color:${t}">${n}</div><div class="meta">${meta(use, h)}</div></div>`).join('');
const TINTS = [['Paper', '#F4F4F1'], ['Violet soft', '#EFE8FD'], ['Tangerine soft', '#FFE9E5'], ['Lime soft', '#EFF8D3'], ['Violet text', '#6D28D9'], ['Tangerine text', '#C9301F'], ['Lime text', '#4B6900'], ['Grey text', '#5F5B69'], ['Line', '#DEDCD6']];
document.getElementById('tints').style.gridTemplateColumns = 'repeat(5, 1fr)';
document.getElementById('tints').innerHTML = TINTS.map(([n, h]) => `<div class="sw"><div class="chip" style="background:${h};border:0.3mm solid #e4e1ea"></div><div class="meta"><b>${n}</b>${h}</div></div>`).join('');

const PAIRS = [
  ['#0B0A12', '#FFFFFF', 'Ink on white', 'All text'], ['#0B0A12', '#F4F4F1', 'Ink on paper', 'All text'], ['#FFFFFF', '#0B0A12', 'White on ink', 'All text'],
  ['#FFFFFF', '#7F3AED', 'White on violet', 'Buttons, banners'], ['#6D28D9', '#FFFFFF', 'Violet text on white', 'Links, labels'], ['#7F3AED', '#F4F4F1', 'Violet on paper', 'Headings, labels'],
  ['#0B0A12', '#94CD01', 'Ink on lime', 'Buttons, badges'], ['#94CD01', '#0B0A12', 'Lime on ink', 'Highlights on dark'], ['#0B0A12', '#FF4733', 'Ink on tangerine', 'Badges'],
  ['#FF4733', '#0B0A12', 'Tangerine on ink', 'Highlights on dark'], ['#C9301F', '#FFFFFF', 'Tangerine text on white', 'Warnings, labels'], ['#4B6900', '#FFFFFF', 'Lime text on white', 'Success messages'],
  ['#5F5B69', '#FFFFFF', 'Grey text on white', 'Small print'], ['#FFFFFF', '#FF4733', 'White on tangerine', 'Big headings only'], ['#FF4733', '#FFFFFF', 'Tangerine on white', 'Big headings only'],
  ['#FFFFFF', '#94CD01', 'White on lime', 'Never'], ['#94CD01', '#FFFFFF', 'Lime on white', 'Never (shapes only)'],
];
document.getElementById('pairs').innerHTML = PAIRS.map(([fg, bg, name, use]) => {
  const r = ratio(fg, bg); const cls = r >= 4.5 ? 'ok' : r >= 3 ? 'meh' : 'bad';
  return `<tr><td><span class="pair" style="color:${fg};background:${bg};border:0.3mm solid #e4e1ea">${name}</span></td><td class="${cls}">${r.toFixed(1)} : 1</td><td>${use}</td></tr>`;
}).join('');
</script>
</body>
</html>
