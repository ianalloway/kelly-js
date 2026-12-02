import { impliedProb, kelly } from '@ianalloway/kelly-js';

const probability = document.querySelector('#probability');
const odds = document.querySelector('#odds');
const bankroll = document.querySelector('#bankroll');
const fullAmount = document.querySelector('#full-amount');
const fullShare = document.querySelector('#full-share');
const half = document.querySelector('#half');
const breakEven = document.querySelector('#break-even');
const explanation = document.querySelector('#explanation');
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 2 });

function update() {
  const p = probability.valueAsNumber / 100;
  const line = odds.valueAsNumber;
  const balance = bankroll.valueAsNumber;
  const invalid = !(p > 0 && p < 1) || !Number.isInteger(line) || Math.abs(line) < 100 ||
    !Number.isFinite(balance) || balance < 0;
  if (invalid) {
    for (const output of [fullAmount, fullShare, half, breakEven]) output.textContent = '—';
    explanation.textContent = 'Enter a probability above 0% and below 100%, valid American odds, and a nonnegative bankroll.';
    return;
  }

  const result = kelly(p, line);
  fullAmount.textContent = dollars.format(result.dollars(balance));
  fullShare.textContent = percent.format(result.fraction) + ' of the bankroll';
  half.textContent = dollars.format(result.halfDollars(balance)) + ' · ' + percent.format(result.halfKelly);
  breakEven.textContent = percent.format(impliedProb(line));
  explanation.textContent = result.hasEdge
    ? 'The estimated probability exceeds the break-even probability at these odds.'
    : 'At or below break-even, the formula allocates zero.';
}

for (const input of [probability, odds, bankroll]) input.addEventListener('input', update);
update();
