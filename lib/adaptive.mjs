export function choosePlan(plans, commitments) {
  const available = Object.values(commitments).reduce((s,n)=>s+(Number.isSafeInteger(n)&&n>=0?n:0),0);
  return plans.find(p=>Number.isSafeInteger(p.cents)&&p.cents>0&&p.cents<=available) ?? null;
}
export function allocate(cents, commitments) {
  let remaining=cents;
  return Object.entries(commitments).map(([name,limit])=>{const amount=Math.min(remaining,Math.max(0,limit));remaining-=amount;return {name,cents:amount};});
}
