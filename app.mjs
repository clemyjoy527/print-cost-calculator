import {estimate} from './cost.mjs';
const form = document.querySelector('#calculator');
const format = value => value.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const rows = {material:'Material', electricity:'Electricity', machine:'Machine allowance',
  failureAllowance:'Failure allowance', finishing:'Finishing labour', packaging:'Packaging',
  cost:'Total expected cost', profit:'Estimated profit'};
function calculate() {
  try {
    const values = Object.fromEntries([...new FormData(form)].map(([key, value]) => {
      if (value.trim() === '') throw new Error('Please complete every field.');
      return [key, Number(value)];
    }));
    const result = estimate(values);
    document.querySelector('#quote').textContent = format(result.quote);
    document.querySelector('#breakdown').replaceChildren(...Object.entries(rows).map(([key, label]) => {
      const row = document.createElement('div');
      const term = document.createElement('dt'); term.textContent = label;
      const amount = document.createElement('dd'); amount.textContent = format(result[key]);
      row.append(term, amount); return row;
    }));
    document.querySelector('#error').textContent = '';
  } catch (error) {
    document.querySelector('#quote').textContent = '—';
    document.querySelector('#breakdown').replaceChildren();
    document.querySelector('#error').textContent = error.message;
  }
}
form.addEventListener('submit', event => {event.preventDefault(); calculate();});
form.addEventListener('input', calculate);
calculate();
