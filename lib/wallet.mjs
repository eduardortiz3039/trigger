export function recommend(rows,accounts,incomes,dates){
 const remaining=rows.filter(r=>!r.paid).reduce((s,r)=>s+r.cents,0);let cash=accounts.filter(a=>a.enabled&&a.type!=='credit').reduce((s,a)=>s+a.cents,0),left=remaining;const result=[];let prev='';
 for(const date of [...new Set(dates)].sort()){cash+=incomes.filter(i=>i.date>prev&&i.date<=date).reduce((s,i)=>s+i.cents,0);prev=date;const cents=Math.min(left,cash);if(cents>0){result.push({date,cents});cash-=cents;left-=cents;}}
 return {rows:result,shortfall:left};
}
