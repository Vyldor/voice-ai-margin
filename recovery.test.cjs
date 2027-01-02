const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const nodes={};const get=id=>nodes[id]??={value:'',focus(){}};
vm.runInNewContext(fs.readFileSync('recovery.html','utf8').split('<script>')[1].split('</script>')[0],{document:{getElementById:get}});
nodes.sample.onclick();
assert.equal(nodes.amount.textContent,'$20.00 potentially missing');
nodes.billed.value='200';nodes.billed.oninput();
assert.equal(nodes.amount.textContent,'Minutes match');
nodes.billed.value='200.025';nodes.billed.oninput();
assert.equal(nodes.amount.textContent,'$0.01 possibly overbilled');
nodes.billed.value='-2';nodes.billed.oninput();
assert.equal(nodes.amount.textContent,'Enter your totals');
nodes.own.onclick();assert.equal(nodes.used.value,'');
nodes.sample.onclick();
assert(nodes.trial.hidden);
nodes.billed.oninput();
assert(nodes.trial.hidden);
nodes.own.onclick();
for(const [k,value] of Object.entries({used:'485.656',included:'400',billed:'85',rate:'10'})){
 assert.equal(nodes.trial.hidden,k!=='rate');nodes[k].value=value;nodes[k].oninput()
}
assert.equal(nodes.trial.hidden,false);
nodes.rate.value='0';nodes.rate.oninput();assert(nodes.trial.hidden);
nodes.sample.onclick();assert(nodes.trial.hidden);
for(const filename of ['quick.html','recovery.html']){
 const html=fs.readFileSync(filename,'utf8');
 assert.equal(html.split('id="trial"').length,2);
 const block=html.split('<div id="trial" hidden>')[1].split('</div>')[0];
 const links=[...block.matchAll(/href="([^"]+)"/g)];
 assert.equal(links.length,2);
 for(const [,raw] of links){
  const u=new URL(raw.replaceAll('&amp;','&'));
  assert.equal(u.protocol,'mailto:');assert.equal(u.pathname,'hello@vyldor.com');
  assert.deepEqual([...u.searchParams.keys()],['subject','body']);
  assert.match(u.searchParams.get('body'),/Did you use your own business data/);
  assert.doesNotMatch(u.searchParams.get('body'),/\d/);
 }
}
get('basis').value='seconds';get('basis').onchange();
assert.equal(get('workspace').hidden,false);
nodes.sample.onclick();assert.equal(nodes.amount.textContent,'$20.00 potentially missing');assert(nodes.trial.hidden);
nodes.own.onclick();
for(const [k,v] of Object.entries({used:'43500',included:'500',billed:'225'})){nodes[k].value=v;nodes[k].oninput()}
assert.equal(nodes.amount.textContent,'Minutes match');assert.equal(nodes.trial.hidden,false);
for(const [value,output] of [['43501','1 min potentially missing'],['43499','Minutes match'],['43440','1 min possibly overbilled'],['0','225 min possibly overbilled']]){
 nodes.used.value=value;nodes.used.oninput();assert.equal(nodes.amount.textContent,output)
}
nodes.basis.value='minutes';nodes.basis.onchange();assert(nodes.trial.hidden);assert.equal(nodes.used.value,'')

// Single USD overage line. A 0.01 minute difference can straddle a cent.
function checkPrice(used,billed,rate,output,explain){
 nodes.own.onclick();
 for(const [k,v] of Object.entries({used,included:'0',billed,rate})){
  nodes[k].value=v;nodes[k].oninput()
 }
 assert.equal(nodes.amount.textContent,output);
 if(explain)assert(nodes.details.textContent.includes(explain));
}
checkPrice('0.50','0.49','1','$0.01 potentially missing','Expected $0.01 vs $0.00');
checkPrice('0.49','0.50','1','$0.01 possibly overbilled','Expected $0.00 vs $0.01');
checkPrice('1','0.50','1','Same price, different minutes','Expected $0.01 vs $0.01');
checkPrice('1','0.50','','0.5 min potentially missing');
checkPrice('100.0050','100.0049','100','$0.01 potentially missing','Expected $100.01 vs $100.00');
// Independent small-integer oracle. Rates and minutes below use hundredths.
// Products are safe integers and the denominator is exactly 10000.
for(let i=0;i<10000;i++){
 const x=(i*41+61)%5001,y=(i*97+13)%4001,r=(i*53)%5012+1;
 const subtotal=q=>Math.floor((q*r+5000)/10000);
 const delta=subtotal(x)-subtotal(y);
 const result=x===y?'Minutes match':delta===0?'Same price, different minutes':
    '$'+(Math.abs(delta)/100).toFixed(2)+(delta>0?' potentially missing':' possibly overbilled');
 checkPrice(String(x/100),String(y/100),String(r/100),result);
}

// Rates on the EUR path use major units, with no conversion from USD.
nodes.sample.onclick();nodes.currency.value='eur';nodes.currency.onchange();
assert.equal(nodes.used.value,'');assert.equal(nodes.rate.value,'');
nodes.sample.onclick();assert.equal(nodes.amount.textContent,'€20.00 potentially missing');
assert(nodes.trial.hidden);
for(const value of ['0,25','€0.25','0,25 €','0.25\u00a0€','€\u202f0,25']){
 checkPrice('100','80',value,'€5.00 potentially missing','Expected €25.00 vs €20.00');
 checkPrice('100','120',value,'€5.00 possibly overbilled');
 checkPrice('100','100',value,'Minutes match');
}
checkPrice('0.50','0.49','€0.01','€0.01 potentially missing');
checkPrice('50','49','0.0001 €','€0.01 potentially missing');
for(const invalid of ['0','$0.25','€0.25€','0,2.5','-1','25 cents','0,12345','€','€25 USD']){
 checkPrice('100','80',invalid,'Check the euro rate');assert(nodes.trial.hidden)
}
checkPrice('100','80','','20 min potentially missing');
checkPrice('100','80','0.25','€5.00 potentially missing');
nodes.currency.value='usd';nodes.currency.onchange();
assert.equal(nodes.rate.value,'');assert.equal(nodes.used.value,'100');assert.equal(nodes.amount.textContent,'20 min potentially missing');
checkPrice('100','80','25','$5.00 potentially missing');
checkPrice('100','80','€0,25','Enter your totals');
