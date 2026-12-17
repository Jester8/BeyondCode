<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Beyond Code Academy: LMS Overview</title>
<style>
@font-face { font-family: 'Manrope'; font-weight: 200 800; src: url('../../node_modules/@fontsource-variable/manrope/files/manrope-latin-ext-wght-normal.woff2') format('woff2'); unicode-range: U+0100-02FF, U+1E00-1EFF, U+20A0-20CF, U+2C60-2C7F; }
@font-face { font-family: 'Manrope'; font-weight: 200 800; src: url('../../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2') format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215; }
:root { --ink:#0b0a12; --text:#2a2833; --muted:#65616f; --rule:#e4e1ea; --soft:#f7f5fb; --violet:#7f3aed; --tang:#ff4733; --lime:#94cd01; --lilac:#f1ebfe; --peach:#fff1ee; --mint:#f3f9e3; }
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font: 500 10pt/1.6 Manrope, 'Segoe UI', sans-serif; color: var(--text); background: #d9d6e0; }
p { margin: 0; } ul, ol { margin: 0; padding: 0; list-style: none; } b, strong { font-weight: 800; color: var(--ink); }

/* page frame */
.page { width: 210mm; height: 297mm; margin: 8mm auto; background: #fff; position: relative; overflow: hidden; padding: 38mm 20mm 26mm; display: flex; flex-direction: column; break-after: page; }
.page:last-child { break-after: auto; }
@media print { body { background: none; } .page { margin: 0; } }
.page > * { flex-shrink: 0; }
.head { position: absolute; left: 20mm; right: 20mm; top: 13mm; display: flex; justify-content: space-between; align-items: center; }
.head svg { width: 29mm; height: 11.55mm; color: var(--ink); }
.head span, .foot { font-size: 7.8pt; font-weight: 700; color: var(--muted); }
.foot { position: absolute; left: 20mm; right: 20mm; bottom: 12mm; display: flex; justify-content: space-between; border-top: 0.3mm solid var(--rule); padding-top: 3.5mm; }

/* headings */
.num { font-size: 10pt; font-weight: 800; color: var(--violet); margin-bottom: 1.5mm; }
h2 { font-size: 25pt; line-height: 1.15; letter-spacing: -0.02em; word-spacing: 0.08em; font-weight: 800; color: var(--ink); margin: 0 0 4mm; }
.lead { font-size: 11.5pt; line-height: 1.6; color: var(--text); margin-bottom: 7mm; max-width: 162mm; }
h3 { font-size: 13pt; line-height: 1.3; letter-spacing: -0.01em; font-weight: 800; color: var(--ink); margin: 9mm 0 3.5mm; }
h3.first { margin-top: 0; }
.fine { font-size: 8.6pt; line-height: 1.55; color: var(--muted); margin-top: 3.5mm; }

/* tables */
table { width: 100%; border-collapse: collapse; font-size: 9.2pt; line-height: 1.5; }
th { text-align: left; font-size: 8.6pt; font-weight: 800; color: #fff; background: var(--ink); padding: 2.8mm 3.5mm; }
td { padding: 2.9mm 3.5mm; border-bottom: 0.3mm solid var(--rule); vertical-align: top; }
td:first-child { font-weight: 800; color: var(--ink); }
.mid td { vertical-align: middle; } .snug h3 { margin: 6mm 0 3mm; } .snug td { padding-top: 2.1mm; padding-bottom: 2.1mm; } .snug .lead { margin-bottom: 5.5mm; } .snug .card { padding: 4.5mm 5.5mm; } .snug .ui .in { padding: 3.6mm 4.5mm; } .c { text-align: center; }
.pill { display: inline-block; font-size: 8pt; font-weight: 800; padding: 0.5mm 2.6mm; border-radius: 5mm; background: var(--mint); color: #466200; }
.pill.paid { background: var(--lilac); color: #5b21b6; }
.yes { display: inline-block; width: 4.6mm; height: 4.6mm; border-radius: 50%; background: var(--lime); position: relative; vertical-align: middle; }
.yes::after { content: ''; position: absolute; left: 1.65mm; top: 0.85mm; width: 1.1mm; height: 2.1mm; border: solid #fff; border-width: 0 0.55mm 0.55mm 0; transform: rotate(45deg); }
.no { color: #b4b0bf; }

/* cards */
.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; } .grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6mm; } .grid4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5mm; }
.card { background: var(--soft); padding: 6mm; font-size: 9.4pt; line-height: 1.55; }
.card h4 { margin: 0 0 2mm; font-size: 12pt; font-weight: 800; color: var(--ink); letter-spacing: -0.01em; line-height: 1.3; }
.card.v { background: var(--lilac); } .card.t { background: var(--peach); } .card.l { background: var(--mint); }
.list li { position: relative; padding-left: 5mm; margin-bottom: 1.7mm; } .list li:last-child { margin-bottom: 0; }
.list li::before { content: ''; position: absolute; left: 0; top: 0.58em; width: 1.9mm; height: 1.9mm; background: var(--violet); }
.t .list li::before { background: var(--tang); } .l .list li::before { background: var(--lime); }
.call { margin-top: auto; background: var(--ink); color: #dedbe8; padding: 6.5mm 7mm; font-size: 10pt; line-height: 1.6; }
.call b { color: #fff; display: block; font-size: 12pt; margin-bottom: 1mm; }
.call.lite { background: var(--lilac); color: var(--text); } .call.lite b { color: var(--ink); }

/* cover */
.cover { padding: 0; background: var(--ink); color: #fff; display: block; }
.cover .photo { position: absolute; left: 0; right: 0; top: 46mm; height: 118mm; background: url('../../public/assets/workshop-collaboration.jpg') 50% 40% / cover; }
.cover .photo::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(11,10,18,0) 60%, #0b0a12 100%); }
.cover svg { position: absolute; left: 20mm; top: 14mm; width: 48mm; height: 19.1mm; color: #fff; }
.cover .in { position: absolute; left: 20mm; right: 20mm; top: 170mm; }
.cover h1 { font-size: 43pt; line-height: 1.06; letter-spacing: -0.03em; word-spacing: 0.1em; font-weight: 800; margin: 0 0 5mm; }
.cover .sub { font-size: 17pt; line-height: 1.4; font-weight: 700; color: var(--lime); margin-bottom: 5mm; }
.cover .txt { font-size: 11.5pt; line-height: 1.65; color: #cfcbdc; max-width: 135mm; }
.cover .base { position: absolute; left: 20mm; right: 20mm; bottom: 16mm; display: flex; justify-content: space-between; font-size: 9pt; font-weight: 600; color: #a9a4ba; }
.stripe { position: absolute; left: 0; right: 0; bottom: 0; height: 4mm; display: flex; } .stripe i { flex: 1; } .stripe i:nth-child(1) { background: var(--violet); } .stripe i:nth-child(2) { background: var(--tang); } .stripe i:nth-child(3) { background: var(--lime); }

/* at a glance */
.big { font-size: 27pt; line-height: 1.1; font-weight: 800; letter-spacing: -0.03em; color: var(--ink); }
.toc { columns: 2; column-gap: 12mm; font-size: 9.8pt; } .toc li { display: flex; justify-content: space-between; border-bottom: 0.3mm solid var(--rule); padding: 2.1mm 0; break-inside: avoid; font-weight: 700; color: var(--ink); } .toc span { color: var(--violet); font-weight: 800; }

/* journey */
.steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5.5mm; }
.st { background: var(--soft); padding: 5.5mm; min-height: 47mm; font-size: 9.2pt; line-height: 1.5; }
.st i { display: block; font-style: normal; font-size: 19pt; line-height: 1; font-weight: 800; color: var(--violet); margin-bottom: 3.5mm; }
.st b { display: block; font-size: 11.5pt; line-height: 1.3; margin-bottom: 1.2mm; }
.st.t { background: var(--peach); } .st.t i { color: #d92f1c; } .st.l { background: var(--mint); } .st.l i { color: #567a00; }

/* onboarding options */
.q { background: var(--soft); padding: 5.5mm; } .q b { display: block; font-size: 11pt; margin-bottom: 3mm; }
.opt { background: #fff; border: 0.3mm solid var(--rule); padding: 1.9mm 3.5mm; margin-top: 1.7mm; font-size: 9pt; font-weight: 600; } .opt.on { border: 0.5mm solid var(--violet); background: var(--lilac); color: #4c1d95; font-weight: 800; }

/* equation */
.eq { display: grid; grid-template-columns: 1fr 5mm 1fr 5mm 1fr 5mm 1fr 5mm 1fr; align-items: center; margin-bottom: 8mm; text-align: center; }
.eq div { background: var(--soft); padding: 4mm 1.5mm; height: 21mm; font-size: 8.2pt; line-height: 1.4; display: flex; flex-direction: column; justify-content: center; } .eq b { font-size: 9.8pt; } .eq span { font-size: 13pt; font-weight: 800; color: var(--violet); }
.eq .t { background: var(--peach); } .eq .l { background: var(--mint); }

/* product sketches */
.ui { border: 0.4mm solid #cfcad9; background: #fff; overflow: hidden; font-size: 8pt; line-height: 1.45; border-radius: 2.5mm; }
.ui .bar { background: var(--ink); color: #fff; padding: 2.8mm 4mm; display: flex; justify-content: space-between; font-weight: 800; } .ui .bar em { font-style: normal; font-weight: 600; color: #b9b4c9; }
.ui .in { padding: 4.5mm; } .ui .hi { font-size: 12pt; font-weight: 800; color: var(--ink); margin-bottom: 3mm; }
.row { display: flex; justify-content: space-between; align-items: center; border-bottom: 0.3mm solid var(--rule); padding: 2.1mm 0; } .row:last-child { border: 0; } .row b { font-size: 8.4pt; }
.meter { height: 2mm; background: #ebe7f3; margin: 1.3mm 0 3.2mm; border-radius: 1mm; overflow: hidden; } .meter u { display: block; height: 100%; background: var(--violet); } .meter.t u { background: var(--tang); }
.locks { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2mm; text-align: center; } .locks div { background: var(--soft); padding: 2mm; color: var(--muted); } .locks b { display: block; }
.code { background: #15131f; color: #eceaf2; font: 500 8pt/1.7 Consolas, monospace; padding: 3.5mm 4mm; white-space: pre; } .code s { text-decoration: none; color: #c9adff; }
.btn { display: inline-block; background: var(--violet); color: #fff; font-weight: 800; padding: 1.2mm 4.5mm; border-radius: 1mm; }
.out { background: var(--soft); font: 500 8pt/1.6 Consolas, monospace; white-space: pre; padding: 3mm 4mm; color: var(--ink); }
.tile { background: var(--soft); padding: 3mm 3.5mm; } .tile b { display: block; font-size: 14pt; line-height: 1.2; }

/* certificate */
.cert { border: 0.5mm solid var(--ink); padding: 8mm 10mm; position: relative; overflow: hidden; } .cert svg { width: 30mm; height: 11.95mm; color: var(--ink); } .cert .stripe { height: 2.2mm; }
.cert .who { font-size: 20pt; font-weight: 800; letter-spacing: -0.02em; color: var(--ink); line-height: 1.25; margin: 4mm 0 1mm; } .cert .meta { display: flex; justify-content: space-between; margin-top: 5.5mm; font-size: 8.4pt; color: var(--muted); } .cert .meta b { display: block; font-size: 9.2pt; }

/* flow arrows */
.flow { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8mm; } .flow div { position: relative; background: var(--soft); padding: 4.5mm; font-size: 8.8pt; line-height: 1.5; } .flow b { display: block; font-size: 10.2pt; line-height: 1.35; margin-bottom: 1mm; }
.flow div:not(:last-child)::after { content: ''; position: absolute; right: -5.6mm; top: 50%; width: 2.6mm; height: 2.6mm; border: solid var(--violet); border-width: 0.7mm 0.7mm 0 0; transform: translateY(-50%) rotate(45deg); }

.band { margin-top: auto; height: 62mm; background: url('../../public/assets/event-networking.jpg') 50% 22% / cover; position: relative; display: flex; align-items: flex-end; padding: 6mm 7mm; } .band::before { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(11,10,18,0) 30%, rgba(11,10,18,.88) 100%); } .band b { position: relative; color: #fff; font-size: 16pt; letter-spacing: -0.015em; }

/* phases */
article { margin-bottom: 4mm; } .ph { display: grid; grid-template-columns: 45mm 1fr; margin-bottom: 6mm; } .ph > div { padding: 6mm; } .ph .k { color: #fff; background: #6d28d9; } .ph .k b { color: #fff; display: block; font-size: 15pt; line-height: 1.2; margin: 1mm 0 2.5mm; } .ph .k { font-size: 9pt; font-weight: 700; line-height: 1.5; } .ph .v2 { background: var(--soft); }
.ph .list { columns: 2; column-gap: 7mm; font-size: 9.2pt; line-height: 1.45; } .ph .list li { break-inside: avoid; }
.ph:nth-of-type(2) .k { background: #c22d1c; } .ph:nth-of-type(3) .k { background: #4b6900; }
</style>
</head>
<body>

<svg width="0" height="0" style="position:absolute"><defs>
<symbol id="logo" viewBox="17 18 1570 625"><g fill-rule="evenodd">
<path fill="currentColor" d="M17 136H249V226L229 252L249 280V369H17ZM71 190V226H186L196 213V190ZM71 280V315H196V292L186 280Z M284 136H517V190H337V226H517V280H337V315H517V369H284Z M1083 136H1147L1262 295V136H1316V369H1251L1137 211V369H1083Z M1354 136H1535L1587 209V369H1354ZM1408 190V315H1533V231L1504 190Z M821 410H1002L1054 483V643H821ZM875 464V590H1000V505L971 464Z M1086 410H1320V464H1140V500H1320V554H1140V590H1320V643H1086Z"/>
<path fill="#7f3aed" d="M550 18H604V103L633 144H699L729 103V18H783V126L731 198H699V252H645V198H601L550 126Z M550 293H783V347H604V472H783V526H550Z"/>
<path fill="#ff4733" d="M821 136H1054V369H821ZM875 190V315H1000V190Z"/>
<path fill="#94cd01" d="M284 409H517V642H463V497L322 640L284 603L420 463H284Z"/>
</g></symbol></defs></svg>

<section class="page cover">
  <div class="photo"></div>
  <svg><use href="#logo"/></svg>
  <div class="in">
    <h1>Beyond Code<br>Academy</h1>
    <p class="sub">Learn the skill. Learn how to sell it.</p>
    <p class="txt">A complete overview of our learning platform: who it is for, how students move from sign-up to certificate, what it teaches, and how we will build it.</p>
  </div>
  <div class="base"><span>Draft for review, December 2026</span><span>Olusanya Samuel, Convener</span></div>
  <div class="stripe"><i></i><i></i><i></i></div>
</section>

<section class="page">
  <header class="head"><svg><use href="#logo"/></svg><span>At a glance</span></header>
  <h2>One platform, two kinds of skill</h2>
  <p class="lead">Many people learn a tech skill and still cannot earn from it. Beyond Code Academy teaches both halves: the skill itself, and how to market and sell it. No tech course can be finished without its marketing or sales courses.</p>
  <div class="grid4">
    <div class="card v"><div class="big">8</div>planned courses</div>
    <div class="card t"><div class="big">3</div>types of user</div>
    <div class="card l"><div class="big">₦0</div>for Cohort 1, with a promo code</div>
    <div class="card"><div class="big">3</div>building phases</div>
  </div>
  <h3>Who it is for</h3>
  <div class="grid3">
    <div class="card"><h4>New to tech</h4>People starting from zero who need a clear path, not a list of links.</div>
    <div class="card"><h4>Already in tech</h4>People with a skill who want to go further and win better-paid work.</div>
    <div class="card"><h4>Not in tech</h4>Business owners and professionals who want marketing, sales or AI skills.</div>
  </div>
  <h3>In this document</h3>
  <ul class="toc">
    <li>Who uses the platform <span>3</span></li><li>The student journey <span>4</span></li><li>Sign-up and onboarding <span>5</span></li><li>Courses and course codes <span>6</span></li><li>Inside a course, week by week <span>7</span></li><li>Practice and the playground <span>8</span></li><li>Exam, project, certificate <span>9</span></li><li>Using free videos <span>10</span></li><li>Promo codes and payment <span>11</span></li><li>Tutor and admin dashboards <span>12</span></li><li>What we build, and when <span>13</span></li><li>Road to launch and tools <span>14</span></li><li>Risks and decisions <span>15</span></li>
  </ul>
  <footer class="foot"><span>Beyond Code Academy</span><span>2</span></footer>
</section>

<section class="page">
  <header class="head"><svg><use href="#logo"/></svg><span>Who uses the platform</span></header>
  <div class="num">01</div>
  <h2>Three people, three dashboards</h2>
  <p class="lead">Everyone signs in at the same place. What they see next depends on their role.</p>
  <div class="grid3">
    <div class="card v"><h4>Student</h4><ul class="list"><li>Chooses a path and a course</li><li>Learns, practises and asks questions</li><li>Takes the exam and submits a project</li><li>Earns a certificate</li></ul></div>
    <div class="card t"><h4>Tutor</h4><ul class="list"><li>Writes and updates lessons</li><li>Answers student questions</li><li>Marks projects with feedback</li><li>Sees only their own courses</li></ul></div>
    <div class="card l"><h4>Super admin</h4><ul class="list"><li>Manages everything and everyone</li><li>Creates courses and cohorts</li><li>Invites and removes tutors</li><li>Sets prices and promo codes</li></ul></div>
  </div>
  <h3>Who can do what</h3>
  <table class="mid">
    <thead><tr><th style="width:49%">Action</th><th class="c">Student</th><th class="c">Tutor</th><th class="c">Super admin</th></tr></thead>
    <tbody>
      <tr><td>Take courses, exams and projects</td><td class="c"><i class="yes"></i></td><td class="c no">No</td><td class="c no">No</td></tr>
      <tr><td>Write and edit lessons</td><td class="c no">No</td><td class="c">Own courses</td><td class="c"><i class="yes"></i></td></tr>
      <tr><td>Mark projects and give feedback</td><td class="c no">No</td><td class="c">Own courses</td><td class="c"><i class="yes"></i></td></tr>
      <tr><td>See student progress</td><td class="c">Their own</td><td class="c">Own courses</td><td class="c"><i class="yes"></i></td></tr>
      <tr><td>Create courses and cohorts</td><td class="c no">No</td><td class="c no">No</td><td class="c"><i class="yes"></i></td></tr>
      <tr><td>Set prices and promo codes</td><td class="c no">No</td><td class="c no">No</td><td class="c"><i class="yes"></i></td></tr>
      <tr><td>Issue or cancel certificates</td><td class="c no">No</td><td class="c no">No</td><td class="c"><i class="yes"></i></td></tr>
      <tr><td>Add, suspend or remove accounts</td><td class="c no">No</td><td class="c no">No</td><td class="c"><i class="yes"></i></td></tr>
    </tbody>
  </table>
  <footer class="foot"><span>Beyond Code Academy</span><span>3</span></footer>
</section>

<section class="page">
  <header class="head"><svg><use href="#logo"/></svg><span>The student journey</span></header>
  <div class="num">02</div>
  <h2>From sign-up to certificate</h2>
  <p class="lead">Nine steps, in order. The dashboard always shows the student what is done, what is next and what is still locked.</p>
  <div class="steps">
    <div class="st"><i>1</i><b>Sign up</b>Continue with Google or Apple, or fill in a short form.</div>
    <div class="st"><i>2</i><b>Tell us about you</b>Four quick questions about level, interest, goal and time.</div>
    <div class="st"><i>3</i><b>Choose a course</b>We suggest a path. The student makes the final choice.</div>
    <div class="st"><i>4</i><b>Join a cohort</b>Enter a promo code, or pay once courses are paid.</div>
    <div class="st"><i>5</i><b>Learn and practise</b>Short lessons, quick quizzes and a playground for real work.</div>
    <div class="st t"><i>6</i><b>Learn to sell it</b>Complete the marketing and sales courses attached.</div>
    <div class="st"><i>7</i><b>Take the exam</b>Opens when steps 5 and 6 are complete. Marked at once.</div>
    <div class="st"><i>8</i><b>Submit a project</b>A tutor approves it, or returns it with feedback.</div>
    <div class="st l"><i>9</i><b>Get certified</b>A certificate that any employer can check online.</div>
  </div>
  <div class="call"><b>Step 6 cannot be skipped</b>The exam stays locked until the marketing and sales courses are finished. This is what makes the Academy different from other free tech training.</div>
  <footer class="foot"><span>Beyond Code Academy</span><span>4</span></footer>
</section>

<section class="page">
  <header class="head"><svg><use href="#logo"/></svg><span>Sign-up and onboarding</span></header>
  <div class="num">03</div>
  <h2>Four questions, then a clear path</h2>
  <p class="lead">A new student should reach their first lesson in a few minutes. Signing up with Google takes one tap. The form asks only for name, email, phone number and password.</p>
  <div class="grid2">
    <div class="q"><b>Where are you now?</b><div class="opt on">Just starting in tech</div><div class="opt">I know the basics</div><div class="opt">Intermediate</div></div>
    <div class="q"><b>What do you want to learn?</b><div class="opt on">Data</div><div class="opt">Web development or design</div><div class="opt">Marketing, sales or AI</div></div>
    <div class="q"><b>What is your goal?</b><div class="opt on">Get a job</div><div class="opt">Work as a freelancer</div><div class="opt">Grow my own business</div></div>
    <div class="q"><b>How much time do you have each week?</b><div class="opt">2 to 4 hours</div><div class="opt on">5 to 7 hours</div><div class="opt">8 hours or more</div></div>
  </div>
  <h3>What we suggest, based on the answers</h3>
  <table>
    <thead><tr><th style="width:50%">If the student is</th><th>We suggest</th></tr></thead>
    <tbody>
      <tr><td>New to tech, likes data, wants a job</td><td>Data Analytics, with marketing and sales</td></tr>
      <tr><td>A business owner who is not in tech</td><td>Marketing first, then Sales and Pricing</td></tr>
      <tr><td>A designer who wants freelance work</td><td>Product Design, with Pricing and Proposals</td></tr>
      <tr><td>Anyone who wants to work faster with AI</td><td>Prompt Engineering, then Working with Claude</td></tr>
    </tbody>
  </table>
  <footer class="foot"><span>Beyond Code Academy</span><span>5</span></footer>
</section>

<section class="page">
  <header class="head"><svg><use href="#logo"/></svg><span>Courses and course codes</span></header>
  <div class="num">04</div>
  <h2>Every course has a short code</h2>
  <p class="lead">Two letters for the subject and a number for the level. Courses numbered 101 are for beginners. Courses numbered 201 are for intermediate students and will follow later.</p>
  <div class="eq">
    <div><b>DA101</b>Tech lessons</div><span>+</span><div class="t"><b>MK101, SL101</b>Marketing, sales</div><span>+</span><div><b>Exam</b>Pass mark 70%</div><span>+</span><div><b>Project</b>Tutor approved</div><span>=</span><div class="l"><b>Certificate</b>Can be checked</div>
  </div>
  <table class="mid">
    <thead><tr><th style="width:12%">Code</th><th style="width:39%">Course</th><th style="width:27%">Comes with</th><th>After Cohort 1</th></tr></thead>
    <tbody>
      <tr><td>DA101</td><td>Data Analytics</td><td>MK101 and SL101</td><td><span class="pill paid">Paid</span></td></tr>
      <tr><td>FE101</td><td>Frontend Development</td><td>MK101 and SL101</td><td><span class="pill paid">Paid</span></td></tr>
      <tr><td>PD101</td><td>Product Design</td><td>MK101 and SL102</td><td><span class="pill">Free</span></td></tr>
      <tr><td>MK101</td><td>Marketing Yourself and Your Work</td><td>Stands alone</td><td><span class="pill">Free</span></td></tr>
      <tr><td>SL101</td><td>Sales: Finding and Winning Clients</td><td>Stands alone</td><td><span class="pill">Free</span></td></tr>
      <tr><td>SL102</td><td>Pricing and Proposals</td><td>Stands alone</td><td><span class="pill">Free</span></td></tr>
      <tr><td>AI101</td><td>Prompt Engineering</td><td>Stands alone</td><td><span class="pill">Free</span></td></tr>
      <tr><td>AI102</td><td>Working Well with Claude and Other AI Tools</td><td>Stands alone</td><td><span class="pill">Free</span></td></tr>
    </tbody>
  </table>
  <div class="call lite"><b>Two rules the system enforces</b>A tech course cannot be published until at least one marketing or sales course is attached. A marketing course a student has already passed counts towards their next tech course.</div>
  <footer class="foot"><span>Beyond Code Academy</span><span>6</span></footer>
</section>

<section class="page">
  <header class="head"><svg><use href="#logo"/></svg><span>Inside a course</span></header>
  <div class="num">05</div>
  <h2>Data Analytics, week by week</h2>
  <p class="lead">This example shows how the tech lessons and the selling lessons run side by side across an 8-week cohort. Tutors will confirm the final topics.</p>
  <table>
    <thead><tr><th style="width:13%">Week</th><th style="width:43%">Tech lessons (DA101)</th><th>Marketing and sales lessons</th></tr></thead>
    <tbody>
      <tr><td>1</td><td>What analysts do; cleaning data in a spreadsheet</td><td>MK101: Choose who you want to help</td></tr>
      <tr><td>2</td><td>Summaries, charts and pivot tables</td><td>MK101: Build a profile people trust</td></tr>
      <tr><td>3</td><td>SQL: selecting, filtering and sorting</td><td>MK101: Show your work online</td></tr>
      <tr><td>4</td><td>SQL: grouping and joining tables</td><td>MK101: Publish your first portfolio piece</td></tr>
      <tr><td>5</td><td>Python basics for data</td><td>SL101: Where to find your first client</td></tr>
      <tr><td>6</td><td>Analysing real data with Python</td><td>SL101: The first message and the first call</td></tr>
      <tr><td>7</td><td>Dashboards and telling the story</td><td>SL101: Proposals, price and follow-up</td></tr>
      <tr><td>8</td><td>Exam and final project</td><td>Present the project as if to a paying client</td></tr>
    </tbody>
  </table>
  <h3>What one week looks like</h3>
  <div class="grid4">
    <div class="card"><h4>Learn</h4>3 to 5 short lessons, each under 15 minutes</div>
    <div class="card"><h4>Check</h4>A quick quiz after each lesson</div>
    <div class="card"><h4>Practise</h4>One task in the playground</div>
    <div class="card t"><h4>Sell</h4>One marketing or sales task to do in real life</div>
  </div>
  <div class="call lite"><b>By week 8, students have more than a certificate</b>They also have a portfolio, a public profile and practice at winning a client.</div>
  <footer class="foot"><span>Beyond Code Academy</span><span>7</span></footer>
</section>

<section class="page">
  <header class="head"><svg><use href="#logo"/></svg><span>Practice and the playground</span></header>
  <div class="num">06</div>
  <h2>Students learn by doing</h2>
  <p class="lead">The playground sits beside the lesson. Students write real code, run it and see at once if it is right. There is nothing to install.</p>
  <div class="ui">
    <div class="bar"><span>Playground</span><em>DA101, Week 4: Grouping data</em></div>
    <div class="in" style="display:grid;grid-template-columns:1fr 1.25fr;gap:6mm">
      <div><div class="hi">Your task</div><p style="font-size:9pt;line-height:1.6;margin-bottom:3mm">A shop sells in two cities. Write a query that shows the total sales for each city, highest first.</p><div class="tile"><b style="font-size:9pt">Hint</b>Use SUM to add the amounts and GROUP BY to split them by city.</div></div>
      <div><div class="code"><s>SELECT</s> city, <s>SUM</s>(amount) <s>AS</s> total
<s>FROM</s> sales
<s>GROUP BY</s> city
<s>ORDER BY</s> total <s>DESC</s>;</div><div style="display:flex;justify-content:space-between;align-items:center;margin:3mm 0"><span class="btn">Run</span><b style="color:#4b6900">Correct. Well done!</b></div><div class="out">city      total
Ibadan    420000
Lagos     385000</div></div>
    </div>
  </div>
  <p class="fine">Sketch with example data.</p>
  <h3>What each course practises with</h3>
  <table>
    <thead><tr><th style="width:30%">Course</th><th style="width:34%">Practice space</th><th>Example task</th></tr></thead>
    <tbody>
      <tr><td>Data Analytics</td><td>Python and SQL playground</td><td>Find the best-selling product</td></tr>
      <tr><td>Frontend Development</td><td>Web code with live preview</td><td>Build a product card that works on a phone</td></tr>
      <tr><td>Product Design</td><td>Figma practice files</td><td>Redesign a confusing checkout</td></tr>
      <tr><td>Marketing and Sales</td><td>Real-life tasks</td><td>Write and send one client message</td></tr>
      <tr><td>AI courses</td><td>Prompt exercises</td><td>Turn a weak prompt into a strong one</td></tr>
    </tbody>
  </table>
  <p class="fine">The Python playground is a large first download, so it loads only when a student opens it. This protects people on mobile data.</p>
  <footer class="foot"><span>Beyond Code Academy</span><span>8</span></footer>
</section>

<section class="page">
  <header class="head"><svg><use href="#logo"/></svg><span>Exam, project, certificate</span></header>
  <div class="num">07</div>
  <h2>A certificate that means something</h2>
  <p class="lead">Students earn it in two parts. The exam shows what they know. The project shows what they can do.</p>
  <div class="grid2">
    <div class="card v"><h4>The exam</h4><ul class="list"><li>30 questions in 45 minutes</li><li>Marked automatically, result at once</li><li>70% to pass</li><li>3 attempts, one day apart</li><li>Questions change on each attempt</li></ul></div>
    <div class="card t"><h4>The project</h4><ul class="list"><li>A real problem, such as a shop's sales data</li><li>Submitted as a file or a link</li><li>Marked by a tutor against a clear checklist</li><li>Approved, or returned with feedback</li><li>Reply within 7 days</li></ul></div>
  </div>
  <h3>What the certificate looks like</h3>
  <div class="cert">
    <svg><use href="#logo"/></svg>
    <div class="who">Ada Example</div>
    <p>has completed <b>Data Analytics (DA101)</b>, including Marketing Yourself and Your Work (MK101) and Sales: Finding and Winning Clients (SL101).</p>
    <div class="meta"><span><b>Cohort 1</b>June 2027</span><span><b>BCA-DA101-00001</b>Certificate ID</span><span><b>Scan or search the ID</b>to check it is real</span></div>
    <div class="stripe"><i></i><i></i><i></i></div>
  </div>
  <p class="fine">Sample only. Marketing, sales and AI courses also give a certificate, after a short quiz and with no project.</p>
  <div class="call lite"><b>Employers can check it themselves</b>Every certificate has a public page. If a certificate is cancelled, the page says so.</div>
  <footer class="foot"><span>Beyond Code Academy</span><span>9</span></footer>
</section>

<section class="page snug">
  <header class="head"><svg><use href="#logo"/></svg><span>Using free videos</span></header>
  <div class="num">08</div>
  <h2>Can we use free YouTube videos?</h2>
  <p class="lead">Yes, as long as they stay free. YouTube's rules let us show videos in its own player. They do not let us charge people to watch them, lock them behind another step, or download and re-upload them.</p>
  <div class="grid2">
    <div class="card l"><h4>The free library</h4><p style="margin-bottom:3mm">Open to everyone, with no code and no payment.</p><ul class="list"><li>The best videos from freeCodeCamp and other channels</li><li>Chosen and put in order by our tutors</li><li>Credit and a link to every creator</li><li>Plays through YouTube</li></ul></div>
    <div class="card v"><h4>Our own courses</h4><p style="margin-bottom:3mm">For enrolled students, by promo code or payment.</p><ul class="list"><li>Short lessons recorded by our tutors</li><li>Nigerian examples, prices and clients</li><li>Links to the free library for extra learning</li><li>Plays through a private video service</li></ul></div>
  </div>
  <h3>What students pay for</h3>
  <table>
    <thead><tr><th style="width:40%">What they get</th><th class="c">Free library</th><th class="c">Our courses</th></tr></thead>
    <tbody>
      <tr><td>Videos to watch</td><td class="c"><i class="yes"></i></td><td class="c"><i class="yes"></i></td></tr>
      <tr><td>A clear path with a start and an end</td><td class="c no">No</td><td class="c"><i class="yes"></i></td></tr>
      <tr><td>A tutor who answers questions</td><td class="c no">No</td><td class="c"><i class="yes"></i></td></tr>
      <tr><td>Practice tasks and marked projects</td><td class="c no">No</td><td class="c"><i class="yes"></i></td></tr>
      <tr><td>A cohort to learn with</td><td class="c no">No</td><td class="c"><i class="yes"></i></td></tr>
      <tr><td>Exam and certificate</td><td class="c no">No</td><td class="c"><i class="yes"></i></td></tr>
    </tbody>
  </table>
  <div class="call lite"><b>Before we launch the library</b>Write to freeCodeCamp for permission, and check each video's channel allows it to be shown on other websites. For AI courses, we can also link to Anthropic's own free Claude courses.</div>
  <footer class="foot"><span>Beyond Code Academy</span><span>10</span></footer>
</section>

<section class="page">
  <header class="head"><svg><use href="#logo"/></svg><span>Promo codes and payment</span></header>
  <div class="num">09</div>
  <h2>Free first, paid later</h2>
  <p class="lead">Cohort 1 is free for people who attend Beyond Code 2027. From Cohort 2, the main tech courses are paid. Marketing, sales, AI and product design courses stay free.</p>
  <div class="flow">
    <div><b>Attend the event</b>Checked in at the door on 3 April</div><div><b>Get a code</b>Sent to the email used to register</div><div><b>Enter the code</b>When joining a cohort</div><div><b>Pay ₦0</b>The course opens at once</div>
  </div>
  <h3>How checkout looks with a code</h3>
  <div class="ui" style="width:112mm"><div class="bar"><span>Join Cohort 1</span><em>DA101</em></div><div class="in"><div class="row"><b>Data Analytics</b><span>Full price</span></div><div class="row"><span>Promo code <b>BC27-7K4M-Q9XT</b></span><b style="color:#4b6900">100% off</b></div><div class="row"><b style="font-size:11pt">You pay</b><b style="font-size:14pt">₦0</b></div></div></div>
  <p class="fine">Students see the full price before the discount, so they know what the course is worth.</p>
  <h3>Rules for promo codes</h3>
  <table>
    <thead><tr><th style="width:30%">Rule</th><th>Why</th></tr></thead>
    <tbody>
      <tr><td>One code per person</td><td>A single shared code would spread on WhatsApp within hours</td></tr>
      <tr><td>Works once</td><td>It is linked to the email that first uses it</td></tr>
      <tr><td>Covers one tech course</td><td>The free courses do not need a code</td></tr>
      <tr><td>Has an end date</td><td>It closes when Cohort 1 closes</td></tr>
    </tbody>
  </table>
  <p class="fine">The super admin can create, pause and track every code. The same tool can run discounts and scholarships later.</p>
  <footer class="foot"><span>Beyond Code Academy</span><span>11</span></footer>
</section>

<section class="page snug">
  <header class="head"><svg><use href="#logo"/></svg><span>Dashboards</span></header>
  <div class="num">10</div>
  <h2>What each person sees first</h2>
  <p class="lead">Each dashboard answers one question: what should I do next? These are sketches with example data.</p>
  <div class="grid2">
    <div class="ui"><div class="bar"><span>Student</span><em>Cohort 1</em></div><div class="in"><div class="hi">Welcome back, Ada</div><div style="display:flex;justify-content:space-between"><b>DA101 Data Analytics</b><span>60%</span></div><div class="meter"><u style="width:60%"></u></div><div style="display:flex;justify-content:space-between"><b>MK101 Marketing</b><span>40%</span></div><div class="meter t"><u style="width:40%"></u></div><div style="display:flex;justify-content:space-between"><b>SL101 Sales</b><span>0%</span></div><div class="meter t"><u style="width:0"></u></div><div class="locks"><div><b>Exam</b>Locked</div><div><b>Project</b>Locked</div><div><b>Certificate</b>Locked</div></div></div></div>
    <div class="ui"><div class="bar"><span>Tutor</span><em>DA101</em></div><div class="in"><div class="hi">5 projects to mark</div><div class="row"><b>Ada E.</b><span>Waiting 1 day</span></div><div class="row"><b>Tunde A.</b><span>Waiting 2 days</span></div><div class="row"><b>Ngozi O.</b><span>Waiting 3 days</span></div><div class="row"><b>Student questions</b><span>8 new</span></div><div style="margin-top:3mm"><span class="btn">Start marking</span></div></div></div>
  </div>
  <div class="ui" style="margin-top:6mm"><div class="bar"><span>Super admin</span><em>All cohorts</em></div><div class="in"><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:3mm;margin-bottom:3mm"><div class="tile"><b>182</b>Students</div><div class="tile"><b>146</b>Active this week</div><div class="tile"><b>171</b>Codes used</div><div class="tile"><b>12</b>Projects waiting</div></div><div class="row"><b>Cohort 1</b><span>Week 5 of 8</span></div><div class="row"><b>Students who have not logged in for 7 days</b><span>14, send a reminder</span></div><div class="row"><b>FE201 cannot be published</b><span>No marketing course attached</span></div></div></div>
  <h3>What the super admin controls</h3>
  <div class="grid3">
    <div class="card"><h4>Learning</h4>Courses, lessons, cohorts, exams and the free library</div>
    <div class="card"><h4>People</h4>Students, tutors, roles and support requests</div>
    <div class="card"><h4>Money and proof</h4>Prices, promo codes, payments and certificates</div>
  </div>
  <footer class="foot"><span>Beyond Code Academy</span><span>12</span></footer>
</section>

<section class="page">
  <header class="head"><svg><use href="#logo"/></svg><span>What we build, and when</span></header>
  <div class="num">11</div>
  <h2>Three phases</h2>
  <p class="lead">Each phase is useful on its own. Cohort 1 can start learning while we finish the exams and certificates they will need at the end.</p>
  <article>
  <div class="ph"><div class="k">Phase 1<b>Open the doors</b>Live the week after 3 April 2027</div><div class="v2"><ul class="list"><li>Sign-up with Google, email and form</li><li>Student, tutor and admin accounts</li><li>Onboarding questions</li><li>Course catalogue</li><li>Lessons, quizzes and progress</li><li>Marketing courses attached</li><li>Cohorts and promo codes</li><li>Free library and private video</li></ul></div></div>
  <div class="ph"><div class="k">Phase 2<b>Practise and prove</b>While Cohort 1 is learning</div><div class="v2"><ul class="list"><li>Python, SQL and web playgrounds</li><li>Exams with automatic marking</li><li>Project submission</li><li>Tutor marking</li><li>Certificates and public check page</li><li>Apple sign-in</li><li>Email reminders</li></ul></div></div>
  <div class="ph"><div class="k">Phase 3<b>Earn and grow</b>Before Cohort 2 opens</div><div class="v2"><ul class="list"><li>Payments and receipts</li><li>Student community</li><li>Internship and job board</li><li>Detailed reports</li><li>Intermediate courses (201)</li><li>More playground languages</li></ul></div></div>
  </article>
  <div class="call"><b>Why this order</b>Students need lessons on day one, but nobody needs an exam or a certificate until week 8. Building in this order lets us open on time.</div>
  <footer class="foot"><span>Beyond Code Academy</span><span>13</span></footer>
</section>

<section class="page">
  <header class="head"><svg><use href="#logo"/></svg><span>The road to launch</span></header>
  <div class="num">12</div>
  <h2>From plan to opening day</h2>
  <p class="lead">There are about 16 weeks between now and the event. Building the platform and recording the lessons must happen at the same time.</p>
<table>
    <thead><tr><th style="width:26%">When</th><th>What happens</th></tr></thead>
    <tbody>
      <tr><td>December</td><td>Agree this plan, name the tutors and choose the first courses</td></tr>
      <tr><td>January to February</td><td>Build Phase 1; tutors write and record lessons</td></tr>
      <tr><td>March</td><td>Test with a small group of 10 to 20 people and fix what they find</td></tr>
      <tr><td>3 April</td><td>Announce the Academy on stage and give out promo codes</td></tr>
      <tr><td>The week after</td><td>Cohort 1 opens</td></tr>
    </tbody>
  </table>
  <h3>What we build it with</h3>
<table>
    <thead><tr><th style="width:29%">Part</th><th style="width:29%">Tool</th><th>Cost to know about</th></tr></thead>
    <tbody>
      <tr><td>Website and app</td><td>Next.js</td><td>Same as our current site</td></tr>
      <tr><td>Accounts and database</td><td>Supabase</td><td>Monthly cost as we grow</td></tr>
      <tr><td>Playground</td><td>Pyodide, sql.js, Sandpack</td><td>Free and open source</td></tr>
      <tr><td>Lesson videos</td><td>Private video service</td><td>Monthly, grows with viewing</td></tr>
      <tr><td>Payments</td><td>Paystack</td><td>1.5% + ₦100, capped at ₦2,000</td></tr>
      <tr><td>Apple sign-in</td><td>Apple Developer account</td><td>About $99 a year</td></tr>
    </tbody>
  </table>
  <p class="fine">The Academy will be a separate app on its own web address, so work on it cannot break the event website.</p>
  <footer class="foot"><span>Beyond Code Academy</span><span>14</span></footer>
</section>
<section class="page">
  <header class="head"><svg><use href="#logo"/></svg><span>Risks and decisions</span></header>
  <div class="num">13</div>
  <h2>What we need from you</h2>
  <p class="lead">Two risks to plan for now, and five decisions that let us begin building.</p>
  <h3 class="first">The main risks</h3>
  <div class="grid2">
    <div class="card t"><h4>Lessons not ready in time</h4>Start with five courses only: DA101, FE101, MK101, SL101 and AI101.</div>
    <div class="card t"><h4>Too many projects to mark</h4>Name at least two tutors for each tech course before Cohort 1 opens.</div>
  </div>
  <h3>Decisions we need from you</h3>
  <table>
    <thead><tr><th style="width:56%">Question</th><th>Our suggestion</th></tr></thead>
    <tbody>
      <tr><td>Who will teach each course?</td><td>You name the tutors, by January</td></tr>
      <tr><td>Can people who missed the event join Cohort 1?</td><td>Yes, from a waiting list</td></tr>
      <tr><td>How long is a cohort?</td><td>8 weeks</td></tr>
      <tr><td>What are the exam rules?</td><td>70% to pass, 3 attempts</td></tr>
      <tr><td>What will the paid courses cost?</td><td>Decide before Cohort 2</td></tr>
    </tbody>
  </table>
  <div class="band"><b>Learn the skill. Learn how to sell it.</b></div>
  <footer class="foot"><span>Beyond Code Academy</span><span>15</span></footer>
</section>

</body>
</html>
