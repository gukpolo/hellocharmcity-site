// Builds the Hello Charm City site into _site/.
// No dependencies: run with `node scripts/build.mjs`.
// Content lives in data/*.json. Add a new issue to data/issues.json and rebuild.
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "_site");
const read = (f) => JSON.parse(readFileSync(join(ROOT, "data", f), "utf8"));

const site = read("site.json");
const guides = read("guides.json");
const issues = read("issues.json").sort((a, b) => b.date.localeCompare(a.date));

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const fmtDate = (iso) =>
  new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
  });

// Brand marks -------------------------------------------------------------
const sparkle = (cls = "spk") =>
  `<svg class="${cls}" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5 V5"/><path d="M2.6 4.2 L5.2 6.4"/><path d="M13.4 4.2 L10.8 6.4"/></svg>`;

const mark = (text, cls = "") =>
  `<span class="mark ${cls}"><span>${text}</span><svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path d="M3 8 Q 50 3, 100 7 T 197 5"/></svg></span>`;

const skyline = (fill = "#A6432A", window = "#FDF6EC") => `<svg class="sky" viewBox="0 0 816 192" preserveAspectRatio="none" aria-hidden="true"><g fill="${fill}">
<rect x="0" y="118" width="816" height="74"/>
<rect x="10" y="96" width="26" height="24"/><path d="M10 96 L23 86 L36 96 Z"/>
<rect x="38" y="96" width="26" height="24"/><path d="M38 96 L51 86 L64 96 Z"/>
<rect x="66" y="96" width="26" height="24"/><path d="M66 96 L79 86 L92 96 Z"/>
<rect x="104" y="74" width="40" height="46"/><rect x="150" y="88" width="30" height="32"/>
<rect x="192" y="34" width="26" height="86"/><path d="M192 34 L205 16 L218 34 Z"/>
<rect x="198" y="48" width="14" height="14" fill="${window}"/>
<rect x="228" y="80" width="34" height="40"/><rect x="268" y="62" width="28" height="58"/>
<rect x="302" y="86" width="36" height="34"/>
<path d="M352 120 L352 52 L372 38 L392 52 L392 120 Z"/>
<rect x="402" y="44" width="34" height="76"/><rect x="440" y="72" width="26" height="48"/>
<rect x="476" y="58" width="30" height="62"/><rect x="484" y="44" width="14" height="16"/>
<rect x="512" y="84" width="34" height="36"/>
<rect x="556" y="78" width="62" height="42"/><rect x="566" y="62" width="16" height="18"/>
<rect x="592" y="66" width="12" height="14"/>
<rect x="626" y="90" width="32" height="30"/><rect x="662" y="68" width="28" height="52"/>
<rect x="694" y="96" width="24" height="24"/>
<rect x="724" y="98" width="24" height="22"/><path d="M724 98 L736 88 L748 98 Z"/>
<rect x="750" y="98" width="24" height="22"/><path d="M750 98 L762 88 L774 98 Z"/>
<rect x="776" y="98" width="24" height="22"/><path d="M776 98 L788 88 L800 98 Z"/>
</g></svg>`;

const icons = {
  star: `<path d="M18 4 L22 13.5 L32 14.3 L24.4 20.8 L26.8 30.6 L18 25.3 L9.2 30.6 L11.6 20.8 L4 14.3 L14 13.5 Z"/>`,
  search: `<circle cx="15" cy="15" r="9"/><path d="M22 22 L31 31"/>`,
  pencil: `<path d="M6 30 L8 22 L24 6 L30 12 L14 28 Z"/><path d="M20 10 L26 16"/>`,
  home: `<path d="M5 17 L18 6 L31 17"/><path d="M9 14 V30 H27 V14"/><rect x="15" y="20" width="6" height="10"/>`,
};
const icon = (name) => `<svg class="ic" viewBox="0 0 36 36" aria-hidden="true">${icons[name] || icons.star}</svg>`;

// Shared layout -------------------------------------------------------------
const kids = site.newsletters.kids;
const hcc = site.newsletters.hcc;
const year = new Date().getFullYear();

function layout({ root, title, description, path, body }) {
  const full = title ? `${title} | Hello Charm City` : "Hello Charm City | Baltimore schools, family life and city know-how";
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${site.url}${path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Hello Charm City">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${site.url}${path}">
<meta property="og:image" content="${site.url}/assets/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#A6432A">
<link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Lora:ital,wght@0,700;1,400;1,700&display=swap">
<link rel="stylesheet" href="${root}assets/site.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap">
    <a class="wm" href="${root || "./"}" aria-label="Hello Charm City home">Hello Charm City${sparkle()}</a>
    <nav class="nav" aria-label="Main">
      <a href="${root}#newsletters">Newsletters</a>
      <a href="${root}#guides">Free guides</a>
      <a href="${root}issues/">Issues</a>
      <a href="${root}#about">About</a>
      <a class="btn sm" href="${kids.subscribe}">Subscribe</a>
    </nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer>
  <div class="wrap">
    <div>
      <a class="wm" href="${root || "./"}">Hello Charm City${sparkle()}</a>
      <p style="margin-top:14px;max-width:34ch">Baltimore schools, family life and city know-how. Created by a Baltimore City parent.</p>
    </div>
    <div>
      <h4>Explore</h4>
      <ul>
        <li><a href="${root}#newsletters">Newsletters</a></li>
        <li><a href="${root}#guides">Free guides</a></li>
        <li><a href="${root}issues/">All issues</a></li>
      </ul>
    </div>
    <div>
      <h4>Say hi</h4>
      <ul>
        <li><a href="mailto:${site.email}">${site.email}</a></li>
        <li><a href="${site.instagram}">Instagram: @hellocharmcity</a></li>
      </ul>
    </div>
    <div class="legal">&copy; ${year} Hello Charm City. A GCM Media project.</div>
  </div>
</footer>
</body>
</html>
`;
}

const nlName = (key) => (key === "kids" ? kids.name : hcc.name);

const issueCard = (i) => `<a class="issue" href="${esc(i.url)}" data-nl="${i.newsletter}">
  <div class="meta"><span class="pill ${i.newsletter === "kids" ? "" : "olive"}">${esc(nlName(i.newsletter))}</span><time datetime="${i.date}">${fmtDate(i.date)}</time></div>
  <h3>${esc(i.title)}</h3>
  <p>${esc(i.excerpt)}</p>
  <span class="more">Read the issue</span>
</a>`;

const tones = { yellow: "", sage: "sage", blush: "blush" };
const guideCard = (g) => `<div class="card ${tones[g.tone] ?? ""}">
  ${icon(g.icon)}
  <h3>${esc(g.title)}</h3>
  <p class="eyebrow">Free · ${esc(g.type)}</p>
  <p>${esc(g.promise)}</p>
  <div class="go"><a class="btn sm" href="${esc(g.url)}">Get it free</a></div>
</div>`;

// Home page -------------------------------------------------------------------
const latest = issues[0];
const home = layout({
  root: "",
  title: "",
  path: "/",
  description:
    "School deadlines, family plans and city know-how for parents raising kids in Baltimore, from a Baltimore mom. Free monthly newsletter and free guides.",
  body: `
<section class="hero">
  <svg class="blob" viewBox="0 0 510 600" preserveAspectRatio="none" aria-hidden="true"><path fill="#FBC53C" d="M250,8 C150,40 72,140 70,268 C68,392 150,520 286,572 C392,612 510,600 510,600 L510,0 Z"/></svg>
  <div class="wrap">
    <span class="pill">For Baltimore families</span>
    <h1>${mark("Baltimore,", "sage")} minus the <span class="rust">guesswork.</span></h1>
    <p class="sub">School deadlines, family plans and city know-how for parents raising kids here, from a Baltimore mom who learned most of it the hard way.</p>
    <div class="ctas">
      <a class="btn rust" href="${kids.subscribe}">Get the free newsletter</a>
      <a class="btn ghost" href="#guides">Grab a free guide</a>
    </div>
    <p class="fine">Free. Once a month. Unsubscribe anytime.</p>
  </div>
  <a class="latest" href="${esc(latest.url)}">
    <span class="pill rust">Latest issue</span>
    <time datetime="${latest.date}">${fmtDate(latest.date)}</time>
    <b>${esc(latest.title)}</b>
    <span class="more">Read it now</span>
  </a>
  ${skyline()}
</section>

<div class="strip" role="list">
  <div class="wrap">
    <div role="listitem"><b>Real deadlines</b><span>Transfer windows, charter lotteries and test dates, with links to the source.</span></div>
    <div role="listitem"><b>Family plans, free first</b><span>Things to do with kids, with any costs named upfront.</span></div>
    <div role="listitem"><b>Straight answers</b><span>How GAL, transfers and enrollment actually work, in plain language.</span></div>
  </div>
</div>

<section class="block" id="newsletters">
  <div class="wrap">
    <div class="shead">
      <h2>Two free <span class="rust">newsletters</span>, ${mark("one for you")}</h2>
      <div class="intro"><p>Raising kids here? Start with Hello Charm City Kids. Moving here or thinking about it? Hello Charm City has you covered.</p></div>
    </div>
    <div class="cards two">
      <div class="card big">
        <p class="eyebrow">Monthly · Free</p>
        <h3>${kids.name}</h3>
        <p>For parents raising kids in Baltimore City, especially transplants still figuring it out. Every issue has:</p>
        <ul class="ck">
          <li>A guide to one school or family topic you can act on</li>
          <li>The dates that matter this month</li>
          <li>Three things to do with your kids</li>
          <li>A mom hack that saves you time</li>
        </ul>
        <div class="go"><a class="btn rust" href="${kids.subscribe}">Subscribe free</a></div>
      </div>
      <div class="card big sage">
        <p class="eyebrow">Free</p>
        <h3>${hcc.name}</h3>
        <p>For people moving to Baltimore, or wondering if they should. It covers:</p>
        <ul class="ck">
          <li>Neighborhoods worth a look, including the ones nobody mentions</li>
          <li>Housing choices that build wealth instead of draining it</li>
          <li>Schools, explained for families new to the city</li>
          <li>Hidden gems and everyday life</li>
        </ul>
        <div class="go"><a class="btn ghost" href="${hcc.subscribe}">Subscribe free</a></div>
      </div>
    </div>
  </div>
</section>

<section class="block cream" id="guides">
  <div class="wrap">
    <div class="shead">
      <h2>Free guides you'll ${mark("actually use")}</h2>
      <div class="intro"><p>Short, specific and sourced. Save them, print them, or send them to the parent group chat.</p></div>
    </div>
    <div class="cards four">
      ${guides.map(guideCard).join("\n      ")}
    </div>
  </div>
</section>

<section class="block" id="issues">
  <div class="wrap">
    <div class="shead">
      <h2>Recent ${mark("issues")}</h2>
      <div class="intro"><p>Catch up on past issues. Dates in older issues may have passed, so check with the school or organization first.</p></div>
    </div>
    <div class="issues">
      ${issues.slice(0, 3).map(issueCard).join("\n      ")}
    </div>
    <div class="center"><a class="btn ghost" href="issues/">See all ${issues.length} issues</a></div>
  </div>
</section>

<section class="block cream">
  <div class="wrap">
    <div class="shead">
      <h2>What I ${mark("believe")}</h2>
      <div class="intro"><p>The ideas behind every issue and guide.</p></div>
    </div>
    <div class="beliefs">
      <div class="belief"><div class="num">01</div><h3>Research beats rankings</h3><p>A score on a website can't tell you whether a school fits your kid. The right questions and a visit can.</p></div>
      <div class="belief"><div class="num">02</div><h3>Your gut counts</h3><p>No one knows your child better than you do. One pink flag is normal. A pile of them is a red flag.</p></div>
      <div class="belief"><div class="num">03</div><h3>Home should build wealth</h3><p>Where you live and where your kids go to school should help your family get ahead, not quietly drain your budget.</p></div>
    </div>
  </div>
</section>

<section class="block" id="about">
  <div class="wrap about">
    <div class="badge" aria-hidden="true">
      ${sparkle()}
      <div class="big">Baltimore<br>by choice<small>DC transplant since 2017</small></div>
      ${skyline("#8E3722", "#A6432A")}
    </div>
    <div>
      <p class="hey">Hey friend!!</p>
      <h2>I'm Gift, a Baltimore mom who figured it out ${mark("the long way")}.</h2>
      <p>I moved from DC to Baltimore in 2017, fell in love with the city, and became a parent here. Then came schools, neighborhoods, camps and activities, and I had to figure out every one of them from scratch.</p>
      <p>Hello Charm City is everything I've learned, organized so the next family doesn't have to start from zero. Got a question about a school or a situation? Email me. I read every message.</p>
      <div class="hero-ctas" style="display:flex;gap:12px;flex-wrap:wrap;margin-top:22px">
        <a class="btn rust" href="mailto:${site.email}">Email me</a>
        <a class="btn ghost" href="${site.instagram}">Follow on Instagram</a>
      </div>
    </div>
  </div>
</section>

<section class="signup">
  <div class="wrap">
    <span class="pill">Free · Monthly</span>
    <h2>One email a month. Way less guesswork.</h2>
    <p>School deadlines, things to do and straight answers for Baltimore parents, in one short read.</p>
    <div class="ctas">
      <a class="btn" href="${kids.subscribe}">Join Hello Charm City Kids</a>
      <a class="btn ghost" href="${esc(latest.url)}">Read the latest issue first</a>
    </div>
  </div>
  ${skyline("#8E3722", "#A6432A")}
</section>
`,
});

// Issues archive ----------------------------------------------------------------
const archive = layout({
  root: "../",
  title: "All issues",
  path: "/issues/",
  description: "Every issue of Hello Charm City Kids and Hello Charm City: Baltimore schools, family life, neighborhoods and things to do.",
  body: `
<section class="phead">
  <div class="wrap">
    <span class="pill">The archive</span>
    <h1>Every ${mark("issue")}, in one place</h1>
    <p>Newest first. Dates in older issues may have passed, so check with the school or organization first.</p>
  </div>
</section>
<section class="block" style="padding-top:44px">
  <div class="wrap">
    <div class="chips" role="group" aria-label="Filter by newsletter">
      <button class="chip" aria-pressed="true" data-f="all">All</button>
      <button class="chip" aria-pressed="false" data-f="kids">${kids.name}</button>
      <button class="chip" aria-pressed="false" data-f="hcc">${hcc.name}</button>
    </div>
    <div class="issues" id="list">
      ${issues.map(issueCard).join("\n      ")}
    </div>
    <div class="center"><a class="btn rust" href="${kids.subscribe}">Get the next issue free</a></div>
  </div>
</section>
<script>
  document.querySelectorAll(".chip").forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.dataset.f;
      document.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", c === b ? "true" : "false"); });
      document.querySelectorAll("#list .issue").forEach(function (i) { i.hidden = f !== "all" && i.dataset.nl !== f; });
    });
  });
</script>
`,
});

// 404 -------------------------------------------------------------------------
const notFound = layout({
  root: "/",
  title: "Page not found",
  path: "/404.html",
  description: "That page isn't here.",
  body: `
<section class="phead" style="padding:90px 0">
  <div class="wrap">
    <span class="pill">404</span>
    <h1>That page took a ${mark("wrong turn")}</h1>
    <p>Happens to the best of us on the JFX. Head back home and try again.</p>
    <p style="margin-top:24px"><a class="btn rust" href="/">Back to the homepage</a></p>
  </div>
</section>
`,
});

// Write -----------------------------------------------------------------------
rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, "issues"), { recursive: true });
cpSync(join(ROOT, "assets"), join(OUT, "assets"), { recursive: true });
writeFileSync(join(OUT, "index.html"), home);
writeFileSync(join(OUT, "issues", "index.html"), archive);
writeFileSync(join(OUT, "404.html"), notFound);
writeFileSync(join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
writeFileSync(
  join(OUT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${site.url}/</loc><lastmod>${latest.date}</lastmod></url>
  <url><loc>${site.url}/issues/</loc><lastmod>${latest.date}</lastmod></url>
</urlset>
`
);
console.log(`Built ${issues.length} issues and ${guides.length} guides into _site/`);
