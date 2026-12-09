/** Pure cost model. Currency units must be consistent across every input. */
export function estimate(input) {
  const keys = ['partGrams', 'purgeGrams', 'pricePerKg', 'hours', 'watts',
    'tariff', 'machinePerHour', 'finishingHours', 'labourPerHour',
    'packaging', 'failurePercent', 'marginPercent'];
  for (const key of keys) {
    if (typeof input[key] !== 'number' || !Number.isFinite(input[key]) || input[key] < 0) {
      throw new RangeError(`${key} must be a finite, non-negative number.`);
    }
  }
  if (input.failurePercent >= 100 || input.marginPercent >= 100) {
    throw new RangeError('Failure rate and profit margin must be below 100%.');
  }
  const material = (input.partGrams + input.purgeGrams) / 1000 * input.pricePerKg;
  const electricity = input.hours * input.watts / 1000 * input.tariff;
  const machine = input.hours * input.machinePerHour;
  const singleAttempt = material + electricity + machine;
  // A failure is modeled as consuming a full print attempt. Finishing and
  // packaging are charged once, after a successful print.
  const expectedPrint = singleAttempt / (1 - input.failurePercent / 100);
  const failureAllowance = expectedPrint - singleAttempt;
  const finishing = input.finishingHours * input.labourPerHour;
  const cost = expectedPrint + finishing + input.packaging;
  const quote = cost / (1 - input.marginPercent / 100);
  const result = {material, electricity, machine, failureAllowance, finishing,
    packaging: input.packaging, cost, quote, profit: quote - cost};
  if (Object.values(result).some(value => !Number.isFinite(value))) {
    throw new RangeError('These inputs produce a result too large to calculate.');
  }
  return result;
}
