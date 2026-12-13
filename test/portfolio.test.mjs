import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync, existsSync} from "node:fs";
import {execFileSync} from "node:child_process";
execFileSync(process.execPath, ["scripts/build.mjs"]);
const html = readFileSync("build/index.html", "utf8");
test("published HTML has the portfolio and all its local assets", () => {
  assert.match(
    html,
    /Senior Software Engineer at\s+<a\s+href="https:\/\/rover\.io\/"[^>]*>Rover/
  );
  assert.match(html, /I built Fin solo for the web, iPhone and Android/);
  assert.match(
    html,
    /id="fin"[\s\S]*id="vgen"[\s\S]*#VGenChallenge[\s\S]*id="factly"[\s\S]*Factly[\s\S]*id="education"/
  );
  assert.match(
    html,
    /id="education"[\s\S]*Dalhousie University[\s\S]*Nova Scotia Community College/
  );
  assert.match(html, /mailto:rfischbackdev@gmail.com/);
  const ids = new Set(
    [...html.matchAll(/ id="([^"]+)"/g)].map(match => match[1])
  );
  for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (url.startsWith("#")) assert(ids.has(url.slice(1)), url);
    else if (!url.includes(":")) assert(existsSync("build/" + url), url);
  }
  for (const [, url] of readFileSync("build/style.css", "utf8").matchAll(
    /url\(["']?([^"')]+)/g
  ))
    assert(existsSync("build/" + url), url);
});
test("share metadata points to a 1200 by 630 production JPEG", () => {
  assert.match(html, /https:\/\/ryanfischback\.com\/images\/share.jpg/);
  const jpeg = readFileSync("build/images/share.jpg");
  let i = 2;
  while (i < jpeg.length && jpeg[i] === 255) {
    if ([192, 194].includes(jpeg[i + 1])) {
      assert.equal(jpeg.readUInt16BE(i + 5), 630);
      assert.equal(jpeg.readUInt16BE(i + 7), 1200);
      return;
    }
    i += 2 + jpeg.readUInt16BE(i + 2);
  }
  assert.fail("No JPEG frame");
});
test("LocalizeCare is published unchanged alongside the custom 404", () => {
  const page = readFileSync("build/localizecare.html");
  assert.deepEqual(page, readFileSync("public/localizecare.html"));
  assert.match(page.toString(), /LocalizeCare/);
  assert.match(readFileSync("build/404.html", "utf8"), /href="\/"/);
});

test("intro and compact employment history appear before Fin", () => {
  const about = html.indexOf('id="about"'),
    start = html.indexOf('id="experience"'),
    fin = html.indexOf('id="fin"');
  assert(about > 0 && about < start && start < fin);
  const career = html.slice(start, fin);
  assert.match(
    career,
    /Rover[\s\S]*VGen[\s\S]*Modest Tree[\s\S]*Clearwater Seafoods/
  );
  assert.doesNotMatch(career, /<details/);
  assert.doesNotMatch(career, /class="impact"/);
  assert.match(html.slice(about, start), /View résumé/);
  assert.match(html, /<nav[\s\S]*Résumé[\s\S]*<\/nav>/);
});

test("all three résumé links export the same Google Doc as a PDF", () => {
  const links = [
    ...html.matchAll(
      /href="(https:\/\/docs\.google\.com\/document\/d\/[^"]+)"/g
    )
  ].map(match => match[1]);
  assert.equal(links.length, 3);
  assert.equal(new Set(links).size, 1);
  assert.match(links[0], /\/export\?format=pdf$/);
});

test("project previews link to VGen challenges and Factly", () => {
  assert.doesNotMatch(html, /Inside Fin|Fin screenshots|images\/fin\d+\.webp/);
  const vgen = html.slice(
    html.indexOf('id="vgen"'),
    html.indexOf('id="factly"')
  );
  assert.match(vgen, /href="https:\/\/vgen\.co\/challenge"/);
  for (const month of ["apr", "jul", "sep"]) {
    assert(
      vgen.includes('href="https://vgen.co/challenge/' + month + '-2025"')
    );
  }
  const factly = html.slice(
    html.indexOf('id="factly"'),
    html.indexOf('id="education"')
  );
  assert(
    factly.includes('href="https://apps.apple.com/us/app/factly/id6758357204"')
  );
  assert.match(factly, /images\/factly\d+\.webp/);
});

test("only the three selected projects appear in the portfolio", () => {
  assert.deepEqual(
    [...html.matchAll(/<section id="([^"]+)" class="feature"/g)].map(
      match => match[1]
    ),
    ["fin", "vgen", "factly"]
  );
  assert.doesNotMatch(html, /coverly/i);
  assert.match(html, /I built and launched VGen’s monthly art challenge/);
});
