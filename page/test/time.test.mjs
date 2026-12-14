import test from 'node:test';
import assert from 'node:assert';
import { load } from './load.mjs';

const { time } = load();

test('minutes are optional and comma or dot separates the hundredths', () => {
  assert.strictEqual(time.parse('1:08,34'), 6834);
  assert.strictEqual(time.parse('1:08.34'), 6834);
  assert.strictEqual(time.parse('68,34'), 6834);
  assert.strictEqual(time.parse('68.34'), 6834);
});

test('one decimal means tenths', () => {
  assert.strictEqual(time.parse('68,3'), 6830);
  assert.strictEqual(time.parse('1:08,3'), 6830);
});

test('times just under a minute read the same with and without minutes', () => {
  assert.strictEqual(time.parse('0:59,99'), 5999);
  assert.strictEqual(time.parse('59,99'), 5999);
});

test('surrounding spaces are ignored', () => {
  assert.strictEqual(time.parse('  1:08,34 '), 6834);
});

test('a typo makes the time invalid', () => {
  assert.strictEqual(time.parse('1:08,3x'), null);
  assert.strictEqual(time.parse('1;08,34'), null);
  assert.strictEqual(time.parse('1:08,'), null);
});

test('seconds over 59 are invalid when minutes are given', () => {
  assert.strictEqual(time.parse('1:68,00'), null);
  assert.strictEqual(time.parse('1:60,00'), null);
});

test('three decimals, missing decimals, hours, negatives and empty input are invalid', () => {
  for (const text of ['1:08,345', '1:08', '68', '1:02:03,00', '-5,00', '', '   ']) {
    assert.strictEqual(time.parse(text), null, text);
  }
});

test('non-text input is invalid', () => {
  assert.strictEqual(time.parse(null), null);
  assert.strictEqual(time.parse(undefined), null);
});

test('hundredths format as mm:ss.00', () => {
  assert.strictEqual(time.format(6834), '01:08.34');
  assert.strictEqual(time.format(0), '00:00.00');
  assert.strictEqual(time.format(61234), '10:12.34');
  assert.strictEqual(time.format(5), '00:00.05');
});

test('a parsed time formats back to the same value', () => {
  assert.strictEqual(time.parse(time.format(6834)), 6834);
});
