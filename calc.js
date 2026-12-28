'use strict';
function voicePlan(values) {
  function count(key, max, places=0) {
    const raw=String(values[key]??'').trim();
    if (!(new RegExp('^\\d{1,9}'+(places?'(?:\\.\\d{1,'+places+'})?':'')+'$')).test(raw) || +raw>max)
      throw Error('Check '+key+'. Enter a positive number or zero, up to '+max+' with '+places+' decimal places.');
    return Math.round(+raw*10**places);
  }
  const plan=count('plan',1000000,2), fixed=count('fixed',1000000,2);
  const calls=values.calls===null&&values.billed!==undefined?null:count('calls',1000000), rate=count('rate',100,4);
  const minutes=count('minutes',1440,2), margin=count('margin',95);
  if(calls===0 || !rate) throw Error('Enter at least one call and a nonzero cost per minute.');
  const available=plan-fixed, target=Math.floor(plan*(100-margin)/100)-fixed;
  const units=values.billed===undefined?calls*minutes:count('billed',1000000,2);
  const spend=Math.ceil(units*rate/10000);
  const maxMinutes=cents=>calls===null||cents<0?null:Math.floor(cents*10000/(calls*rate))/100;
  const required=Math.ceil((fixed+spend)*100/(100-margin));
  return {spend,left:available-spend,limit:maxMinutes(available),target:maxMinutes(target),
    budget:Math.max(target,0),required,margin,calls};
}
if(typeof module!=='undefined')module.exports=voicePlan;

