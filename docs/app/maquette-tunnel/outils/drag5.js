// Test du bouton à glisser : branche les vrais gestionnaires du composant sur la page et simule la souris.
const {chromium}=require('playwright');const fs=require('fs');
const CUT='/tmp/claude-0/s/563174851940/scratchpad/photos/shoot/cut/';
const B=JSON.parse(fs.readFileSync('blobs5.json'));
function look(o,p){return p.split('.').reduce((a,k)=>a==null?a:a[k],o);}
function fill(t,v){return t.replace(/\s(on[A-Z]\w+)="\{\{[^}]+\}\}"/g,'').replace(/\{\{\s*([\w.$]+)\s*\}\}/g,(m,p)=>{const x=look(v,p);return x==null?'':(typeof x==='function'?'':String(x));});}
(async()=>{const f='NvRecette.dc.html';const s=fs.readFileSync('project/'+f,'utf8');
 let t=s.split('<x-dc>')[1].split('</x-dc>')[0];const hm=t.match(/<helmet>([\s\S]*?)<\/helmet>/);t=t.replace(hm[0],'');
 const js=s.match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/)[1];
 class DCLogic{constructor(){this.state=undefined;this.props={};}setState(p){this.state=Object.assign({},this.state||{},p);}}
 const v=new (new Function('DCLogic',js+';return Component;')(DCLogic))().renderVals();
 t=fill(t,v);let h='<!doctype html><html><head><meta charset="utf-8">'+hm[1]+'</head><body>'+t+'</body></html>';
 for(const k in B){h=h.split(B[k]).join('data:image/jpeg;base64,'+fs.readFileSync(CUT+k+'.jpg').toString('base64'));}
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:1366}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.setContent(h,{waitUntil:'load'});await p.waitForTimeout(1500);
 await p.evaluate((js)=>{class DCLogic{constructor(){this.state=undefined;this.props={};}setState(q){this.state=Object.assign({},this.state||{},q);}}
  const C=new Function('DCLogic',js+';return Component;')(DCLogic);const c=new C();const v=c.renderVals();const a=document.querySelector('a[data-slide]');
  a.addEventListener('pointerdown',v.sDown);a.addEventListener('pointermove',v.sMove);a.addEventListener('pointerup',v.sUp);a.addEventListener('click',v.sClick);
  window.nav=[];document.addEventListener('click',e=>{window.nav.push(e.defaultPrevented?'bloqué':'navigue');e.preventDefault();});},js);
 const box=await p.locator('a[data-slide]').boundingBox();const y=box.y+30,x0=box.x+30;
 const st=()=>p.evaluate(()=>{const a=document.querySelector('a[data-slide]');return {knob:a.querySelector('[data-knob]').style.transform,fill:a.querySelector('[data-fill]').style.width,label:a.querySelector('[data-label]').style.opacity,nav:window.nav.slice()};});
 // 1. appui simple
 await p.mouse.click(x0+120,y);console.log('appui simple      ',JSON.stringify(await st()));
 // 2. glisser à moitié puis lâcher
 await p.mouse.move(x0,y);await p.mouse.down();await p.mouse.move(x0+140,y,{steps:8});console.log('à mi-course       ',JSON.stringify(await st()));
 await p.screenshot({path:'shots5/_drag_mid.png',clip:{x:0,y:box.y-40,width:390,height:140}});
 await p.mouse.up();await p.waitForTimeout(400);console.log('lâché à mi-course ',JSON.stringify(await st()));
 // 3. glisser jusqu'au bout
 await p.mouse.move(x0,y);await p.mouse.down();await p.mouse.move(x0+300,y,{steps:10});
 await p.screenshot({path:'shots5/_drag_end.png',clip:{x:0,y:box.y-40,width:390,height:140}});
 await p.mouse.up();await p.waitForTimeout(500);console.log('lâché au bout     ',JSON.stringify(await st()));
 await p.waitForTimeout(1300);console.log('1,8 s après       ',JSON.stringify(await st()));
 console.log('erreurs',errs);await b.close();})();
