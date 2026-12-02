import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';

// Run from the repository root. Uses an isolated browser context and synthetic
// records, never the user's saved inspections. Native device UI is out of scope.
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = process.cwd();
const output = path.resolve(process.env.REFLOW_OUTPUT || 'accessibility-output/reflow');
fs.mkdirSync(output, {recursive:true});
const mime = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.json':'application/json'};
const server = http.createServer((req,res)=>{
  const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  let file = path.resolve(root,'.'+pathname);
  if (!file.startsWith(root+path.sep)) {res.writeHead(403);res.end();return;}
  try {
    if (fs.statSync(file).isDirectory()) file=path.join(file,'index.html');
    res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');
    res.end(fs.readFileSync(file));
  } catch {res.writeHead(404);res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true, ...(process.env.REFLOW_CHROME ? {executablePath:process.env.REFLOW_CHROME}: {})});

const setup = () => {
  for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
  const item=(key,ack=false)=>({key,room:key.split('::')[0],name:key.split('::')[1],condition:'Good',notes:'B6 reflow verification',description:'Synthetic accessibility test',photo:null,ack,timestamp:'2026-12-02T09:00:00Z'});
  data.properties=[{id:'al-sadd',name:'Al Sadd Apartment',type:'Apartment',building:'9',street:'228',zone:'56'},{id:'west-bay',name:'West Bay Apartment',type:'Apartment',building:'12A',street:'100',zone:'65'}];
  data.propertyId='al-sadd';
  data.records=[
    {id:'audit-in',propertyId:'al-sadd',type:'move-in',date:'2026-12-01T09:00:00Z',rentalPeriodId:'audit-period',items:[item('Bedroom::Wardrobe'),item('Kitchen::Wall')]},
    {id:'audit-out',propertyId:'al-sadd',type:'move-out',date:'2026-12-02T09:00:00Z',rentalPeriodId:'audit-period',baselineId:'audit-in',items:[item('Bedroom::Wardrobe')]}
  ];
  data.draft={id:'audit-draft',propertyId:'al-sadd',type:'move-in',startedAt:'2026-12-02T09:00:00Z',selected:['Bedroom::Wardrobe','Kitchen::Wall','Living Room::Sofa'],custom:[],rooms:[{name:'Bedroom',type:'Bedroom'},{name:'Kitchen',type:'Kitchen'},{name:'Living Room',type:'Living Room'}],details:{
    'Bedroom::Wardrobe':item('Bedroom::Wardrobe'),'Kitchen::Wall':item('Kitchen::Wall'),'Living Room::Sofa':item('Living Room::Sofa')
  }};
  data.drafts=[data.draft];data.selectedKey='Bedroom::Wardrobe';
  data.openedRoom='Bedroom';data.recordsProperty='al-sadd';data.recordsRoom='Bedroom';data.recordsItem='Bedroom::Wardrobe';
  data.showPropertyForm=false;data.propertyMenuOpen=false;data.deletePropertyMode=false;data.newInspectionOpen=false;
  data.roomFormOpen=false;data.customFormRoom=null;data.recordsDeleteOpen=false;data.newInspectionChoice=null;data.moveoutIndependentOpen=false;
};
const scenes = [
  ['dashboard',()=>nav('dashboard')],
  ['inspection-choices',()=>{nav('dashboard');data.newInspectionOpen=true;data.newInspectionChoice='move-in';render();}],
  ['property-options',()=>{nav('dashboard');data.propertyMenuOpen=true;render();}],
  ['property-delete-mode',()=>{nav('dashboard');data.propertyMenuOpen=true;data.deletePropertyMode=true;render();}],
  ['property-form',()=>{nav('dashboard');openPropertyForm();}],
  ['moveout',()=>{nav('moveout-select');data.moveoutIndependentOpen=true;render();}],
  ['rooms',()=>nav('rooms')],
  ['custom-item',()=>{nav('rooms');data.customFormRoom='Bedroom';render();}],
  ['add-room',()=>{nav('rooms');openRoomForm('Other');}],
  ['condition',()=>nav('condition')],
  ['item-picker',()=>{nav('condition');data.itemPickerOpen=true;render();}],
  ['photo-error',()=>{nav('condition');data.photoError='Test photo could not be added.';render();}],
  ['review',()=>nav('review')],
  ['review-kitchen',()=>{data.openedRoom='Kitchen';nav('review');}],
  ['review-living',()=>{data.openedRoom='Living Room';nav('review');}],
  ['review-ack',()=>{data.draft.details['Bedroom::Wardrobe'].ack=true;nav('review');}],
  ['drafts',()=>nav('drafts')],
  ['history-properties',()=>nav('record-properties')],
  ['history-items',()=>nav('record-items')],
  ['history-detail',()=>nav('record-detail')],
  ['learn-more',()=>nav('learn-more')],
  ['completed',()=>{data.lastFinishedId='audit-in';nav('completed');}],
  ['delete-confirm',()=>{nav('record-detail');requestInspectionDeletion('audit-in');}]
];
function audit() {
  const visible=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&r.width>0&&r.height>0;};
  const modal=Array.from(document.querySelectorAll('dialog[open], [aria-modal="true"]:not(dialog)')).find(visible);
  const scope=modal||document;
  const mr=modal?.getBoundingClientRect();
  const modalBounds=mr?{top:+mr.top.toFixed(2),bottom:+mr.bottom.toFixed(2),height:+mr.height.toFixed(2)}:null;
  const modalContained=!mr||(mr.top>=-2&&mr.bottom<=innerHeight+2);
  const seen=new Set(), targets=[];
  for (const raw of scope.querySelectorAll('button,input:not([type="hidden"]),select,textarea,a[href],summary,[role="button"],[role="checkbox"],[role="radio"]')) {
    const el=raw.matches('input[type="checkbox"],input[type="radio"]')?(raw.closest('label')||raw.labels?.[0]||raw):raw;
    if(seen.has(el)||!visible(el))continue;seen.add(el);
    const r=el.getBoundingClientRect();
    const label=(raw.getAttribute('aria-label')||el.innerText||raw.labels?.[0]?.innerText||raw.getAttribute('placeholder')||raw.id||raw.tagName).trim().replace(/\s+/g,' ');
    const textOverflow=[];
    if(!raw.matches('input,select,textarea')){
      const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
      for(let n=walker.nextNode();n;n=walker.nextNode()){
        if(!n.textContent.trim()||!visible(n.parentElement))continue;
        const range=document.createRange();range.selectNodeContents(n);
        for(const box of range.getClientRects()){
          if(box.left<r.left-2||box.right>r.right+2||box.top<r.top-2||box.bottom>r.bottom+2)
            textOverflow.push(n.textContent.trim());
        }
      }
    }
    targets.push({label,selector:raw.id?'#'+raw.id:raw.getAttribute('data-a')||raw.type||raw.tagName,
      width:+r.width.toFixed(2),height:+r.height.toFixed(2),left:+r.left.toFixed(2),right:+r.right.toFixed(2),
      target44:r.width>=43.99&&r.height>=43.99,contained:r.left>=-2&&r.right<=innerWidth+2,
      textOverflow:[...new Set(textOverflow)],disabled:!!raw.disabled});
  }
  const overflowingText=[];
  for(const e of scope.querySelectorAll('h1,h2,h3,p,strong,small,label')){
    if(!visible(e))continue;
    const r=e.getBoundingClientRect();
    if(r.left<-2||r.right>innerWidth+2) overflowingText.push((e.innerText||'').trim().slice(0,90));
  }
  return {viewport:{width:innerWidth,height:innerHeight},modalBounds,modalContained,bodyZoom:getComputedStyle(document.body).zoom,
    rootFont:getComputedStyle(document.documentElement).fontSize,targets,overflowingText:[...new Set(overflowingText)]};
}
const records=[],errors=[];
try {
  for(const [platform,folder] of [['iphone','docs'],['android','app/src/main/assets']]){
    const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const page=await context.newPage();
    page.on('pageerror',e=>errors.push({platform,error:String(e)}));
    await page.goto(origin+'/'+folder+'/',{waitUntil:'networkidle'});
    for(const [scene,run] of scenes){
      for(const mode of ['normal','zoom200']){
        await page.setViewportSize({width:390,height:844});
        await page.evaluate(()=>{document.body.style.zoom='';document.documentElement.style.fontSize='';});
        await page.evaluate(setup);await page.evaluate(run);
        await page.evaluate(mode=>{document.body.style.zoom=mode==='zoom200'?'200%':'';},mode);
        await page.waitForTimeout(scene.startsWith('condition')?1300:100);
        const result=await page.evaluate(audit);
        if(!result.targets.length) throw new Error(platform+' '+scene+' '+mode+': no visible controls measured');
        records.push({platform,scene,mode,...result});
        if(['condition','review','review-ack'].includes(scene)){
          const file=platform+'-'+scene+'-'+mode+'.png';
          await page.screenshot({path:path.join(output,file),fullPage:true,animations:'disabled'});
          const focus=scene==='condition'?'.condition-grid':scene==='review'?'.sticky-foot':'.review-lines .notice.success';
          await page.locator(focus).first().screenshot({path:path.join(output,platform+'-'+scene+'-'+mode+'-detail.png'),animations:'disabled'});
        }
      }
    }
    for(const [scene,run] of scenes.filter(([s])=>['condition','review','review-ack'].includes(s))){
      for(const mode of ['font200','narrow269']){
        await page.setViewportSize({width:mode==='narrow269'?269:390,height:844});
        await page.evaluate(()=>{document.body.style.zoom='';document.documentElement.style.fontSize='';});
        await page.evaluate(setup);await page.evaluate(run);
        await page.evaluate(mode=>{document.documentElement.style.fontSize=mode==='font200'?'32px':'';},mode);
        await page.waitForTimeout(scene==='condition'?1300:100);
        records.push({platform,scene,mode,...await page.evaluate(audit)});
        await page.screenshot({path:path.join(output,platform+'-'+scene+'-'+mode+'.png'),fullPage:true,animations:'disabled'});
      }
    }
    await context.close();
  }
} finally {await browser.close();server.close();}
const failures=records.flatMap(r=>[
  ...(!r.modalContained?[{platform:r.platform,scene:r.scene,mode:r.mode,modalBounds:r.modalBounds}]:[]),
  ...r.targets.filter(t=>!t.target44||!t.contained||t.textOverflow.length).map(t=>({platform:r.platform,scene:r.scene,mode:r.mode,...t})),
  ...r.overflowingText.map(text=>({platform:r.platform,scene:r.scene,mode:r.mode,overflowingText:text}))
]);
const sourceHashes=Object.fromEntries(['docs/styles.css','app/src/main/assets/styles.css','accessibility/test-reflow.mjs'].map(file=>[file,createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex')]));
const summary={date:new Date().toISOString(),sourceHashes,records:records.length,targetObservations:records.reduce((n,r)=>n+r.targets.length,0),failures,errors};
fs.writeFileSync(path.join(output,'measurements.json'),JSON.stringify(records,null,2));
fs.writeFileSync(path.join(output,'summary.json'),JSON.stringify(summary,null,2));
console.log(JSON.stringify(summary,null,2));
if(errors.length||failures.length)process.exitCode=1;
