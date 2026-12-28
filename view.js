'use strict';
const el=id=>document.getElementById(id);
const fields=['plan','calls','minutes','rate','fixed','margin'];
const initial=Object.fromEntries(fields.map(k=>[k,el(k).value]));
const usd=c=>new Intl.NumberFormat('en-US',{style:'currency',currency:el('currency').value}).format(c/100);
const say=(key,value)=>{el(key).textContent=value;};
function refresh(example=false){
  compare();
  try{
    const p=voicePlan(Object.fromEntries(fields.map(k=>[k,el(k).value])));
    say('label',(example?'Example · ':'')+(p.left<0?'Loss per month':'Left per month'));
    say('left',usd(p.left));
    say('cost','Calls cost '+usd(p.spend)+' before fixed costs.');
    say('even',p.limit===null?'Fixed costs already exceed the monthly fee.':'Break-even average: '+p.limit.toFixed(2)+' minutes per call at '+p.calls+' calls.');
    say('goal',p.target===null?'Fixed costs alone exceed your target budget.':'To keep '+p.margin+'%, allow up to '+usd(p.budget)+' in voice usage, or '+p.target.toFixed(2)+' minutes per call on average.');
    say('foot','At this usage the minimum price for that margin is '+usd(p.required)+' per month. Excludes any unlisted costs.');
  }catch(e){
    for(const id of ['left','cost','even','goal','foot'])say(id,'');
    say('label',e.message);
  }
}
function preset(minutes,unit="USD"){
  el("accounts").value="";
  el('currency').value=unit;
  for(const key of fields)el(key).value=initial[key];
  el('minutes').value=minutes;
  refresh(true);
}
for(const k of fields)el(k).oninput=()=>refresh();
el('short').onclick=()=>preset(2);
el('long').onclick=()=>preset(8);
function compare(){
  const raw=el('accounts').value.trim();
  el('list').replaceChildren();say('summary','');
  if(!raw)return;
  try{
    if(raw.length>60000)throw Error('Use up to 1,000 accounts per comparison.');
    const lines=raw.split(/\r?\n/);
    if(lines.length>1000)throw Error('Use up to 1,000 accounts per comparison.');
    const data=lines.map((l,i)=>{
      try{
        const single=el('format').value==='minutes';
        const pair=single?[null,l.trim().replace(',','.')]:l.trim().split(/[,;\s]+/);
        if(pair.length!==2 || (!single&&!/^\d+$/.test(pair[0])) || !/^\d+(?:\.\d{1,2})?$/.test(pair[1]))throw Error();
        const [calls,billed]=pair;
        if(!single&&+billed>1440*Number(calls))throw Error();
        const plan=voicePlan({...Object.fromEntries(fields.map(k=>[k,el(k).value])),calls,billed,minutes:0});
        return {id:i+1,billed,...plan};
      }catch{throw Error('Check row '+(i+1)+' and the plan settings. Check the selected columns and use one firm per row.');}
    }).sort((a,b)=>a.left-b.left);
    const loss=data.reduce((n,r)=>n+Math.max(0,-r.left),0);
    const hurt=data.filter(r=>r.left<0).length;
    say('summary',hurt?hurt+' of '+data.length+' below break-even. Combined shortfall on these rows: '+usd(loss)+'. Start with row '+data[0].id+'.':'All '+data.length+' cover the listed costs.');
    const t=document.createElement('table');
    for(const [i,row] of [['Row','Calls','Minutes','Cost of calls','Left'],...data.map(p=>[p.id,p.calls??"—",p.billed,usd(p.spend),usd(p.left)])].entries()){
      const tr=t.insertRow();for(const val of row){const cell=document.createElement(i?'td':'th');cell.textContent=val;tr.append(cell);}
    }
    el('list').append(t);
  }catch(e){say('summary',e.message);}
}
el('currency').onchange=()=>refresh();
el('accounts').oninput=compare;
el('format').onchange=()=>{
  el('accounts').placeholder=el('format').value==='minutes'?'200\n800':'100\t200\n100\t800';
  compare();
};
el('pair').onclick=()=>{el('accounts').value=el('format').value==='minutes'?'200\n800':'100\t200\n100\t800';compare();};
el('reset').onclick=()=>{el('accounts').value='';compare();};

el('uk').onclick=()=>preset(2,'GBP');
function openExample(){
  if(location.hash==='#uk-firms'){
    preset(2,'GBP');el('format').value='minutes';el('format').onchange();
    el('pair').click();el('teams').scrollIntoView();
  }else if(location.hash==='#uk')el('uk').click();
  else if(location.hash==='#compare'){
    preset(2);
    el('pair').click();
    el('teams').scrollIntoView();
  }else if(location.hash==='#long')el('long').click();
  else refresh(true);
}
window.addEventListener('hashchange',openExample);
openExample();

// Attribute only the public link source. Exclude every input, row and URL fragment.
const channel=new URLSearchParams(location.search).get('from');
const approvedSources=['bluesky','mastodon','nio','voicegithub','voicecalc','indiehackers','githubprofile'];
if(approvedSources.includes(channel)&&new URLSearchParams(location.search).getAll('from').length===1){
  el('toQuick').href='quick.html?from='+channel;
  el('toRecovery').href='recovery.html?from='+channel;
  const contact=el('pilot');
  contact.href=contact.href.replace('Voice%20pilot%20request','Voice%20pilot%20request%20%28'+channel+'%29');
}
