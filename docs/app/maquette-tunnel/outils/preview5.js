// Aperçu local : émule DCLogic, déplie sc-for, remplit les trous, remplace les photos par les fichiers locaux.
const {chromium}=require('playwright');const fs=require('fs');
const CUT='/tmp/claude-0/s/563174851940/scratchpad/photos/shoot/cut/';
const B=JSON.parse(fs.readFileSync('blobs5.json'));
const SCALE=+(process.env.SCALE||1), DIR=process.env.DIR||'shots5', WAIT=+(process.env.WAIT||4200), ONLY=(process.env.ONLY||'').split(',').filter(Boolean);
function look(o,p){return p.split('.').reduce((a,k)=>a==null?a:a[k],o);}
function fill(t,v){return t.replace(/\s(on[A-Z]\w+)="\{\{[^}]+\}\}"/g,'').replace(/\{\{\s*([\w.$]+)\s*\}\}/g,(m,p)=>{const x=look(v,p);return x==null?'??'+p+'??':(typeof x==='function'?'':String(x));});}
function build(f){const s=fs.readFileSync('project/'+f,'utf8');
 let t=s.split('<x-dc>')[1].split('</x-dc>')[0];const hm=t.match(/<helmet>([\s\S]*?)<\/helmet>/);t=t.replace(hm[0],'');
 const js=s.match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/)[1];
 class DCLogic{constructor(){this.state=undefined;this.props={};}setState(p){this.state=Object.assign({},this.state||{},p);}}
 const C=new Function('DCLogic',js+';return Component;')(DCLogic);const v=new C().renderVals();
 t=t.replace(/<sc-for list="\{\{(\w+)\}\}" as="(\w+)"[^>]*>([\s\S]*?)<\/sc-for>/g,(m,l,a,inner)=>v[l].map(it=>fill(inner,{...v,[a]:it})).join(''));
 t=fill(t,v);
 let h='<!doctype html><html><head><meta charset="utf-8">'+hm[1]+'</head><body>'+t+'</body></html>';
 for(const k in B){h=h.split(B[k]).join('data:image/jpeg;base64,'+fs.readFileSync(CUT+k+'.jpg').toString('base64'));}
 return h;}
(async()=>{const b=await chromium.launch();const H=JSON.parse(fs.readFileSync('heights5.json'));fs.mkdirSync(DIR,{recursive:true});
 for(const n of Object.keys(H)){if(ONLY.length&&!ONLY.includes(n))continue;
  const p=await b.newPage({viewport:{width:390,height:H[n]},deviceScaleFactor:SCALE});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.setContent(build(n+'.dc.html'),{waitUntil:'load'});await p.waitForTimeout(WAIT);
  const r=await p.evaluate(()=>{const root=document.body.firstElementChild;const rb=root.getBoundingClientRect();const o=[];document.querySelectorAll('body *').forEach(e=>{const b=e.getBoundingClientRect();if(b.width&&(b.right>391||b.bottom>rb.bottom+1)&&!e.closest('svg')&&e.tagName!=='IMG')o.push(e.tagName+':'+Math.round(b.right)+'x'+Math.round(b.bottom)+':'+(e.textContent||'').slice(0,20));});
   // hauteur naturelle du contenu (pour les écrans longs)
   let need=0;root.querySelectorAll(':scope > *').forEach(e=>{const b=e.getBoundingClientRect();need=Math.max(need,b.bottom);});
   const fonts=[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family);return {h:Math.round(rb.height),sh:root.scrollHeight,need:Math.round(need),over:o.slice(0,4),fonts:[...new Set(fonts)].length,unres:document.body.innerHTML.includes('??')};});
  console.log(n.padEnd(14),JSON.stringify(r),errs.join('|'));await p.screenshot({path:DIR+'/'+n+'.png'});await p.close();}
 await b.close();})();
