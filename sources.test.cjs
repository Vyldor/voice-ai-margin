const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
for(const [search,ok] of [['?from=indiehackers&cost=98765',true],['?from=indiehackers&from=nio',false],['?from=unknown',false],['?from=indiehackers%26bcc%3Devil',false],['',false]]){
 const location={search,hash:'#cost98765'};
 const fields={pilot:{href:'mailto:hello@vyldor.com?subject=Voice%20pilot%20request'},toQuick:{},toRecovery:{}};
 vm.runInNewContext('const channel='+fs.readFileSync('view.js','utf8').split('const channel=')[1],{el:k=>fields[k],location,URLSearchParams});
 for(const [name,id] of [['quick','toQuick'],['recovery','toRecovery']]){
  assert.equal(fields[id].href,ok?name+'.html?from=indiehackers':undefined);
  const html=fs.readFileSync(name+'.html','utf8');
  const links=[...html.split('id="trial" hidden>')[1].split('</div>')[0].matchAll(/href="([^"]+)"/g)].map(m=>({href:m[1].replace('&amp;','&')}));
  assert.equal(links.length,2);
  vm.runInNewContext(html.split('// Only a known channel')[1].split('\n').slice(1).join('\n').split('</script>')[0],{location,URLSearchParams,document:{querySelectorAll:s=>{assert.equal(s,'#trial a');return links}}});
  for(const {href} of links){
   const u=new URL(href);
   assert.equal(u.searchParams.get('subject').endsWith('(indiehackers)'),ok);
   assert.equal(u.pathname,'hello@vyldor.com');assert.deepEqual([...u.searchParams.keys()],['subject','body']);assert(!href.includes('98765'))
  }
 }
}
