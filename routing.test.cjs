const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('routing.html','utf8'),d={};
const run=vm.createContext({location:{hash:''},document:{getElementById:id=>{assert(html.includes('id="'+id+'"'));return d[id]??={setAttribute(){},focus(){}}}}});
vm.runInContext(html.split('<script>')[1].split('</script>')[0],run);
assert.match(d.amount.textContent,/4.00 less/);assert.match(d.limit.textContent,/899/);
d.retry.onclick();assert.match(d.amount.textContent,/0.80 more/);
d.custom.onclick();assert(!d.compare.textContent);
for(const s of ['-1','1e2','','NaN'])assert.throws(()=>run.calc(s,'0','1','2','',''));
for(let i=1;i<=2000;i++){
 const r=run.calc(String(i),'0','0.000137','0.00134','','0.01');
 if(r.max!==null){
 assert(r.diff>r.max*134000n);assert(r.diff<=(r.max+1n)*134000n);
 }else assert(r.diff<=0n);
}
assert.equal(run.calc('1000','900','0.002','0.02','','').diff,0n);
assert.equal(run.dollars(10000200n),'$0.100002');
console.log('Routing checks passed');
