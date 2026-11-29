import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const OUTPUT = path.resolve('accessibility-output');
const SHOTS = path.join(OUTPUT, 'screenshots');
fs.mkdirSync(SHOTS, {recursive:true});
const SIZE = {width:390,height:844};
const delay = ms => new Promise(resolve=>setTimeout(resolve,ms));
function csv(records, columns){
 const esc = v=>{const s=String(v??'');return '"'+s.replaceAll('"','""')+'"';};
 return [columns.join(','),...records.map(r=>columns.map(k=>esc(r[k])).join(','))].join('\n')+'\n';
}
const safe = s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function contrast(a,b){
 const lr=c=>{const v=c/255;return v<=0.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};
 const l=c=>[.2126,.7152,.0722].reduce((sum,w,i)=>sum+w*lr(c[i]),0);
 const x=l(a),y=l(b);return +(Math.max(x,y)+.05)/(Math.min(x,y)+.05).toFixed(2);
}
const pageEvalAudit = () => {
 const parseColor = text=>{
  const m=String(text||'').match(/rgba?\(([^)]+)\)/i);
  if(!m)return null;
  let nums=m[1].split(/[, /]+/).filter(Boolean).map(Number);
  if(nums.length<3||nums.slice(0,3).some(v=>!Number.isFinite(v)))return null;
  return [nums[0],nums[1],nums[2],nums.length>=4?nums[3]:1];
 };
 const hex=c=>'#'+c.slice(0,3).map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('').toUpperCase();
 const composite=(fg,bg)=>fg.slice(0,3).map((v,i)=>v*fg[3]+bg[i]*(1-fg[3]));
 const lum = rgb => rgb.slice(0,3).reduce((sum,v,i)=>{
  const c=v/255,linear=c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);
  return sum+[.2126,.7152,.0722][i]*linear;
 },0);
 const ratio=(a,b)=>{const l1=lum(a),l2=lum(b);return +( (Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05) ).toFixed(2)};
 function visible(el){
  const st=getComputedStyle(el),r=el.getBoundingClientRect();
  return st.display!=='none'&&st.visibility!=='hidden'&&r.width>.5&&r.height>.5;
 }
 function background(el){
  const parents=[];let cur=el,complex=false;
  while(cur&&cur.nodeType===1){parents.push(cur);cur=cur.parentElement}
  let bg=[255,255,255];
  for(const x of parents.reverse()){
   const st=getComputedStyle(x);
   if(st.backgroundImage&&st.backgroundImage!=='none')complex=true;
   const c=parseColor(st.backgroundColor);
   if(c&&c[3]>0)bg=composite(c,bg);
  }
  return {rgb:bg,complex};
 }
 const texts=[];
 for(const el of document.querySelectorAll('body *')){
  if(!visible(el)||!Array.from(el.childNodes).some(n=>n.nodeType===3&&n.textContent.trim()))continue;
  const content=Array.from(el.childNodes).filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(' ').trim();
  if(!content)continue;
  const st=getComputedStyle(el),fg=parseColor(st.color);
  const bg=background(el);
  if(!fg)continue;
  const r=el.getBoundingClientRect();
  texts.push({
   element:el.tagName.toLowerCase()+(el.className&&typeof el.className==='string'?'.'+el.className.trim().split(/\s+/).slice(0,2).join('.'):''),
   text:content.slice(0,90),
   fg:hex(fg),bg:hex(bg.rgb),ratio:ratio(fg,bg.rgb),
   fontSize:st.fontSize,fontWeight:st.fontWeight,
   backgroundImage: bg.complex,
   ancestorOpacity:(()=>{let v=1,n=el;while(n&&n.nodeType===1){v*=Number(getComputedStyle(n).opacity)||0;n=n.parentElement}return +v.toFixed(2)})(),
   y:+r.y.toFixed(1)
  });
 }
 const targets=[];
 const selectors='button, input:not([type="hidden"]), select, textarea, a[href], summary, [role="button"]';
 for(const el of document.querySelectorAll(selectors)){
  if(!visible(el))continue;
  if(el.tagName==='INPUT'&&['checkbox','radio'].includes(el.type)&&el.closest('label'))continue;
  const r=el.getBoundingClientRect();
  const label=(el.getAttribute('aria-label')||el.innerText||el.getAttribute('placeholder')||el.id||el.type||el.tagName).trim().replace(/\s+/g,' ').slice(0,70);
  targets.push({
    element:el.tagName.toLowerCase(),label,selector:el.id?'#'+el.id:el.getAttribute('data-a')?'[data-a="'+el.getAttribute('data-a')+'"]':el.className?.split?.(/\s+/).slice(0,2).join('.')||'',
    width:+r.width.toFixed(1),height:+r.height.toFixed(1),minSide:+Math.min(r.width,r.height).toFixed(1),
    proxy44:r.width>=44&&r.height>=44, wcag24:r.width>=24&&r.height>=24,
    disabled:el.disabled||false,role:el.getAttribute('role')||''
  });
 }
 const clipped=[];
 for(const el of document.querySelectorAll('h1,h2,h3,p,button,span,strong,small,label')){
  if(!visible(el))continue;
  if(el.scrollWidth>el.clientWidth+3 && getComputedStyle(el).overflowX!=='visible'){
    clipped.push({element:el.tagName.toLowerCase(),text:(el.innerText||'').slice(0,65),scrollWidth:el.scrollWidth,clientWidth:el.clientWidth});
  }
 }
 return {
  texts,targets,clipped:clipped.slice(0,200),
  overflowX:document.documentElement.scrollWidth>document.documentElement.clientWidth+3,
  documentWidth:document.documentElement.scrollWidth,
  viewportWidth:document.documentElement.clientWidth
 };
};
const mockSetup = () => {
  const item=(key,condition='Good')=>({key,room:key.split('::')[0],name:key.split('::')[1],condition,notes:'Visible condition documented',description:'Sample inspection note',photo:null,ack:false,timestamp:'2026-11-29T08:00:00Z'});
  data.properties=[{id:'al-sadd',name:'Al Sadd Apartment',type:'Apartment',building:'9',street:'228',zone:'56'},{id:'west-bay',name:'West Bay Apartment',type:'Apartment',building:'12A',street:'100',zone:'65'}];
  data.propertyId='al-sadd';
  data.records=[
   {id:'audit-in',propertyId:'al-sadd',type:'move-in',date:'2026-11-20T12:00:00Z',rentalPeriodId:'period-audit',items:[item('Bedroom::Wardrobe'),item('Kitchen::Wall','Damaged')]},
   {id:'audit-out',propertyId:'al-sadd',type:'move-out',date:'2026-11-25T12:00:00Z',rentalPeriodId:'period-audit',baselineId:'audit-in',items:[item('Bedroom::Wardrobe')]}
  ];
  data.draft={id:'audit-draft',propertyId:'al-sadd',type:'move-in',startedAt:'2026-11-29T07:00:00Z',selected:['Bedroom::Wardrobe','Kitchen::Wall','Living Room::Sofa'],custom:[],rooms:[{name:'Bedroom',type:'Bedroom'},{name:'Kitchen',type:'Kitchen'},{name:'Living Room',type:'Living Room'}],details:{
    'Bedroom::Wardrobe':item('Bedroom::Wardrobe'),
    'Kitchen::Wall':{...item('Kitchen::Wall','Damaged'),ack:false},
    'Living Room::Sofa':item('Living Room::Sofa')
  }};
  data.drafts=[data.draft];
  data.selectedKey='Bedroom::Wardrobe';
  data.openedRoom='Bedroom';
  data.recordsProperty='al-sadd';data.recordsRoom='Bedroom';data.recordsItem='Bedroom::Wardrobe';
  data.newInspectionOpen=false;data.newInspectionChoice=null;
};
const scenes=[
 {name:'Dashboard',slug:'dashboard',run:()=>{data.showPropertyForm=false;data.propertyMenuOpen=false;nav('dashboard')}},
 {name:'Dashboard inspection expanded',slug:'dashboard-open',run:()=>{nav('dashboard');data.newInspectionOpen=true;render()}},
 {name:'Property selector expanded',slug:'property-dropdown',run:()=>{nav('dashboard');data.propertyMenuOpen=true;render()}},
 {name:'Move-out choice',slug:'moveout-select',run:()=>nav('moveout-select')},
 {name:'Rooms and items',slug:'rooms',run:()=>{data.roomFormOpen=false;nav('rooms')}},
 {name:'Add room: other',slug:'room-add-form',run:()=>{nav('rooms');openRoomForm('Other')}},
 {name:'Condition recording',slug:'condition',run:()=>{data.selectedKey='Bedroom::Wardrobe';nav('condition')}},
 {name:'Review inspection',slug:'review',run:()=>{data.openedRoom='Bedroom';nav('review')}},
 {name:'Saved drafts',slug:'drafts',run:()=>nav('drafts')},
 {name:'Previous records properties',slug:'records-properties',run:()=>nav('record-properties')},
 {name:'Previous records items',slug:'records-items',run:()=>{data.recordsProperty='al-sadd';nav('record-items')}},
 {name:'Historical record details',slug:'record-detail',run:()=>{data.recordsProperty='al-sadd';data.recordsItem='Bedroom::Wardrobe';nav('record-detail')}},
 {name:'Learn more',slug:'learn-more',run:()=>nav('learn-more')},
 {name:'Inspection completed',slug:'completed',run:()=>{data.lastFinishedId='audit-in';nav('completed')}},
 {name:'Add property modal',slug:'property-modal',run:()=>{nav('dashboard');openPropertyForm()}},
 {name:'Delete confirmation',slug:'delete-confirm',run:()=>{data.showPropertyForm=false;nav('record-detail');requestInspectionDeletion('audit-in')}}
];
function textRowMarkup(values){return '<tr>'+values.map(v=>'<td>'+safe(v)+'</td>').join('')+'</tr>'}
function imgTag(s,caption){return '<figure><img src="'+safe(path.resolve(SHOTS,s))+'" alt="'+safe(caption)+'"/><figcaption>'+safe(caption)+'</figcaption></figure>'}
async function main(){
 const errors=[];
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const context=await browser.newContext({viewport:SIZE,deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const page=await context.newPage();
 page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:8765/',{waitUntil:'networkidle'});
 if(!(await page.locator('.topbar').count()))throw Error('MoveProof did not initialize');
 await page.evaluate(mockSetup);
 const allTargets=[],allContrast=[],screens=[];
 for(const scene of scenes){
  try{
   await page.evaluate(scene.run);
   if(scene.slug==='condition')await delay(1300);
   else await delay(110);
   const normal=await page.evaluate(pageEvalAudit);
   const baseName=scene.slug+'-normal.png';
   await page.screenshot({path:path.join(SHOTS,baseName),fullPage:true,animations:'disabled'});
   await page.evaluate(()=>{document.body.style.zoom='200%'});
   await delay(100);
   const large=await page.evaluate(pageEvalAudit);
   const zoomName=scene.slug+'-200pct-browserzoom.png';
   await page.screenshot({path:path.join(SHOTS,zoomName),fullPage:true,animations:'disabled'});
   await page.evaluate(()=>{document.body.style.zoom=''});
   for(const t of normal.texts)allContrast.push({...t,screen:scene.name});
   for(const t of normal.targets)allTargets.push({...t,screen:scene.name});
   screens.push({name:scene.name,slug:scene.slug,normal:{targetCount:normal.targets.length,textPairs:normal.texts.length,overflow:normal.overflowX,clipped:normal.clipped.length},stress200:{overflow:large.overflowX,clipped:large.clipped.length},normalShot:baseName,stressShot:zoomName});
   console.log('AUDIT_SCREEN '+JSON.stringify({screen:scene.name,normalTargets:normal.targets.length,normalTexts:normal.texts.length,largeOverflow:large.overflowX,largeClipped:large.clipped.length}));
  }catch(e){errors.push('Scene '+scene.slug+': '+String(e));console.error('SCENE_ERROR '+scene.slug+' '+e);}
 }
 await browser.close();
 const b5=allContrast.map(r=>({...r,pass45:r.ratio>=4.5&&!r.backgroundImage&&r.ancestorOpacity===1?'Pass':r.backgroundImage||r.ancestorOpacity<1?'Needs visual check':'Fail'}));
 const b6=allTargets.map(r=>({...r,target44pxProxy:r.proxy44?'Pass':'Fail',device44pt:'Needs phone measurement',largestText:'Needs phone measurement'}));
 fs.writeFileSync(path.join(OUTPUT,'B5_All_Text_Contrast.csv'),csv(b5,['screen','element','text','fg','bg','ratio','fontSize','fontWeight','pass45','backgroundImage','ancestorOpacity']));
 fs.writeFileSync(path.join(OUTPUT,'B6_All_Touch_Targets.csv'),csv(b6,['screen','element','label','selector','width','height','target44pxProxy','device44pt','largestText','disabled']));
 const fails=b5.filter(r=>r.pass45==='Fail').sort((a,b)=>a.ratio-b.ratio);
 const suspect=b5.filter(r=>r.pass45==='Needs visual check');
 const short=b5.filter(r=>r.pass45!=='Needs visual check').sort((a,b)=>a.ratio-b.ratio);
 const sample=[];
 const unique=new Set();
 for(const r of [...fails,...short]){
  const key=[r.element,r.fg,r.bg].join('::');
  if(!unique.has(key)){unique.add(key);sample.push(r)}
  if(sample.length>=40)break;
 }
 const b6short=[];const seen=new Set();
 for(const r of [...b6.filter(r=>!r.proxy44),...b6]){
  const key=r.screen+'::'+r.label+'::'+r.selector;
  if(!seen.has(key)){seen.add(key);b6short.push(r)}
  if(b6short.length>=55)break;
 }
 const summary={
  repo:'Hannaancode/MoveProof-Qatar',sha:process.env.GITHUB_SHA||'local',date:new Date().toISOString(),
  viewport:SIZE,browser:'Playwright Chromium',screens,errors,
  b5:{sampleCount:b5.length,pass:b5.filter(r=>r.pass45==='Pass').length,fail:fails.length,needsReview:suspect.length,representative:sample.slice(0,40),failingExamples:fails.slice(0,35)},
  b6:{total:b6.length,proxyPass:b6.filter(r=>r.proxy44).length,proxyFail:b6.filter(r=>!r.proxy44).length,representative:b6short,undersized:b6.filter(r=>!r.proxy44).slice(0,60)}
 };
 fs.writeFileSync(path.join(OUTPUT,'audit-results.json'),JSON.stringify(summary,null,2));
 fs.writeFileSync(path.join(OUTPUT,'README.txt'),'Course B5/B6 evidence - browser measurement, not native phone verification. 44 CSS px proxy does NOT prove 44 pt on a real phone. The 200% screenshots use browser zoom, not Android/iPhone largest system font. The PDF is a draft and must be independently checked on your target phone. Synthetic records only. No human participant data. App version: '+summary.sha+'\n');
 const style='<style>@page{size:A4;margin:15mm}body{font:10px Arial,sans-serif;color:#1F2430}h1{color:#8A1538;font-size:21px}h2{color:#8A1538;font-size:15px;break-before:page}h3{font-size:12px}p{line-height:1.45}table{border-collapse:collapse;width:100%;font-size:8px}th{background:#E9DDC9;text-align:left}td,th{padding:5px 4px;border:1px solid #d4c5b5;overflow-wrap:anywhere}tr{break-inside:avoid}.note{padding:10px;background:#f3eee6;border:1px solid #d7c8bb}figure{break-inside:avoid;display:inline-block;width:47%;vertical-align:top;margin:1%}figure img{width:100%;border:1px solid #ddd}figcaption{text-align:center;margin:5px;font-size:8px}footer{font-size:8px;color:#666}.fail{color:#971b38}</style>';
 const b5table=sample.map(r=>textRowMarkup([r.screen,r.text.slice(0,42),r.fg,r.bg,r.ratio.toFixed(2)+':1','Chromium computed',r.pass45,r.pass45==='Fail'?'Requires correction':'-'])).join('');
 const b6table=b6short.map(r=>textRowMarkup([r.screen,r.label.slice(0,38),r.width+' × '+r.height+' CSS px',r.proxy44?'Proxy yes':'Proxy no','Not tested on phone',r.proxy44?'-':'Small CSS hit area','Verify at 44 pt on phone'])).join('');
 let figures='';
 for(const slug of ['dashboard','rooms','condition','review']){
  const s=screens.find(x=>x.slug===slug);if(!s)continue;
  figures+='<h3>'+safe(s.name)+'</h3>'+imgTag(s.normalShot,'Normal browser text')+imgTag(s.stressShot,'200% browser zoom stress (not OS font)');
 }
 const html='<!doctype html><html><head><meta charset="utf-8">'+style+'</head><body>'+
 '<h1>MoveProof Qatar - Accessibility Evidence</h1>'+
 '<p>Appendix B5 / B6 style, functional prototype. Audit date: '+safe(summary.date)+'<br/>Git commit: '+safe(summary.sha)+'<br/>Environment: mobile Chromium, viewport 390×844 CSS px, synthetic inspection records.</p>'+
 '<div class="note"><strong>Evidence boundary.</strong> This audit is automatically measured in a mobile browser, not on the actual Android handset. The instructor requires the student to check at least two B5 ratios independently using Chrome DevTools and to measure B6 targets in phone points and test the device’s largest font setting. Those required personal checks remain open. Reported 44 CSS px proxy results are NOT 44 pt verification. Browser zoom screenshots are not native system text scaling.</div>'+
 '<h2>B5. Contrast measurements</h2><p>Text/background colours and ratios computed from Chromium getComputedStyle and ancestor backgrounds using the WCAG 2.2 luminance equation. Flat-colour pairs only; image/gradient/opacity cases require manual verification. A ratio below 4.5:1 is flagged for normal-size text, including cases that might qualify as large type. Full evidence is in B5_All_Text_Contrast.csv.</p>'+
 '<p>Samples: '+b5.length+'; at least 4.5:1 (flat): '+summary.b5.pass+'; flagged below 4.5:1: '+summary.b5.fail+'; requires visual review: '+summary.b5.needsReview+'.</p>'+
 '<table><thead><tr><th>Pair / screen</th><th>Text</th><th>Foreground</th><th>Background</th><th>Ratio</th><th>Tool</th><th>Pass?</th><th>Action</th></tr></thead><tbody>'+b5table+'</tbody></table>'+
 '<h2>B6. Touch target and text scaling</h2><p>Measurements are browser bounding rectangles in CSS px. They are NOT measured on a physical device in points. 44 CSS px is used only as a preliminary proxy. The course requires every interactive target to be checked against 44 pt on the target phone; final B6 pass/fail remains pending device testing. Full target list in B6_All_Touch_Targets.csv.</p>'+
 '<p>Browser targets: '+b6.length+'; proxy 44×44 CSS px or larger: '+summary.b6.proxyPass+'; smaller in at least one dimension: '+summary.b6.proxyFail+'.</p>'+
 '<table><thead><tr><th>Element</th><th>Screen</th><th>Measured size</th><th>44 pt?</th><th>Largest text</th><th>Problem</th><th>Fix / next action</th></tr></thead><tbody>'+b6table+'</tbody></table>'+
 '<h2>Normal and enlarged-view screenshots</h2><p>These are captured from the functional PWA at normal size and with 200% browser zoom. Do not label these as largest Android/iPhone system-font screenshots.</p>'+figures+
 '<h2>Required follow-up evidence</h2><p>1. Verify two B5 colour pairs yourself using Chrome DevTools or WebAIM and note the results. 2. On the actual target phone measure all relevant controls in device points. 3. Capture screenshots at the default and largest system font. 4. Record any clipped text or offscreen controls, apply fixes, re-test, and update B6. 5. If the high-fidelity mockup is a separate file, audit it too; this document covers the functional PWA only.</p>'+
 '<footer>This report uses only synthetic local demonstration records. Browser results are reproducible through the repository audit workflow.</footer></body></html>';
 fs.writeFileSync(path.join(OUTPUT,'B5_B6_Evidence.html'),html);
 const printBrowser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const pdf=await printBrowser.newPage();
 await pdf.goto('file://'+path.join(OUTPUT,'B5_B6_Evidence.html'),{waitUntil:'load'});
 await pdf.pdf({path:path.join(OUTPUT,'B5_B6_Evidence.pdf'),format:'A4',printBackground:true});
 await printBrowser.close();
 console.log('AUDIT_SUMMARY_JSON '+JSON.stringify({
  sha:summary.sha,date:summary.date,screens:screens.length,errors,b5:{total:b5.length,pass:summary.b5.pass,fail:summary.b5.fail,needsReview:summary.b5.needsReview,examples:summary.b5.failingExamples.slice(0,12).map(x=>({screen:x.screen,text:x.text,fg:x.fg,bg:x.bg,ratio:x.ratio}))},
  b6:{total:b6.length,proxyPass:summary.b6.proxyPass,proxyFail:summary.b6.proxyFail,examples:summary.b6.undersized.slice(0,14).map(x=>({screen:x.screen,label:x.label,width:x.width,height:x.height}))}
 }));
}
main().catch(e=>{console.error('AUDIT_FATAL '+(e.stack||e));process.exitCode=1;});
