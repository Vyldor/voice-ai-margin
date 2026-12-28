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
 assert(nodes.trial.hidden);nodes[k].value=value;nodes[k].oninput()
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
