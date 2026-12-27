const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('scene.html','utf8');
const ctx={};vm.runInNewContext(html.split('<script>')[1].split('function draw(')[0],ctx);
for(const [c,used,next] of [[4,0,3],[20,3,8],[22,3,6],[25,3,3],[28,4,3],[31,5,0],[40,5,0]]){
const a=ctx.simulate(String(c),'3','4','0 2 0 2 0','0.10','0.04');
assert.equal(a.now.usable,used);assert.equal(a.next,next);assert.equal(a.need,31);
assert.equal(ctx.dollars(a.rows[2].usd),'$0.46');}
assert.throws(()=>ctx.simulate('2','3','4','1','',''));
assert.throws(()=>ctx.simulate('20','0','4','1','',''));
assert.equal(ctx.simulate('20','3','4','1','','').rows[0].usd,null);
console.log('Scene checks passed');
assert.equal(ctx.simulate('25','3','4','0 2 0 2 0','','').focus,4);
assert.equal(ctx.simulate('25','3','4','0 4 0 1 0','','').focus,3);
assert.equal(ctx.simulate('25','3','4','0 4 0 1 0','','').now.usable,4);
for(let cap=4;cap<50;cap++){
 const t=ctx.simulate(String(cap),'3','4','0 2 0 2 0','','');
 assert(t.focus<=5&&t.rows[1].credits<=cap);
}
