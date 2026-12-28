'use strict';
const inspect=require('./access.js');
const {DatabaseSync}=require('node:sqlite');
function run(file,now=Math.floor(Date.now()/1000)){
  const db=new DatabaseSync(file,{readOnly:true});
  try{
    db.exec('PRAGMA trusted_schema=OFF; PRAGMA query_only=ON; BEGIN');
    const sync=db.prepare('SELECT rights_through, usage_through FROM access_sync').all();
    if(sync.length!==1)throw Error();
    const times=Object.values(sync[0]);
    if(!times.every(t=>Number.isSafeInteger(t)&&t<=now&&now-t<=3600))throw Error();
    const end=Math.min(...times),start=end-86400;
    const gaps=db.prepare('SELECT account, product, since, until FROM refund_gaps WHERE since < ? AND (until IS NULL OR until > ?) LIMIT 50001').all(end,start);
    const usage=db.prepare('SELECT event, account, product, at, outcome, usd_micro FROM ai_activity WHERE at>=? AND at<? LIMIT 500001').all(start,end);
    if(gaps.length>50000||usage.length>500000)throw Error();
    return inspect({start,end,gaps,usage});
  }finally{db.close()}
}
module.exports=run;
if(require.main===module){
  const [file,flag,...extra]=process.argv.slice(2);
  if(!file||file.startsWith('-')||(flag&&flag!=='--watch')||extra.length)throw Error('Use access-watch.cjs database.sqlite [--watch]');
  let last;
  function tick(){
    try{
      const data=run(file);
      const issues=data.cases.filter(g=>g.cost).map(({account,product,since,cost,calls})=>({account,product,since,cost,calls}));
      const key=JSON.stringify(issues);
      if(last!==key)console.log(JSON.stringify({start:data.start,end:data.end,total_usd_micro:data.total,issues}));
      last=key;
    }catch{
      if(last!=='unavailable')console.error('Audit unavailable. Check source, freshness, limits and schema.');
      last='unavailable';if(!flag)process.exitCode=1;
    }
  }
  tick();if(flag)setInterval(tick,900000);
}
