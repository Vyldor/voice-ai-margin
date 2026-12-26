'use strict';
const el=id=>document.getElementById(id);
const fields=['plan','calls','minutes','rate','fixed','margin'];
const initial=Object.fromEntries(fields.map(k=>[k,el(k).value]));
const usd=c=>(c<0?'−':'')+'$'+(Math.abs(c)/100).toFixed(2);
const say=(key,value)=>{el(key).textContent=value;};
function refresh(example=false){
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
function preset(minutes){
  for(const key of fields)el(key).value=initial[key];
  el('minutes').value=minutes;
  refresh(true);
}
for(const k of fields)el(k).oninput=()=>refresh();
el('short').onclick=()=>preset(2);
el('long').onclick=()=>preset(8);
refresh(true);
