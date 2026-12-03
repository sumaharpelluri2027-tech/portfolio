# Generates sumaharpelluri.in/<company>/ pages from one template. Run: python3 tools/companies.py
import json, os, html
ROOT = os.path.join(os.path.dirname(__file__), "..", "public")
E = html.escape
EMAIL = "sumahar.pelluri2027@mastersunion.org"
WA = "918331957491"
LI = "https://www.linkedin.com/in/sumaharpelluri"

PROOF = {
    "aum": ("₹2,000 Cr", "AUM on the B2B2C platform I made the case for · 55 distributors, 5,000 investors"),
    "acc": ("50→95%", "data accuracy, across 7 vendor APIs and 100+ distributors"),
    "conv": ("5×", "sales conversion, 10% to 50%, by fixing funnel drop-offs"),
    "auto": ("80%", "of manual operations automated with Python, Apps Script and APIs"),
}
PROJ = {
    "rabbit": ("Rabbit Invest · Founding team", "Second hire. Set up the B2C MVP with the founder, built the fund engine in 2–3 days, then made the B2B2C case. Promoted to Lead in ~1.5 years.", "/assets/img/rabbit-team.webp", None),
    "boardiq": ("BoardIQ", "An AI decision tool for investors that checks the data before it answers, and shows its working. Built solo, live.", "/assets/img/boardiq.webp", "https://investment-analysis-engine.onrender.com"),
    "nutrisathi": ("NutriSathi", "An AI that reads packaged-food labels and tells you what is really inside. Built and shipped solo, live.", "/assets/img/nutrisathi.webp", "https://nutrisathi.app"),
    "decco": ("Decco Store", "Our team's D2C brand: storefront, catalogue, pricing, ads, and selling face to face at our own stall. 100 orders.", "/assets/img/decco-stall.webp", "https://decco-store.lovable.app"),
    "myntra": ("Myntra · Data analyst intern", "Diagnosed a 15% fall in men's wear and a ~5% cart-to-purchase drop by cutting the funnel by category, SKU and city.", "/assets/me/desk-night.webp", None),
    "gambit": ("Gambit 2026 · SwiftByte", "A 10-minute food delivery case: which bet the company should make. I ran the numbers and defended our option with data.", "/assets/img/aiaw-event.webp", None),
    "sharesafe": ("ShareSafe", "A Mac app that makes your screen safe to share in one keypress. Built, shipped and released.", "/assets/img/sharesafe.webp", "https://sumaharpelluri2027-tech.github.io/sharesafe/"),
    "wing": ("VP, AI & Analytics Wing", "Elected to lead Masters' Union's AI wing: events, recruitment, and four AI problem statements shortlisted for Case Union 4.0.", "/assets/img/aiaw-team.webp", "https://ai-analytics-club-mu.onrender.com/"),
}

CO = [
 dict(slug="zerodha", name="Zerodha", role="Business operations · Founder's office",
  bg="#fbfbfb", ink="#202020", mute="#6b6b6b", accent="#387ed1", accent2="#df514c", card="#ffffff", line="#e8e8e8",
  fonts="family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700", display="Inter", dw=700,
  kicker="BUY · SUMAHAR · NSE: OPS",
  h1="I've run mutual fund operations <em>from day one</em>. I'd like to run them at Zerodha.",
  sub="Second hire at a fintech. I set up the investing app with the founder, built its fund engine, and took data accuracy from 50% to 95%.",
  widget="order", proofs=["aum", "acc", "auto"], projects=["rabbit", "boardiq", "myntra"],
  why=[("Mutual fund ops, end to end", "At Rabbit Invest I chose the exchange, designed the KYC flow, built the fund-matching engine and reconciled AUM. Coin is that world at a much bigger scale."),
       ("I fix data at the source", "Seven vendor APIs, thirty years of messy distributor records. I wrote the rules and the checks, and accuracy went from 50% to 95%."),
       ("Small team, lots of automation", "Zerodha is known for doing a lot with few people. I automated 80% of our manual operations before we hired anyone new.")],
  plan=[("Days 1–30", "Learn one money flow end to end, for example a mutual fund order from click to unit allotment. Write down every manual step and every exception."),
        ("Days 31–60", "Put automated checks on the feeds where errors start: mismatched units, failed mandates, stale NAVs. Measure errors per 1,000 orders."),
        ("Days 61–90", "One weekly page for the team: turnaround, errors, tickets per 1,000 users. Every number has an owner.")]),
 dict(slug="blinkit", name="Blinkit", role="Founder's office · Operations",
  bg="#fffbea", ink="#1c1c1c", mute="#5f5f5f", accent="#0c831f", accent2="#f8cb46", card="#ffffff", line="#f0e6c0",
  fonts="family=Inter:wght@400;500;600;800&family=JetBrains+Mono:wght@500;700", display="Inter", dw=800,
  kicker="ORDER #SP-2027 · OUT FOR DELIVERY",
  h1="An operator who shows up <em>in 10 minutes</em>, with the SOP already written.",
  sub="I build operations that run without me: SOPs first, then automation. At a fintech that meant 80% of manual work gone and conversion up 5×.",
  widget="tracker", proofs=["auto", "conv", "acc"], projects=["gambit", "myntra", "decco"],
  why=[("Quick commerce runs on exceptions", "A dark store is a hundred small failures a day. I write the SOP for the common case and automate the rest. That's how 80% of our ops stopped being manual."),
       ("I read funnels for a living", "At Myntra I found why cart-to-purchase fell. At Rabbit Invest I found where leads leaked and conversion went from 10% to 50%."),
       ("I've already worked the 10-minute problem", "In Gambit 2026 I ran the numbers on a 10-minute food business. At Decco I sold face to face and handled orders myself.")],
  plan=[("Days 1–30", "Work shifts in two dark stores and ride along with delivery partners. List the top ten exceptions by minutes lost."),
        ("Days 31–60", "One dashboard: each store's top five exceptions, with an owner and a fix date. Review it every morning."),
        ("Days 61–90", "Write the SOP and automate the alert for the biggest exception. Report minutes saved per order.")]),
 dict(slug="thewholetruth", name="The Whole Truth", role="Founder's office · Growth & ops",
  bg="#f6f1e7", ink="#111111", mute="#555048", accent="#e2412f", accent2="#1b1b1b", card="#fffdf8", line="#dcd3c3",
  fonts="family=Archivo+Black&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700", display="Archivo Black", dw=400,
  kicker="FRONT OF PACK · NOTHING HIDDEN",
  h1="I built an AI that reads food labels. <em>Yours is the one I'd want to work on.</em>",
  sub="NutriSathi tells people what is really inside packaged food. I also sold D2C at our own stall, and I fix funnels with data.",
  widget="label", proofs=["conv", "auto", "aum"], projects=["nutrisathi", "decco", "myntra"],
  why=[("I already care about the label", "I built NutriSathi because Indian food labels are hard to read. Your brand puts the ingredients on the front. Same belief, from the other side."),
       ("I've sold D2C with my own hands", "At Decco we built the store, ran the ads and sold at our own stall. I know what it takes to get a stranger to buy twice."),
       ("Funnels and data", "Myntra taught me to cut a funnel by category and SKU. At Rabbit Invest that thinking took conversion from 10% to 50%.")],
  plan=[("Days 1–30", "Read 1,000 reviews and support tickets, and talk to 30 buyers. Find the one reason people don't buy again."),
        ("Days 31–60", "Fix that one leak with a test, for example a repeat-purchase nudge. Measure it against a control."),
        ("Days 61–90", "A weekly page for the founders: sell-through by channel and SKU, and what changed this week.")]),
 dict(slug="smallcase", name="smallcase", role="Strategy & operations · Partner growth",
  bg="#f4f7fc", ink="#1a2233", mute="#5b6678", accent="#1f7ae0", accent2="#19b37d", card="#ffffff", line="#dfe6f2",
  fonts="family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;700", display="Inter", dw=800,
  kicker="SMALLCASE · OPERATOR · LOW VOLATILITY",
  h1="I made the case for a platform that distributors run on. <em>It grew to ₹2,000 Cr AUM.</em>",
  sub="At Rabbit Invest I proposed and modelled the move from B2C to B2B2C. It went live in May 2025 and scaled to 55 distributors and 5,000 investors.",
  widget="basket", proofs=["aum", "acc", "conv"], projects=["rabbit", "boardiq", "myntra"],
  why=[("B2B2C is my home ground", "I built the competitor and cost-revenue case for selling our platform to mutual fund distributors, then helped onboard them. That's partner growth."),
       ("I build the engine, not just the deck", "I built our fund recommendation engine in two to three days: risk profile in, fund match out."),
       ("Clean data keeps partners", "AUM reconciliation and data-quality checks across 7 APIs lifted accuracy from 50% to 95% and kept distributors from leaving.")],
  plan=[("Days 1–30", "Learn the partner journey end to end: signup, integration, first investor, first rebalance. Time every step."),
        ("Days 31–60", "Build the partner funnel with drop-offs per step and the reason for each. Share it weekly."),
        ("Days 61–90", "Automate the slowest manual step in onboarding. Report days from signup to first transaction.")]),
 dict(slug="sarvam", name="Sarvam AI", role="Founder's office · GTM & deployments",
  bg="#0e0d12", ink="#f3efe7", mute="#a39d92", accent="#ff7a2f", accent2="#8b7bff", card="#17151d", line="#2a2732",
  fonts="family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700", display="Instrument Serif", dw=400,
  kicker="> sarvam.ask(\"who is sumahar?\")",
  h1="I ship AI products, and I know <em>what it takes to make a business run on one.</em>",
  sub="I've built and shipped AI products solo, I lead Masters' Union's AI wing, and I spent 2.5 years making a fintech's operations run on automation.",
  widget="console", proofs=["auto", "aum", "conv"], projects=["nutrisathi", "boardiq", "wing"],
  why=[("I build with AI, not just talk about it", "NutriSathi, BoardIQ and ShareSafe are live. I took each one from idea to users myself."),
       ("Enterprise selling, from the ops side", "I made the case to sell our platform to distributors instead of consumers, then onboarded them. Pilots to production is that same work."),
       ("I lead an AI community", "Elected VP of the AI & Analytics Wing. I designed AI problem statements for Case Union 4.0; four were shortlisted.")],
  plan=[("Days 1–30", "Sit with the deployment team on two live customer pilots. Map every step from kickoff to production, and where it waits."),
        ("Days 31–60", "A pilot tracker for the founders: time to first value, blockers, owner. One page, every week."),
        ("Days 61–90", "Turn the best pilot into a repeatable playbook, then automate its reporting so the team sells instead of updating sheets.")]),
]

WIDGETS = {
"order": """
<div class="w order">
  <div class="ohead"><b>SUMAHAR</b> <span class="mono">NSE · OPS</span><span class="ltp mono">4 yrs <i>▲ promoted</i></span></div>
  <div class="otabs"><button class="on" data-side="buy">Buy</button><button data-side="sell">Sell</button></div>
  <div class="ogrid">
    <label>Role<input value="Founder's office" readonly></label>
    <label>Qty<input value="1" readonly></label>
    <label>Notice<input value="Immediate" readonly></label>
  </div>
  <table class="depth mono"><thead><tr><th>Proof</th><th>Value</th></tr></thead><tbody>
    <tr><td>AUM on platform</td><td>₹2,000 Cr</td></tr><tr><td>Data accuracy</td><td>50→95%</td></tr>
    <tr><td>Ops automated</td><td>80%</td></tr><tr><td>Sales conversion</td><td>5×</td></tr></tbody></table>
  <button class="obuy" id="obuy">Buy · Book a 15-min call</button>
  <p class="toast mono" id="toast" hidden>Order executed. Opening WhatsApp…</p>
</div>""",
"tracker": """
<div class="w tracker">
  <div class="eta"><span class="mono">Arriving in</span><b id="eta">10</b><span>min</span></div>
  <ol class="steps" id="steps">
    <li>Packed at VIT · mechanical engineer, BAJA team</li>
    <li>Myntra · funnel analytics</li>
    <li>Wipro · project engineer</li>
    <li>Rabbit Invest · ops from zero, Lead</li>
    <li>Masters' Union · PGP, AI wing VP</li>
    <li>Your dark store</li>
  </ol>
  <div class="cart"><b>In this order</b><span>SOPs ×1</span><span>Automation ×1</span><span>Funnel fixes ×1</span></div>
  <button class="obuy" id="obuy">Place order · Book a call</button>
</div>""",
"label": """
<div class="w label">
  <div class="lfront">SUMAHAR<small>OPERATOR · 1 UNIT</small></div>
  <div class="lhead">WHAT'S INSIDE</div>
  <ul class="ing">
    <li><b>Operations</b> 35%<i style="--p:35%"></i></li><li><b>Data & funnels</b> 25%<i style="--p:25%"></i></li>
    <li><b>AI products</b> 20%<i style="--p:20%"></i></li><li><b>D2C selling</b> 12%<i style="--p:12%"></i></li>
    <li><b>Grit (BAJA, deadlift)</b> 8%<i style="--p:8%"></i></li></ul>
  <p class="lnote mono">No added fluff. No hidden ingredients. Every number below has a source.</p>
  <button class="obuy" id="obuy">Add to cart · Book a call</button>
</div>""",
"basket": """
<div class="w basket">
  <div class="bh"><div><b>The Operator</b><small class="mono">by Sumahar Pelluri</small></div><span class="tag">Low fluff</span></div>
  <div class="bchart"><svg viewBox="0 0 300 90" preserveAspectRatio="none"><polyline id="line" points="0,82 40,78 80,72 120,66 160,52 200,40 240,22 300,6" /></svg><span class="mono">₹2.5 Cr → ₹2,000 Cr AUM</span></div>
  <ul class="cons"><li><span>Operations & SOPs</span><b>35%</b></li><li><span>Data & reconciliation</span><b>25%</b></li><li><span>Partner onboarding</span><b>20%</b></li><li><span>AI builds</span><b>20%</b></li></ul>
  <div class="bmin mono">Min. investment: one 15-min call</div>
  <button class="obuy" id="obuy">Invest now · Book a call</button>
</div>""",
"console": """
<div class="w console">
  <div class="chead mono"><i></i><i></i><i></i> ask-sumahar</div>
  <div class="cbody mono" id="cbody"></div>
  <div class="chips"><button data-q="0">Who is Sumahar?</button><button data-q="1">Proof?</button><button data-q="2">Why Sarvam?</button></div>
  <button class="obuy" id="obuy">Book a 15-min call</button>
</div>""",
}

CSS = """
*{box-sizing:border-box;margin:0;padding:0}
:root{--bg:%(bg)s;--ink:%(ink)s;--mute:%(mute)s;--ac:%(accent)s;--ac2:%(accent2)s;--card:%(card)s;--line:%(line)s}
html{scroll-behavior:smooth}body{background:var(--bg);color:var(--ink);font:400 17px/1.55 Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:inherit}.mono{font-family:'JetBrains Mono',ui-monospace,monospace}
.wrap{max-width:1120px;margin:0 auto;padding:0 20px}
.top{display:flex;align-items:center;gap:12px;padding:14px 0;border-bottom:1px solid var(--line);font-size:13px}
.top b{font-size:15px}.top .x{color:var(--mute)}.top .sp{flex:1}.top a.btn{padding:8px 14px}
.disc{font-size:12px;color:var(--mute)}
.btn{display:inline-flex;align-items:center;gap:8px;border-radius:999px;padding:12px 20px;font-weight:600;text-decoration:none;border:1.5px solid var(--ink);font-size:15px}
.btn.pri{background:var(--ac);border-color:var(--ac);color:#fff}
.hero{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center;padding:56px 0 40px}
.kick{font-size:12px;letter-spacing:.14em;color:var(--ac);font-weight:700}
h1{font-family:'%(display)s',Inter,sans-serif;font-weight:%(dw)s;font-size:clamp(34px,5vw,58px);line-height:1.04;letter-spacing:-.02em;margin:14px 0 18px}
h1 em{font-style:normal;color:var(--ac)}
.lead{font-size:18px;color:var(--mute);max-width:36em}
.me{display:flex;align-items:center;gap:14px;margin:26px 0}
.me img{width:64px;height:64px;border-radius:50%%;object-fit:cover;object-position:50%% 20%%;border:2px solid var(--ac)}
.me small{display:block;color:var(--mute);font-size:13px}
.ctas{display:flex;flex-wrap:wrap;gap:10px}
.w{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:20px;box-shadow:0 20px 60px -30px rgba(0,0,0,.35)}
.obuy{width:100%%;margin-top:16px;border:0;border-radius:10px;background:var(--ac);color:#fff;font:600 15px Inter,sans-serif;padding:14px;cursor:pointer}
.obuy:hover{filter:brightness(1.08)}
section{padding:48px 0;border-top:1px solid var(--line)}
h2{font-family:'%(display)s',Inter,sans-serif;font-weight:%(dw)s;font-size:clamp(26px,3.4vw,38px);letter-spacing:-.01em;margin-bottom:22px;line-height:1.1}
.eyebrow{font-size:12px;letter-spacing:.14em;color:var(--mute);font-weight:700;margin-bottom:8px}
.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px}
.card h3{font-size:18px;margin-bottom:8px}.card p{color:var(--mute);font-size:15.5px}
.stat b{display:block;font-family:'%(display)s',Inter,sans-serif;font-weight:%(dw)s;font-size:40px;color:var(--ac);line-height:1}
.stat p{margin-top:8px}
.plan .card h3{color:var(--ac);font-family:'JetBrains Mono',monospace;font-size:13px;letter-spacing:.1em;text-transform:uppercase}
.plan .card p{color:var(--ink)}
.proj{overflow:hidden;padding:0}.proj img{width:100%%;height:150px;object-fit:cover;display:block}
.proj div{padding:16px}.proj a{font-weight:600;color:var(--ac);text-decoration:none;font-size:14px}
.foot{padding:56px 0 40px;text-align:center}.foot h2{margin-bottom:12px}.foot p{color:var(--mute);margin-bottom:22px}
.foot .ctas{justify-content:center}.foot .disc{margin-top:26px}
.garage{display:flex;gap:16px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.garage p{color:var(--mute);max-width:40em}
/* order */
.ohead{display:flex;gap:10px;align-items:baseline;white-space:nowrap;flex-wrap:wrap;border-bottom:1px solid var(--line);padding-bottom:12px}.ohead .ltp{margin-left:auto;font-size:13px}.ohead i{color:var(--ac);font-style:normal}
.otabs{display:flex;gap:6px;margin:14px 0}.otabs button{flex:1;border:1px solid var(--line);background:none;border-radius:8px;padding:8px;font:600 14px Inter;cursor:pointer;color:var(--mute)}
.otabs .on{background:var(--ac);color:#fff;border-color:var(--ac)}.order.sell .otabs .on{background:var(--ac2);border-color:var(--ac2)}
.ogrid{display:grid;grid-template-columns:1.4fr .6fr 1fr;gap:8px}.ogrid label{font-size:11px;color:var(--mute)}
.ogrid input{width:100%%;margin-top:4px;border:1px solid var(--line);border-radius:6px;padding:8px;font:500 13px Inter;color:var(--ink);background:var(--bg)}
.depth{width:100%%;margin-top:14px;border-collapse:collapse;font-size:13px}.depth th{text-align:left;color:var(--mute);font-weight:500;padding:4px 0}
.depth td{padding:6px 0;border-top:1px dashed var(--line)}.depth td:last-child{text-align:right;color:var(--ac);font-weight:700}
.order.sell .obuy{background:var(--ac2)}.toast{margin-top:10px;font-size:12px;color:var(--ac)}
/* tracker */
.eta{display:flex;align-items:baseline;gap:8px;background:var(--ac);color:#fff;border-radius:12px;padding:14px 16px}.eta b{font-size:44px;line-height:1}.eta .mono{font-size:12px;opacity:.85}
.steps{list-style:none;margin:16px 0;position:relative}.steps li{position:relative;padding:7px 0 7px 26px;font-size:14.5px;color:var(--mute)}
.steps li:before{content:"";position:absolute;left:5px;top:13px;width:10px;height:10px;border-radius:50%%;border:2px solid var(--line);background:var(--card)}
.steps li.done{color:var(--ink)}.steps li.done:before{background:var(--ac);border-color:var(--ac)}
.steps li:last-child{font-weight:700;color:var(--ink)}
.cart{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:13px}.cart span{background:var(--ac2);border-radius:6px;padding:4px 8px;font-weight:600}
/* label */
.label{border:2.5px solid var(--ink);border-radius:6px;box-shadow:8px 8px 0 var(--ink)}
.lfront{font-family:'Archivo Black',sans-serif;font-size:42px;line-height:1;border-bottom:2.5px solid var(--ink);padding-bottom:12px}.lfront small{display:block;font:700 12px 'JetBrains Mono';letter-spacing:.12em;margin-top:8px}
.lhead{font:700 12px 'JetBrains Mono';letter-spacing:.14em;margin:14px 0 6px}
.ing{list-style:none}.ing li{display:grid;grid-template-columns:1fr auto;gap:6px;padding:8px 0;border-bottom:1px solid var(--line);font-size:15px;position:relative}
.ing i{grid-column:1/-1;height:6px;background:var(--line);border-radius:3px;position:relative;overflow:hidden}.ing i:after{content:"";position:absolute;inset:0;width:var(--p);background:var(--ac)}
.lnote{font-size:12px;margin-top:12px;color:var(--mute)}.label .obuy{background:var(--ink);border-radius:4px}
/* basket */
.bh{display:flex;justify-content:space-between;align-items:center}.bh b{font-size:20px;display:block}.bh small{color:var(--mute);font-size:12px}
.tag{background:color-mix(in srgb,var(--ac2) 15%%,transparent);color:var(--ac2);border-radius:999px;padding:4px 10px;font-size:12px;font-weight:600}
.bchart{margin:14px 0;border:1px solid var(--line);border-radius:12px;padding:10px}.bchart svg{width:100%%;height:90px}
.bchart polyline{fill:none;stroke:var(--ac2);stroke-width:3;stroke-linejoin:round;stroke-dasharray:500;stroke-dashoffset:500;animation:draw 1.6s ease-out .3s forwards}
.bchart span{font-size:12px;color:var(--ac2);font-weight:700}@keyframes draw{to{stroke-dashoffset:0}}
.cons{list-style:none}.cons li{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line);font-size:14.5px}
.bmin{font-size:12px;color:var(--mute);margin-top:12px}
/* console */
.console{background:#09080c;border-color:var(--line)}.chead{font-size:12px;color:var(--mute);display:flex;gap:6px;align-items:center;margin-bottom:12px}
.chead i{width:10px;height:10px;border-radius:50%%;background:#3a3642}.chead i:first-child{background:var(--ac)}
.cbody{min-height:210px;font-size:13.5px;line-height:1.6;white-space:pre-wrap;color:var(--ink)}.cbody .q{color:var(--ac)}.cbody .cur{display:inline-block;width:8px;height:15px;background:var(--ac);vertical-align:-2px;animation:bl 1s steps(1) infinite}
@keyframes bl{50%%{opacity:0}}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}.chips button{background:none;border:1px solid var(--line);color:var(--ink);border-radius:999px;padding:7px 12px;font:500 13px Inter;cursor:pointer}
.chips button:hover{border-color:var(--ac)}
:focus-visible{outline:3px solid var(--ac);outline-offset:2px}
@media (max-width:860px){.hero{grid-template-columns:1fr;gap:28px;padding-top:32px}.g3{grid-template-columns:1fr}.top{flex-wrap:wrap}.top .disc{order:9;width:100%%;font-size:11px}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.bchart polyline{stroke-dashoffset:0}}
"""

JS = """
const WA='https://wa.me/%(wa)s?text='+encodeURIComponent("Hi Sumahar, saw your %(name)s page. Let's talk.");
document.querySelectorAll('#obuy,.book').forEach(b=>b.addEventListener('click',e=>{if(b.tagName==='BUTTON'){const t=document.getElementById('toast');if(t){t.hidden=false;}setTimeout(()=>window.open(WA,'_blank','noopener'),t?600:0);}}));
const o=document.querySelector('.order');if(o){o.querySelectorAll('.otabs button').forEach(b=>b.onclick=()=>{o.querySelectorAll('.otabs button').forEach(x=>x.classList.toggle('on',x===b));const s=b.dataset.side==='sell';o.classList.toggle('sell',s);document.getElementById('obuy').textContent=s?'Sell? You would miss the rally · Book a call':'Buy · Book a 15-min call';});}
const st=document.getElementById('steps');if(st){const li=[...st.children];let i=0,eta=document.getElementById('eta');const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;const tick=()=>{if(i<li.length-1){li[i].classList.add('done');i++;eta.textContent=Math.max(1,10-i*2);setTimeout(tick,rm?0:700);}};setTimeout(tick,500);}
const cb=document.getElementById('cbody');if(cb){const A=%(answers)s;let busy=0;const ask=(n)=>{if(busy)return;busy=1;const q=A[n][0],a=A[n][1];cb.innerHTML='<span class="q">&gt; '+q+'</span>\\n';let k=0;const sp=document.createElement('span');cb.appendChild(sp);const cur=document.createElement('span');cur.className='cur';cb.appendChild(cur);const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;const step=()=>{k+=rm?a.length:3;sp.textContent=a.slice(0,k);if(k<a.length)setTimeout(step,16);else busy=0;};step();};document.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>ask(+b.dataset.q));ask(0);}
"""

ANSWERS = [
 ["who is sumahar?", "Operator. 4 years, 2.5 in the founding team of a fintech. Second hire at Rabbit Invest: set up the app with the founder, built the fund engine in 2–3 days, automated 80% of ops, made the B2B2C case. Now a PGP at Masters' Union and VP of its AI wing."],
 ["proof?", "₹2,000 Cr AUM on the B2B2C platform (55 distributors, 5,000 investors)\n50% → 95% data accuracy across 7 vendor APIs\n10% → 50% sales conversion\nLive AI builds: NutriSathi, BoardIQ, ShareSafe"],
 ["why sarvam?", "You're building AI for India. The hard part after the model is getting a business to run on it: pilots, data, SOPs, adoption. That is the work I've done, now with AI I build myself."],
]

def page(c):
    v = dict(c); v["wa"] = WA; v["answers"] = json.dumps(ANSWERS, ensure_ascii=False)
    css = CSS % v; js = JS % v
    proofs = "".join(f'<div class="card stat"><b>{E(PROOF[p][0])}</b><p>{E(PROOF[p][1])}</p></div>' for p in c["proofs"])
    why = "".join(f'<div class="card"><h3>{E(a)}</h3><p>{E(b)}</p></div>' for a, b in c["why"])
    plan = "".join(f'<div class="card"><h3>{E(a)}</h3><p>{E(b)}</p></div>' for a, b in c["plan"])
    def pj(k):
        t, d, img, href = PROJ[k]
        link = f'<a href="{href}" target="_blank" rel="noopener">Open it ↗</a>' if href else ""
        return f'<div class="card proj"><img src="{img}" alt="" loading="lazy"><div><h3>{E(t)}</h3><p>{E(d)}</p>{link}</div></div>'
    projects = "".join(pj(k) for k in c["projects"])
    n = E(c["name"]); disc = f"Made by Sumahar Pelluri as an application. Not affiliated with {n}."
    title = f"Sumahar Pelluri × {n}"
    desc = f"An application to {c['name']} by Sumahar Pelluri ({c['role']}). ₹2,000 Cr AUM platform, 50→95% data accuracy, 80% of ops automated. Not affiliated with {c['name']}."
    mail = f"mailto:{EMAIL}?subject=" + E(f"{c['name']} · Sumahar Pelluri")
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title><meta name="description" content="{E(desc)}"><meta name="robots" content="noindex">
<meta property="og:title" content="{title}"><meta property="og:description" content="{E(desc)}"><meta property="og:image" content="https://sumaharpelluri.in/assets/img/og.jpg"><meta property="og:url" content="https://sumaharpelluri.in/{c['slug']}/"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="{c['bg']}"><link rel="icon" href="/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?{c['fonts']}&display=swap" rel="stylesheet">
<style>{css}</style></head><body>
<div class="wrap">
<header class="top"><b>Sumahar</b><span class="x">×</span><b>{n}</b><span class="disc">{disc}</span><span class="sp"></span><a class="btn" href="/">Main site</a></header>
<main>
<div class="hero">
 <div>
  <div class="kick mono">{E(c['kicker'])}</div>
  <h1>{c['h1']}</h1>
  <p class="lead">{E(c['sub'])}</p>
  <div class="me"><img src="/assets/me/cover.webp" alt="Sumahar Pelluri"><div><b>Sumahar Pelluri</b><small>Applying for {E(c['role'])} · PGP '27, Masters' Union</small></div></div>
  <div class="ctas"><a class="btn pri book" href="https://wa.me/{WA}" target="_blank" rel="noopener">Book a 15-min call</a><a class="btn" href="/assets/Sumahar-Pelluri-CV.pdf" target="_blank" rel="noopener">CV (PDF)</a><a class="btn" href="{LI}" target="_blank" rel="noopener">LinkedIn ↗</a></div>
 </div>
 {WIDGETS[c['widget']]}
</div>
<section><div class="eyebrow mono">PROOF</div><h2>Three numbers I'm proud of</h2><div class="g3">{proofs}</div></section>
<section><div class="eyebrow mono">WHY {n.upper()}</div><h2>Why I fit at {n}</h2><div class="g3">{why}</div></section>
<section class="plan"><div class="eyebrow mono">MY FIRST 90 DAYS</div><h2>What I'd do first</h2><div class="g3">{plan}</div><p class="disc" style="margin-top:14px">Written from the outside. I'd test every step with the team before acting on it.</p></section>
<section><div class="eyebrow mono">WORK</div><h2>Things I've built and run</h2><div class="g3">{projects}</div></section>
<section class="garage"><div><div class="eyebrow mono">THE LONG VERSION</div><h2 style="margin-bottom:8px">Drive through my career</h2><p>My main site is a 3D garage: each part of a buggy is a job I did, and four short drives show how I make founder calls.</p></div><a class="btn" href="/">Open the garage →</a></section>
</main>
<footer class="foot"><h2>Let's talk for 15 minutes.</h2><p>I reply the same day.</p>
<div class="ctas"><a class="btn pri book" href="https://wa.me/{WA}" target="_blank" rel="noopener">WhatsApp me</a><a class="btn" href="{mail}">Email</a><a class="btn" href="{LI}" target="_blank" rel="noopener">LinkedIn ↗</a></div>
<p class="disc">{disc} Company names are used only to say where I'm applying.</p></footer>
</div>
<script>{js}</script></body></html>"""

CUSTOM = {"zerodha", "blinkit", "smallcase", "thewholetruth", "sarvam"}  # hand-built product-style pages; the generator leaves them alone
for c in CO:
    if c["slug"] in CUSTOM: continue
    d = os.path.join(ROOT, c["slug"]); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w").write(page(c))
    print("wrote", c["slug"])
