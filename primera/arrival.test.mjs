// Run with node --test primera/arrival.test.mjs. No packages or network required.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

// Evaluate the planner's own state, URL, timing and message functions. Each test
// gets a fresh instance. Stop before the first DOM render or event registration.
const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const script = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)]
  .map(match => match[1])
  .find(source => source.includes("function guestLink("));
const start = script.indexOf("const BASE");
const end = script.indexOf("const press");
assert.ok(start >= 0 && end > start, "Could not locate Primera Noche's logic");
const logic = script.slice(start, end);
function arrival(search = "") {
  return runInNewContext(
    logic + "\nreadUrl(); ({get S(){return S}, guestLink, beginPreview, endPreview, message, missing, servable, clash, lastFit, gapFor})",
    { location:{search}, URLSearchParams, URL },
  );
}
const plain = text => text.replace(/\u00a0/g, " ");

test("a host link carries only normalized slots and the requested guest language", () => {
  const app = arrival("?slots=0730-0400-0730-1300-1301-0359-9999-invalid&lang=es");
  const {S, guestLink} = app;
  assert.equal(S.sample, false);
  assert.equal(S.lang, "es");
  assert.deepEqual([...S.slots], ["04:00", "07:30", "13:00"]);
  const link = new URL(guestLink());
  assert.equal(link.searchParams.get("slots"), "0400-0730-1300");
  assert.equal(link.searchParams.get("lang"), "es");
  assert.equal(link.searchParams.size, 2);
  Object.assign(S, {eta:"18:19", how:"bus", n:9, bf:"07:30", tour:"09:08", msgLang:"en"});
  assert.equal(guestLink(), link.href, "Guest answers must never be shared in the link");
  S.linkLang = "en";
  const reopened = arrival(new URL(guestLink()).search);
  assert.equal(reopened.S.lang, "en");
  assert.equal(reopened.S.eta, "");
  assert.equal(reopened.S.how, "");
  assert.equal(reopened.S.bf, "");
  assert.equal(reopened.S.tour, "");
  assert.deepEqual([...reopened.S.slots], [...S.slots]);
});

test("breakfast input enforces inclusive limits, strict clock format and a 12-time cap", () => {
  const {S, servable} = arrival("?slots=0400-0410-0420-0430-0440-0450-0500-0510-0520-0530-0540-0550-0600");
  assert.equal(S.slots.length, 12);
  for (const t of ["04:00", "09:59", "13:00"]) assert.equal(servable(t), true, t);
  for (const t of ["", "4:00", "03:59", "04:60", "13:01", "24:00", "04:00:00"]) {
    assert.equal(servable(t), false, t);
  }
  assert.equal(arrival("?slots=1459-0359-bad").S.sample, true);
  assert.equal(arrival().S.sample, true);
});

test("the offline preview mirrors a fresh guest link and restores the original answers on return", () => {
  const app = arrival();
  Object.assign(app.S, {view:"host", linkLang:"es", eta:"19:47", n:6, how:"taxi", bf:"07:30"});
  const before = JSON.stringify(app.S);
  const expected = arrival(new URL(app.guestLink()).search);
  app.beginPreview();
  assert.equal(JSON.stringify(app.S), JSON.stringify(expected.S));
  Object.assign(app.S, {lang:"en", n:1, how:"bus", bf:"skip"});
  app.endPreview();
  assert.equal(JSON.stringify(app.S), before);
  Object.assign(app.S, {lang:"es", linkLang:"en", offer:false});
  app.beginPreview();
  assert.equal(app.S.lang, "en");
  assert.equal(app.S.offer, false);
  assert.equal(app.S.n, 2);
  assert.equal(app.S.eta, "");
});

test("no breakfast and an empty set of offered times have different meanings", () => {
  const app = arrival("?slots=none");
  assert.equal(app.S.offer, false);
  assert.equal(app.S.sample, false);
  assert.equal(new URL(app.guestLink()).searchParams.get("slots"), "none");
  Object.assign(app.S, {unsure:true, how:"tbd", bf:"08:00", tour:"07:30"});
  assert.equal(app.missing().length, 0);
  assert.doesNotMatch(app.message("en"), /breakfast|pickup/i);
  assert.doesNotMatch(app.message("es"), /desayun|tour/i);
  Object.assign(app.S, {offer:true, slots:[]});
  assert.equal(app.guestLink(), "");
});

test("45 minutes fits, 44 is tight, and a tour before all slots has no suggested time", () => {
  const {S, clash, lastFit, gapFor} = arrival("?slots=0700-0730-0800");
  S.tour = "08:15";
  assert.equal(lastFit(), "07:30");
  assert.equal(gapFor("07:30"), 45);
  assert.equal(clash("07:30"), false);
  S.tour = "08:14";
  assert.equal(clash("07:30"), true);
  assert.equal(lastFit(), "07:00");
  S.tour = "07:00";
  assert.equal(clash("07:00"), true);
  assert.equal(gapFor("07:30"), -30);
  assert.equal(lastFit(), undefined);
  S.tour = "";
  assert.equal(clash("08:00"), false);
});

test("a solo traveler can state a time or ask about takeaway after midnight", () => {
  const { S, message, missing } = arrival();
  assert.equal(missing().length, 3);
  Object.assign(S, {eta:"00:10", how:"transfer", n:1, bf:"07:30", tour:"07:45"});
  assert.equal(missing().length, 0);
  const en = plain(message("en"));
  const es = plain(message("es"));
  assert.match(en, /just me.*private transfer.*12:10 am.*after midnight/);
  assert.match(en, /I'd like breakfast at 7:30 am on my first morning, please/);
  assert.match(en, /My tour pickup is at 7:45 am/);
  assert.match(es, /transporte privado.*12:10 a\. m\..*medianoche/);
  assert.match(es, /me recogen a las 7:45 a\. m\./);
  assert.match(es, /Me gustaría desayunar a las 7:30/);
  S.bf = "togo";
  assert.match(message("en"), /Would breakfast to go be possible\?/);
  assert.doesNotMatch(message("es"), /m\.\./);
});

test("a group with an unknown arrival time can ask for a time or skip breakfast in either language", () => {
  const {S, message, missing} = arrival();
  Object.assign(S, {n:4, unsure:true, how:"tbd"});
  assert.equal(missing().length, 1);
  S.bf = "ask";
  assert.equal(missing().length, 0);
  assert.match(message("en"), /4 of us.*arrival time yet/);
  assert.match(message("es"), /Somos 4 personas.*hora de llegada/);
  assert.match(message("en"), /What time could breakfast be/);
  S.bf = "skip";
  assert.match(message("en"), /We'll skip breakfast/);
  assert.match(message("es"), /no vamos a desayunar/);
  Object.assign(S, {eta:"13:05", unsure:false, how:"car"});
  assert.match(plain(message("es")), /a la 1:05 p\. m\./);
});

test("an offered breakfast is a choice, with no question or confirmation request", () => {
  const { S, message } = arrival("?slots=0800-0900-1000");
  for (const n of [1, 4]) for (const bf of S.slots) for (const tour of ["", "07:45", "11:00"]) {
    Object.assign(S, {n, bf, tour, eta:"15:30", how:"car"});
    const en = plain(message("en")), es = plain(message("es"));
    const hour = Number(bf.slice(0, 2));
    assert.ok(en.includes((n===1 ? "I'd" : "We'd") + " like breakfast at " + hour + " am on " + (n===1?"my":"our") + " first morning, please."));
    assert.ok(es.includes((n===1 ? "Me" : "Nos") + " gustaría desayunar a las " + hour + " a. m. la primera mañana, por favor."));
    assert.doesNotMatch(en + es, /[¿?]|confirm|if that works|possible|si se puede/i);
    assert.ok(en.endsWith("Thank you!"));
    assert.ok(es.endsWith("¡Muchas gracias!"));
  }
});
