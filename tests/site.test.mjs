import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import test from "node:test";
import { isPastEventDate, markPastEvents, studioToday } from "../src/scripts/past-events.js";
import { applyPromoWindows, isPromoOpen, previewInstant, promoNow } from "../src/scripts/promo-windows.js";

test("static build and SEO check", () => {
  const build = spawnSync(process.execPath, ["scripts/build.mjs"], { encoding: "utf8" });
  assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);

  const seo = spawnSync(process.execPath, ["scripts/seo-check.mjs"], { encoding: "utf8" });
  assert.equal(seo.status, 0, `${seo.stdout}\n${seo.stderr}`);

  assert.equal(existsSync("dist/index.html"), true);
  assert.equal(existsSync("dist/schedule/index.html"), true);
  assert.equal(existsSync("dist/classes/index.html"), true);
  assert.equal(existsSync("dist/new-here/index.html"), true);
  assert.equal(existsSync("dist/classes/flo/index.html"), true);
  assert.equal(existsSync("dist/classes/flow/index.html"), false);
  assert.equal(existsSync("dist/classes/fyreflo/index.html"), true);
  assert.equal(existsSync("dist/classes/powerflo/index.html"), true);
  assert.equal(existsSync("dist/classes/powergro90/index.html"), true);
  assert.equal(existsSync("dist/classes/strength/index.html"), true);
  assert.equal(existsSync("dist/classes/strength-and-flo/index.html"), false);
  assert.equal(existsSync("src/pages/classes/strength-and-flo.html"), false);
  assert.equal(existsSync("dist/classes/ignyte-sculpt/index.html"), true);
  assert.equal(existsSync("dist/classes/ignyte-sculpt-45/index.html"), false);
  assert.equal(existsSync("src/pages/classes/ignyte-sculpt-45.html"), false);
  assert.equal(existsSync("dist/classes/deep-surrender/index.html"), true);
  assert.equal(existsSync("dist/classes/deep-surrender45/index.html"), true);
  assert.equal(existsSync("dist/classes/blissflo/index.html"), false);
  assert.equal(existsSync("src/pages/classes/blissflo.html"), false);
  assert.equal(existsSync("dist/classes/stretch/index.html"), false);
  assert.equal(existsSync("src/pages/classes/stretch.html"), false);
  assert.equal(existsSync("dist/classes/hotflo/index.html"), false);
  assert.equal(existsSync("src/pages/classes/hotflo.html"), false);
  assert.equal(existsSync("dist/classes/hothiit/index.html"), true);
  assert.equal(existsSync("dist/classes/hothiit45/index.html"), true);
  assert.equal(existsSync("dist/classes/powerhiit45/index.html"), false);
  assert.equal(existsSync("src/pages/classes/powerhiit45.html"), false);
  assert.equal(existsSync("dist/private-events/index.html"), true);
  assert.equal(existsSync("dist/did-you-know/index.html"), false);
  assert.equal(existsSync("src/pages/did-you-know.html"), false);
  assert.equal(existsSync("assets/source/inventory.md"), true);
  assert.equal(existsSync("content/home.md"), true);
  assert.equal(existsSync("notes/later-improvements.md"), true);

  const home = readFileSync("dist/index.html", "utf8");
  assert.match(home, /Energize your body/);
  assert.match(home, /data-netlify="true"/);
  assert.match(home, /href="\/schedule\/">Book a class/);
  assert.match(home, /class="btn book-btn book-btn-bar"/);
  assert.match(home, /75034/);
  assert.match(home, /Open daily, 6:00 AM to 8:00 PM/);
  assert.match(home, /openingHoursSpecification/);
  assert.match(home, /"opens": "06:00"/);
  assert.match(home, /"closes": "20:00"/);
  assert.doesNotMatch(home, /75033/);
  assert.doesNotMatch(home, /TODO: ZIP/);
  assert.doesNotMatch(home, /TODO: Hours/);

  const newer = readFileSync("dist/new-here/index.html", "utf8");
  assert.match(newer, /id="intro-offer" hidden/);
  assert.match(newer, /TODO: Intro offer/);
  assert.match(newer, /75034/);
  assert.match(newer, /Open daily, 6:00 AM to 8:00 PM/);
  assert.doesNotMatch(newer, /TODO: Hours/);
  assert.doesNotMatch(newer, /75033/);
  assert.match(newer, /href="\/new-here\/">New here\?/);
  assert.match(newer, /1\. Before you arrive/);
  assert.match(newer, /2\. Arrival/);
  assert.match(newer, /3\. In the room/);
  assert.match(newer, /4\. After class/);
  assert.match(newer, /href="\/schedule\/">Mindbody schedule/);
  assert.match(newer, /href="\/classes\/">See every class/);
  assert.match(newer, /href="\/policy-procedures\/">studio procedures/);
  assert.match(newer, /mailto:hello@ignyteyoga.com/);
  assert.match(newer, /<strong>Dress light\.<\/strong>/);
  assert.match(newer, /<strong>Hydrate like it’s your job\.<\/strong>/);
  assert.match(newer, /<strong>Fuel smart\.<\/strong>/);
  assert.match(newer, /Cancel at least 60 minutes ahead/);
  assert.doesNotMatch(newer, /1\. Before you come/);
  assert.doesNotMatch(newer, /2\. Arriving/);
  assert.doesNotMatch(newer, /TODO: The published policies/);
  assert.match(newer, /<strong>Save your spot\.<\/strong>/);
  assert.match(newer, /<strong>Come early, stay calm\.<\/strong>/);
  assert.match(newer, /<strong>Plans change, we get it\.<\/strong>/);
  assert.match(newer, /<strong>Shoes off, good vibes on\.<\/strong>/);
  assert.match(newer, /<strong>Heading out early\?<\/strong>/);
  assert.match(newer, /<strong>Need to pause your membership\?<\/strong>/);
  assert.match(newer, /href="\/policy-procedures\/">studio procedures page/);
  assert.match(newer, /href="\/schedule\/">schedule/);
  assert.match(newer, /Doors lock 10 minutes after class starts/);
  assert.match(newer, /No shoes in the studio space/);
  assert.match(newer, /Leave your weights/);
  assert.match(newer, /30 days before your next billing date/);
  assert.match(newer, /30 days before the next billing cycle/);
  assert.doesNotMatch(newer, /12 hours/);
  assert.doesNotMatch(newer, /PowerHIIT45/);

  const teachers = readFileSync("dist/ourteam/index.html", "utf8");
  assert.match(teachers, /Christie must confirm this roster/);
  assert.match(teachers, /Christie Cheney, Owner/);
  assert.match(teachers, /71-dsc-5583|71-DSC_5583/);
  assert.doesNotMatch(teachers, /Known as CLee|Younity Wellness|inversions/);
  assert.doesNotMatch(teachers, /Christie Cheney Bone/);
  assert.match(teachers, /Dianne Powter/);
  assert.match(teachers, /Sierra Snyder/);
  assert.doesNotMatch(teachers, /lorem ipsum/i);
  assert.match(home, /Why infrared/);
  assert.match(home, /self-guided infrared sauna workout/);
  assert.match(home, /<p class="card-title">POWERFLO<\/p>/);
  assert.match(home, /<p class="card-title">FYREFLO<\/p>/);
  assert.match(home, /<p class="card-title">IGNYTESCULPT<\/p>/);
  assert.match(home, /white-space:\s*nowrap/);
  assert.match(home, /We do<br>hard things\./);
  assert.match(home, /Life happens,<br>yoga helps\./);
  assert.doesNotMatch(home, /CLASS CLUB|THIS 5K IS LIKE LIFE|THIS WAY|YOU DID IT,\s*BADDIE/i);
  assert.match(home, /href="\/classes\/flo\/"/);
  assert.match(home, /href="\/classes\/fyreflo\/"/);
  assert.match(home, /href="\/classes\/hothiit\/"/);
  assert.match(home, /href="\/private-events\/">Private events/);
  assert.doesNotMatch(home, /did-you-know/);
  assert.doesNotMatch(home, /PowerHIIT45/);
  assert.doesNotMatch(home, /Journal of the American College of Cardiology/);
  assert.match(home, /class="mobile-bar"/);
  assert.match(home, /tel:\+14695362540/);
  assert.match(home, /maps\/dir\/\?api=1/);
  assert.doesNotMatch(home, /lorem ipsum/i);
  assert.doesNotMatch(home, /acuity/i);

  const schedule = readFileSync("dist/schedule/index.html", "utf8");
  assert.match(schedule, /ce1600307310/);
  assert.match(schedule, /mindbody/i);
  assert.match(schedule, /src="\/book\/widgets\/schedules\/view\/ce771257310\/schedule"/);
  assert.match(schedule, /class="schedule-backup"/);
  assert.match(schedule, /Trouble booking\? Book directly on Mindbody\./);
  assert.match(schedule, /class="btn" href="https:\/\/clients\.mindbodyonline\.com\/classic\/ws\?studioid=44816&amp;stype=-7" target="_blank" rel="noopener">Book on Mindbody<\/a>/);
  assert.match(schedule, /class="note schedule-backup-note"/);
  assert.match(schedule, /book directly on Mindbody<\/a>/);
  assert.match(schedule, /href="\/schedule\/">Book a class/);
  assert.doesNotMatch(home, /Book on Mindbody/);
  assert.doesNotMatch(readFileSync("dist/classes/index.html", "utf8"), /Book on Mindbody/);
  assert.doesNotMatch(schedule, /widgets\.mindbodyonline\.com\/iframe/);
  assert.doesNotMatch(schedule, /healcode\.js/);
  const staffStyle = readFileSync("netlify/edge-functions/schedule-staff.js", "utf8");
  assert.match(staffStyle, /\.MuiGrid-item:has\(> \.MuiAccordion-root\) > \.MuiTypography-h6 \+ \.MuiTypography-body2/);
  assert.match(staffStyle, /color: #d3382c !important/);
  assert.match(staffStyle, /font-weight: 700 !important/);
  assert.doesNotMatch(staffStyle, /Kristin|Andrea|Christie|Danielle/);
  assert.match(schedule, /openingHoursSpecification/);
  assert.match(schedule, /75034/);
  assert.doesNotMatch(schedule, /75033/);

  const address = "12021 Dallas Pkwy, Suite 300, Frisco, TX 75034";
  assert.match(home, new RegExp(address));
  assert.match(newer, new RegExp(address));
  assert.match(home, /Find us/);
  assert.match(newer, /Find us/);
  assert.match(home, /width="1118"/);
  assert.match(home, /height="257"/);
  assert.doesNotMatch(home, /href="\/blog\//);
  assert.equal(existsSync("dist/blog/index.html"), false);
  assert.equal(existsSync("dist/blog/exploring-kfzll/index.html"), false);
  assert.equal(existsSync("dist/home-original/index.html"), false);
  assert.equal(existsSync("dist/schedule-1/index.html"), false);
  assert.equal(existsSync("dist/instructors-1/index.html"), false);
  assert.equal(existsSync("dist/instructorschristiecheney/index.html"), false);
  assert.equal(existsSync("src/pages/instructorschristiecheney.html"), false);
  const netlify = readFileSync("netlify.toml", "utf8");
  assert.match(netlify, /function = "schedule-staff"/);
  assert.match(netlify, /pattern = "\^\/book\/\.\*"/);
  assert.match(staffStyle, /export function mindbodyRedirectUrl/);
  assert.match(staffStyle, /status: 302/);
  assert.doesNotMatch(netlify, /go\.mindbodyonline\.com\/book\/:splat/);
  assert.match(netlify, /frame-src 'self'/);
  assert.match(netlify, /from = "\/home-original\/"\n  to = "\/"\n  status = 301\n  force = true/);
  assert.match(netlify, /from = "\/schedule-1\/"\n  to = "\/schedule\/"\n  status = 301\n  force = true/);
  assert.match(netlify, /from = "\/instructors-1\/"\n  to = "\/ourteam\/"\n  status = 301\n  force = true/);
  assert.match(netlify, /from = "\/instructorschristiecheney"\n  to = "\/ourteam\/"\n  status = 301\n  force = true/);
  assert.match(netlify, /from = "\/instructorschristiecheney\/"\n  to = "\/ourteam\/"\n  status = 301\n  force = true/);
  assert.equal(existsSync("dist/apple-touch-icon.png"), true);
  assert.equal(existsSync("dist/site.webmanifest"), true);
  const icon = readFileSync("dist/apple-touch-icon.png");
  assert.equal(icon.readUInt32BE(16), 180);
  assert.equal(icon.readUInt32BE(20), 180);
  const about = readFileSync("dist/about/index.html", "utf8");
  assert.match(about, /src="\/media\/about-text\.webp"/);
  assert.match(about, /\/media\/about-text\.webp 1x, \/media\/about-text-2x\.webp 2x/);
  assert.match(about, /src="\/media\/about-jeff-christie\.webp"/);
  assert.match(about, /\/media\/about-jeff-christie\.webp 1x, \/media\/about-jeff-christie-2x\.webp 2x/);
  assert.match(about, /class="text-message"/);
  assert.match(about, /max-width:\s*320px/);
  assert.equal(existsSync("dist/media/about-text.webp"), true);
  assert.equal(existsSync("dist/media/about-text-2x.webp"), true);
  assert.equal(existsSync("dist/media/about-jeff-christie.webp"), true);
  assert.equal(existsSync("dist/media/about-jeff-christie-2x.webp"), true);
  assert.match(about, /loading="lazy"/);

  assert.match(home, /href="\/community\/">Community/);
  assert.match(home, /href="\/schedule\/">Schedule<\/a>\s*<a href="\/events\/">Events<\/a>/);
  assert.doesNotMatch(home, /href="\/community\/">Community<\/a>\s*<a href="\/events\/">Events<\/a>/);
  assert.equal(existsSync("dist/community/index.html"), true);
  assert.equal(existsSync("dist/events/index.html"), true);
  assert.equal(existsSync("dist/classes/power45/index.html"), false);
  assert.equal(existsSync("dist/classes/power-45/index.html"), false);
  assert.equal(existsSync("src/pages/classes/power45.html"), false);
  const community = readFileSync("dist/community/index.html", "utf8");
  assert.match(community, /<h1>Community Beyond the Walls<\/h1>/);
  assert.match(community, /Ignyte Adventures/);
  assert.match(community, /Lake Grapevine Community Day/);
  assert.match(community, /April 11, 2026, 10 AM to 5 PM/);
  assert.match(community, /Ignyte community group photo on a hiking trail at Lake Grapevine/);
  assert.match(community, /Ignyte Tri 2026/);
  assert.match(community, /Fall 2026/);
  assert.match(community, /Our pace\. Our people\./);
  assert.match(community, /More Ignyte Tri to come!/);
  assert.match(community, /STRENGTH45 with Allyson/);
  assert.match(community, /href="\/classes\/powerflo\/"/);
  assert.match(community, /POWERFLO/);
  assert.match(community, /with Dianne/);
  assert.match(community, /5K fun run/);
  assert.match(community, /run, walk, or roll/);
  assert.match(community, /starting and finishing at the studio/);
  assert.match(community, /Sunrise Walks/);
  assert.match(community, /src="\/images\/community\/lake-grapevine\.jpg"/);
  assert.match(community, /src="\/images\/community\/ignyte-tri\.mp4"/);
  assert.match(community, /poster="\/images\/community\/ignyte-tri-poster\.jpg"/);
  assert.match(community, /src="\/images\/community\/grapevine-clip1\.mp4"/);
  assert.match(community, /poster="\/images\/community\/grapevine-clip1-poster\.jpg"/);
  assert.match(community, /src="\/images\/community\/grapevine-clip2\.mp4"/);
  assert.match(community, /poster="\/images\/community\/grapevine-clip2-poster\.jpg"/);
  assert.match(community, /preload="metadata"/);
  assert.match(community, /class="sound-toggle"/);
  assert.match(community, /Play Ignyte Tri with sound/);
  assert.equal((community.match(/preload="metadata"/g) || []).length, 5);
  assert.equal((community.match(/\smuted(?:=|\s|>)/g) || []).length, 5);
  assert.match(community, /src="\/images\/community\/sunrise-1\.jpg"/);
  assert.match(community, /Ignyte Sunrise Walk group outside the studio at sunrise/);
  assert.match(community, /src="\/images\/community\/sunrise-2\.jpg"/);
  assert.match(community, /src="\/images\/community\/grapevine-clip3\.mp4"/);
  assert.match(community, /poster="\/images\/community\/grapevine-clip3-poster\.jpg"/);
  assert.match(community, /hiking a green trail at Lake Grapevine/);
  assert.doesNotMatch(community, /sunrise-clip1/);
  assert.match(community, /src="\/images\/community\/sunrise-clip2\.mp4"/);
  assert.match(community, /poster="\/images\/community\/sunrise-clip2-poster\.jpg"/);
  assert.doesNotMatch(community, /image-asset-90d1db64/);
  assert.doesNotMatch(community, /sunrise-walks\.jpg/);
  assert.match(community, /https:\/\/www\.instagram\.com\/ignyteyoga\//);
  assert.match(community, /@ignyteyoga/);
  assert.match(community, /href="\/schedule\/">Book a class/);
  assert.match(community, /https:\/\/ignyteyoga\.com\/community\//);
  assert.equal(existsSync("dist/images/community/lake-grapevine.jpg"), true);
  assert.equal(existsSync("dist/images/community/ignyte-tri-poster.jpg"), true);
  assert.equal(existsSync("dist/images/community/sunrise-1.jpg"), true);
  assert.equal(existsSync("dist/images/community/sunrise-2.jpg"), true);
  assert.equal(existsSync("dist/images/community/grapevine-clip3.mp4"), true);
  assert.equal(existsSync("dist/images/community/grapevine-clip3-poster.jpg"), true);
  assert.equal(existsSync("dist/images/community/sunrise-clip1.mp4"), false);
  assert.equal(existsSync("dist/images/community/sunrise-clip2.mp4"), true);
  assert.equal(existsSync("dist/images/community/sunrise-walks.jpg"), false);
  assert.doesNotMatch(home, /image-asset-90d1db64/);
  assert.doesNotMatch(home, /Diane Shaw/);
  assert.match(readFileSync("dist/sitemap.xml", "utf8"), /<loc>https:\/\/ignyteyoga\.com\/community\/<\/loc>/);
  assert.match(netlify, /from = "\/classes\/power45\/"\n  to = "\/classes\/"\n  status = 301\n  force = true/);
  assert.match(netlify, /from = "\/classes\/power-45\/"\n  to = "\/classes\/"\n  status = 301\n  force = true/);
  assert.match(netlify, /from = "\/power45\/"\n  to = "\/classes\/"\n  status = 301\n  force = true/);
  assert.match(netlify, /from = "\/power-45\/"\n  to = "\/classes\/"\n  status = 301\n  force = true/);
  for (const from of ["/classes/bliss", "/classes/bliss/", "/classes/blissflo", "/classes/blissflo/", "/bliss", "/bliss/", "/blissflo", "/blissflo/"]) {
    assert.match(netlify, new RegExp(`from = "${from}"\\n  to = "/classes/deep-surrender/"\\n  status = 301\\n  force = true`));
  }
  for (const from of ["/classes/bliss45", "/classes/bliss45/", "/classes/bliss-45", "/classes/bliss-45/", "/classes/blissflo45", "/classes/blissflo45/", "/classes/blissflo-45", "/classes/blissflo-45/", "/bliss45", "/bliss45/", "/bliss-45", "/bliss-45/", "/blissflo45", "/blissflo45/", "/blissflo-45", "/blissflo-45/"]) {
    assert.match(netlify, new RegExp(`from = "${from}"\\n  to = "/classes/deep-surrender45/"\\n  status = 301\\n  force = true`));
  }
  for (const from of ["/classes/ignyte-sculpt-45", "/classes/ignyte-sculpt-45/", "/classes/ignytesculpt45", "/classes/ignytesculpt45/", "/classes/ignyte-sculpt45", "/classes/ignyte-sculpt45/", "/classes/ignite-sculpt-45", "/classes/ignite-sculpt-45/", "/classes/ignitesculpt45", "/classes/ignitesculpt45/", "/classes/ignite-sculpt45", "/classes/ignite-sculpt45/", "/ignyte-sculpt-45", "/ignyte-sculpt-45/", "/ignytesculpt45", "/ignytesculpt45/", "/ignyte-sculpt45", "/ignyte-sculpt45/", "/ignite-sculpt-45", "/ignite-sculpt-45/", "/ignitesculpt45", "/ignitesculpt45/", "/ignite-sculpt45", "/ignite-sculpt45/", "/classes/stretch", "/classes/stretch/", "/stretch", "/stretch/"]) {
    assert.match(netlify, new RegExp(`from = "${from}"\\n  to = "/classes/"\\n  status = 301\\n  force = true`));
  }
  for (const from of ["/classes/hotflo", "/classes/hotflo/", "/classes/hot-flo", "/classes/hot-flo/", "/classes/hotflow", "/classes/hotflow/", "/classes/hot-flow", "/classes/hot-flow/", "/hotflo", "/hotflo/", "/hot-flo", "/hot-flo/", "/hotflow", "/hotflow/", "/hot-flow", "/hot-flow/"]) {
    assert.match(netlify, new RegExp(`from = "${from}"\\n  to = "/classes/flo/"\\n  status = 301\\n  force = true`));
  }
  for (const from of ["/classes/flow", "/classes/flow/", "/flow", "/flow/"]) {
    assert.match(netlify, new RegExp(`from = "${from}"\\n  to = "/classes/flo/"\\n  status = 301\\n  force = true`));
  }
  for (const from of ["/classes/powerhiit45", "/classes/powerhiit45/", "/powerhiit45", "/powerhiit45/"]) {
    assert.match(netlify, new RegExp(`from = "${from}"\\n  to = "/classes/"\\n  status = 301\\n  force = true`));
  }
  assert.doesNotMatch(community, /power yoga/i);
  assert.match(readFileSync("dist/classes/index.html", "utf8"), /POWERFLO/);
  assert.match(readFileSync("dist/classes/index.html", "utf8"), /FYREFLO/);
  assert.match(readFileSync("dist/classes/index.html", "utf8"), /IGNYTESCULPT/);
  assert.doesNotMatch(readFileSync("dist/classes/index.html", "utf8"), /PowerHIIT45/);

  const power45 = /power[\s-]*45/i;
  function walkHtml(dir, found = []) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = `${dir}/${entry.name}`;
      if (entry.isDirectory()) walkHtml(full, found);
      else if (entry.name.endsWith(".html") || entry.name.endsWith(".xml") || entry.name.endsWith(".txt")) found.push(full);
    }
    return found;
  }
  for (const file of walkHtml("dist")) {
    const html = readFileSync(file, "utf8");
    assert.doesNotMatch(html, power45, file);
    assert.doesNotMatch(html, /bliss/i, file);
    assert.doesNotMatch(html, /ignyte[\s-]*sculpt[\s-]*45/i, file);
    assert.doesNotMatch(html, /ignite[\s-]*sculpt[\s-]*45/i, file);
    assert.doesNotMatch(html, /hot[\s-]*flo/i, file);
    assert.doesNotMatch(html, /hot[\s-]*flow/i, file);
    assert.doesNotMatch(html, /\/classes\/stretch/i, file);
    assert.doesNotMatch(html, />\s*Stretch\s*</, file);
    assert.doesNotMatch(html, /PowerHIIT45/i, file);
    assert.doesNotMatch(html, /12 hours/, file);
    assert.doesNotMatch(html, /image-asset-90d1db64/, file);
    assert.doesNotMatch(html, /Diane Shaw/, file);
  }
  assert.match(readFileSync("dist/classes/index.html", "utf8"), /You got this\./);
  assert.match(readFileSync("dist/classes/flo/index.html", "utf8"), /just stretching/);
  assert.match(readFileSync("dist/classes/hothiit/index.html", "utf8"), /That was my<br>warm-up\./);
  assert.match(readFileSync("dist/classes/ignyte-sculpt/index.html", "utf8"), /What just<br>happened\?/);
  assert.match(readFileSync("dist/classes/strength45-total-body/index.html", "utf8"), /My weights and I/);
  assert.match(readFileSync("dist/new-here/index.html", "utf8"), /One step<br>at a time\./);
  assert.match(readFileSync("dist/community/index.html", "utf8"), /We love this community\./);
  assert.match(readFileSync("dist/community/index.html", "utf8"), /we rise together/);
  assert.match(readFileSync("dist/about/index.html", "utf8"), /It started with a text/);
  assert.match(readFileSync("dist/about/index.html", "utf8"), /Want to own a yoga studio\?/);
  assert.match(readFileSync("dist/about/index.html", "utf8"), /Friday, January 22\. The text that started it all\./);
  assert.match(readFileSync("dist/about/index.html", "utf8"), /Christie and her brother Jeff the day they met the previous owners/);
  assert.match(readFileSync("dist/about/index.html", "utf8"), /Meet Christie/);
  assert.match(readFileSync("dist/about/index.html", "utf8"), /Home grown, family run/);
  assert.match(readFileSync("dist/about/index.html", "utf8"), /Be the reason someone feels welcomed, seen, heard, valued, loved, and supported\./);
  assert.match(readFileSync("dist/about/index.html", "utf8"), /href="\/schedule\/">Book a class/);
  assert.doesNotMatch(readFileSync("dist/about/index.html", "utf8"), /make the world<br>a brighter place|Grateful for this space\.|Home grown yoga|A message from our owner|Christie at Ignyte Yoga/);
  assert.doesNotMatch(home, /Christie Cheney Bone/);
  assert.match(home, /"name": "Christie Cheney"/);
  assert.match(home, /What’s your why\?<\/p>\s*<svg class="owner-signature"[^>]*aria-label="Christie Cheney signature"/);
  assert.match(home, /<title>Christie Cheney signature<\/title>/);
  assert.match(home, /fill="#2a2724"/);
  assert.doesNotMatch(home, /Great Vibes|Option 2|signature-label|sig-draw|hand-signature|welcome-signatures/);
  assert.equal(existsSync("dist/fonts/great-vibes-400.woff2"), false);
  assert.equal(existsSync("dist/fonts/montserrat-500.woff2"), false);
  assert.match(readFileSync("dist/classes/fyreflo/index.html", "utf8"), /Embrace the future/);
  assert.match(home, /alt="FYREFLO class in the Ignyte studio\."/);
  assert.match(home, /alt="FLO class in the Ignyte studio\."/);
  assert.match(home, /alt="POWERFLO class in the Ignyte studio\."/);
  assert.match(home, /alt="IGNYTESCULPT class in the Ignyte studio\."/);
  assert.match(home, /\/media\/fyreflo-class-/);
  assert.match(home, /\/media\/flo-class-/);
  assert.match(home, /\/media\/powerflo-class-/);
  assert.match(home, /\/media\/ignyte-sculpt-class-/);
  assert.doesNotMatch(home, /unsplash/);
  const fyreflo = readFileSync("dist/classes/fyreflo/index.html", "utf8");
  assert.match(fyreflo, /\/media\/fyreflo-class-/);
  assert.match(fyreflo, /alt="FYREFLO class in the Ignyte studio\."/);
  assert.equal(existsSync("dist/media/fyreflo-class-960.webp"), true);
  assert.equal(existsSync("dist/media/flo-class-960.webp"), true);
  assert.equal(existsSync("dist/media/powerflo-class-960.webp"), true);
  assert.equal(existsSync("dist/media/ignyte-sculpt-class-960.webp"), true);
  const flo = readFileSync("dist/classes/flo/index.html", "utf8");
  assert.match(flo, /\/media\/flo-class-/);
  assert.match(flo, /alt="FLO class in the Ignyte studio\."/);
  assert.doesNotMatch(flo, /unsplash/);
  const powerflo = readFileSync("dist/classes/powerflo/index.html", "utf8");
  assert.match(powerflo, /\/media\/powerflo-class-/);
  assert.match(powerflo, /alt="POWERFLO class in the Ignyte studio\."/);
  assert.doesNotMatch(powerflo, /unsplash/);
  const sculpt = readFileSync("dist/classes/ignyte-sculpt/index.html", "utf8");
  assert.match(sculpt, /\/media\/ignyte-sculpt-class-/);
  assert.match(sculpt, /alt="IGNYTESCULPT class in the Ignyte studio\."/);
  assert.match(readFileSync("dist/classes/deep-surrender/index.html", "utf8"), /Celebrate the present/);
  assert.match(readFileSync("dist/schedule/index.html", "utf8"), /Keep going\./);
  assert.match(readFileSync("dist/private-events/index.html", "utf8"), /Found my people\./);
  assert.match(readFileSync("dist/policy-procedures/index.html", "utf8"), /Even on a hard day,/);
  assert.doesNotMatch(readFileSync("dist/classes/index.html", "utf8"), /CLASS CLUB|THIS 5K IS LIKE LIFE|THIS WAY|YOU DID IT,\s*BADDIE/i);
  assert.match(readFileSync("dist/classes/flo/index.html", "utf8"), /<h1>FLO<\/h1>/);
  assert.match(readFileSync("dist/classes/fyreflo/index.html", "utf8"), /<h1>FYREFLO<\/h1>/);
  assert.match(readFileSync("dist/classes/deep-surrender/index.html", "utf8"), /<h1>DEEP SURRENDER<\/h1>/);
  assert.match(readFileSync("dist/classes/deep-surrender45/index.html", "utf8"), /<h1>DEEP SURRENDER45<\/h1>/);
  assert.match(readFileSync("dist/classes/powerflo/index.html", "utf8"), /90°F/);
  assert.match(readFileSync("dist/sitemap.xml", "utf8"), /<loc>https:\/\/ignyteyoga\.com\/classes\/flo\/<\/loc>/);
  assert.match(readFileSync("dist/sitemap.xml", "utf8"), /<loc>https:\/\/ignyteyoga\.com\/classes\/fyreflo\/<\/loc>/);
  assert.match(readFileSync("dist/sitemap.xml", "utf8"), /<loc>https:\/\/ignyteyoga\.com\/classes\/powergro90\/<\/loc>/);
  assert.match(readFileSync("dist/sitemap.xml", "utf8"), /<loc>https:\/\/ignyteyoga\.com\/classes\/strength\/<\/loc>/);
  assert.doesNotMatch(readFileSync("dist/sitemap.xml", "utf8"), /strength-and-flo/);
  assert.match(home, /href="\/classes\/powergro90\/">POWERGRO90<\/a>\. 90 minutes with Julia, Thursdays 11:00 AM–12:30 PM, heated to 88–90°F\./);
  assert.match(home, /href="\/classes\/fyreflo\/">FYREFLO<\/a>\. 60 minutes of all-levels LYT-inspired/);
  assert.match(home, /href="\/classes\/strength\/">STRENGTH<\/a>\. 60 minutes, Sundays 10:45–11:45 AM\./);
  assert.doesNotMatch(home, /href="\/classes\/strength-and-flo\/"/);
  assert.match(readFileSync("dist/classes/index.html", "utf8"), /href="\/classes\/powergro90\/">POWERGRO90<\/a>/);
  assert.match(readFileSync("dist/classes/index.html", "utf8"), /href="\/classes\/strength\/">STRENGTH<\/a>/);
  assert.doesNotMatch(readFileSync("dist/classes/index.html", "utf8"), /strength-and-flo|STRENGTH AND FLO|STRENGTH &amp; FLO/);
  assert.match(readFileSync("dist/classes/powergro90/index.html", "utf8"), /<h1>POWERGRO90<\/h1>/);
  assert.match(readFileSync("dist/classes/powergro90/index.html", "utf8"), /Heated to 88–90°F with infrared heat panels\./);
  assert.match(readFileSync("dist/classes/strength/index.html", "utf8"), /<h1>STRENGTH<\/h1>/);
  assert.match(readFileSync("dist/classes/strength/index.html", "utf8"), /infrared-heated space/);
  assert.match(readFileSync("dist/new-here/index.html", "utf8"), /POWERGRO90 is 90 minutes, heated to 88–90°F with infrared heat panels\./);
  assert.match(readFileSync("dist/new-here/index.html", "utf8"), /including STRENGTH/);
  assert.doesNotMatch(readFileSync("dist/new-here/index.html", "utf8"), /STRENGTH AND FLO|strength-and-flo/);
  for (const from of ["/classes/strength-and-flo", "/classes/strength-and-flo/", "/strength-and-flo", "/strength-and-flo/"]) {
    assert.match(netlify, new RegExp(`from = "${from}"\\n  to = "/classes/strength/"\\n  status = 301\\n  force = true`));
  }
  assert.match(readFileSync("dist/sitemap.xml", "utf8"), /<loc>https:\/\/ignyteyoga\.com\/private-events\/<\/loc>/);
  assert.doesNotMatch(readFileSync("dist/sitemap.xml", "utf8"), /did-you-know|instructorschristiecheney/);
  assert.doesNotMatch(readFileSync("dist/sitemap.xml", "utf8"), /hotflo|stretch|ignyte-sculpt-45|bliss|powerhiit45|\/classes\/flow\//i);
  assert.match(readFileSync("dist/sitemap.xml", "utf8"), /<loc>https:\/\/ignyteyoga\.com\/classes\/deep-surrender45\/<\/loc>/);
  assert.match(readFileSync("dist/classes/powerflo/index.html", "utf8"), /POWERFLO/);
  const procedures = readFileSync("dist/policy-procedures/index.html", "utf8");
  assert.match(procedures, /<h1>Studio procedures<\/h1>/);
  assert.match(procedures, /Doors lock 10 minutes after class starts/);
  assert.match(procedures, /No shoes in the studio space/);
  assert.match(procedures, /leave your weights/);
  assert.match(procedures, /cancel at least 60 minutes ahead/);
  assert.match(procedures, /30 days before your next billing cycle/);
  assert.doesNotMatch(procedures, /12 hours/);
  assert.match(procedures, /mailto:hello@ignyteyoga.com/);
  assert.match(readFileSync("dist/private-events/index.html", "utf8"), /Omni PGA/);
  assert.match(readFileSync("dist/private-events/index.html", "utf8"), /hello@ignyteyoga.com/);
  assert.match(netlify, /from = "\/did-you-know"\n  to = "\/private-events\/"\n  status = 301\n  force = true/);
  assert.match(netlify, /from = "\/did-you-know\/"\n  to = "\/private-events\/"\n  status = 301\n  force = true/);
  const eventsPage = readFileSync("dist/private-events/index.html", "utf8");
  assert.match(eventsPage, /alt="Ignyte outdoor group class at PGA District, arms raised\."/);
  assert.match(eventsPage, /alt="Ignyte private event indoors, seated\."/);
  assert.match(eventsPage, /\/media\/event-yard-signs-/);
  assert.match(eventsPage, /class="hero hero-bright"/);
  assert.match(eventsPage, /\/media\/private-events-hero-/);
  assert.match(eventsPage, /alt="Ignyte teacher leading an outdoor group class from a stage in warrior III\."/);
  assert.match(eventsPage, /alt="Ignyte students in a low lunge with arms raised at an outdoor event\."/);
  assert.match(eventsPage, /alt="Group photo of Ignyte students after an outdoor private event\."/);
  assert.match(eventsPage, /<h1>Private Events<\/h1>/);
  assert.match(eventsPage, /Organizations, Teams And Celebrations/);
  assert.doesNotMatch(eventsPage, /img-4441/);
  assert.match(eventsPage, /\.hero\.hero-bright::before\s*\{[^}]*background:\s*rgba\(0,\s*0,\s*0,\s*0\.18\)/);
  assert.match(eventsPage, /background:\s*rgba\(0,\s*0,\s*0,\s*0\.48\)/);
  assert.match(eventsPage, /width="1206" height="873"/);
  assert.match(eventsPage, /\/media\/private-events-hero-480\.webp 480w/);
  assert.match(eventsPage, /\/media\/private-events-hero-960\.webp 960w/);
  assert.match(eventsPage, /\/media\/private-events-hero-1206\.webp 1206w/);
  assert.match(eventsPage, /\/media\/event-lunge-arms-raised-1206\.webp/);
  assert.match(eventsPage, /\/media\/event-group-lawn-1206\.webp/);
  assert.match(eventsPage, /\.hero\.hero-bright \.hero-media\s*\{[^}]*object-fit:\s*cover/);
  assert.match(eventsPage, /\.hero\.hero-bright \.hero-media\s*\{[^}]*object-position:\s*left center/);
  assert.match(eventsPage, /\.hero\.hero-bright \.hero-media\s*\{[^}]*width:\s*100%/);
  assert.doesNotMatch(eventsPage, /\.hero\.hero-bright \.hero-media\s*\{[^}]*width:\s*250%/);
  assert.match(eventsPage, /@media \(max-width: 700px\)\s*\{[^}]*\.hero\.hero-bright\s*\{[^}]*min-height:\s*22rem/);
  assert.match(eventsPage, /@media \(max-width: 700px\)[\s\S]*?object-position:\s*55% 60%/);
  for (const alt of [
    "Ignyte teacher leading an outdoor group class from a stage in warrior III.",
    "Ignyte students in a low lunge with arms raised at an outdoor event.",
    "Group photo of Ignyte students after an outdoor private event.",
  ]) {
    const tags = [...eventsPage.matchAll(new RegExp(`<img\\b[^>]*alt="${alt.replaceAll(".", "\\.")}"[^>]*>`, "g"))];
    assert.ok(tags.length > 0, alt);
    assert.ok(tags.some((tag) => /loading="eager"/.test(tag[0])), alt);
    assert.ok(tags.every((tag) => !/loading="lazy"/.test(tag[0])), alt);
  }
  for (const name of ["private-events-hero", "event-lunge-arms-raised", "event-group-lawn"]) {
    for (const width of [480, 960, 1206]) {
      assert.equal(existsSync(`dist/media/${name}-${width}.webp`), true);
    }
  }
  assert.equal(existsSync("dist/media/private-events-hero-480.webp"), true);
  assert.equal(existsSync("dist/media/private-events-hero-960.webp"), true);
  assert.equal(existsSync("dist/media/private-events-hero-1206.webp"), true);
  assert.equal(existsSync("dist/media/private-events-hero-400.webp"), false);
  const homePage = readFileSync("dist/index.html", "utf8");
  assert.match(homePage, /<section class="hero">/);
  assert.doesNotMatch(homePage, /<section class="[^"]*hero-bright/);
  const privateEvents = readFileSync("src/pages/private-events.html", "utf8");
  assert.match(privateEvents, /data-bg="\/assets\/source\/images\/private-events-hero\.jpg"/);
  assert.match(privateEvents, /We offer special classes for organizations, corporations, team building, and birthday parties\./);
  assert.doesNotMatch(privateEvents, /wellness workshops/);

  const upcoming = readFileSync("dist/events/index.html", "utf8");
  const eventsSource = readFileSync("src/pages/events.html", "utf8");
  assert.match(upcoming, /<title>Upcoming Events \| Hot Yoga Frisco \| Ignyte Yoga<\/title>/);
  assert.match(upcoming, /<h1>Upcoming Events<\/h1>/);
  assert.doesNotMatch(upcoming, /December events coming soon/);
  assert.match(upcoming, /<h2>This December<\/h2>/);
  assert.match(upcoming, /https:\/\/ignyteyoga\.com\/events\//);
  assert.match(upcoming, /src="\/scripts\/mark-past-events\.js"/);
  assert.match(upcoming, /Mindbody site 44816/);
  assert.match(upcoming, /ce1600307310/);
  assert.doesNotMatch(upcoming, /healcode\.js/);
  const novemberSource = eventsSource.slice(eventsSource.indexOf("This November"), eventsSource.indexOf("This December"));
  assert.doesNotMatch(novemberSource, /\b\d{1,2}:\d{2}\b/);
  assert.doesNotMatch(novemberSource, /\b(?:AM|PM|a\.m\.|p\.m\.)\b/);
  const novemberList = upcoming.slice(upcoming.indexOf("This November"), upcoming.indexOf("This December"));
  assert.doesNotMatch(novemberList, /\b\d{1,2}:\d{2}\b/);
  assert.doesNotMatch(novemberList, /\b(?:AM|PM|a\.m\.|p\.m\.)\b/);
  const eventCards = [
    {
      title: "Gratitude Week: Friendsgiving 75-minute VinYin",
      date: "Thursday, November 19, 2026",
      iso: "2026-11-19",
      teacher: "with Kristin",
      copy: /75-minute VinYin class with Kristin/,
      signup: "https://clients.mindbodyonline.com/ws.asp?sDate=11%2F19%2F2026&amp;sLoc=1&amp;sTG=2&amp;sType=-7&amp;sclassid=2507&amp;studioid=44816",
    },
    {
      title: "Movement Is Magic",
      date: "Sunday, December 6, 2026<br>2:00–3:30 PM (1.5 hours)",
      iso: "2026-12-06",
      datetime: "2026-12-06T14:00-06:00",
      teacher: "with Luke and Mandi",
      copy: /A special class with Luke and Mandi of Love 'n' Move\./,
      price: "$30",
      signup: "https://clients.mindbodyonline.com/classic/ws?studioid=44816&amp;sDate=12/06/2026&amp;sLoc=1&amp;sTG=78&amp;sType=-7&amp;sclassid=2509",
      button: "Reserve your spot",
    },
    {
      title: "Surrender + Sound Healing",
      date: "Sunday, December 13, 2026<br>12:00–1:00 PM",
      iso: "2026-12-13",
      datetime: "2026-12-13T12:00-06:00",
      teacher: "with Kristin",
      copy: /surrender and sound healing/,
      signup: "https://clients.mindbodyonline.com/classic/ws?studioid=44816&amp;sDate=12/13/2026",
    },
  ];
  assert.equal((upcoming.match(/class="event-card"/g) || []).length, eventCards.length);
  assert.deepEqual(
    [...upcoming.matchAll(/data-event-date="(\d{4}-\d{2}-\d{2})"/g)].map((match) => match[1]),
    ["2026-11-19", "2026-12-06", "2026-12-13"],
  );
  assert.doesNotMatch(upcoming, /Pop Up Dance|Thriller|November 15, 2026|sclassid=2504|sclassid=2506/);
  assert.equal((upcoming.match(/href="\/schedule\/">Sign up<\/a>/g) || []).length, 0);
  for (const card of eventCards) {
    const marker = `data-event-date="${card.iso}"`;
    const markerAt = upcoming.indexOf(marker);
    assert.ok(markerAt > -1, card.iso);
    const slice = upcoming.slice(Math.max(0, markerAt - 80), markerAt + 1600);
    assert.ok(slice.includes(`<h2>${card.title}</h2>`), card.title);
    assert.ok(slice.includes(`datetime="${card.datetime ?? card.iso}"`), card.iso);
    assert.ok(slice.includes(card.date), card.date);
    assert.ok(slice.includes(`data-remove-after="${card.iso}"`), card.iso);
    assert.ok(slice.includes(`remove-after: ${card.iso}`), card.iso);
    assert.ok(slice.includes(card.teacher), card.teacher);
    assert.match(slice, card.copy);
    if (card.price) assert.ok(slice.includes(card.price), card.price);
    assert.ok(slice.includes(`href="${card.signup}"`), card.signup);
    assert.match(slice, new RegExp(`>${card.button ?? "Sign up"}</a>`));
  }
  const movement = upcoming.slice(upcoming.indexOf('data-event-date="2026-12-06"'), upcoming.indexOf("Grateful you"));
  const movementButton = movement.slice(movement.indexOf("<a "), movement.indexOf("</a>"));
  assert.match(movementButton, /sclassid=2509/);
  assert.match(movementButton, /sTG=78/);
  assert.doesNotMatch(movementButton, /sView=day/);
  assert.doesNotMatch(eventsSource, /TODO/);
  assert.doesNotMatch(upcoming, /sclassid=NNNN/);
  assert.match(eventsSource, /class="hero short hero-events"/);
  assert.match(eventsSource, /data-bg="\/assets\/source\/images\/events-mandala\.jpg"/);
  assert.match(eventsSource, /data-alt="Yogi in a kneeling pose in front of the Ignyte mandala wall"/);
  assert.doesNotMatch(eventsSource, /hero-bright|73-DSC_5601/);
  assert.match(upcoming, /class="hero short hero-events"/);
  assert.match(upcoming, /alt="Yogi in a kneeling pose in front of the Ignyte mandala wall"/);
  assert.match(upcoming, /width="1206" height="1793"/);
  assert.match(upcoming, /\/media\/events-mandala-480\.webp 480w/);
  assert.match(upcoming, /\/media\/events-mandala-960\.webp 960w/);
  assert.match(upcoming, /\/media\/events-mandala-1206\.webp 1206w/);
  assert.match(upcoming, /\.hero-events \.hero-media\s*\{\s*object-position:\s*center 50%/);
  assert.match(upcoming, /@media \(min-width: 901px\)[\s\S]*?\.hero\.short\.hero-events\s*\{[^}]*min-height:\s*calc\(100vh - 8rem\)/);
  assert.match(upcoming, /@media \(min-width: 901px\)[\s\S]*?align-items:\s*flex-start/);
  assert.match(upcoming, /@media \(min-width: 901px\)[\s\S]*?\.hero-events \.hero-media\s*\{[^}]*height:\s*158%/);
  assert.match(upcoming, /@media \(min-width: 901px\)[\s\S]*?transform:\s*translate\(-50%, -27%\)/);
  assert.match(upcoming, /\.hero::before[\s\S]*?background:\s*rgba\(0,\s*0,\s*0,\s*0\.48\)/);
  assert.match(upcoming, /<section class="hero short hero-events">/);
  assert.doesNotMatch(upcoming, /<section class="[^"]*hero-bright/);
  assert.doesNotMatch(upcoming, /73-dsc-5601|73-DSC_5601/i);
  for (const width of [480, 960, 1206]) {
    assert.equal(existsSync(`dist/media/events-mandala-${width}.webp`), true, String(width));
  }
  assert.equal(existsSync("dist/media/events-mandala-1600.webp"), false);
  const firstHero = (html) => {
    const start = html.indexOf('<section class="hero');
    return html.slice(start, html.indexOf("</section>", start));
  };
  assert.match(firstHero(upcoming), /events-mandala/);
  assert.doesNotMatch(firstHero(home), /events-mandala/);
  assert.doesNotMatch(home, /<section class="[^"]*hero-events/);
  assert.doesNotMatch(firstHero(readFileSync("dist/private-events/index.html", "utf8")), /events-mandala/);
  assert.doesNotMatch(firstHero(readFileSync("dist/community/index.html", "utf8")), /events-mandala/);
  assert.match(readFileSync("dist/sitemap.xml", "utf8"), /<loc>https:\/\/ignyteyoga\.com\/events\/<\/loc>/);
  assert.equal(existsSync("dist/scripts/past-events.js"), true);
  assert.equal(existsSync("dist/scripts/mark-past-events.js"), true);

  assert.match(home, /class="gift-banner"[\s\S]*<section class="hero">/);
  assert.match(home, /Give the gift of wellness this holiday season\./);
  const tickerAt = home.indexOf('class="announce-ticker"');
  const headerAt = home.indexOf('class="site-header"');
  const giftAt = home.indexOf('class="gift-banner"');
  const heroAt = home.indexOf('<section class="hero">');
  assert.ok(tickerAt > -1 && tickerAt < headerAt && headerAt < giftAt && giftAt < heroAt);
  assert.match(home, /<a class="announce-ticker" href="\/new-here\/">/);
  assert.match(home, /<span class="announce-ticker-item"><span class="announce-ticker-text">Join the movement!<\/span>/);
  assert.match(home, /<span class="announce-ticker-item" aria-hidden="true">/);
  assert.match(home, /<span class="announce-ticker-group" aria-hidden="true">/);
  assert.match(home, /class="flame-outer"/);
  assert.match(home, /class="flame-mid"/);
  assert.match(home, /class="flame-core"/);
  assert.doesNotMatch(home, /<marquee[\s>]/i);
  assert.match(home, /@keyframes announce-ticker-scroll[\s\S]*translate3d\(-50%, 0, 0\)/);
  assert.match(home, /\.announce-ticker:hover \.announce-ticker-track,\s*\.announce-ticker:focus-visible \.announce-ticker-track\s*\{[^}]*animation-play-state:\s*paused/);
  assert.match(home, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.announce-ticker-track[\s\S]*?animation:\s*none/);
  assert.match(home, /\.announce-ticker\s*\{[^}]*height:\s*36px/);
  for (const page of [
    "dist/new-here/index.html",
    "dist/about/index.html",
    "dist/gift-cards/index.html",
    "dist/schedule/index.html",
    "dist/404.html",
  ]) {
    const html = readFileSync(page, "utf8");
    assert.match(html, /<a class="announce-ticker" href="\/new-here\/">/, page);
    assert.match(html, /<span class="announce-ticker-group" aria-hidden="true">/, page);
    assert.doesNotMatch(html, /<marquee[\s>]/i, page);
  }
  assert.match(home, /href="\/gift-cards\/">Shop gift cards<\/a>/);
  assert.match(home, /<section class="hero">/);
  assert.match(home, /\.hero\s*\{[^}]*min-height:\s*82vh/);
  assert.match(home, /@media \(max-width: 900px\)[\s\S]*?\.hero\s*\{[^}]*min-height:\s*72vh/);
  const homeNav = home.match(/<nav id="site-nav"[\s\S]*?<\/nav>/)[0];
  assert.doesNotMatch(homeNav, /gift-cards|Gift Cards/);
  assert.match(home, /class="footer-links"[\s\S]*href="\/gift-cards\/">Gift Cards<\/a>/);

  assert.equal(existsSync("dist/gift-cards/index.html"), true);
  const gifts = readFileSync("dist/gift-cards/index.html", "utf8");
  assert.match(gifts, /<title>Give the gift of wellness \| Hot Yoga Frisco \| Ignyte Yoga<\/title>/);
  assert.match(gifts, /<h1>Give the gift of wellness<\/h1>/);
  assert.match(gifts, /Looking for the perfect gift for someone you love\? Give them time on the mat\./);
  assert.match(gifts, /Ignyte gift cards are delivered by email, so they.re easy to send and easy to love\./);
  assert.match(gifts, /<li>\$25<\/li>\s*<li>\$50<\/li>\s*<li>\$100<\/li>\s*<li>Choose your own amount<\/li>/);
  assert.match(gifts, /Plus class packs and a month of classes make a great gift too\./);
  assert.match(gifts, /href="https:\/\/clients\.mindbodyonline\.com\/classic\/ws\?studioid=44816&amp;stype=42"[^>]*target="_blank"[^>]*rel="noopener"/);
  assert.match(gifts, />Buy a gift card<\/a>/);
  assert.match(gifts, /\/media\/powerflo-class-/);
  assert.match(gifts, /alt="POWERFLO class in the Ignyte studio\."/);
  assert.match(gifts, /href="\/gift-cards\/">Gift Cards<\/a>/);
  const giftNav = gifts.match(/<nav id="site-nav"[\s\S]*?<\/nav>/)[0];
  assert.doesNotMatch(giftNav, /gift-cards|Gift Cards/);
  const rates = readFileSync("dist/rates/index.html", "utf8");
  assert.match(rates, /href="\/gift-cards\/">Gift Cards<\/a>/);
  assert.doesNotMatch(rates.match(/<nav id="site-nav"[\s\S]*?<\/nav>/)[0], /gift-cards|Gift Cards/);
  assert.match(readFileSync("dist/sitemap.xml", "utf8"), /<loc>https:\/\/ignyteyoga\.com\/gift-cards\/<\/loc>/);

  assert.match(readFileSync("src/pages/index.html", "utf8"), /<!-- include:black-friday-banner -->/);
  assert.match(readFileSync("src/promos.mjs", "utf8"), /export const BLACK_FRIDAY_HOME_BANNER = true/);
  assert.match(home, /class="gift-banner bf-banner"/);
  assert.match(home, /<strong class="bf-banner-title">Black Friday at Ignyte<\/strong>/);
  assert.match(home, /Sale Fri Nov 27 - Mon Nov 30 · Includes gift card bonus/);
  assert.match(home, /href="\/black-friday\/">Shop Black Friday Specials<\/a>/);
  assert.match(home, /data-show-until="2026-12-01T00:00:00-06:00"/);
  assert.match(home, /data-show-from="2026-12-01T00:00:00-06:00" data-show-until="2027-01-01T00:00:00-06:00" hidden/);
  assert.match(home, /Special Intro Month \$110/);
  assert.match(home, /New clients · Through Dec 31/);
  assert.match(home, /href="\/black-friday\/#special-intro-month">Shop the Special Intro Month<\/a>/);
  assert.match(home, /src="\/scripts\/black-friday\.js"/);
  const bannerAt = home.indexOf('class="gift-banner bf-banner"');
  const holidayAt = home.indexOf('aria-label="Holiday gift cards"');
  assert.ok(headerAt < bannerAt && bannerAt < holidayAt && holidayAt < heroAt);

  assert.equal(existsSync("dist/black-friday/index.html"), true);
  const specials = readFileSync("dist/black-friday/index.html", "utf8");
  assert.match(specials, /<title>Black Friday \| Hot Yoga Frisco \| Ignyte Yoga<\/title>/);
  assert.match(specials, /<h1>Black Friday at Ignyte<\/h1>/);
  assert.match(specials, /The \$110 Special Intro Month for new clients runs through Thu Dec 31\./);
  assert.match(specials, /Grab yours in the Mindbody app or at the front desk\./);
  assert.match(specials, /The studio is closed Thanksgiving, Thursday, Nov 26\./);
  assert.match(specials, /This offer has ended\./);
  assert.match(specials, /href="\/rates\/">See current rates<\/a>/);
  assert.match(specials, /href="\/">Back to the home page<\/a>/);
  const offerOrder = ["Special Intro Month", "6-Month Unlimited", "Annual Unlimited", "10-Class Pack + 3 Free", "20-Class Pack + 5 Free", "Gift Card Bonus"];
  let offerCursor = 0;
  for (const name of offerOrder) {
    const at = specials.indexOf(`<h2>${name}</h2>`, offerCursor);
    assert.ok(at > offerCursor, name);
    offerCursor = at;
  }
  assert.match(specials, /id="special-intro-month" data-show-until="2027-01-01T00:00:00-06:00"/);
  assert.match(specials, /<p class="bf-price">\$110<\/p>/);
  assert.match(specials, /\$110 for 30 days unlimited \(save \$80 vs \$190 month-to-month\)\. Runs Fri Nov 27 through Thu Dec 31\./);
  assert.doesNotMatch(specials, /<p class="bf-price">\$90<\/p>/);
  assert.doesNotMatch(specials, /save \$100\./);
  assert.match(rates, /Monthly: \$90 \(3-month commitment\)/);
  assert.match(specials, /po_11Lfu6UU5eS1EZJkS/);
  assert.match(specials, /Regular \$875, save \$76\. \$133\.17\/mo\./);
  assert.match(specials, /Regular \$1,700, save \$200\. \$125\/mo\./);
  assert.match(specials, /\$220 for 13 classes\. Save \$66\. \$16\.92\/class\. Use within 180 days of purchase\./);
  assert.match(specials, /\$400 for 25 classes\. Save \$100\. \$16\/class\. Use within 180 days of purchase\./);
  assert.match(specials, /Buy a \$100 gift card, get a \$20 bonus credit\. Buy \$200, get a \$50 bonus credit\. Bonus credit added to your account, good Jan 1 – Mar 31, 2027\./);
  const pricing = "https://go.mindbodyonline.com/book/app/pricing/bus_11Lfu6UU5eS1EiQoY";
  for (const id of ["po_11Lfu6UU5eS1EZJkS", "po_11Lfu6UU5eS1EZJmT", "po_11Lfu6UU5eS1EZJnU", "po_11Lfu6UU5eS1EZJoV", "po_11Lfu6UU5eS1EZJpW"]) {
    assert.match(specials, new RegExp(`href="${pricing}/${id}" target="_blank" rel="noopener"`));
  }
  assert.match(specials, /href="https:\/\/clients\.mindbodyonline\.com\/classic\/ws\?studioid=44816&amp;stype=42" target="_blank" rel="noopener">Buy a gift card<\/a>/);
  assert.match(specials, /\/media\/black-friday-header-480\.webp 480w/);
  assert.match(specials, /\/media\/black-friday-header-1200\.webp 1200w/);
  assert.match(specials, /alt="Ignyte Yoga Black Friday specials banner\./);
  assert.match(specials, /\$110 Special Intro Month for new clients runs Friday November 27 through Thursday December 31/);
  assert.match(specials, /\/media\/black-friday-intro-480\.webp 480w/);
  assert.match(specials, /\/media\/black-friday-intro-1080\.webp 1080w/);
  assert.match(specials, /sizes="100vw"/);
  assert.match(specials, /fetchpriority="high"/);
  assert.match(specials, /data-show-until="2026-12-01T00:00:00-06:00"[\s\S]*black-friday-offers-/);
  assert.match(specials, /\/media\/black-friday-offers-480\.webp 480w/);
  assert.match(specials, /\/media\/black-friday-offers-1080\.webp 1080w/);
  assert.match(specials, /\/media\/black-friday-gift-card-480\.webp 480w/);
  assert.match(specials, /\/media\/black-friday-gift-card-1080\.webp 1080w/);
  assert.equal(existsSync("dist/scripts/black-friday.js"), true);
  assert.equal(existsSync("dist/scripts/promo-windows.js"), true);
  assert.match(readFileSync("dist/sitemap.xml", "utf8"), /<loc>https:\/\/ignyteyoga\.com\/black-friday\/<\/loc>/);
  assert.match(rates, /href="\/black-friday\/">Shop Black Friday Specials<\/a>/);
  assert.match(rates, /Sale Fri Nov 27 - Mon Nov 30 · Includes gift card bonus\. Special Intro Month through Dec 31\./);
  assert.match(rates, /Special Intro Month \$110 · New clients · Through Dec 31\./);
  assert.match(gifts, /Black Friday bonus through Mon Nov 30/);
  assert.match(gifts, /good Jan 1 – Mar 31, 2027/);
  assert.match(gifts, /href="\/black-friday\/#gift-card-bonus">See the gift card bonus<\/a>/);
  for (const file of ["dist/index.html", "dist/black-friday/index.html", "dist/rates/index.html", "dist/gift-cards/index.html"]) {
    const html = readFileSync(file, "utf8");
    assert.doesNotMatch(html, /Dec 24|December 24/, file);
  }
});

function fakeEventCard(date) {
  const attributes = { "data-event-date": date };
  const children = [];
  return {
    getAttribute(name) {
      return attributes[name] ?? null;
    },
    setAttribute(name, value) {
      attributes[name] = value;
    },
    removeAttribute(name) {
      delete attributes[name];
    },
    classList: {
      names: new Set(),
      toggle(name, force) {
        const on = force === undefined ? !this.names.has(name) : Boolean(force);
        if (on) this.names.add(name);
        else this.names.delete(name);
        return on;
      },
      contains(name) {
        return this.names.has(name);
      },
    },
    querySelector(selector) {
      if (selector !== ".event-status") return null;
      return children.find((child) => child.className === "event-status") ?? null;
    },
    ownerDocument: {
      createElement() {
        return { className: "", textContent: "" };
      },
    },
    prepend(node) {
      node.remove = () => {
        const index = children.indexOf(node);
        if (index >= 0) children.splice(index, 1);
      };
      children.unshift(node);
    },
    children,
    attributes,
  };
}

test("past events are marked after the studio date", () => {
  assert.equal(isPastEventDate("2026-11-08", "2026-11-08"), false);
  assert.equal(isPastEventDate("2026-11-08", "2026-11-09"), true);
  assert.equal(isPastEventDate("2026-11-19", "2026-11-04"), false);
  assert.equal(isPastEventDate("not-a-date", "2026-11-09"), false);
  assert.equal(studioToday(new Date("2026-11-09T05:30:00Z")), "2026-11-08");
  assert.equal(studioToday(new Date("2026-11-09T06:30:00Z")), "2026-11-09");

  const card = fakeEventCard("2026-11-08");
  const root = { querySelectorAll: () => [card] };
  markPastEvents(root, "2026-11-08");
  assert.equal(card.classList.contains("event-past"), false);
  assert.equal(card.attributes["data-past"], undefined);
  assert.equal(card.children.length, 0);

  markPastEvents(root, "2026-11-09");
  assert.equal(card.classList.contains("event-past"), true);
  assert.equal(card.attributes["data-past"], "true");
  assert.equal(card.children.length, 1);
  assert.equal(card.children[0].className, "event-status");
  assert.equal(card.children[0].textContent, "Past");
  markPastEvents(root, "2026-11-09");
  assert.equal(card.children.length, 1);

  markPastEvents(root, "2026-11-08");
  assert.equal(card.classList.contains("event-past"), false);
  assert.equal(card.attributes["data-past"], undefined);
  assert.equal(card.children.length, 0);
});

function promoNode(attrs = {}, children = []) {
  const node = {
    attrs: { ...attrs },
    children,
    hidden: Object.prototype.hasOwnProperty.call(attrs, "hidden"),
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attrs, name) ? this.attrs[name] : null;
    },
    setAttribute(name, value) {
      this.attrs[name] = value;
      if (name === "hidden") this.hidden = true;
    },
    removeAttribute(name) {
      delete this.attrs[name];
      if (name === "hidden") this.hidden = false;
    },
    querySelector(selector) {
      return this.querySelectorAll(selector)[0] ?? null;
    },
    querySelectorAll(selector) {
      const found = [];
      const visit = (current) => {
        for (const child of current.children) {
          if (promoMatches(child, selector)) found.push(child);
          visit(child);
        }
      };
      visit(this);
      return found;
    },
  };
  return node;
}

function promoMatches(node, selector) {
  return selector.split(",").some((part) => {
    const match = /^\[([a-z0-9-]+)(?:='([^']*)')?\]$/i.exec(part.trim());
    if (!match) throw new Error(`Unsupported selector ${part}`);
    const value = node.getAttribute(match[1]);
    if (value == null) return false;
    return match[2] === undefined || value === match[2];
  });
}

function blackFridaySample() {
  const saleUntil = "2026-12-01T00:00:00-06:00";
  const introUntil = "2027-01-01T00:00:00-06:00";
  const salePanel = promoNode({ "data-show-until": saleUntil });
  const introPanel = promoNode({ "data-show-from": saleUntil, "data-show-until": introUntil, hidden: "" });
  const banner = promoNode({ "data-promo": "black-friday" }, [salePanel, introPanel]);
  const saleOffer = promoNode({ "data-show-until": saleUntil });
  const intro = promoNode({ "data-show-until": introUntil });
  const live = promoNode({ "data-bf-live": "" }, [saleOffer, intro]);
  const ended = promoNode({ "data-bf-ended": "", hidden: "" });
  const page = promoNode({ "data-bf-page": "" }, [live, ended]);
  return { root: promoNode({}, [banner, page]), salePanel, introPanel, banner, saleOffer, intro, live, ended };
}

test("black friday windows follow America/Chicago", () => {
  const saleUntil = new Date("2026-12-01T00:00:00-06:00");
  const introUntil = new Date("2027-01-01T00:00:00-06:00");
  assert.equal(isPromoOpen(new Date("2026-11-30T23:59:59-06:00"), null, saleUntil), true);
  assert.equal(isPromoOpen(new Date("2026-12-01T00:00:00-06:00"), null, saleUntil), false);
  assert.equal(isPromoOpen(new Date("2026-12-31T23:59:59-06:00"), null, introUntil), true);
  assert.equal(isPromoOpen(new Date("2027-01-01T00:00:00-06:00"), null, introUntil), false);

  assert.equal(previewInstant("2026-11-28").toISOString(), "2026-11-28T18:00:00.000Z");
  assert.equal(previewInstant("2026-12-01").toISOString(), "2026-12-01T18:00:00.000Z");
  assert.equal(previewInstant("2026-12-31").toISOString(), "2026-12-31T18:00:00.000Z");
  assert.equal(previewInstant("2027-01-01").toISOString(), "2027-01-01T18:00:00.000Z");
  assert.equal(previewInstant("nope"), null);
  const realNow = new Date("2026-11-24T18:00:00Z");
  assert.equal(promoNow("?bfdate=nope", realNow), realNow);

  const during = blackFridaySample();
  applyPromoWindows(during.root, promoNow("?bfdate=2026-11-28", realNow));
  assert.equal(during.salePanel.hidden, false);
  assert.equal(during.introPanel.hidden, true);
  assert.equal(during.banner.hidden, false);
  assert.equal(during.saleOffer.hidden, false);
  assert.equal(during.intro.hidden, false);
  assert.equal(during.live.hidden, false);
  assert.equal(during.ended.hidden, true);

  for (const day of ["2026-12-01", "2026-12-31"]) {
    const introOnly = blackFridaySample();
    applyPromoWindows(introOnly.root, promoNow(`?bfdate=${day}`, realNow));
    assert.equal(introOnly.salePanel.hidden, true, day);
    assert.equal(introOnly.introPanel.hidden, false, day);
    assert.equal(introOnly.banner.hidden, false, day);
    assert.equal(introOnly.saleOffer.hidden, true, day);
    assert.equal(introOnly.intro.hidden, false, day);
    assert.equal(introOnly.live.hidden, false, day);
    assert.equal(introOnly.ended.hidden, true, day);
  }

  const ended = blackFridaySample();
  applyPromoWindows(ended.root, promoNow("?bfdate=2027-01-01", realNow));
  assert.equal(ended.salePanel.hidden, true);
  assert.equal(ended.introPanel.hidden, true);
  assert.equal(ended.banner.hidden, true);
  assert.equal(ended.intro.hidden, true);
  assert.equal(ended.live.hidden, true);
  assert.equal(ended.ended.hidden, false);
});

test("Mindbody booking links from the proxied schedule go to Mindbody", async () => {
  const { mindbodyRedirectUrl } = await import("../netlify/edge-functions/schedule-staff.js");
  const launch = "/book/cart-launch/44816?launch=%7B%22item%22%3A%7B%22type%22%3A%22class%22%7D%7D&context=BRANDED";
  assert.equal(mindbodyRedirectUrl(`https://ignyteyoga.com${launch}`), `https://go.mindbodyonline.com${launch}`);
  assert.equal(mindbodyRedirectUrl("https://ignyteyoga.com/book/auth/otp/44816?context=BRANDED"), "https://go.mindbodyonline.com/book/auth/otp/44816?context=BRANDED");
  assert.equal(mindbodyRedirectUrl("https://ignyteyoga.com/book/widgets/schedules/view/ce771257310/schedule"), null);
  assert.equal(mindbodyRedirectUrl("https://ignyteyoga.com/book/_next/static/chunks/main.js"), null);
  assert.equal(mindbodyRedirectUrl("https://ignyteyoga.com/book/mp/events"), null);
  assert.equal(mindbodyRedirectUrl("https://ignyteyoga.com/schedule/"), null);
  assert.equal(new URL(mindbodyRedirectUrl("https://ignyteyoga.com/book/x?next=https://evil.example")).origin, "https://go.mindbodyonline.com");
});
