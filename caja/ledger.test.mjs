// Run with node --test caja/ledger.test.mjs. No network, packages or stored data.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const model = html.match(/<script id="model">([\s\S]*?)<\/script>/)[1];
const {sample, parseColones, summarize, email} = runInNewContext(
  model + '\n({sample, parseColones, summarize, email})'
);

test('The starting batch excludes paid and undocumented purchases', () => {
  const batch = summarize(sample());
  assert.equal(batch.total, 18650);
  assert.equal(batch.held, 8800);
  assert.equal(batch.paid, 4500);
  assert.equal(batch.groups[0].amount, 6250);
  assert.equal(batch.groups[1].amount, 12400);
});

test('Receipt updates recalculate the batch without double counting', () => {
  const rows = sample();
  rows[0].receipt = true;
  assert.equal(summarize(rows).total, 27450);
  assert.equal(summarize(rows).total, 27450);
  rows[0].receipt = false;
  assert.equal(summarize(rows).total, 18650);
  assert.equal(sample()[0].receipt, false);
});

test('For every receipt combination, every colón belongs to exactly one bucket', () => {
  const rows = sample();
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  for (let mask = 0; mask < (1 << rows.length); mask++) {
    rows.forEach((row, i) => { row.receipt = Boolean(mask & (1 << i)); });
    const batch = summarize(rows);
    assert.equal(batch.total + batch.held + batch.paid, total);
    assert.equal(batch.paid, 4500);
    assert.equal(batch.groups.reduce((sum, group) => sum + group.amount, 0), batch.total);
    for (const group of batch.groups) {
      for (const entry of group.entries) assert.ok(entry.receipt && !entry.paid);
    }
  }
});

test('Only positive whole colones in the form range are accepted', () => {
  assert.equal(parseColones(' 3900 '), 3900);
  assert.equal(parseColones('1'), 1);
  assert.equal(parseColones('9999999'), 9999999);
  for (const raw of ['', '0', '-500', '1e4', '4,500', '4.500', '2.85', '10000000', '999a']) {
    assert.equal(parseColones(raw), null);
  }
  for (const amount of [-1, 0, 1.5, NaN, Infinity, 10000000]) {
    assert.throws(() => summarize([{...sample()[1], amount}]), /Invalid amount/);
  }
});

test('English and Spanish drafts contain only eligible rows and visibly mark demo data', () => {
  const rows = sample();
  const batch = summarize(rows);
  const en = email(batch, 'en');
  const es = email(batch, 'es');
  assert.match(en, /\[DEMO\]/);
  assert.match(es, /\[DEMO\]/);
  assert.match(en, /Local coffee/);
  assert.match(es, /Café de la zona/);
  assert.doesNotMatch(en, /Pool towels|Fruit for breakfast/);
  assert.doesNotMatch(es, /Paños de piscina|Fruta para el desayuno/);
  rows[0].receipt = true;
  assert.match(email(summarize(rows), 'es'), /Paños de piscina/);
});

test('No email for an empty batch, no empty property in a partial batch', () => {
  const rows = sample();
  assert.equal(email(summarize([]), 'en'), '');
  assert.equal(email(summarize([rows[0], rows[3]]), 'es'), '');
  const single = email(summarize([rows[1]]), 'en');
  assert.match(single, /Casa Brisa/);
  assert.doesNotMatch(single, /Villa Cedro/);
});
