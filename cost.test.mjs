import test from 'node:test';
import assert from 'node:assert/strict';
import {estimate} from './cost.mjs';
const base = {partGrams:100, purgeGrams:20, pricePerKg:1000, hours:5,
  watts:150, tariff:8, machinePerHour:10, finishingHours:0.5,
  labourPerHour:100, packaging:20, failurePercent:10, marginPercent:30};
test('known quote includes purge, full-attempt failures and gross margin', () => {
  const result = estimate(base);
  assert.equal(result.material, 120);
  assert.equal(result.electricity, 6);
  assert.equal(result.machine, 50);
  assert.ok(Math.abs(result.cost - (176 / 0.9 + 70)) < 1e-9);
  assert.ok(Math.abs(result.quote - 379.36507936507934) < 1e-9);
  assert.ok(Math.abs(result.profit / result.quote - 0.3) < 1e-9);
});
test('no failure or margin charges exactly one attempt and one finishing', () => {
  const result = estimate({...base, failurePercent:0, marginPercent:0});
  assert.equal(result.quote, 246);
  assert.equal(result.failureAllowance, 0);
  assert.equal(result.profit, 0);
});
test('50% failure doubles print cost but not finishing or packaging', () => {
  assert.equal(estimate({...base, failurePercent:50, marginPercent:0}).cost, 422);
});
test('zero-cost print is supported', () => {
  assert.equal(estimate(Object.fromEntries(Object.keys(base).map(key => [key,0]))).quote,0);
});
test('invalid input cannot silently produce a quote', () => {
  for (const key of Object.keys(base)) {
    for (const value of [-1, NaN, Infinity, '5', undefined]) {
      assert.throws(() => estimate({...base, [key]:value}), RangeError);
    }
  }
  for (const key of ['marginPercent','failurePercent']) {
    for (const value of [100,101]) assert.throws(() => estimate({...base,[key]:value}), RangeError);
  }
  assert.throws(() => estimate({...base, partGrams:1e308, pricePerKg:1e308}), RangeError);
});
