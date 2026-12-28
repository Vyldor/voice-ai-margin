'use strict';
// Each interval certifies that ALL paid rights for this account + product
// ended after a full refund. Exclude grace, free access and exceptions upstream.
function inspectAccess({start,end,gaps,usage}) {
  const valid = x => Number.isSafeInteger(x) && x >= 0;
  const id = x => typeof x === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(x);
  function check(x){if(!x)throw Error('Incomplete or conflicting audit data')}
  check(valid(start)&&valid(end)&&start<end&&Array.isArray(gaps)&&Array.isArray(usage));
  const index=new Map(), seen=new Map(), cases=[];
  for(const g of gaps){
    check(id(g.account)&&id(g.product)&&valid(g.since)&&
      (g.until===null || (valid(g.until)&&g.since<g.until)));
    const k=g.account+'/'+g.product;
    if(!index.has(k))index.set(k,[]);
    const rows=index.get(k);
    rows.push({...g,cost:0,calls:0,blocked:0,lastSpend:-1,lastBlock:-1});
  }
  for(const rows of index.values()){
    rows.sort((a,b)=>a.since-b.since);
    for(let i=1;i<rows.length;i++)check(rows[i-1].until!==null&&rows[i-1].until<=rows[i].since);
  }
  for(const e of usage){
    check(id(e.account)&&id(e.product)&&id(e.event)&&valid(e.at)&&valid(e.usd_micro)&&
      ['served','denied'].includes(e.outcome)&&(e.outcome==='served'||e.usd_micro===0));
    const k=e.account+'/'+e.product;
    const signature=[k,e.at,e.usd_micro,e.outcome].join(':');
    if(seen.has(e.event)){check(seen.get(e.event)===signature);continue}
    seen.set(e.event,signature);
    if(e.at<start||e.at>=end)continue;
    const rows=index.get(k)||[];
    let lo=0,hi=rows.length;
    while(lo<hi){const m=(lo+hi)>>1;if(rows[m].since<=e.at)lo=m+1;else hi=m}
    const g=rows[lo-1];
    if(!g||(g.until!==null&&g.until<=e.at))continue;
    if(e.outcome==='denied'){g.blocked++;g.lastBlock=Math.max(g.lastBlock,e.at)}
    else if(e.usd_micro>0){g.cost+=e.usd_micro;g.calls++;g.lastSpend=Math.max(g.lastSpend,e.at)}
  }
  let total=0;
  for(const rows of index.values())for(const g of rows){
    if(g.since>=end||(g.until!==null&&g.until<=start))continue;
    total+=g.cost;check(valid(total));
    cases.push({...g,status:g.cost?'review':g.blocked?'denial observed':'no evidence'});
  }
  return {start,end,total,cases:cases.sort((a,b)=>b.cost-a.cost)};
}
if(typeof module!=='undefined')module.exports=inspectAccess;
