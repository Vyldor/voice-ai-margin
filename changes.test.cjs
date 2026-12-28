const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('changes.html','utf8'),d={};
const run=vm.createContext({document:{getElementById:id=>{assert(html.includes('id="'+id+'"'));return d[id]??={setAttribute(){},focus(){}}}}});
vm.runInContext(html.split('<script>')[1].split('</script>')[0],run);
assert.match(d.diff.textContent,/12.00/);assert.match(d.volume.textContent,/−\$4.00/);assert.match(d.unit.textContent,/16.00/);
d.own.onclick();assert.equal(d.unit.textContent,'');
d.a.value='3';d.b.value='1,00';d.c.value='4';d.d.value='1.49';d.a.oninput();
assert.match(d.volume.textContent,/0.33/);assert.match(d.unit.textContent,/0.16/);assert(!d.feedback.href.includes('1.49'));
d.c.value='0';d.a.oninput();assert.equal(d.unit.textContent,'');
