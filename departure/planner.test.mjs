// Run with node --test departure/planner.test.mjs. Exercise the exact offline script.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const script = html.match(/<script id="planner">([\s\S]+?)<\/script>/)[1];
const { example, plan, guestHash, fromHash, formatTime, parseTime, duration } =
  runInNewContext(script + "\n({example,plan,guestHash,fromHash,formatTime,parseTime,duration})", { URLSearchParams });

test("an early pickup takes precedence, and zero-minute activities are skipped", () => {
  const result = plan(example);
  assert.equal(result.start, 560);
  assert.equal(result.early, true);
  assert.deepEqual(Array.from(result.events, e => e.minute), [560,590,610,620,630]);
  assert.equal(result.events.at(-1).label, "leaveEarly");
});

test("a late pickup leaves an explicit gap after checkout", () => {
  const result = plan({ ...example, pickup: 735 });
  assert.equal(result.start, 590);
  assert.equal(result.gap, 75);
  assert.deepEqual(Array.from(result.events.slice(-2), e => e.label), ["leave", "meet"]);
});

test("matching times and checkout only produce one deadline each", () => {
  for (const pickup of [null, 660]) {
    const result = plan({ ...example, pickup, durations:[0,0,0,0,0] });
    assert.equal(result.start, 660);
    assert.equal(result.events.length, 1);
    assert.equal(result.events[0].label, pickup === null ? "leave" : "both");
  }
});

test("a midnight ride is distinct from no ride, and a negative start means the previous day", () => {
  const result = plan({ ...example, pickup:0 });
  assert.equal(result.start, -70);
  assert.equal(formatTime(result.start, "en"), "10:50 PM");
  assert.equal(formatTime(result.start, "es"), "22:50");
  assert.equal(formatTime(0, "en"), "12:00 AM");
  assert.equal(formatTime(720, "en"), "12:00 PM");
  assert.equal(duration(60), "1 h");
  assert.equal(duration(61), "1 h 1 min");
});

test("guest links round-trip the times and activity lengths only", () => {
  for (const pickup of [null, 0, 630, 1439]) {
    const input = { ...example, pickup };
    const hash = guestHash({ ...input, name:"Unshared", note:"Private" });
    assert.doesNotMatch(hash, /name|note|Unshared|Private/);
    assert.deepEqual({ ...fromHash(hash) }, input);
  }
});

test("bad inputs cannot turn into midnight or a made-up schedule", () => {
  assert.equal(parseTime("23:59"), 1439);
  for (const value of ["", "24:00", "12:60", "-1:30", "9:00"]) {
    assert.equal(Number.isNaN(parseTime(value)), true);
  }
  for (const value of [NaN, Infinity, 181, -1, 1.5]) {
    assert.throws(() => plan({...example,durations:[0,0,0,0,value]}), /Invalid/);
  }
  for (const hash of ["#guest=1", "#guest=1&out=&ride=none&min=30,30,30,30,30",
      "#guest=1&out=660&ride=1440&min=1,1,1,1,1", "#guest=1&out=9&ride=0&min=1,,3,4,5",
      "#guest=1&out=660&ride=23&min=0,0,5", guestHash(example) + "&name=Extra"]) {
    assert.equal(fromHash(hash), null);
  }
});
