// Offline test harness for the existing five-screen JS logic. No Android hardware is simulated.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'app/src/main/assets/app.js'),'utf8');
const outputs=[];
const elements={};
function el(id){if(!elements[id])elements[id]={id,innerHTML:'',textContent:'',value:'',open:false,classList:{add(){},remove(){}},handlers:{},addEventListener(type,handler){this.handlers[type]=handler},focus(){},style:{},clientWidth:390,clientHeight:600,setAttribute(name,value){this[name]=value},showModal(){this.open=true},close(){this.open=false},getContext(){return {drawImage(){}}},toDataURL(){return 'data:image/jpeg;base64,ZmFrZQ=='},play:async()=>{}};return elements[id]}
const storage=new Map();
const doc={getElementById:el,createElement:(tag)=>el('created-'+tag),querySelector:()=>el('query'),handlers:{},addEventListener(type,handler){this.handlers[type]=handler}};
const ctx={document:doc,window:{isSecureContext:true,scrollTo(){},addEventListener(){},navigator:null},navigator:{},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},crypto:require('node:crypto').webcrypto,structuredClone,Date,Math,JSON,String,console,clearTimeout,setTimeout,confirm:()=>true};
ctx.globalThis=ctx;
const sandbox=vm.createContext(ctx);
vm.runInContext(code,sandbox,{filename:'app.js'});
function test(name, f){try {f(); outputs.push({test:name,status:'PASS'})}catch(e){outputs.push({test:name,status:'FAIL',error:String(e)});process.exitCode=1}}
const run=(code)=>vm.runInContext(code,sandbox);
const click=async(action,v='',k='')=>el('app').handlers.click({target:{closest(){return {dataset:{a:action,v,k}}}}});
test('Dashboard renders',()=>assert.match(el('app').innerHTML,/New inspection/));
test('New installs start with no fictional inspections',()=>assert.equal(run('data.records.length'),0));
test('All eight views are wired',()=>{for(const x of ['dashboard','rooms','condition','review','drafts','learn-more','record-properties','record-items','record-detail']){run(`data.page='${x}'; if(data.page==='condition'||data.page==='rooms'||data.page==='review')data.draft=data.draft||{id:'t',propertyId:'al-sadd',type:'move-in',selected:['Bedroom::Wardrobe'],custom:[],details:{}};render();`);assert.ok(el('app').innerHTML.length>100)}});
test('Add-apartment form offers required Qatar address fields',()=>{
 run("data.page='dashboard';data.showPropertyForm=true;render()");
 const html=el('app').innerHTML;
 for(const id of ['property-type','property-name','property-building','property-street','property-zone'])assert.match(html,new RegExp('id="'+id+'"'));
});
test('Custom apartment is available in selector and saved locally',()=>{
 run("data.properties.push({id:'tester-villa',name:'Tester villa',type:'Villa',building:'21',street:'300',zone:'56',unit:''});data.propertyId='tester-villa';persist();render()");
 assert.match(el('app').innerHTML,/Tester villa/);
 assert.match(el('app').innerHTML,/<strong>Zone<\/strong><span>56<\/span>/);
 assert.match(storage.get('moveproof-qatar-prototype-v1'),/tester-villa/);
 run("data.propertyId='al-sadd';data.showPropertyForm=false;render()");
});
test('Property picker defaults to collapsed with the address summary visible',()=>{
 run("data.page='dashboard';data.showPropertyForm=false;data.deletePropertyMode=false;data.propertyMenuOpen=false;render()");
 const html=el('app').innerHTML;
 for(const name of ['House No.','Street','Zone'])assert.match(html,new RegExp(name.replace('.','\\.')));
 assert.match(html,/data-a="toggle-property-menu"/);
 assert.match(html,/aria-expanded="false"/);
 assert.doesNotMatch(html,/APARTMENTS &amp; VILLAS|data-a="select-property"|data-a="edit-property"|data-a="toggle-delete-property-mode"/);
});
test('Opening selected property expands the full management panel',()=>{
 run("data.propertyMenuOpen=true;render()");
 const html=el('app').innerHTML;
 assert.match(html,/aria-expanded="true"/);
 assert.match(html,/id="property-options"/);
 assert.match(html,/APARTMENTS &amp; VILLAS/);
 assert.match(html,/data-a="select-property"/);
 assert.match(html,/data-a="edit-property"/);
 assert.match(html,/data-a="toggle-delete-property-mode"/);
});
test('Selecting a property closes the dropdown and updates the address bar',()=>{
 run("data.propertyId='west-bay';data.propertyMenuOpen=true;data.deletePropertyMode=true;render()");
 el('app').handlers.click({target:{closest(){return {dataset:{a:'select-property',v:'tester-villa'}}}}});
 const html=el('app').innerHTML;
 assert.equal(run('data.propertyId'),'tester-villa');
 assert.equal(run('data.propertyMenuOpen'),false);
 assert.equal(run('data.deletePropertyMode'),false);
 assert.match(html,/id="selected-property-name">Tester villa/);
 assert.match(html,/<strong>Zone<\/strong><span>56<\/span>/);
 assert.doesNotMatch(html,/APARTMENTS &amp; VILLAS/);
 run("data.propertyId='al-sadd';data.propertyMenuOpen=false;render()");
});
test('Clicking property selector opens and closes dropdown; delete mode resets on close',()=>{
 run("data.page='dashboard';data.propertyMenuOpen=false;data.deletePropertyMode=false;render()");
 const trigger=()=>el('app').handlers.click({target:{closest(){return {dataset:{a:'toggle-property-menu',v:''}}}}});
 trigger();assert.equal(run('data.propertyMenuOpen'),true);
 assert.match(el('app').innerHTML,/APARTMENTS &amp; VILLAS/);
 run('data.deletePropertyMode=true');trigger();
 assert.equal(run('data.propertyMenuOpen'),false);
 assert.equal(run('data.deletePropertyMode'),false);
 assert.doesNotMatch(el('app').innerHTML,/data-a="delete-property"/);
});
test('Property address form displays new modal and prefilled edit values',()=>{
 run("openPropertyForm('al-sadd')");
 assert.match(el('app').innerHTML,/aria-modal="true"/);
 assert.match(el('app').innerHTML,/Edit Property/);
 run("closePropertyForm();openPropertyForm()");
 assert.match(el('app').innerHTML,/Add Property/);
 assert.match(el('app').innerHTML,/Numbers only/);
 run("closePropertyForm()");
});
test('Numeric-only validation sanitizes invalid Street/Zone characters',()=>{
 run("openPropertyForm()");
 const street=el('property-street');street.value='40x2';
 el('app').handlers.input({target:street});
 assert.equal(street.value,'402');
 assert.match(el('property-street-error').textContent,/Numbers only/);
 const zone=el('property-zone');zone.value='5e+6';el('app').handlers.input({target:zone});
 assert.equal(zone.value,'56');
 run("closePropertyForm()");
});
test('Adding and editing property persist ID and associated address changes',()=>{
 run("openPropertyForm()");
 Object.assign(el('property-type'),{value:'Villa'});
 Object.assign(el('property-name'),{value:'Ain Khaled Test Villa'});
 Object.assign(el('property-building'),{value:'12A'});
 Object.assign(el('property-street'),{value:'432'});
 Object.assign(el('property-zone'),{value:'55'});
 el('app').handlers.submit({target:{id:'property-form'},preventDefault(){}});
 const prop=run('data.properties.find(p=>p.name===\"Ain Khaled Test Villa\")');
 assert.ok(prop);assert.equal(prop.building,'12A');assert.equal(prop.street,'432');
 assert.equal(run('data.propertyId'),prop.id);
 ctx.propertyTestId=prop.id;
 run('openPropertyForm(propertyTestId)');
 assert.match(el('app').innerHTML,/value="Ain Khaled Test Villa"/);
 Object.assign(el('property-type'),{value:'Villa'});
 Object.assign(el('property-name'),{value:'Updated Villa Name'});
 Object.assign(el('property-building'),{value:'77'});
 Object.assign(el('property-street'),{value:'999'});
 Object.assign(el('property-zone'),{value:'22'});
 el('app').handlers.submit({target:{id:'property-form'},preventDefault(){}});
 assert.equal(run('data.properties.find(p=>p.id===propertyTestId).name'),'Updated Villa Name');
 assert.equal(run('data.properties.find(p=>p.id===propertyTestId).street'),'999');
 assert.equal(run('data.propertyId'),prop.id);
 assert.match(storage.get('moveproof-qatar-prototype-v1'),/Updated Villa Name/);
});
test('Property deletion requires confirmation and remains deleted after persistence',()=>{
 const pid=ctx.propertyTestId;
 run('requestPropertyDeletion(propertyTestId)');
 assert.equal(el('confirm-dialog').open,true);
 assert.match(el('confirm-title').textContent,/Delete Property/);
 el('confirm-cancel').handlers.click();
 assert.ok(run('data.properties.some(p=>p.id===propertyTestId)'));
 run('requestPropertyDeletion(propertyTestId)');
 el('confirm-accept').handlers.click();
 assert.equal(run('data.properties.some(p=>p.id===propertyTestId)'),false);
 assert.doesNotMatch(storage.get('moveproof-qatar-prototype-v1'),/Updated Villa Name/);
 delete ctx.propertyTestId;
});
test('The final property can be deleted and the dashboard shows an empty state',()=>{
 const snapshot={properties:run('data.properties'),propertyId:run('data.propertyId'),recordsProperty:run('data.recordsProperty'),drafts:run('data.drafts'),draft:run('data.draft'),records:run('data.records')};
 try{
  run("data.properties=[{id:'only-property',name:'Only Apartment',type:'Apartment',building:'10',street:'20',zone:'30'}];data.propertyId='only-property';data.recordsProperty='only-property';data.drafts=[];data.draft=null;data.records=[];data.propertyMenuOpen=true;data.deletePropertyMode=true;persist();nav('dashboard')");
  run("requestPropertyDeletion('only-property')");
  assert.equal(el('confirm-dialog').open,true);
  el('confirm-accept').handlers.click();
  assert.equal(run('data.properties.length'),0);
  assert.equal(run('data.propertyId'),null);
  assert.equal(run('data.recordsProperty'),null);
  assert.match(el('app').innerHTML,/No available apartments/);
  run("data.propertyMenuOpen=true;render()");
  assert.match(el('app').innerHTML,/Add an apartment or villa to get started/);
  assert.match(el('app').innerHTML,/data-a="add-property"/);
  assert.doesNotMatch(el('app').innerHTML,/data-a="toggle-delete-property-mode"/);
  const storedEmpty=JSON.parse(storage.get('moveproof-qatar-prototype-v1'));
  assert.equal(storedEmpty.properties.length,0);
  assert.equal(storedEmpty.propertyId,null);
  run("data.type='move-in';startNew()");
  assert.equal(run('data.draft'),null);
  assert.equal(run('data.page'),'dashboard');
  // Adding a new apartment recovers the normal property workflow.
  run("data.properties.push({id:'new-after-empty',name:'New Apartment',type:'Apartment',building:'1',street:'2',zone:'3'});data.propertyId='new-after-empty';persist();render()");
  assert.match(el('app').innerHTML,/New Apartment/);
 }finally{
  ctx.propertyRestore=snapshot;
  run("data.properties=propertyRestore.properties;data.propertyId=propertyRestore.propertyId;data.recordsProperty=propertyRestore.recordsProperty;data.drafts=propertyRestore.drafts;data.draft=propertyRestore.draft;data.records=propertyRestore.records;data.deletePropertyMode=false;data.propertyMenuOpen=false;persist();nav('dashboard')");
  delete ctx.propertyRestore;
 }
});
test('An intentionally empty saved property list does not trigger default sample apartments',()=>{
 const android=fs.readFileSync(path.join(__dirname,'app/src/main/assets/app.js'),'utf8');
 const ios=fs.readFileSync(path.join(__dirname,'docs/app.js'),'utf8');
 for(const js of [android,ios]){
  assert.match(js,/Array\.isArray\(stored\?\.properties\)\?stored\.properties\.filter/);
  assert.doesNotMatch(js,/stored\.properties\.some\(p=>p&&p\.id\)\?stored\.properties/);
 }
});
test('Property with saved inspection evidence cannot be deleted',()=>{
 run("data.records.push({id:'property-evidence-guard',propertyId:'west-bay',type:'move-in',items:[{key:'Bedroom::Door',condition:'Good'}]});");
 run("requestPropertyDeletion('west-bay')");
 assert.equal(el('confirm-dialog').open,false);
 assert.ok(run("data.properties.some(p=>p.id==='west-bay')"));
 run("data.records=data.records.filter(r=>r.id!=='property-evidence-guard')");
});
test('Full-photo viewer and uncropped records are wired',()=>{
 const html=fs.readFileSync(path.join(__dirname,'app/src/main/assets/index.html'),'utf8');
 const css=fs.readFileSync(path.join(__dirname,'app/src/main/assets/styles.css'),'utf8');
 assert.match(html,/id="photo-dialog"/);
 assert.match(css,/\.record-preview img\{height:100%;width:100%;object-fit:contain\}/);
});
test('New inspection creates draft',()=>{run("data.drafts=[];data.draft=null;data.type='move-in';startNew()");assert.equal(run('data.page'),'rooms');assert.equal(run('data.draft.selected.length'),0);assert.equal(run('data.openedRoom'),'');assert.equal(run('data.drafts.length'),1)});
test('Starting another inspection preserves previous draft',()=>{
 const firstId=run('data.draft.id');
 run("data.type='move-out';startNew()");
 assert.equal(run('data.drafts.length'),2);
 assert.ok(run('data.draft.id')!==firstId);
 assert.ok(run('data.drafts').some(d=>d.id===firstId));
});
test('Drafts page lists two resumable and individually deletable drafts',()=>{
 run("nav('drafts')");const html=el('app').innerHTML;
 assert.equal((html.match(/data-a="resume-draft"/g)||[]).length,2);
 assert.equal((html.match(/data-a="delete-draft"/g)||[]).length,2);
});
test('Resuming first draft does not remove second',()=>{
 const first=run('data.drafts[0].id');
 run(`resumeDraft('${first}')`);
 assert.equal(run('data.draft.id'),first);
 assert.equal(run('data.drafts.length'),2);
});
test('Draft deletion requires explicit in-app confirmation, with Cancel as the default',()=>{
 const second=run('data.drafts[1].id');
 run(`deleteDraft('${second}')`);
 assert.equal(el('confirm-dialog').open,true);
 assert.match(el('confirm-description').textContent,/cannot be undone/);
 assert.equal(run('data.drafts.length'),2);
 el('confirm-cancel').handlers.click();
 assert.equal(el('confirm-dialog').open,false);
 assert.equal(run('data.drafts.length'),2);
 run(`deleteDraft('${second}')`);
 el('confirm-accept').handlers.click();
 assert.equal(run('data.drafts.length'),1);
 assert.notEqual(run('data.drafts[0].id'),second);
});
test('Dashboard simplifies heading and provides Learn More',()=>{
 run("nav('dashboard')");const html=el('app').innerHTML;
 assert.match(html,/Your inspection workspace/);
 assert.match(html,/data-a="learn-more"/);
 assert.doesNotMatch(html,/Protect the details that matter|PROPERTY CONDITION LOG/);
});
test('Learn More explains operation and local storage',()=>{run("nav('learn-more')");assert.match(el('app').innerHTML,/Inspect rooms and items/);assert.match(el('app').innerHTML,/does not provide cloud backup/)});

test('Condition required for finishing',()=>assert.equal(run('checkDraft().canFinish'),false));
test('Condition description field remains after editing',()=>{run("data.draft.selected=['Bedroom::Wardrobe'];data.selectedKey='Bedroom::Wardrobe';data.draft.details['Bedroom::Wardrobe']={condition:'',description:'Loose door',notes:'',photo:null};nav('condition')");assert.match(el('app').innerHTML,/Loose door/)});
test('Damaged without photo is blocked',()=>{run("data.selectedKey='Bedroom::Wardrobe';detail().condition='Damaged';detail().photo=null;detail().ack=false;");assert.equal(run('checkDraft().missing.length'),1);assert.equal(run('checkDraft().canFinish'),false)});
test('Missing photo acknowledgment unblocks',()=>{run("ack('Bedroom::Wardrobe')");assert.equal(run('checkDraft().canFinish'),true);assert.equal(run('data.draft.details["Bedroom::Wardrobe"].ack'),true)});
test('Filling incomplete custom item blocks',()=>{run("data.draft.selected.push('Bedroom::Mirror')");assert.equal(run('checkDraft().canFinish'),false)});
test('Completing all selected items requires acknowledgment per item',()=>{run("data.draft.details['Bedroom::Mirror']={condition:'Good',notes:'',photo:null,ack:false}");assert.equal(run('checkDraft().canFinish'),false);run("ack('Bedroom::Mirror')");assert.equal(run('checkDraft().canFinish'),true)});
test('Save draft persists to local storage',()=>{run('persist()');assert.ok(storage.has('moveproof-qatar-prototype-v1'))});
test('Finishing creates a new inspection record',()=>{const before=run('data.records.length');run('finish()');assert.equal(run('data.records.length'),before+1);assert.equal(run('data.draft'),null)});
test('Condition description is stored on a completed record',()=>{const r=run('data.records[data.records.length-1]');assert.ok(r.items.some(x=>x.description!==undefined))});
test('One genuine record does not claim a comparison',()=>{run("data.recordsProperty='al-sadd';data.recordsItem='Bedroom::Wardrobe';nav('record-detail')");assert.doesNotMatch(el('app').innerHTML,/Comparison available/);assert.match(el('app').innerHTML,/No move-out record/);assert.match(el('app').innerHTML,/No photo attached/)});
test('Unlinked legacy move-out never creates an unverified comparison',()=>{run("data.records.push({id:'real-out',propertyId:'al-sadd',type:'move-out',date:new Date().toISOString(),items:[{key:'Bedroom::Wardrobe',room:'Bedroom',name:'Wardrobe',condition:'Good',photo:null}]});nav('record-detail')");assert.doesNotMatch(el('app').innerHTML,/Comparison available/);assert.match(el('app').innerHTML,/rental periods are not confirmed/) });
test('No-record state appears',()=>{run("data.recordsItem='Bedroom::AC';nav('record-detail')");assert.match(el('app').innerHTML,/No record available/)});
test('Property-first history and item navigation are rendered separately',()=>{
 run("data.recordsProperty='al-sadd';nav('record-properties')");
 assert.match(el('app').innerHTML,/Choose a property/);
 assert.doesNotMatch(el('app').innerHTML,/id="rec-item"/);
 run("data.recordsRoom='Bedroom';nav('record-items')");
 assert.match(el('app').innerHTML,/Choose a room and item/);
 assert.match(el('app').innerHTML,/Wardrobe/);
 assert.match(el('app').innerHTML,/data-a="choose-record-item"/);
});
test('Every recorded version remains visible, not just latest',()=>{
 run("data.records.push({id:'older-in',propertyId:'al-sadd',type:'move-in',date:'2026-09-01T12:00:00Z',items:[{key:'Bedroom::Wardrobe',room:'Bedroom',name:'Wardrobe',condition:'Unsure'}]});data.recordsItem='Bedroom::Wardrobe';nav('record-detail')");
 assert.match(el('app').innerHTML,/01 Sept 2026/);
 assert.match(el('app').innerHTML,/Unsure/);
 assert.match(el('app').innerHTML,/rental periods are not confirmed/);
});
// Regression tests: Previous Records must contain only completed, recorded evidence.
function withHistory(records, fn){
 const existing=run('data.records');
 ctx.historyFixture=records;
 try{run('data.records=historyFixture');fn()}
 finally{ctx.historyFixture=existing;run('data.records=historyFixture');delete ctx.historyFixture}
}
const makeRecord=(id,propertyId,items,type='move-in')=>({id,propertyId,type,date:'2026-11-01T12:00:00Z',demo:false,items});
const makeItem=(key,condition='Good')=>({key,condition,photo:null,description:'Test condition'});

test('Last inspection lists only selected-property evidence with latest record first',()=>withHistory([
 {...makeRecord('old', 'al-sadd',[makeItem('Bedroom::Door')]),date:'2026-11-01T12:00:00Z'},
 {...makeRecord('foreign','west-bay',[makeItem('Kitchen::Wall')]),date:'2026-12-03T23:00:00Z'},
 {...makeRecord('latest','al-sadd',[makeItem('Bedroom::Wardrobe'),makeItem('Bathroom::Sink')],'move-out'),date:'2026-12-02T15:00:00Z'},
 {...makeRecord('middle','al-sadd',[makeItem('Bedroom::Door')]),date:'2026-11-14T12:00:00Z'}
],()=>{
 run("data.propertyId='al-sadd';data.recordsProperty='al-sadd';nav('dashboard')");
 assert.equal(run("lastRecord().id"),'latest');
 run("nav('last-inspections')");
 const html=el('app').innerHTML;
 assert.equal((html.match(/data-a="choose-last-inspection"/g)||[]).length,3);
 assert.ok(html.indexOf('data-v="latest"')<html.indexOf('data-v="middle"'));
 assert.ok(html.indexOf('data-v="middle"')<html.indexOf('data-v="old"'));
 assert.doesNotMatch(html,/data-v="foreign"/);
 assert.match(html,/02 Dec 2026/);
 assert.match(html,/14 Nov 2026/);
 assert.match(html,/01 Nov 2026/);
 assert.match(html,/recent-inspection-date/);
 assert.equal((html.match(/class="recent-inspection-latest">Latest<\/span>/g)||[]).length,1);
 assert.ok(html.indexOf('<time class="recent-inspection-date"') < html.indexOf('<span class="recent-inspection-latest">Latest</span>'));
 assert.doesNotMatch(html,/inspection · Latest/);
}));
test('Latest badge appears under date and uses white text on green on both platforms',()=>{
 for(const p of ['docs/app.js','app/src/main/assets/app.js']){
  const js=fs.readFileSync(path.join(__dirname,p),'utf8');
  assert.ok(js.includes('recent-inspection-meta'));
  assert.ok(js.includes('recent-inspection-latest'));
  assert.ok(!js.includes("inspection${i===0?' · Latest':''}"));
 }
 for(const p of ['docs/styles.css','app/src/main/assets/styles.css']){
  const css=fs.readFileSync(path.join(__dirname,p),'utf8');
  assert.match(css,/\.recent-inspection-meta\{display:flex;flex:none;flex-direction:column;align-items:flex-end/);
  assert.match(css,/\.recent-inspection-latest\{[^}]*background:#166534;color:#fff/);
 }
});
test('Last inspection opens the exact inspection and all its saved items, not another property',()=>withHistory([
 {...makeRecord('selected','al-sadd',[makeItem('Bedroom::Wardrobe'),makeItem('Bathroom::Sink')],'move-in'),date:'2026-12-03T10:01:00Z'},
 {...makeRecord('other','west-bay',[makeItem('Living Room::Sofa')],'move-in'),date:'2026-12-03T10:02:00Z'}
],()=>{
 run("data.propertyId='al-sadd';nav('dashboard')");
 el('app').handlers.click({target:{closest(){return {dataset:{a:'last'}}}}});
 assert.equal(run('data.page'),'last-inspections');
 assert.equal(run('data.recordsProperty'),'al-sadd');
 el('app').handlers.click({target:{closest(){return {dataset:{a:'choose-last-inspection',v:'selected'}}}}});
 assert.equal(run('data.page'),'last-inspection-record');
 assert.equal(run('data.lastInspectionId'),'selected');
 const html=el('app').innerHTML;
 assert.match(html,/Bedroom/);
 assert.match(html,/Wardrobe/);
 assert.match(html,/Bathroom/);
 assert.match(html,/Sink/);
 assert.doesNotMatch(html,/Sofa/);
 assert.match(html,/03 Dec 2026/);
 assert.match(html,/data-v="last-inspections"/);
 assert.match(html,/data-a="delete-record"/);
 assert.equal(run('leftEdgeBackDestination()'),'last-inspections');
 run("nav('last-inspections')");
 assert.equal(run('data.page'),'last-inspections');
}));
test('Saved inspection room accordions group records with icons and independent native toggles',()=>withHistory([
 {...makeRecord('rooms-ui','al-sadd',[
   makeItem('Bathroom::Wall'),makeItem('Bathroom::Flooring'),
   makeItem('Bedroom::Wardrobe'),makeItem('gaming::pc')
 ]),date:'2026-12-03T12:00:00Z'}
],()=>{
 run("data.recordsProperty='al-sadd';data.lastInspectionId='rooms-ui';nav('last-inspection-record')");
 const html=el('app').innerHTML;
 assert.equal((html.match(/<details class="room-card history-room inspection-record-room">/g)||[]).length,3);
 assert.equal((html.match(/<summary class="room-head inspection-record-room-toggle">/g)||[]).length,3);
 assert.equal((html.match(/class="inspection-record-chevron"/g)||[]).length,3);
 assert.doesNotMatch(html,/<details class="room-card history-room inspection-record-room" open/);
 const bathroom=html.slice(html.indexOf('<summary class="room-head inspection-record-room-toggle">'));
 assert.match(bathroom,/<strong>Bathroom<\/strong><small>2 recorded items<\/small>/);
 assert.match(html,/<strong>Bedroom<\/strong><small>1 recorded item<\/small>/);
 assert.match(html,/<strong>gaming<\/strong><small>1 recorded item<\/small>/);
 assert.match(html,/<h4 class="inspection-item-heading">Flooring<\/h4>/);
 assert.match(html,/<h4 class="inspection-item-heading">pc<\/h4>/);
 assert.match(html,/data-a="last-to-previous-records"/);
 assert.match(html,/data-v="last-inspections"/);
}));
test('Room accordion styling and icon mapping match on web and Android without extra screens',()=>{
 for(const p of ['docs/app.js','app/src/main/assets/app.js']){
  const source=fs.readFileSync(path.join(__dirname,p),'utf8');
  assert.match(source,/roomInfo\?\.icon\|\|'folder'/);
  assert.match(source,/<details class="room-card history-room inspection-record-room">/);
  assert.match(source,/class="inspection-record-room-body"/);
  assert.match(source,/<\/div><\/details>/);
 }
 for(const p of ['docs/styles.css','app/src/main/assets/styles.css']){
  const css=fs.readFileSync(path.join(__dirname,p),'utf8');
  assert.match(css,/\.inspection-record-room\[open\] \.inspection-record-chevron\{transform:rotate\(180deg\)\}/);
  assert.match(css,/\.inspection-record-room-toggle:focus-visible/);
  assert.match(css,/\.inspection-record-room-body\{[^}]*border-top:/);
 }
});
test('Selected inspection links directly to Previous Records for the same property',()=>withHistory([
 {...makeRecord('chosen','al-sadd',[makeItem('Bedroom::Wardrobe'),makeItem('Bathroom::Sink')]),date:'2026-12-03T12:00:00Z'},
 {...makeRecord('other-property','west-bay',[makeItem('Living Room::Wall')]),date:'2026-12-03T13:00:00Z'}
],()=>{
 run("data.propertyId='al-sadd';data.recordsProperty='al-sadd';data.lastInspectionId='chosen';nav('last-inspection-record')");
 const page=el('app').innerHTML;
 assert.ok(page.includes('data-a="nav" data-v="last-inspections"'));
 assert.ok(page.includes('data-a="last-to-previous-records"'));
 assert.ok(page.indexOf('Back to saved inspections')<page.indexOf('View in Previous Records'));
 el('app').handlers.click({target:{closest(){return {dataset:{a:'last-to-previous-records'}}}}});
 assert.equal(run('data.page'),'record-items');
 assert.equal(run('data.recordsProperty'),'al-sadd');
 assert.equal(run('data.recordsItem'),'Bedroom::Wardrobe');
 assert.equal(run('data.recordsRoom'),'');
 assert.match(el('app').innerHTML,/Choose a room and item/);
 assert.match(el('app').innerHTML,/Al Sadd Apartment/);
 assert.doesNotMatch(el('app').innerHTML,/West Bay Apartment/);
}));
test('Previous Records shortcut is unavailable for deleted inspections and implemented on both platforms',()=>{
 for(const p of ['docs/app.js','app/src/main/assets/app.js']){
  const source=fs.readFileSync(path.join(__dirname,p),'utf8');
  assert.match(source,/data-a="last-to-previous-records"/);
  assert.match(source,/case 'last-to-previous-records':/);
 }
 withHistory([],()=>{
  run("data.recordsProperty='al-sadd';data.lastInspectionId='deleted';nav('last-inspection-record')");
  assert.doesNotMatch(el('app').innerHTML,/data-a="last-to-previous-records"/);
 });
});
test('Last inspection supports more than ten chronological entries and empty selected property',()=>withHistory([
 ...Array.from({length:11},(_,i)=>({...makeRecord('al-'+i,'al-sadd',[makeItem('Bedroom::Wall')]),date:new Date(Date.UTC(2026,10,i+1)).toISOString()})),
 makeRecord('foreign','west-bay',[makeItem('Living Room::Wall')])
],()=>{
 run("data.recordsProperty='al-sadd';nav('last-inspections')");
 let html=el('app').innerHTML;
 assert.equal((html.match(/data-a="choose-last-inspection"/g)||[]).length,11);
 assert.ok(html.indexOf('data-v="al-10"')<html.indexOf('data-v="al-0"'));
 run("data.recordsProperty='west-bay';nav('last-inspections')");
 html=el('app').innerHTML;
 assert.equal((html.match(/data-a="choose-last-inspection"/g)||[]).length,1);
 run("data.recordsProperty='tester-villa';nav('last-inspections')");
 html=el('app').innerHTML;
 assert.match(html,/No saved inspections for this property/);
 assert.equal((html.match(/data-a="choose-last-inspection"/g)||[]).length,0);
}));
test('Web and Android latest inspection flows match while Previous records stays unchanged',()=>{
 const android=fs.readFileSync(path.join(__dirname,'app/src/main/assets/app.js'),'utf8');
 const web=fs.readFileSync(path.join(__dirname,'docs/app.js'),'utf8');
 for(const js of [android,web]){
  assert.match(js,/function recentInspectionsForProperty\(/);
  assert.match(js,/function lastInspectionsPage\(/);
  assert.match(js,/function lastInspectionRecordPage\(/);
  assert.match(js,/case 'choose-last-inspection':/);
  assert.match(js,/'last-inspections':'dashboard','last-inspection-record':'last-inspections'/);
  assert.match(js,/data-a="choose-record-property"/);
 }
 assert.match(web,/lastInspectionId:data.lastInspectionId/);
 assert.match(web,/data.lastInspectionId=route.lastInspectionId\|\|null/);
});
test('Previous Records list has no bulk delete while property history has a delete control',()=>withHistory([
 makeRecord('history-1','al-sadd',[makeItem('Bedroom::Wardrobe')])
],()=>{
 run("nav('record-properties')");
 assert.doesNotMatch(el('app').innerHTML,/data-a="toggle-inspection-delete"/);
 run("data.recordsProperty='al-sadd';nav('record-items')");
 assert.match(el('app').innerHTML,/data-a="toggle-inspection-delete"/);
 assert.doesNotMatch(el('app').innerHTML,/data-a="delete-inspection"/);
}));
test('One inspection offers direct confirmation, Cancel protects the record',()=>withHistory([
 makeRecord('one-only','al-sadd',[makeItem('Bedroom::Wardrobe')])
],()=>{
 run("data.recordsProperty='al-sadd';nav('record-items')");
 run("requestInspectionDeletion('one-only')");
 assert.equal(el('confirm-dialog').open,true);
 assert.match(el('confirm-title').textContent,/Delete this inspection/);
 assert.match(el('confirm-description').textContent,/Are you sure/);
 assert.match(el('confirm-description').textContent,/all 1 recorded item/);
 el('confirm-cancel').handlers.click();
 assert.equal(run("data.records.filter(r=>r.id==='one-only').length"),1);
}));
test('Deleting one chosen inspection preserves other inspection records and local persistence',()=>withHistory([
 makeRecord('chosen','al-sadd',[makeItem('Bedroom::Wardrobe')]),
 makeRecord('retained','al-sadd',[makeItem('Bedroom::Door')],'move-out'),
 makeRecord('neighbor','west-bay',[makeItem('Living Room::Wall')])
],()=>{
 run("data.recordsProperty='al-sadd';data.recordsDeleteOpen=true;nav('record-items')");
 assert.match(el('app').innerHTML,/data-a="delete-inspection" data-v="chosen"/);
 assert.match(el('app').innerHTML,/data-a="delete-inspection" data-v="retained"/);
 run("requestInspectionDeletion('chosen')");
 el('confirm-accept').handlers.click();
 assert.equal(run("data.records.some(r=>r.id==='chosen')"),false);
 assert.equal(run("data.records.some(r=>r.id==='retained')"),true);
 assert.equal(run("data.records.some(r=>r.id==='neighbor')"),true);
 assert.equal(run('data.page'),'record-items');
 assert.match(storage.get('moveproof-qatar-prototype-v1'),/retained/);
 assert.doesNotMatch(storage.get('moveproof-qatar-prototype-v1'),/"id":"chosen"/);
}));
test('Deleting the last inspection removes the property from history but not properties',()=>withHistory([
 makeRecord('last','al-sadd',[makeItem('Bedroom::Wardrobe')])
],()=>{
 run("data.recordsProperty='al-sadd';nav('record-items')");
 run("requestInspectionDeletion('last')");
 el('confirm-accept').handlers.click();
 assert.equal(run('data.page'),'record-properties');
 assert.match(el('app').innerHTML,/No saved inspections yet/);
 assert.equal(run("data.properties.some(p=>p.id==='al-sadd')"),true);
}));
test('Inspection deletion is always scoped to the opened property',()=>withHistory([
 makeRecord('foreign','west-bay',[makeItem('Bedroom::Wardrobe')])
],()=>{
 run("data.recordsProperty='al-sadd';nav('record-items')");
 run("requestInspectionDeletion('foreign')");
 assert.equal(el('confirm-dialog').open,false);
 assert.equal(run("data.records.some(r=>r.id==='foreign')"),true);
}));
test('iPhone PWA assets are versioned to bypass an old cached colour sheet',()=>{
 const html=fs.readFileSync(path.join(__dirname,'docs/index.html'),'utf8');
 const sw=fs.readFileSync(path.join(__dirname,'docs/sw.js'),'utf8');
 const init=fs.readFileSync(path.join(__dirname,'docs/pwa-init.js'),'utf8');
 assert.match(html,/styles\.css\?v=mp-20261208-stepper-item-saved-v41/);
 assert.match(html,/app\.js\?v=mp-20261208-stepper-item-saved-v41/);
 assert.match(sw,/moveproof-ios-shell-2026-12-08-v41-stepper-item-saved/);
 assert.match(html,/pwa-init\.js\?v=mp-20261203-fresh-root-v35/);
 assert.match(sw,/app\.js\?v=mp-20261208-stepper-item-saved-v41/);
 assert.match(sw,/new Request\(req,\{cache:'reload'\}\)/);
 assert.match(sw,/cache\.addAll\(fresh\)/);
 assert.match(init,/controllerchange/);
 assert.match(init,/data\.page!=='dashboard'/);
 assert.match(sw,/styles\.css\?v=mp-20261208-stepper-item-saved-v41/);
 assert.match(init,/updateViaCache:'none'/);
});

test('Previous Records shows a helpful empty state when no inspections are saved',()=>withHistory([],()=>{
 run("nav('record-properties')");const html=el('app').innerHTML;
 assert.match(html,/No saved inspections yet/);
 assert.doesNotMatch(html,/data-a="choose-record-property"|0 saved inspections/);
}));
test('Only properties with a genuinely recorded item appear in Previous Records',()=>withHistory([
 makeRecord('one','al-sadd',[makeItem('Bedroom::Wardrobe')]),
 makeRecord('unrecorded','west-bay',[]),
 makeRecord('condition-empty','tester-villa',[makeItem('Kitchen::Wall','')]),
],()=>{
 run("nav('record-properties')");const html=el('app').innerHTML;
 assert.match(html,/Al Sadd Apartment/);
 assert.doesNotMatch(html,/West Bay Apartment|Tester villa|0 saved inspections/);
 assert.equal((html.match(/data-a="choose-record-property"/g)||[]).length,1);
 assert.match(html,/1 saved inspection/);
}));
test('Only recorded rooms and items are shown, retaining expandable room controls',()=>withHistory([
 makeRecord('one','al-sadd',[makeItem('Bedroom::Wardrobe')]),
 makeRecord('two','al-sadd',[makeItem('Bedroom::Wardrobe'),makeItem('Bedroom::AC','')],'move-out'),
 makeRecord('other-property','west-bay',[makeItem('Kitchen::Countertop')]),
],()=>{
 run("data.recordsProperty='al-sadd';data.recordsRoom='';nav('record-items')");
 let html=el('app').innerHTML;
 assert.match(html,/Bedroom/);
 assert.match(html,/1 awaiting move-out/);
 assert.equal((html.match(/data-a="toggle-record-room"/g)||[]).length,1);
 assert.doesNotMatch(html,/(<strong>Kitchen<\/strong>|<strong>Living Room<\/strong>|0 items recorded)/);
 run("data.recordsRoom='Bedroom';render()");html=el('app').innerHTML;
 assert.match(html,/data-a="choose-record-item" data-v="Bedroom::Wardrobe"/);
 assert.doesNotMatch(html,/data-v="Bedroom::AC"|data-v="Bedroom::Wall"|No record yet/);
 assert.equal((html.match(/data-a="choose-record-item"/g)||[]).length,1);
 assert.match(html,/2 records/);
}));
test('Recorded custom items and custom rooms remain accessible',()=>withHistory([
 makeRecord('custom','al-sadd',[makeItem('Balcony::Railing'),makeItem('Bedroom::Custom shelf')]),
],()=>{
 run("data.recordsProperty='al-sadd';data.recordsRoom='Balcony';nav('record-items')");let html=el('app').innerHTML;
 assert.match(html,/Balcony/);
 assert.match(html,/Railing/);
 assert.doesNotMatch(html,/0 item/);
 run("data.recordsRoom='Bedroom';render()");html=el('app').innerHTML;
 assert.match(html,/Custom shelf/);
 assert.doesNotMatch(html,/Wardrobe|Bedroom::AC/);
}));
test('Direct navigation to an unrecorded property or item still gives an empty state',()=>withHistory([
 makeRecord('one','al-sadd',[makeItem('Bedroom::Wardrobe')]),
],()=>{
 run("data.recordsProperty='west-bay';nav('record-items')");assert.match(el('app').innerHTML,/No recorded items available/);
 run("data.recordsProperty='al-sadd';data.recordsItem='Bedroom::AC';nav('record-detail')");assert.match(el('app').innerHTML,/No record available/);
}));
test('Legacy single draft migrates into collection on reload',()=>{
 const existing={properties:[{id:'al-sadd',name:'Al Sadd Apartment'}],draft:{id:'legacy-draft',propertyId:'al-sadd',type:'move-in',startedAt:'2026-10-01',selected:['Bedroom::Wardrobe'],custom:[],details:{'Bedroom::Wardrobe':{condition:'Good',description:'Still intact'}}},records:[]};
 const migrationStorage=new Map([['moveproof-qatar-prototype-v1',JSON.stringify(existing)]]);
 const legacyCtx={...ctx,window:{...ctx.window},localStorage:{getItem:k=>migrationStorage.get(k)||null,setItem:(k,v)=>migrationStorage.set(k,v)}};
 legacyCtx.globalThis=legacyCtx;
 vm.runInContext(code,vm.createContext(legacyCtx));
 const persisted=JSON.parse(migrationStorage.get('moveproof-qatar-prototype-v1'));
 assert.equal(persisted.drafts.length,1);
 assert.equal(persisted.drafts[0].details['Bedroom::Wardrobe'].description,'Still intact');
});
test('Legacy 2025 demo records are removed on upgrade without deleting real inspections',()=>{
 const legacy={properties:[{id:'al-sadd',name:'Al Sadd Apartment'}],propertyId:'al-sadd',records:[
  {id:'sample-in',demo:true,propertyId:'al-sadd',type:'move-in',date:'2025-03-12',items:[]},
  {id:'sample-out',demo:true,propertyId:'al-sadd',type:'move-out',date:'2025-08-15',items:[]},
  {id:'my-real-2026',demo:false,propertyId:'al-sadd',type:'move-in',date:'2026-10-31',items:[{key:'Bedroom::Wardrobe',room:'Bedroom',name:'Wardrobe',condition:'Good',photo:null}]}
 ]};
 const migrationStorage=new Map([['moveproof-qatar-prototype-v1',JSON.stringify(legacy)]]);
 const legacyCtx={...ctx,window:{...ctx.window},localStorage:{getItem:k=>migrationStorage.get(k)||null,setItem:(k,v)=>migrationStorage.set(k,v)}};
 legacyCtx.globalThis=legacyCtx;
 const legacyVM=vm.createContext(legacyCtx);
 vm.runInContext(code,legacyVM);
 const clean=JSON.parse(migrationStorage.get('moveproof-qatar-prototype-v1'));
 assert.equal(clean.records.length,1);
 assert.equal(clean.records[0].id,'my-real-2026');
 assert.equal(vm.runInContext('data.records.length',legacyVM),1);
 assert.doesNotMatch(el('app').innerHTML,/Comparison available|2025/);
});
// Migration tests instantiate a second VM with the mock DOM. Restore the primary
// VM's modal handlers before interacting with the original app instance.
el('confirm-accept').handlers.click=()=>run('executeDeletion()');
el('confirm-cancel').handlers.click=()=>run('confirmDialog.close()');
// v0.6 regression tests: home navigation, linked move-outs, native Gallery video.
test('Every secondary screen has immediate Main Menu access',()=>{
 for(const page of ['rooms','condition','review','drafts','learn-more','record-properties','record-items','record-detail','completed']){
   if(['rooms','condition','review'].includes(page)&&!run('data.draft'))run("data.propertyId='al-sadd';data.type='move-in';startNew()");
   if(['condition','review'].includes(page))run("data.draft.selected=['Bedroom::Wardrobe'];data.selectedKey='Bedroom::Wardrobe'");
   run(`data.page='${page}';render()`);
   assert.match(el('app').innerHTML,/aria-label="Go directly to main menu"/,`Home not available on ${page}`);
 }
});
test('Finishing an inspection opens a success screen with direct home',()=>{
 run("data.drafts=[];data.draft=null;data.propertyId='west-bay';data.type='move-in';startNew();data.draft.selected=['Bedroom::Wardrobe'];data.selectedKey='Bedroom::Wardrobe';detail().condition='Good';ack('Bedroom::Wardrobe');finish()");
 assert.equal(run('data.page'),'completed');
 assert.match(el('app').innerHTML,/Inspection saved successfully/);
 assert.match(el('app').innerHTML,/Return to Main Menu/);
 assert.match(el('app').innerHTML,/View saved inspection/);
});
test('Leaving an unfinished inspection via Home preserves the draft',()=>{
 run("data.drafts=[];data.draft=null;data.propertyId='al-sadd';data.type='move-in';startNew();data.draft.selected=['Bedroom::Wardrobe'];data.selectedKey='Bedroom::Wardrobe';detail().condition='Good';nav('dashboard')");
 assert.equal(run('data.drafts.length'),1);
 assert.equal(run('data.draft.details["Bedroom::Wardrobe"].condition'),'Good');
 assert.ok(JSON.parse(storage.get('moveproof-qatar-prototype-v1')).drafts.length===1);
});
test('Move-out progress uses latest move-in and does not count unrelated older move-outs',()=>withHistory([
 {...makeRecord('old-in','al-sadd',[makeItem('Bedroom::Wardrobe')]),date:'2026-01-01T12:00:00Z',rentalPeriodId:'old-period'},
 {...makeRecord('old-out','al-sadd',[makeItem('Bedroom::Wardrobe')],'move-out'),date:'2026-02-01T12:00:00Z',rentalPeriodId:'old-period'},
 {...makeRecord('new-in','al-sadd',[makeItem('Bedroom::Wardrobe'),makeItem('Kitchen::Countertop')]),date:'2026-11-01T12:00:00Z',rentalPeriodId:'new-period'},
],()=>{
 assert.equal(run("moveOutState('al-sadd').missing.length"),2);
 run("data.recordsProperty='al-sadd';nav('record-items')");
 assert.match(el('app').innerHTML,/0\/2/);
 assert.match(el('app').innerHTML,/Document remaining 2 items/);
}));
test('Move-out batch preselects outstanding baseline items including custom items',()=>withHistory([
 {...makeRecord('new-in','al-sadd',[makeItem('Bedroom::Wardrobe'),makeItem('Balcony::Railing')]),rentalPeriodId:'batch-period'},
],()=>{
 run("startMoveOutFromHistory('al-sadd',moveOutState('al-sadd').missing)");
 assert.equal(run('data.page'),'rooms');
 assert.equal(run('data.type'),'move-out');
 assert.equal(run('data.draft.rentalPeriodId'),'batch-period');
 assert.equal(run('data.draft.selected.length'),2);
 assert.ok(run("data.draft.custom.some(it=>it.room==='Balcony'&&it.name==='Railing')"));
 assert.match(el('app').innerHTML,/Balcony/);
}));
test('Single-item move-out opens condition screen with original reference',()=>withHistory([
 {...makeRecord('new-in','al-sadd',[makeItem('Bedroom::Wardrobe','Damaged')]),rentalPeriodId:'one-period'},
],()=>{
 run("data.drafts=[];data.draft=null;startMoveOutFromHistory('al-sadd',['Bedroom::Wardrobe'])");
 assert.equal(run('data.page'),'condition');
 assert.match(el('app').innerHTML,/Recorded at move-in/);
 assert.match(el('app').innerHTML,/Test condition/);
 assert.equal(run('data.draft.type'),'move-out');
}));
test('Finishing linked move-out updates the checklist and comparison state',()=>withHistory([
 {...makeRecord('baseline','al-sadd',[makeItem('Bedroom::Wardrobe'),makeItem('Kitchen::Countertop')]),rentalPeriodId:'lease-123'},
],()=>{
 run("data.drafts=[];data.draft=null;startMoveOutFromHistory('al-sadd',['Bedroom::Wardrobe']);detail().condition='Good';ack('Bedroom::Wardrobe');finish()");
 assert.equal(run("moveOutState('al-sadd').done.length"),1);
 assert.equal(run("moveOutState('al-sadd').missing.length"),1);
 assert.equal(run('data.page'),'completed');
 run("data.recordsProperty='al-sadd';data.recordsItem='Bedroom::Wardrobe';nav('record-detail')");
 assert.match(el('app').innerHTML,/Comparison available/);
 assert.doesNotMatch(el('app').innerHTML,/Record move-out condition/);
}));
test('Video evidence attaches as Gallery URI and does not insert video bytes into local storage',()=>{
 run("data.drafts=[];data.draft=null;data.propertyId='al-sadd';data.type='move-in';startNew();data.draft.selected=[\'Bedroom::Wardrobe\'];data.selectedKey=\'Bedroom::Wardrobe\'");
 run("nav(\'condition\')");
 const draftId=run('data.draft.id');const item='Bedroom::Wardrobe';
 run(`window.moveProofVideoSaved('${draftId}','${item}','content://media/external/video/media/12345')`);
 assert.equal(run('data.draft.details["Bedroom::Wardrobe"].videoUri'),'content://media/external/video/media/12345');
 assert.match(el('app').innerHTML,/Play video/);
 assert.ok(storage.get('moveproof-qatar-prototype-v1').includes('content://media/'));
});
test('Damaged item with saved video counts as visual evidence',()=>{
 run("data.selectedKey='Bedroom::Wardrobe';detail().condition='Damaged';detail().photo=null;detail().videoUri='content://media/external/video/media/123';detail().ack=false");
 assert.equal(run('checkDraft().canFinish'),true);
});
test('A damaged item with video does not show missing-photo warnings during review',()=>{
 run("data.drafts=[];data.draft=null;data.propertyId='al-sadd';data.type='move-in';startNew();data.draft.selected=['Bedroom::Wardrobe'];data.selectedKey='Bedroom::Wardrobe';detail().condition='Damaged';detail().photo=null;detail().videoUri='content://media/external/video/media/120';detail().ack=false;data.openedRoom='Bedroom';nav('review')");
 assert.equal(run('checkDraft().canFinish'),true);
 assert.match(el('app').innerHTML,/Review complete/);
 assert.doesNotMatch(el('app').innerHTML,/Missing visual evidence.*no photo or video/);
});
test('Record Video sends the draft and item identifiers to native Android',()=>{
 run("data.drafts=[];data.draft=null;data.propertyId='al-sadd';data.type='move-in';startNew();data.draft.selected=[\'Bedroom::Wardrobe\'];data.selectedKey=\'Bedroom::Wardrobe\'");
 const calls=[];ctx.window.MoveProofVideo={recordVideo:(draftId,key,autoStart)=>calls.push({draftId,key,autoStart}),openVideo:()=>{}};
 run('launchNativeVideo()');
 assert.equal(calls.length,1);
 assert.equal(calls[0].draftId,run('data.draft.id'));
 assert.equal(calls[0].key,'Bedroom::Wardrobe');
 assert.equal(calls[0].autoStart,false);
 delete ctx.window.MoveProofVideo;
});
test('Long press initiates in-app recorder with immediate recording',()=>{
 const calls=[];ctx.window.MoveProofVideo={recordVideo:(draftId,key,autoStart)=>calls.push({draftId,key,autoStart})};
 run("data.drafts=[];data.draft=null;startNew();data.draft.selected=[\'Bedroom::Wardrobe\'];data.selectedKey=\'Bedroom::Wardrobe\';launchNativeVideo(true)");
 assert.equal(calls.length,1);
 assert.equal(calls[0].autoStart,true);
 delete ctx.window.MoveProofVideo;
});
test('Unlinking video keeps the original Gallery file untouched',()=>{
 run("data.selectedKey='Bedroom::Wardrobe';nav('condition');detail().videoUri='content://media/external/video/media/555'");
 const bridge={openVideo:()=>{throw Error('Should not delete a video')},recordVideo:()=>{}};
 ctx.window.MoveProofVideo=bridge;
 run("detail().videoUri=null;persist();render()");
 assert.equal(run('detail().videoUri'),null);
 assert.match(el('app').innerHTML,/Record video/);
 delete ctx.window.MoveProofVideo;
});
test('Saved-record card shows a delete button scoped to its own item',()=>withHistory([
 makeRecord('group-in','al-sadd',[makeItem('Bedroom::Wardrobe'),makeItem('Bedroom::AC')]),
],()=>{
 run("data.recordsProperty='al-sadd';data.recordsItem='Bedroom::Wardrobe';nav('record-detail')");
 assert.match(el('app').innerHTML,/data-a="delete-record" data-v="group-in" data-k="Bedroom::Wardrobe"/);
 assert.match(el('app').innerHTML,/Delete this move-in record/);
}));
test('Record deletion prompts and Cancel leaves every saved item untouched',()=>withHistory([
 makeRecord('group-in','al-sadd',[makeItem('Bedroom::Wardrobe'),makeItem('Bedroom::AC')]),
],()=>{
 run("data.recordsProperty='al-sadd';data.recordsItem='Bedroom::Wardrobe';nav('record-detail')");
 run("deleteRecord('group-in','Bedroom::Wardrobe')");
 assert.equal(el('confirm-dialog').open,true);
 assert.match(el('confirm-description').textContent,/Other items in the inspection will remain/);
 assert.equal(run('data.records[0].items.length'),2);
 el('confirm-cancel').handlers.click();
 assert.equal(el('confirm-dialog').open,false);
 assert.equal(run('data.records[0].items.length'),2);
}));
test('Confirmed record deletion removes only chosen entry and keeps others',()=>withHistory([
 makeRecord('group-in','al-sadd',[makeItem('Bedroom::Wardrobe'),makeItem('Bedroom::AC')]),
],()=>{
 run("data.recordsProperty='al-sadd';data.recordsItem='Bedroom::Wardrobe';nav('record-detail')");
 run("deleteRecord('group-in','Bedroom::Wardrobe')");
 el('confirm-accept').handlers.click();
 assert.equal(run('data.records.length'),1);
 assert.equal(run('data.records[0].items.length'),1);
 assert.equal(run("data.records[0].items[0].key"),'Bedroom::AC');
 assert.equal(run('data.page'),'record-items');
 assert.match(storage.get('moveproof-qatar-prototype-v1'),/Bedroom::AC/);
}));
test('Confirmed deletion of final recorded item removes empty inspection and its listing',()=>withHistory([
 makeRecord('only-in','al-sadd',[makeItem('Bedroom::Wardrobe')]),
],()=>{
 run("data.recordsProperty='al-sadd';data.recordsItem='Bedroom::Wardrobe';nav('record-detail')");
 run("deleteRecord('only-in','Bedroom::Wardrobe')");
 el('confirm-accept').handlers.click();
 assert.equal(run('data.records.length'),0);
 run("nav('record-properties')");
 assert.match(el('app').innerHTML,/No saved inspections yet/);
}));
test('Both delete types use a confirmation dialog rather than JS confirm()',()=>{
 const html=fs.readFileSync(path.join(__dirname,'app/src/main/assets/index.html'),'utf8');
 assert.match(html,/id="confirm-dialog"/);
 assert.match(html,/id="confirm-cancel"/);
 assert.match(html,/id="confirm-accept"/);
 assert.doesNotMatch(code,/\bif\(!confirm\(/);
});
test('Video recording is first-party CameraX, saving MP4 to phone Gallery',()=>{
 const java=fs.readFileSync(path.join(__dirname,'app/src/main/java/qa/moveproof/inspection/MainActivity.java'),'utf8');
 const recorder=fs.readFileSync(path.join(__dirname,'app/src/main/java/qa/moveproof/inspection/VideoCaptureActivity.java'),'utf8');
 const manifest=fs.readFileSync(path.join(__dirname,'app/src/main/AndroidManifest.xml'),'utf8');
 const html=fs.readFileSync(path.join(__dirname,'app/src/main/assets/index.html'),'utf8');
 const gradle=fs.readFileSync(path.join(__dirname,'app/build.gradle'),'utf8');
 assert.match(java,/new Intent\(this, VideoCaptureActivity\.class\)/);
 assert.doesNotMatch(java,/MediaStore\.ACTION_VIDEO_CAPTURE/);
 assert.match(recorder,/VideoCapture\.withOutput\(recorder\)/);
 assert.match(recorder,/MediaStoreOutputOptions\.Builder/);
 assert.match(recorder,/Environment\.DIRECTORY_MOVIES \+ "\/MoveProof Qatar"/);
 assert.match(recorder,/\.setDurationLimitMillis\(30_000\)/);
 assert.match(manifest,/android:name="\.VideoCaptureActivity" android:exported="false"/);
 assert.match(gradle,/androidx\.camera:camera-video/);
 assert.match(java,/@JavascriptInterface/);
 assert.match(html,/Hold to start video/);
 assert.match(html,/id="camera-shutter"/);
});
test('Uppercase UI labels no longer use excessive letter spacing',()=>{
 const css=fs.readFileSync(path.join(__dirname,'app/src/main/assets/styles.css'),'utf8');
 assert.doesNotMatch(css,/letter-spacing:1\.[3-9]px|letter-spacing:2px/);
});
test('Static camera permission and gallery controls exist',()=>{const main=fs.readFileSync(path.join(__dirname,'app/src/main/java/qa/moveproof/inspection/MainActivity.java'),'utf8');assert.match(main,/RESOURCE_VIDEO_CAPTURE/);assert.match(main,/onShowFileChooser/);assert.match(main,/onRequestPermissionsResult/)});
test('Android targets API 36 with CAMERA permission',()=>{assert.match(fs.readFileSync(path.join(__dirname,'app/build.gradle'),'utf8'),/targetSdk 36/);assert.match(fs.readFileSync(path.join(__dirname,'app/src/main/AndroidManifest.xml'),'utf8'),/android\.permission\.CAMERA/)});
test('Qatar sand and maroon tokens and usage are consistent on Android and iOS',()=>{
  for(const file of ['app/src/main/assets/styles.css','docs/styles.css']){
    const css=fs.readFileSync(path.join(__dirname,file),'utf8');
    assert.match(css,/--palette-sand:#E9DDC9/);
    assert.match(css,/--palette-maroon:#8A1538/);
    for(const selector of ['.property-primary-trigger','.property-address-bar','.property-list-panel>h3','.property-row.is-selected','.property-modal h2','.secondary-btn','.quick-link .link-icon','.tab:not(.active)','.notice.neutral','.confirm-mark']){
      assert.ok(css.includes(selector),file+': missing '+selector);
    }
    assert.match(css,/\.property-address-bar\{background:var\(--palette-sand\)/);
    assert.match(css,/\.property-manager-actions \.outline-btn\{background:var\(--palette-sand\)/);
    assert.match(css,/\.action-btn\{color:#fff;background:var\(--wine\)/);
  }
});
test('Sand surfaces retain readable text contrast',()=>{
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  const lum=hex=>rgb(hex).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
  const contrast=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  for(const color of ['#8A1538','#1F2430','#434956'])assert.ok(contrast(color,'#E9DDC9')>=4.5);
});

test('All views share screenshot reference sand/maroon/white colour roles',()=>{
 for(const file of ['app/src/main/assets/styles.css','docs/styles.css']){
  const css=fs.readFileSync(path.join(__dirname,file),'utf8');
  const marker='Reference-screen colour organisation';
  assert.ok(css.includes(marker),file+' lacks screenshot colour theme');
  const theme=css.slice(css.indexOf(marker));
  for(const fragment of [
   '--wine:#8A1538','--sand:#E9DDC9','--canvas:#F8F6F4',
   '.app-frame,.app-surface,.page{background:var(--canvas)',
   '.hero-card{background:var(--sand)',
   '.property-address-bar{background:#FFFFFF',
   '.review-head{background:var(--sand)',
   '.condition-choice.selected{background:var(--sand)',
   '.photo-drop{background:#FFFFFF',
   '.history-context,.history-summary,.baseline-card,.moveout-overview,.moveout-count{background:var(--sand)',
   '.action-btn,.tab.active{background:var(--wine)',
   '.notice.neutral{background:var(--sand)',
   '.notice.error{background:#FFF5F4',
   '.notice.success{background:#EDF8F3',
   '.confirm-dialog,.property-modal{background:#FFFFFF'
  ])assert.ok(theme.includes(fragment),file+' missing '+fragment);
 }
});
test('Original Android and iPhone screen logic stays present after colour-only update',()=>{
 for(const file of ['app/src/main/assets/app.js','docs/app.js']){
  const code=fs.readFileSync(path.join(__dirname,file),'utf8');
  for(const name of ['dashboard','rooms','condition','review','draftsPage','recordsProperties','recordsItems','recordDetail','learnMore','completedPage']){
    assert.ok(code.includes('function '+name+'('),file+' missing screen '+name);
  }
 }
});

function withMoveOutScenario(records,fn){
 const previous={
  records:run('data.records'),drafts:run('data.drafts'),draft:run('data.draft'),
  propertyId:run('data.propertyId'),type:run('data.type'),page:run('data.page'),
  openedRoom:run('data.openedRoom'),selectedKey:run('data.selectedKey'),
  returnReview:run('data.returnReview'),independentOpen:run('data.moveoutIndependentOpen')
 };
 ctx.moveScenarioRecords=records;
 try{
  run("data.records=moveScenarioRecords;data.drafts=[];data.draft=null;data.propertyId='west-bay';data.type='move-out';data.page='dashboard';data.moveoutIndependentOpen=false;render()");
  fn();
 }finally{
  ctx.restoreMoveState=previous;
  run("data.records=restoreMoveState.records;data.drafts=restoreMoveState.drafts;data.draft=restoreMoveState.draft;data.propertyId=restoreMoveState.propertyId;data.type=restoreMoveState.type;data.page=restoreMoveState.page;data.openedRoom=restoreMoveState.openedRoom;data.selectedKey=restoreMoveState.selectedKey;data.returnReview=restoreMoveState.returnReview;data.moveoutIndependentOpen=restoreMoveState.independentOpen;persist();render()");
  delete ctx.restoreMoveState;delete ctx.moveScenarioRecords;
 }
}
test('Start Move-out shows all pending properties, not just dashboard selection',()=>withMoveOutScenario([
 makeRecord('baseline-a','al-sadd',[makeItem('Bedroom::Wardrobe')])
],()=>{
 run("data.newInspectionChoice='move-out';beginNewInspection()");
 assert.equal(run('data.page'),'moveout-select');
 const html=el('app').innerHTML;
 assert.match(html,/Properties awaiting move-out/);
 assert.match(html,/data-a="moveout-linked" data-v="al-sadd"/);
 assert.doesNotMatch(html,/data-a="moveout-linked" data-v="west-bay"/);
 assert.match(html,/Start independent move-out/);
 assert.equal(run('data.drafts.length'),0);
}));
test('Linked move-out uses existing baseline and resumes draft without duplication',()=>withMoveOutScenario([
 makeRecord('baseline-b','al-sadd',[makeItem('Bedroom::Wardrobe'),makeItem('Kitchen::Sink')])
],()=>{
 run("nav('moveout-select')");
 run("beginLinkedMoveOut('al-sadd')");
 assert.equal(run('data.draft.baselineId'),'baseline-b');
 assert.equal(run('data.draft.type'),'move-out');
 assert.equal(run('data.draft.selected.length'),2);
 assert.equal(run('data.propertyId'),'al-sadd');
 const draftId=run('data.draft.id');
 run("nav('moveout-select')");
 run("beginLinkedMoveOut('al-sadd')");
 assert.equal(run('data.draft.id'),draftId);
 assert.equal(run('data.drafts.length'),1);
}));
test('Fully completed move-out properties are not shown as pending',()=>withMoveOutScenario([
 {...makeRecord('baseline-c','al-sadd',[makeItem('Bedroom::Wardrobe')]),rentalPeriodId:'period-c'},
 {...makeRecord('completed-c','al-sadd',[makeItem('Bedroom::Wardrobe')],'move-out'),rentalPeriodId:'period-c'}
],()=>{
 run("nav('moveout-select')");
 const html=el('app').innerHTML;
 assert.match(html,/No properties currently have outstanding move-out items/);
 assert.doesNotMatch(html,/data-a="moveout-linked"/);
}));
test('Independent move-out works without a move-in and never invents a baseline',()=>withMoveOutScenario([
 makeRecord('baseline-d','al-sadd',[makeItem('Bedroom::Wardrobe')])
],()=>{
 run("nav('moveout-select')");
 run('toggleIndependentOptions()');
 assert.match(el('app').innerHTML,/data-a="moveout-independent" data-v="west-bay"/);
 run("startIndependentMoveOut('west-bay')");
 assert.equal(run('data.page'),'rooms');
 assert.equal(run('data.draft.propertyId'),'west-bay');
 assert.equal(run('data.draft.baselineId'),null);
 assert.equal(run('data.draft.rentalPeriodId'),null);
 assert.equal(run('data.draft.type'),'move-out');
 assert.equal(run('data.drafts.length'),1);
}));
test('Standalone mode reuses draft even if a move-in exists',()=>withMoveOutScenario([
 makeRecord('baseline-e','al-sadd',[makeItem('Bedroom::Wardrobe')])
],()=>{
 run("startIndependentMoveOut('al-sadd')");
 const draftId=run('data.draft.id');
 assert.equal(run('data.draft.baselineId'),null);
 run("nav('moveout-select');startIndependentMoveOut('al-sadd')");
 assert.equal(run('data.draft.id'),draftId);
 assert.equal(run('data.drafts.length'),1);
 assert.equal(run('data.draft.rentalPeriodId'),null);
}));
test('Invalid independent property does nothing; move-in start remains direct',()=>withMoveOutScenario([],()=>{
 run("startIndependentMoveOut('not-a-property')");
 assert.equal(run('data.drafts.length'),0);
 run("data.type='move-in';data.page='dashboard';render()");
 run("data.newInspectionChoice='move-in';beginNewInspection()");
 assert.equal(run('data.page'),'rooms');
 assert.equal(run('data.draft.type'),'move-in');
 assert.equal(run('data.draft.baselineId'),null);
}));
test('Both platforms include the new move-out choices',()=>{
 for(const file of ['app/src/main/assets/app.js','docs/app.js']){
  const source=fs.readFileSync(path.join(__dirname,file),'utf8');
  assert.match(source,/function moveOutSelectionPage\(/);
  assert.match(source,/function startIndependentMoveOut\(/);
  assert.match(source,/case 'moveout-linked'/);
  assert.match(source,/case 'new':beginNewInspection\(\)/);
  assert.match(source,/case 'moveout-independent'/);
 }
});

test('All room types begin closed and no items are selected by default',()=>{
 run("data.drafts=[];data.draft=null;data.type='move-in';startNew()");
 assert.equal(run('data.page'),'rooms');
 assert.equal(run('data.draft.selected.length'),0);
 assert.equal(run('data.openedRoom'),'');
 const html=el('app').innerHTML;
 assert.match(html,/Add another room/);
 assert.equal((html.match(/data-a="room-form-open"/g)||[]).length,1);
 assert.doesNotMatch(html,/Other Room · name it/);
 assert.match(html,/Continue to condition recording/);
 assert.match(html,/disabled/);
 assert.doesNotMatch(html,/aria-expanded="true"[^>]*data-a="toggle-room"/);
});
test('Add multiple bedrooms and living rooms using room-specific default items',()=>{
 run("openRoomForm('Bedroom')");
 el('room-type').value='Bedroom';el('room-name').value='';
 run('addRoomFromForm()');
 assert.ok(run("draftRooms().some(r=>r.name==='Bedroom 2')"));
 assert.ok(run("allItems('Bedroom 2').includes('Wardrobe')"));
 assert.equal(run('data.draft.selected.length'),0);
 run("openRoomForm('Living Room')");
 el('room-type').value='Living Room';el('room-name').value='';
 run('addRoomFromForm()');
 assert.ok(run("draftRooms().some(r=>r.name==='Living Room 2')"));
 assert.ok(run("allItems('Living Room 2').includes('Sofa')"));
 run("openRoomForm('Bedroom')");
 el('room-type').value='Bedroom';el('room-name').value='';
 run('addRoomFromForm()');
 assert.ok(run("draftRooms().some(r=>r.name==='Bedroom 3')"));
 const storageJson=JSON.parse(storage.get('moveproof-qatar-prototype-v1'));
 assert.ok(storageJson.drafts.some(d=>d.rooms.some(r=>r.name==='Bedroom 3')));
});
test('Other Room requires a name and creates a selectable custom room beside defaults',()=>{
 run("openRoomForm('Other')");
 el('room-type').value='Other';el('room-name').value='';
 const lengthBefore=run('draftRooms().length');
 run('addRoomFromForm()');
 assert.equal(run('draftRooms().length'),lengthBefore);
 el('room-name').value='Home Study';
 run('addRoomFromForm()');
 assert.ok(run("draftRooms().some(r=>r.name==='Home Study'&&r.type==='Other Room')"));
 assert.equal(run('data.openedRoom'),'Home Study');
 assert.match(el('app').innerHTML,/Home Study/);
 assert.match(el('app').innerHTML,/Add custom item/);
 assert.equal(run('data.draft.selected.length'),0);
 run("openRoomForm('Other')");
 el('room-type').value='Other';el('room-name').value='Home Study';
 run('addRoomFromForm()');
 assert.equal(run("draftRooms().filter(r=>r.name==='Home Study').length"),1);
});
test('Clickable progress steps navigate safely and do not bypass missing selections',()=>{
 const prior={draft:run('data.draft'),drafts:run('data.drafts'),key:run('data.selectedKey'),page:run('data.page'),returnReview:run('data.returnReview'),room:run('data.openedRoom')};
 ctx.stepRestore=prior;
 try{
  run("data.draft={id:'step-taps',propertyId:'al-sadd',type:'move-in',selected:[],custom:[],rooms:baseDraftRooms(),details:{}};data.drafts=[data.draft];data.selectedKey=null;nav('rooms')");
  let html=el('app').innerHTML;
  assert.equal((html.match(/data-a="inspection-step"/g)||[]).length,4);
  assert.match(html,/data-v="2" aria-current="step"/);
  assert.match(html,/aria-label="Go to Review step"/);
  run('goToInspectionStep(4)');
  assert.equal(run('data.page'),'rooms');
  run("data.draft.selected=['Bedroom::Wall'];goToInspectionStep(4)");
  assert.equal(run('data.page'),'review');
  assert.match(el('app').innerHTML,/Finish inspection unavailable/);
  run('goToInspectionStep(3)');
  assert.equal(run('data.page'),'condition');
  assert.equal(run('data.selectedKey'),'Bedroom::Wall');
  run('goToInspectionStep(2)');
  assert.equal(run('data.page'),'rooms');
  run('goToInspectionStep(1)');
  assert.equal(run('data.page'),'dashboard');
  assert.equal(run('data.draft.id'),'step-taps');
 } finally{
  run("data.draft=stepRestore.draft;data.drafts=stepRestore.drafts;data.selectedKey=stepRestore.key;data.page=stepRestore.page;data.returnReview=stepRestore.returnReview;data.openedRoom=stepRestore.room;render();persist()");
  delete ctx.stepRestore;
 }
});
test('Save item opens Item saved confirmation without automatically advancing',()=>{
 const prior={draft:run('data.draft'),drafts:run('data.drafts'),key:run('data.selectedKey'),page:run('data.page'),returnReview:run('data.returnReview'),room:run('data.openedRoom')};
 ctx.itemRestore=prior;
 try{
  run("data.draft={id:'saved-popup',propertyId:'al-sadd',type:'move-in',selected:['Bedroom::Wall','Bedroom::Door'],custom:[],rooms:baseDraftRooms(),details:{}};data.drafts=[data.draft];data.selectedKey='Bedroom::Wall';data.returnReview=false;nav('condition')");
  run("detail().condition='Good';saveItem()");
  assert.equal(el('item-saved-dialog').open,true);
  assert.equal(el('room-complete-dialog').open,false);
  assert.equal(run('data.selectedKey'),'Bedroom::Wall');
  assert.match(el('item-saved-description').textContent,/Wall saved successfully/);
  assert.match(el('item-saved-next').textContent,/Move to next item/);
  assert.equal(run("data.draft.details['Bedroom::Wall'].condition"),'Good');
  console.log('DEBUG_ITEM_PRE',el('item-saved-dialog').open,run('data.draft?.id'),run('data.selectedKey'),run('data.returnReview'),typeof el('item-saved-next').handlers.click,el('item-saved-next').handlers.click.toString().slice(0,500));
  el('item-saved-next').handlers.click();
  console.log('DEBUG_ITEM_POST',el('item-saved-dialog').open,run('data.draft?.id'),run('data.selectedKey'),run('data.page'));
  assert.equal(el('item-saved-dialog').open,false);
  assert.equal(run('data.selectedKey'),'Bedroom::Door');
  assert.equal(run('data.page'),'condition');
  run("detail().condition='Unsure';saveItem()");
  assert.equal(el('item-saved-dialog').open,true);
  assert.match(el('item-saved-next').textContent,/Review inspection/);
  el('item-saved-next').handlers.click();
  assert.equal(run('data.page'),'review');
  assert.match(el('app').innerHTML,/Finish inspection unavailable/);
 }finally{
  el('item-saved-dialog').open=false;el('room-complete-dialog').open=false;
  run("data.draft=itemRestore.draft;data.drafts=itemRestore.drafts;data.selectedKey=itemRestore.key;data.page=itemRestore.page;data.returnReview=itemRestore.returnReview;data.openedRoom=itemRestore.room;render();persist()");
  delete ctx.itemRestore;
 }
});
test('Item saved popup Save as draft preserves item data and opens Saved drafts',()=>{
 const prior={draft:run('data.draft'),drafts:run('data.drafts'),key:run('data.selectedKey'),page:run('data.page'),returnReview:run('data.returnReview'),room:run('data.openedRoom')};
 ctx.draftPopupRestore=prior;
 try{
  run("data.draft={id:'saved-popup-draft',propertyId:'al-sadd',type:'move-in',selected:['Bedroom::Wall','Bedroom::Door'],custom:[],rooms:baseDraftRooms(),details:{}};data.drafts=[data.draft];data.selectedKey='Bedroom::Wall';data.returnReview=false;nav('condition')");
  run("detail().condition='Damaged';saveItem()");
  assert.equal(el('item-saved-dialog').open,true);
  console.log('DEBUG_DRAFT_PRE',el('item-saved-dialog').open,run('data.draft?.id'),run('data.page'),typeof el('item-saved-draft').handlers.click);
  el('item-saved-draft').handlers.click();
  console.log('DEBUG_DRAFT_POST',el('item-saved-dialog').open,run('data.draft?.id'),run('data.page'));
  assert.equal(el('item-saved-dialog').open,false);
  assert.equal(run('data.page'),'drafts');
  assert.equal(run('data.draft'),null);
  const saved=JSON.parse(storage.get('moveproof-qatar-prototype-v1'));
  assert.equal(saved.drafts.find(d=>d.id==='saved-popup-draft').details['Bedroom::Wall'].condition,'Damaged');
 }finally{
  el('item-saved-dialog').open=false;el('room-complete-dialog').open=false;
  run("data.draft=draftPopupRestore.draft;data.drafts=draftPopupRestore.drafts;data.selectedKey=draftPopupRestore.key;data.page=draftPopupRestore.page;data.returnReview=draftPopupRestore.returnReview;data.openedRoom=draftPopupRestore.room;render();persist()");
  delete ctx.draftPopupRestore;
 }
});
test('Room completed popup is reused and can Save as draft instead of showing Item saved',()=>{
 const prior={draft:run('data.draft'),drafts:run('data.drafts'),key:run('data.selectedKey'),page:run('data.page'),returnReview:run('data.returnReview'),room:run('data.openedRoom')};
 ctx.roomPopupRestore=prior;
 try{
  run("data.draft={id:'room-popup-draft',propertyId:'al-sadd',type:'move-in',selected:['Bedroom::Wall','Kitchen::Wall'],custom:[],rooms:baseDraftRooms(),details:{}};data.drafts=[data.draft];data.selectedKey='Bedroom::Wall';data.returnReview=false;nav('condition')");
  run("detail().condition='Good';saveItem()");
  assert.equal(el('room-complete-dialog').open,true);
  assert.equal(el('item-saved-dialog').open,false);
  assert.match(el('room-complete-title').textContent,/Bedroom completed/);
  console.log('DEBUG_ROOM_PRE',el('room-complete-dialog').open,run('data.draft?.id'),run('data.page'),typeof el('room-complete-save-draft').handlers.click);
  el('room-complete-save-draft').handlers.click();
  console.log('DEBUG_ROOM_POST',el('room-complete-dialog').open,run('data.draft?.id'),run('data.page'));
  assert.equal(el('room-complete-dialog').open,false);
  assert.equal(run('data.page'),'drafts');
  assert.equal(run('data.draft'),null);
  const saved=JSON.parse(storage.get('moveproof-qatar-prototype-v1'));
  assert.equal(saved.drafts.find(d=>d.id==='room-popup-draft').details['Bedroom::Wall'].condition,'Good');
 }finally{
  el('item-saved-dialog').open=false;el('room-complete-dialog').open=false;
  run("data.draft=roomPopupRestore.draft;data.drafts=roomPopupRestore.drafts;data.selectedKey=roomPopupRestore.key;data.page=roomPopupRestore.page;data.returnReview=roomPopupRestore.returnReview;data.openedRoom=roomPopupRestore.room;render();persist()");
  delete ctx.roomPopupRestore;
 }
});
test('Both platforms render clickable steps and both save-as-draft dialogs',()=>{
 for(const p of ['docs/app.js','app/src/main/assets/app.js']){
  const source=fs.readFileSync(path.join(__dirname,p),'utf8');
  assert.match(source,/data-a="inspection-step"/);
  assert.match(source,/case 'inspection-step':goToInspectionStep\(Number\(v\)\)/);
  assert.match(source,/function showItemSavedPrompt\(/);
  assert.match(source,/function saveDraftAndExit\(/);
  assert.match(source,/room-complete-save-draft/);
 }
 for(const p of ['docs/index.html','app/src/main/assets/index.html']){
  const html=fs.readFileSync(path.join(__dirname,p),'utf8');
  for(const id of ['item-saved-dialog','item-saved-title','item-saved-next','item-saved-draft','room-complete-save-draft'])assert.match(html,new RegExp('id="'+id+'"'));
 }
 for(const p of ['docs/styles.css','app/src/main/assets/styles.css']){
  const css=fs.readFileSync(path.join(__dirname,p),'utf8');
  assert.match(css,/\.stepper button\.step:focus-visible/);
 }
 const java=fs.readFileSync(path.join(__dirname,'app/src/main/java/qa/moveproof/inspection/MainActivity.java'),'utf8');
 assert.match(java,/itemSavedDialog\.open/);
});
test('Completing the final item in a room prompts for another selected room',()=>{
 run("data.draft.selected=['Bedroom::Wardrobe','Bedroom 2::Wardrobe','Living Room 2::Sofa'];data.selectedKey='Bedroom::Wardrobe';data.openedRoom='Bedroom';data.draft.details={};");
 run("detail().condition='Good';saveItem()");
 assert.equal(el('room-complete-dialog').open,true);
 assert.match(el('room-complete-title').textContent,/Bedroom completed/);
 assert.match(el('room-complete-choices').innerHTML,/Bedroom 2/);
 assert.match(el('room-complete-choices').innerHTML,/Living Room 2/);
 run("proceedToSelectedRoom('Bedroom 2')");
 assert.equal(run('data.page'),'condition');
 assert.equal(run('data.selectedKey'),'Bedroom 2::Wardrobe');
 assert.equal(el('room-complete-dialog').open,false);
});
test('After completing the last room, Review Back navigates to condition step 3',()=>{
 run("data.draft.details['Bedroom 2::Wardrobe']={condition:'Good',notes:'',photo:null,ack:false}");
 run("data.draft.details['Living Room 2::Sofa']={condition:'Good',notes:'',photo:null,ack:false}");
 run("data.selectedKey='Living Room 2::Sofa';selectNextItem()");
 assert.equal(run('data.page'),'review');
 assert.match(el('app').innerHTML,/data-a="nav" data-v="condition"/);
 run("nav('condition')");
 assert.equal(run('data.page'),'condition');
 assert.match(el('app').innerHTML,/Item 3 of 3/);
});
test('Old drafts without room metadata retain their recorded room names',()=>{
 run("data.draft.rooms=undefined;data.draft.selected=['Bedroom::Wardrobe','Balcony::Railing'];data.draft.custom=[{room:'Balcony',name:'Railing'}];data.openedRoom='';render()");
 assert.ok(run("draftRooms().some(r=>r.name==='Bedroom')"));
 assert.ok(run("draftRooms().some(r=>r.name==='Balcony')"));
 assert.ok(run("allItems('Bedroom').includes('Wardrobe')"));
});
test('OFFLINE badge removed from Android and iPhone headers',()=>{
 for(const file of ['app/src/main/assets/app.js','docs/app.js']){
  const code=fs.readFileSync(path.join(__dirname,file),'utf8');
  assert.doesNotMatch(code,/<span class="chip">OFFLINE<\/span>/);
 }
 for(const file of ['app/src/main/assets/index.html','docs/index.html']){
  const html=fs.readFileSync(path.join(__dirname,file),'utf8');
  assert.match(html,/id="room-complete-dialog"/);
 }
});

test('Single add-room action still exposes every room type and custom room naming',()=>{
 run("data.draft={id:'room-form-case',propertyId:'al-sadd',type:'move-in',selected:[],custom:[],details:{},rooms:baseDraftRooms()};data.roomFormOpen=false;data.openedRoom='';nav('rooms')");
 let html=el('app').innerHTML;
 assert.equal((html.match(/data-a="room-form-open"/g)||[]).length,1);
 assert.match(html,/Add another room/);
 assert.doesNotMatch(html,/Other Room · name it/);
 run("openRoomForm('Bedroom')");
 html=el('app').innerHTML;
 for(const type of ['Living Room','Bedroom','Kitchen','Bathroom','Other'])assert.match(html,new RegExp('<option value="'+type+'"'));
 assert.doesNotMatch(html,/id="room-name"/);
 run("data.roomFormType='Other';render()");
 assert.match(el('app').innerHTML,/id="room-name"/);
});
test('Inspection item name and room progress share the highlighted box on both platforms',()=>{
 for(const cssFile of ['app/src/main/assets/styles.css','docs/styles.css']){
  const css=fs.readFileSync(path.join(__dirname,cssFile),'utf8');
  assert.match(css,/\.inspect-page \.nav-header \.nav-copy\s*\{/);
  assert.match(css,/border:2px solid var\(--wine\)/);
  assert.match(css,/background:var\(--sand\)/);
  assert.match(css,/\.room-add-actions\{grid-template-columns:1fr\}/);
 }
 for(const appFile of ['app/src/main/assets/app.js','docs/app.js']){
  const code=fs.readFileSync(path.join(__dirname,appFile),'utf8');
  assert.match(code,/class="page inspect-page"/);
 }
 run("data.draft={id:'inspection-case',propertyId:'al-sadd',type:'move-in',selected:['Bedroom::AC','Bedroom::Door','Bedroom::Wardrobe','Kitchen::Wall'],custom:[],details:{}};data.selectedKey='Bedroom::Wardrobe';nav('condition')");
 const page=el('app').innerHTML;
 assert.match(page,/class="page inspect-page"/);
 assert.match(page,/class="nav-title">Wardrobe<\/h1>/);
 assert.match(page,/Bedroom · Item 3 of 4/);
});

test('Inspection context inverts sand and maroon exactly twice on navigation',()=>{
 const previousDraft=run('data.draft'),previousKey=run('data.selectedKey'),previousPage=run('data.page');
 try{
  run("data.draft={id:'flash-fixture',propertyId:'al-sadd',type:'move-in',selected:['Bedroom::AC'],custom:[],details:{}};data.selectedKey='Bedroom::AC';nav('condition')");
  const first=el('app').innerHTML;
  assert.match(first,/class="nav-copy inspect-context-flash inspect-context-trigger"/);
  assert.match(first,/Bedroom · Item 1 of 1/);
  assert.equal(run('data.flashInspectHeader'),false);
  run('render()');
  const rerender=el('app').innerHTML;
  assert.doesNotMatch(rerender,/class="nav-copy inspect-context-flash inspect-context-trigger"/);
  run("nav('rooms');nav('condition')");
  assert.match(el('app').innerHTML,/class="nav-copy inspect-context-flash inspect-context-trigger"/);
  for(const file of ['app/src/main/assets/styles.css','docs/styles.css']){
   const css=fs.readFileSync(path.join(__dirname,file),'utf8');
   assert.match(css,/@keyframes inspection-header-invert/);
   assert.match(css,/15%,45%\{background:var\(--wine\);border-color:var\(--sand\)\}/);
   assert.match(css,/0%,30%,60%,100%\{background:var\(--sand\);border-color:var\(--wine\)\}/);
   assert.match(css,/@keyframes inspection-title-invert/);
   assert.match(css,/@keyframes inspection-progress-invert/);
   assert.match(css,/animation:inspection-header-invert 1\.2s steps\(1,end\) 1 both/);
   assert.match(css,/@media \(prefers-reduced-motion: reduce\)/);
  }
  for(const file of ['app/src/main/assets/app.js','docs/app.js']){
   const app=fs.readFileSync(path.join(__dirname,file),'utf8');
   assert.match(app,/flashInspectHeader=page==='condition'/);
   assert.match(app,/data\.flashInspectHeader=false/);
  }
 }finally{
  ctx.flashOldDraft=previousDraft;
  ctx.flashOldKey=previousKey;
  ctx.flashOldPage=previousPage;
  run('data.draft=flashOldDraft;data.selectedKey=flashOldKey;data.page=flashOldPage;data.flashInspectHeader=false;render()');
  delete ctx.flashOldDraft;delete ctx.flashOldKey;delete ctx.flashOldPage;
 }
});

test('Dashboard new inspection dropdown opens and closes while leaving other controls available',()=>{
 const prev={page:run('data.page'),open:run('data.newInspectionOpen')};
 try{
  run("data.page='dashboard';data.newInspectionOpen=false;render()");
  const closed=el('app').innerHTML;
  assert.match(closed,/data-a="toggle-new-inspection" aria-expanded="false"/);
  assert.match(closed,/New inspection/);
  assert.doesNotMatch(closed,/id="new-inspection-options"/);
  assert.doesNotMatch(closed,/data-a="set-type"|data-a="new"/);
  assert.match(closed,/data-a="records"/);
  assert.match(closed,/data-a="drafts"/);
  el('app').handlers.click({target:{closest(){return {dataset:{a:'toggle-new-inspection'}}}}});
  const open=el('app').innerHTML;
  assert.match(open,/data-a="toggle-new-inspection" aria-expanded="true"/);
  assert.match(open,/id="new-inspection-options"/);
  assert.match(open,/data-a="set-type" data-v="move-in"/);
  assert.match(open,/data-a="set-type" data-v="move-out"/);
  assert.match(open,/data-a="new"/);
  el('app').handlers.click({target:{closest(){return {dataset:{a:'toggle-new-inspection'}}}}});
  assert.doesNotMatch(el('app').innerHTML,/data-a="new"/);
  assert.equal(run('data.newInspectionOpen'),false);
 }finally{
  ctx.dashboardRestore=prev;
  run('data.page=dashboardRestore.page;data.newInspectionOpen=dashboardRestore.open;render()');
  delete ctx.dashboardRestore;
 }
});
test('Android and iPhone new inspection dropdown share the same behaviour and styling',()=>{
 for(const file of ['app/src/main/assets/app.js','docs/app.js']){
  const code=fs.readFileSync(path.join(__dirname,file),'utf8');
  assert.match(code,/case 'toggle-new-inspection'/);
  assert.match(code,/id="new-inspection-options"/);
  assert.match(code,/aria-expanded="\$\{data.newInspectionOpen\}"/);
 }
 for(const file of ['app/src/main/assets/styles.css','docs/styles.css']){
  const css=fs.readFileSync(path.join(__dirname,file),'utf8');
  assert.match(css,/\.hero-dropdown-trigger\{/);
 }
});

test('Neither inspection type is preselected, even when a previous type is stored',()=>{
 const prior={page:run('data.page'),type:run('data.type'),open:run('data.newInspectionOpen'),choice:run('data.newInspectionChoice'),draft:run('data.draft'),drafts:run('data.drafts')};
 try{
  run("data.page='dashboard';data.type='move-out';data.newInspectionOpen=true;data.newInspectionChoice=null;render()");
  const html=el('app').innerHTML;
  assert.match(html,/data-a="set-type" data-v="move-in" class="choice " aria-pressed="false"/);
  assert.match(html,/data-a="set-type" data-v="move-out" class="choice " aria-pressed="false"/);
  assert.match(html,/data-a="new" disabled>Start inspection/);
  assert.doesNotMatch(html,/class="choice selected"/);
  assert.equal(run('data.newInspectionChoice'),null);
  run("beginNewInspection()");
  assert.equal(run('data.page'),'dashboard');
  assert.equal(run('data.drafts.length'),prior.drafts.length);
  run("selectInspectionType('move-in')");
  assert.equal(run('data.newInspectionChoice'),'move-in');
  assert.equal(run('data.type'),'move-out');
  const selected=el('app').innerHTML;
  assert.match(selected,/data-v="move-in" class="choice selected" aria-pressed="true"/);
  assert.match(selected,/data-v="move-out" class="choice " aria-pressed="false"/);
  assert.match(selected,/data-a="new" >Start move-in inspection/);
  run("beginNewInspection()");
  assert.equal(run('data.page'),'rooms');
  assert.equal(run('data.draft.type'),'move-in');
  assert.equal(run('data.newInspectionChoice'),null);
 }finally{
  ctx.testRestoreSelection=prior;
  run("data.page=testRestoreSelection.page;data.type=testRestoreSelection.type;data.newInspectionOpen=testRestoreSelection.open;data.newInspectionChoice=testRestoreSelection.choice;data.drafts=testRestoreSelection.drafts;data.draft=testRestoreSelection.draft;render()");
  delete ctx.testRestoreSelection;
 }
});
test('New inspection selection is cleared when dropdown closes or the dashboard is left',()=>{
 const prior={page:run('data.page'),type:run('data.type'),choice:run('data.newInspectionChoice'),open:run('data.newInspectionOpen')};
 try{
  run("data.page='dashboard';data.newInspectionOpen=true;data.newInspectionChoice='move-out';render()");
  run('toggleNewInspectionDropdown()');
  assert.equal(run('data.newInspectionOpen'),false);
  assert.equal(run('data.newInspectionChoice'),null);
  run('toggleNewInspectionDropdown()');
  assert.match(el('app').innerHTML,/data-v="move-in" class="choice " aria-pressed="false"/);
  assert.match(el('app').innerHTML,/data-v="move-out" class="choice " aria-pressed="false"/);
  run("data.newInspectionChoice='move-out';nav('drafts')");
  assert.equal(run('data.newInspectionChoice'),null);
 }finally{
  ctx.testRestoreSelection=prior;
  run("data.page=testRestoreSelection.page;data.type=testRestoreSelection.type;data.newInspectionOpen=testRestoreSelection.open;data.newInspectionChoice=testRestoreSelection.choice;render()");
  delete ctx.testRestoreSelection;
 }
});
test('Both platform sources use explicit inspection choice independent of persisted data.type',()=>{
 for(const p of ['app/src/main/assets/app.js','docs/app.js']){
  const app=fs.readFileSync(path.join(__dirname,p),'utf8');
  assert.match(app,/newInspectionChoice:null/);
  assert.match(app,/aria-pressed="\$\{data.newInspectionChoice==='move-in'\}"/);
  assert.match(app,/aria-pressed="\$\{data.newInspectionChoice==='move-out'\}"/);
  assert.match(app,/!\s*data.newInspectionChoice\?'disabled'/);
  assert.match(app,/const choice=data.newInspectionChoice/);
  assert.match(app,/function selectInspectionType\(value\)/);
  assert.match(app,/function toggleNewInspectionDropdown\(\)/);
 }
});

test('Room type dropdown reveals room name only for Other Room and ignores stale name',()=>{
 const saved={page:run('data.page'),draft:run('data.draft'),open:run('data.roomFormOpen'),type:run('data.roomFormType')};
 try{
  run("data.draft={id:'room-type-check',propertyId:'al-sadd',type:'move-in',selected:[],custom:[],details:{},rooms:baseDraftRooms()};data.page='rooms';openRoomForm('Bedroom')");
  let html=el('app').innerHTML;
  assert.match(html,/id="room-type" class="select" data-field="room-type"/);
  assert.match(html,/<option value="Bedroom"/);
  assert.match(html,/<option value="Other"/);
  assert.doesNotMatch(html,/id="room-name"/);
  run("setRoomFormType('Other')");
  html=el('app').innerHTML;
  assert.match(html,/id="room-name"/);
  assert.match(html,/id="room-name"[^>]*required/);
  el('room-name').value='Reading Room';
  run("setRoomFormType('Bedroom')");
  html=el('app').innerHTML;
  assert.doesNotMatch(html,/id="room-name"/);
  el('room-type').value='Bedroom';
  run('addRoomFromForm()');
  assert.equal(run("draftRooms().some(r=>r.name==='Bedroom 2')"),true);
  assert.equal(run("draftRooms().some(r=>r.name==='Reading Room')"),false);
  run("openRoomForm('Other')");
  el('room-type').value='Other';el('room-name').value='';
  const count=run('draftRooms().length');
  run('addRoomFromForm()');
  assert.equal(run('draftRooms().length'),count);
  el('room-name').value='Reading Room';
  run('addRoomFromForm()');
  assert.equal(run("draftRooms().some(r=>r.name==='Reading Room')"),true);
 }finally{
  ctx.roomTypeRestore=saved;
  run("data.page=roomTypeRestore.page;data.draft=roomTypeRestore.draft;data.roomFormOpen=roomTypeRestore.open;data.roomFormType=roomTypeRestore.type;render()");
  delete ctx.roomTypeRestore;
 }
});
test('Both platforms implement conditional Other Room name field',()=>{
 for(const path of ['app/src/main/assets/app.js','docs/app.js']){
  const content=fs.readFileSync(require('node:path').join(__dirname,path),'utf8');
  assert.match(content,/data-field="room-type"/);
  assert.match(content,/room-custom-name/);
  assert.match(content,/case 'room-type':setRoomFormType\(t.value\)/);
  assert.match(content,/function setRoomFormType\(type\)/);
  assert.match(content,/type==='Other'/);
 }
});

test('B5/B6 measured fixes are present on Android and iPhone style sheets',()=>{
 for(const file of ['app/src/main/assets/styles.css','docs/styles.css']){
  const css=fs.readFileSync(path.join(__dirname,file),'utf8');
  const patch=css.slice(css.lastIndexOf('B5 / B6 measured accessibility fixes'));
  for(const expected of [
   '.step:not(.active){color:var(--secondary)}',
   '.footer-note{color:var(--muted)}',
   '.no-photo-label small{color:var(--secondary)}',
   '.photo-drop strong{color:var(--secondary)!important}',
   '.input::placeholder,.textarea::placeholder{color:var(--secondary)}',
   '.back-icon{min-width:44px;min-height:44px}',
   '.home-icon{min-width:44px;min-height:44px;width:44px;height:44px}',
   '.property-small-action{min-width:44px;min-height:44px}',
   '.delete-record-icon{min-width:44px;min-height:44px}',
   '.learn-more-link{min-height:44px}',
   '.button-inline{min-height:44px}'
  ])assert.ok(patch.includes(expected),file+' missing '+expected);
 }
});

test('Tap inspection context to choose an alternative selected item',()=>{
 const before={draft:run('data.draft'),key:run('data.selectedKey'),page:run('data.page')};
 try{
  run("data.draft={id:'picker',propertyId:'al-sadd',type:'move-in',selected:['Bedroom::Wardrobe','Kitchen::Wall','Bedroom::AC'],custom:[],details:{'Bedroom::Wardrobe':{condition:'Good',notes:'Saved notes',ack:true},'Kitchen::Wall':{condition:'Unsure',notes:'Kitchen note'}}};data.selectedKey='Bedroom::Wardrobe';nav('condition')");
  let html=el('app').innerHTML;
  assert.match(html,/data-a="inspect-toggle-picker"/);
  assert.match(html,/inspect-context-trigger/);
  run('data.itemPickerOpen=true;render()');html=el('app').innerHTML;
  assert.match(html,/id="inspect-item-picker"/);
  for(const k of ['Kitchen::Wall','Bedroom::AC','Bedroom::Wardrobe'])assert.ok(html.includes('data-v="'+k+'"'));
  run("data.selectedKey='Kitchen::Wall';data.openedRoom='Kitchen';nav('condition')");
  assert.equal(run('data.selectedKey'),'Kitchen::Wall');
  assert.match(el('app').innerHTML,/class="nav-title">Wall<\/h1>/);
  assert.equal(run('data.draft.details["Bedroom::Wardrobe"].notes'),'Saved notes');
  assert.equal(run('data.itemPickerOpen'),false);
 }finally{
  ctx.pickerPrior=before;run('data.draft=pickerPrior.draft;data.selectedKey=pickerPrior.key;data.page=pickerPrior.page;render()');delete ctx.pickerPrior;
 }
});
test('Each missing photo requires individual acknowledgment across multiple rooms',()=>{
 const previous={draft:run('data.draft'),room:run('data.openedRoom'),page:run('data.page')};
 try{
  run("data.draft={id:'ack-fixture',propertyId:'al-sadd',type:'move-in',selected:['Bedroom::Bed','Bedroom 2::Wardrobe','Kitchen::Wall'],custom:[],rooms:[{name:'Bedroom',type:'Bedroom'},{name:'Bedroom 2',type:'Bedroom'},{name:'Kitchen',type:'Kitchen'}],details:{'Bedroom::Bed':{condition:'Good',ack:false},'Bedroom 2::Wardrobe':{condition:'Damaged',ack:false},'Kitchen::Wall':{condition:'Unsure',ack:false}}};data.openedRoom='Bedroom';nav('review')");
  assert.equal(run('checkDraft().missing.length'),3);
  assert.equal(run('checkDraft().canFinish'),false);
  assert.equal((el('app').innerHTML.match(/data-evidence-key=/g)||[]).length,3);
  run("ack('Bedroom::Bed')");
  assert.equal(run('data.draft.details["Bedroom::Bed"].ack'),true);
  assert.equal(run('data.draft.details["Bedroom 2::Wardrobe"].ack'),false);
  assert.equal(run('data.draft.details["Kitchen::Wall"].ack'),false);
  assert.equal(run('checkDraft().missing.length'),2);
  assert.equal(run('checkDraft().canFinish'),false);
  assert.equal((el('app').innerHTML.match(/data-evidence-key=/g)||[]).length,2);
  run("ack('Kitchen::Wall')");
  assert.equal(run('checkDraft().missing.length'),1);
  assert.equal(run('checkDraft().canFinish'),false);
  run("ack('Bedroom 2::Wardrobe')");
  assert.equal(run('checkDraft().missing.length'),0);
  assert.equal(run('checkDraft().canFinish'),true);
 }finally{
  ctx.ackPrior=previous;run('data.draft=ackPrior.draft;data.openedRoom=ackPrior.room;data.page=ackPrior.page;render()');delete ctx.ackPrior;
 }
});
test('Evidence acknowledgment cannot apply to unselected or evidenced items',()=>{
 const previous=run('data.draft');
 try{
  run("data.draft={id:'guard',propertyId:'al-sadd',type:'move-in',selected:['Bedroom::Wall','Kitchen::Wall'],custom:[],details:{'Bedroom::Wall':{condition:'Good',ack:false,photo:'data:image/jpeg;base64,ZmFrZQ=='},'Kitchen::Wall':{condition:'Good',ack:false}}}");
  run("ack('Bedroom::Wall');ack('Living Room::Sofa')");
  assert.equal(run('data.draft.details["Bedroom::Wall"].ack'),false);
  assert.equal(run('data.draft.details["Kitchen::Wall"].ack'),false);
  assert.equal(run('checkDraft().missing.length'),1);
 }finally{ctx.guardOld=previous;run('data.draft=guardOld');delete ctx.guardOld;}
});
test('Both platforms include item picker and evidence summary',()=>{
 for(const f of ['app/src/main/assets/app.js','docs/app.js']){
  const s=fs.readFileSync(path.join(__dirname,f),'utf8');
  assert.match(s,/inspect-toggle-picker/);assert.match(s,/inspect-select-item/);
  assert.match(s,/missing-evidence-summary/);assert.match(s,/data-evidence-key/);
 }
});

test('View saved inspection opens property-wide room and item history, never a single item',()=>{
 const original={records:run('data.records'),property:run('data.propertyId'),recordsProperty:run('data.recordsProperty'),recordsRoom:run('data.recordsRoom'),recordsItem:run('data.recordsItem'),last:run('data.lastFinishedId'),page:run('data.page')};
 ctx.completedFixture=[
  {id:'new-full-inspection',propertyId:'al-sadd',type:'move-out',date:'2026-11-30T00:00:00Z',items:[
   {key:'Bedroom 2::Wall',room:'Bedroom 2',name:'Wall',condition:'Damaged',ack:true},
   {key:'Bedroom 2::Flooring',room:'Bedroom 2',name:'Flooring',condition:'Good',ack:true},
   {key:'PARTY ROOM::Light',room:'PARTY ROOM',name:'Light',condition:'Good',ack:true}
  ]},
  {id:'unrelated-inspection',propertyId:'west-bay',type:'move-in',date:'2026-11-29T00:00:00Z',items:[
   {key:'Kitchen::Sink',room:'Kitchen',name:'Sink',condition:'Good',ack:true}
  ]}
 ];
 try{
  run("data.records=completedFixture;data.propertyId='west-bay';data.lastFinishedId='new-full-inspection';data.recordsItem='Kitchen::Sink';data.recordsProperty='west-bay';data.recordsRoom='';nav('completed')");
  assert.match(el('app').innerHTML,/View saved inspection/);
  run('openCompletedInspectionHistory()');
  assert.equal(run('data.page'),'record-items');
  assert.equal(run('data.recordsProperty'),'al-sadd');
  assert.equal(run('data.recordsRoom'),'Bedroom 2');
  assert.match(el('app').innerHTML,/Al Sadd Apartment/);
  assert.match(el('app').innerHTML,/Bedroom 2/);
  assert.match(el('app').innerHTML,/PARTY ROOM/);
  assert.match(el('app').innerHTML,/Flooring/);
  assert.match(el('app').innerHTML,/Wall/);
  assert.match(el('app').innerHTML,/data-a="choose-record-item"/);
  assert.doesNotMatch(el('app').innerHTML,/Wall records|Kitchen::Sink/);
 }finally{
  ctx.restoreCompleted=original;
  run("data.records=restoreCompleted.records;data.propertyId=restoreCompleted.property;data.recordsProperty=restoreCompleted.recordsProperty;data.recordsRoom=restoreCompleted.recordsRoom;data.recordsItem=restoreCompleted.recordsItem;data.lastFinishedId=restoreCompleted.last;data.page=restoreCompleted.page;render()");
  delete ctx.completedFixture;delete ctx.restoreCompleted;
 }
});
test('View saved inspection safely falls back if latest record no longer exists',()=>{
 const original={records:run('data.records'),last:run('data.lastFinishedId'),page:run('data.page')};
 try{
  run("data.lastFinishedId='deleted-record-id';openCompletedInspectionHistory()");
  assert.equal(run('data.page'),'record-properties');
 }finally{
  ctx.restoreCompleted=original;
  run("data.records=restoreCompleted.records;data.lastFinishedId=restoreCompleted.last;data.page=restoreCompleted.page;render()");
  delete ctx.restoreCompleted;
 }
});
test('Both Android and iPhone completed action routes to whole property history',()=>{
 for(const file of ['app/src/main/assets/app.js','docs/app.js']){
  const js=fs.readFileSync(path.join(__dirname,file),'utf8');
  assert.match(js,/function openCompletedInspectionHistory\(\)/);
  assert.match(js,/case 'view-completed-record':openCompletedInspectionHistory\(\);break/);
  assert.doesNotMatch(js,/case 'view-completed-record':\{[^}]*nav\('record-detail'\)/);
 }
});

test('iPhone app permits browser zoom while preserving photo canvas controls',()=>{
 const source=fs.readFileSync(path.join(__dirname,'docs/zoom-controls.js'),'utf8');
 const css=fs.readFileSync(path.join(__dirname,'docs/styles.css'),'utf8');
 const html=fs.readFileSync(path.join(__dirname,'docs/index.html'),'utf8');
 const sw=fs.readFileSync(path.join(__dirname,'docs/sw.js'),'utf8');
 assert.doesNotMatch(html,/user-scalable=no|maximum-scale=1/);
 assert.match(css,/\.app-frame\{touch-action:auto\}/);
 assert.match(css,/#photo-dialog \.photo-stage\{touch-action:none\}/);
 assert.match(css,/font-size:max\(16px,1em\)/);
 const asset=html.match(/src="(zoom-controls\.js\?v=[^"]+)"/)[1];
 assert.ok(sw.includes(asset),'Updated zoom-control resource must be precached');
 const listeners={};
 vm.runInNewContext(source,{document:{addEventListener(type,fn,opts){listeners[type]={fn,opts}}}});
 for(const type of ['gesturestart','gesturechange']){
  const e={cancelable:true,prevented:false,preventDefault(){this.prevented=true}};
  listeners[type]?.fn(e);
  assert.equal(e.prevented,false,'Page pinch zoom must not be cancelled');
 }
 const app=fs.readFileSync(path.join(__dirname,'docs/app.js'),'utf8');
 assert.match(app,/function zoomPhoto\(/);
 assert.match(app,/photoStage\.addEventListener\('pointermove'/);
 assert.match(app,/photoStage\.addEventListener\('dblclick'/);
});

test('Multiple photos add, replace and remove independently while preserving legacy primary',()=>{
 const previous={draft:run('data.draft'),key:run('data.selectedKey'),page:run('data.page')};
 const images=[
  'data:image/jpeg;base64,YWJj',
  'data:image/jpeg;base64,ZGVm',
  'data:image/jpeg;base64,Z2hp',
  'data:image/jpeg;base64,amts'
 ];
 try{
  ctx.testPhotos=images;
  run("data.draft={id:'multi-photo-fixture',propertyId:'al-sadd',type:'move-in',selected:['Bedroom::Wardrobe','Kitchen::Wall'],custom:[],details:{'Bedroom::Wardrobe':{condition:'Damaged',ack:true,photo:null},'Kitchen::Wall':{condition:'Good',ack:false,photo:null}}};data.selectedKey='Bedroom::Wardrobe';nav('condition')");
  assert.equal(run("updateItemPhotos(detail(),testPhotos.slice(0,3))"),true);
  assert.equal(run("itemPhotos(detail()).length"),3);
  assert.equal(run('detail().photo'),images[0]);
  assert.equal(run('detail().additionalPhotos[0]'),images[1]);
  assert.equal(run('detail().additionalPhotos[1]'),images[2]);
  assert.equal(run('detail().ack'),false);
  assert.equal(run('checkDraft().missing.length'),1);
  run('render()');
  assert.equal((el('app').innerHTML.match(/data-a="view-draft-photo"/g)||[]).length,3);
  assert.equal(run("updateItemPhotos(detail(),[testPhotos[3]],1)"),true);
  assert.equal(run('detail().photo'),images[0]);
  assert.equal(run('detail().additionalPhotos[0]'),images[3]);
  assert.equal(run('detail().additionalPhotos[1]'),images[2]);
  assert.equal(run('itemPhotos(data.draft.details["Kitchen::Wall"]).length'),0);
  assert.equal(run('removeItemPhoto(detail(),0)'),true);
  assert.equal(run('detail().photo'),images[3]);
  assert.equal(run('itemPhotos(detail()).length'),2);
  assert.equal(run('removeItemPhoto(detail(),1)'),true);
  assert.equal(run('itemPhotos(detail()).length'),1);
  assert.equal(run('removeItemPhoto(detail(),0)'),true);
  assert.equal(run('itemPhotos(detail()).length'),0);
  assert.equal(run('checkDraft().missing.includes("Bedroom::Wardrobe")'),true);
  assert.equal(run('removeItemPhoto(detail(),0)'),false);
 }finally{
  ctx.photoPrior=previous;
  run("data.draft=photoPrior.draft;data.selectedKey=photoPrior.key;data.page=photoPrior.page;persist();render()");
  delete ctx.photoPrior;delete ctx.testPhotos;
 }
});
test('Legacy single-photo records and new multi-photo records remain viewable',()=>{
 const photoA='data:image/jpeg;base64,YWJj',photoB='data:image/jpeg;base64,ZGVm';
 ctx.photoRecord={id:'record-photos',type:'move-in',date:'2026-11-28T12:00:00Z',items:[{key:'Bedroom::Wardrobe',room:'Bedroom',name:'Wardrobe',condition:'Good',photo:photoA,additionalPhotos:[photoB]}]};
 try{
  const rendered=run("recordHtml(photoRecord,'Bedroom::Wardrobe')");
  assert.match(rendered,/data-a="view-photo"/);
  assert.match(rendered,/data-i="0"/);
  assert.match(rendered,/data-i="1"/);
  assert.match(rendered,/Photo 2/);
  const legacy=run("itemPhotos({photo:'data:image/jpeg;base64,YWJj'})");
  assert.equal(legacy.length,1);
 }finally{delete ctx.photoRecord}
});
test('Full photo viewer displays retake/remove only for an active draft',()=>{
 const old={draft:run('data.draft'),selected:run('data.selectedKey')};
 try{
  ctx.testViewerPhoto='data:image/jpeg;base64,YWJj';
  run("data.draft={id:'viewer-photos',propertyId:'al-sadd',type:'move-in',selected:['Bedroom::Wardrobe'],custom:[],details:{'Bedroom::Wardrobe':{condition:'Good',ack:false,photo:testViewerPhoto}}};data.selectedKey='Bedroom::Wardrobe'");
  run("openPhoto(testViewerPhoto,'Photo 1',{kind:'draft',draftId:'viewer-photos',key:'Bedroom::Wardrobe',index:0})");
  assert.equal(el('photo-dialog').open,true);
  assert.equal(el('photo-edit-actions').hidden,false);
  run("closePhoto();openPhoto(testViewerPhoto,'History photo')");
  assert.equal(el('photo-edit-actions').hidden,true);
 }finally{
  run("closePhoto()");
  ctx.viewerPrior=old;
  run("data.draft=viewerPrior.draft;data.selectedKey=viewerPrior.selected;render()");
  delete ctx.viewerPrior;delete ctx.testViewerPhoto;
 }
});
test('Camera button uses camera preview without invoking gallery file chooser on either platform',()=>{
 for(const p of ['app/src/main/assets/app.js','docs/app.js']){
  const js=fs.readFileSync(path.join(__dirname,p),'utf8');
  assert.match(js,/case 'camera':photoReplacementIndex=null;await openCamera\(\);break;/);
  assert.match(js,/function openCamera\(\)/);
  assert.match(js,/function updateItemPhotos\(/);
  assert.match(js,/function removeItemPhoto\(/);
  assert.match(js,/async function handleGalleryFiles\(input\)/);
  assert.match(js,/if\(t.id==='gallery-input'\)/);
  assert.match(js,/data-a="camera"/);
  assert.match(js,/class="outline-btn gallery-picker"/);
  assert.doesNotMatch(js,/gallery\.addEventListener\('change'/);
  assert.doesNotMatch(js,/case 'camera':pickPhotoCamera\(\)/);
  assert.match(js,/videoUri/);
 }
 const html=fs.readFileSync(path.join(__dirname,'docs/index.html'),'utf8');
 assert.doesNotMatch(html,/id="pwa-photo-capture"/);
 for(const file of ['docs/index.html','app/src/main/assets/index.html']){
  const source=fs.readFileSync(path.join(__dirname,file),'utf8');
  assert.doesNotMatch(source,/id="gallery-input"/);
  assert.match(source,/data-photo="retake"/);
  assert.match(source,/data-photo="remove"/);
  assert.match(source,/id="pwa-video-player"|id="photo-dialog"/);
 }
 for(const p of ['app/src/main/assets/styles.css','docs/styles.css']){
  const css=fs.readFileSync(path.join(__dirname,p),'utf8');
  assert.match(css,/\.photo-edit-actions\[hidden\]\{display:none\}/);
  assert.match(css,/\.photo-gallery-thumb/);
  assert.match(css,/\.gallery-picker \.gallery-file-input\{/);
 }
});

test('Custom item category descriptions keep stable saved values on Android and iPhone',()=>{
 for(const p of ['app/src/main/assets/app.js','docs/app.js']){
  const js=fs.readFileSync(path.join(__dirname,p),'utf8');
  assert.match(js,/<option value="Furniture">Furniture \(Movable items\)<\/option>/);
  assert.match(js,/<option value="Fixture">Fixture \(Items attached to property\)<\/option>/);
  assert.match(js,/<option value="Other">Other<\/option>/);
 }
});
test('Gallery file input is attached to visible Gallery control on both platforms',()=>{
 for(const p of ['app/src/main/assets/app.js','docs/app.js']){
  const js=fs.readFileSync(path.join(__dirname,p),'utf8');
  assert.match(js,/class="outline-btn gallery-picker"/);
  assert.match(js,/id="gallery-input" class="gallery-file-input"/);
  assert.match(js,/accept="image\/\*,\.heic,\.heif" multiple/);
  assert.doesNotMatch(js,/case 'gallery':pickGallery\(\)/);
  assert.doesNotMatch(js,/function pickGallery\(\)/);
  assert.match(js,/handleGalleryFiles\(t\)/);
  assert.match(js,/if\(t.id==='gallery-input'\)/);
  assert.match(js,/if\(!updateItemPhotos\(item,photos\)\)/);
  assert.match(js,/const files=Array.from\(input\?\.files\|\|\[\]\)/);
 }
});
test('Move-in and Move-out selection can be cleared by tapping again',()=>{
 run("data.page='dashboard';data.newInspectionOpen=true;data.newInspectionChoice=null;render()");
 run("selectInspectionType('move-in')");
 assert.equal(run('data.newInspectionChoice'),'move-in');
 run("selectInspectionType('move-in')");
 assert.equal(run('data.newInspectionChoice'),null);
 assert.match(el('app').innerHTML,/data-a="new" disabled/);
 run("selectInspectionType('move-out')");
 assert.equal(run('data.newInspectionChoice'),'move-out');
 run("selectInspectionType('move-in')");
 assert.equal(run('data.newInspectionChoice'),'move-in');
 run("selectInspectionType('move-in')");
 assert.equal(run('data.newInspectionChoice'),null);
});
test('The selected condition can be cleared without removing photos or room selections',()=>{
 run("data.draft={id:'deselect-condition',propertyId:'al-sadd',type:'move-in',selected:['Bedroom::Wardrobe'],custom:[],details:{'Bedroom::Wardrobe':{condition:'Unsure',ack:true,photo:'data:image/jpeg;base64,YWJj'}}};data.drafts=[data.draft];data.selectedKey='Bedroom::Wardrobe';nav('condition')");
 assert.equal(run("clearSelectedCondition('Unsure')"),true);
 assert.equal(run("detail().condition"),'');
 assert.equal(run("detail().ack"),false);
 assert.equal(run("detail().photo"),'data:image/jpeg;base64,YWJj');
 assert.equal(run('data.draft.selected.length'),1);
 assert.equal(run('checkDraft().canFinish'),false);
 assert.equal(run("clearSelectedCondition('Unsure')"),false);
 assert.equal(run("setItemCondition('Good')"),true);
 assert.equal(run("detail().condition"),'Good');
 run("data.draft=null;data.drafts=[];data.selectedKey=null;nav('dashboard')");
});
test('Missing-photo acknowledgment can be undone before finishing',()=>{
 run("data.draft={id:'undo-ack',propertyId:'al-sadd',type:'move-in',selected:['Bedroom::Wardrobe'],custom:[],details:{'Bedroom::Wardrobe':{condition:'Good',ack:true,photo:null}}};data.drafts=[data.draft];data.selectedKey='Bedroom::Wardrobe';nav('review')");
 run("data.openedRoom='Bedroom';render()");
 assert.match(el('app').innerHTML,/data-a="undo-ack"/);
 assert.equal(run('checkDraft().canFinish'),true);
 assert.equal(run("undoEvidenceAcknowledgment('Bedroom::Wardrobe')"),true);
 assert.equal(run("data.draft.details['Bedroom::Wardrobe'].ack"),false);
 assert.equal(run('checkDraft().canFinish'),false);
 assert.equal(run("undoEvidenceAcknowledgment('Bedroom::Wardrobe')"),false);
 run("data.draft=null;data.drafts=[];data.selectedKey=null;nav('dashboard')");
});
test('Condition label and radio both support tapping again to deselect',()=>{
 for(const path of ['app/src/main/assets/app.js','docs/app.js']){
  const js=fs.readFileSync(require('node:path').join(__dirname,path),'utf8');
  assert.match(js,/data-condition="\$\{c\}"/);
  assert.match(js,/selectedLabel=e\.target\.closest\('\.condition-choice'\)/);
  assert.match(js,/case 'undo-ack':undoEvidenceAcknowledgment\(v\)/);
 }
});
test('Left-edge Back uses existing destinations and respects open dialogs',()=>{
 const previous={
  draft:run('data.draft'),drafts:run('data.drafts'),page:run('data.page'),
  selectedKey:run('data.selectedKey'),returnReview:run('data.returnReview'),
  showPropertyForm:run('data.showPropertyForm')
 };
 const overlays=['camera-dialog','photo-dialog','confirm-dialog','room-complete-dialog','pwa-video-dialog'];
 const previousOverlayState=overlays.map(id=>el(id).open);
 overlays.forEach(id=>{el(id).open=false});
 try{
  run("data.draft={id:'swipe-test',propertyId:'al-sadd',type:'move-in',selected:['Bedroom::Wardrobe'],details:{'Bedroom::Wardrobe':{condition:'Good'}},custom:[],rooms:baseDraftRooms()};data.drafts=[data.draft];data.selectedKey='Bedroom::Wardrobe';data.showPropertyForm=false;data.returnReview=false;nav('condition')");
  assert.equal(run('leftEdgeBackDestination()'),'rooms');
  assert.equal(run('moveProofLeftEdgeBack()'),true);
  assert.equal(run('data.page'),'rooms');
  assert.equal(run('moveProofLeftEdgeBack()'),true);
  assert.equal(run('data.page'),'dashboard');
  assert.equal(run('moveProofLeftEdgeBack()'),false);
  run("nav('review')");
  assert.equal(run('leftEdgeBackDestination()'),'condition');
  assert.equal(run('moveProofLeftEdgeBack()'),true);
  assert.equal(run('data.page'),'condition');
  run("data.returnReview=true;nav('condition')");
  assert.equal(run('leftEdgeBackDestination()'),'review');
  el('photo-dialog').open=true;
  assert.equal(run('leftEdgeBackDestination()'),null);
  assert.equal(run('moveProofLeftEdgeBack()'),false);
  el('photo-dialog').open=false;
  assert.equal(run('moveProofLeftEdgeBack()'),true);
  assert.equal(run('data.page'),'review');
 }finally{
  overlays.forEach((id,i)=>{el(id).open=previousOverlayState[i]});
  ctx.swipeRestore=previous;
  run("data.draft=swipeRestore.draft;data.drafts=swipeRestore.drafts;data.page=swipeRestore.page;data.selectedKey=swipeRestore.selectedKey;data.returnReview=swipeRestore.returnReview;data.showPropertyForm=swipeRestore.showPropertyForm;render()");
  delete ctx.swipeRestore;
 }
});
test('Android keeps its left-edge Back gesture; Safari uses native history',()=>{
 const android=fs.readFileSync(path.join(__dirname,'app/src/main/assets/app.js'),'utf8');
 const web=fs.readFileSync(path.join(__dirname,'docs/app.js'),'utf8');
 assert.match(android,/touch\.clientX>24/);
 assert.match(android,/dx>=65/);
 assert.match(android,/addEventListener\('touchstart'/);
 assert.match(web,/function moveProofInitBrowserHistory\(/);
 assert.match(web,/history\.pushState\(/);
 assert.match(web,/history\.replaceState\(/);
 assert.match(web,/addEventListener\('popstate'/);
 assert.doesNotMatch(web,/addEventListener\('touchstart'/);
 assert.doesNotMatch(web,/function moveProofRightEdgeForward\(/);
 const java=fs.readFileSync(path.join(__dirname,'app/src/main/java/qa/moveproof/inspection/MainActivity.java'),'utf8');
 assert.match(java,/moveProofLeftEdgeBack\(\)/);
});
test('Web Rooms and items header hides inspection subtitle, Android remains unchanged',()=>{
 const web=fs.readFileSync(path.join(__dirname,'docs/app.js'),'utf8');
 const android=fs.readFileSync(path.join(__dirname,'app/src/main/assets/app.js'),'utf8');
 assert.ok(web.includes("navhead('Rooms & items','')"));
 assert.ok(!web.includes("navhead('Rooms & items',`${propName"));
 assert.ok(android.includes("navhead('Rooms & items',`${propName"));
});
test('Safari history: Start Move-in, Rooms, native swipe Back returns to Dashboard',()=>{
 const source=fs.readFileSync(path.join(__dirname,'docs/app.js'),'utf8');
 const browserEvents={}, documentEvents={}, browserNodes={}, browserEntries=[{state:null}];
 let cursor=0;
 function webEl(id){
  if(!browserNodes[id])browserNodes[id]={
   id,open:false,innerHTML:'',textContent:'',value:'',style:{},
   classList:{add(){},remove(){}},handlers:{},clientWidth:390,clientHeight:600,
   addEventListener(name,handler){this.handlers[name]=handler},
   focus(){},setAttribute(){},showModal(){this.open=true},close(){this.open=false},
   getContext(){return {drawImage(){}}},toDataURL(){return 'data:image/jpeg;base64,ZmFrZQ=='},
   play:async()=>{}
  };
  return browserNodes[id];
 }
 const browserHistory={
  get state(){return browserEntries[cursor].state},
  replaceState(state){browserEntries[cursor]={state}},
  pushState(state){browserEntries.splice(cursor+1);browserEntries.push({state});cursor++},
  go(delta){
   const next=cursor+delta;
   assert.ok(next>=0&&next<browserEntries.length,'Unexpected browser history exit');
   cursor=next;
   browserEvents.popstate?.({state:browserEntries[cursor].state});
  }
 };
 const webWindow={
  history:browserHistory,isSecureContext:true,scrollTo(){},
  addEventListener(name,handler){browserEvents[name]=handler}
 };
 const webDocument={
  getElementById:webEl,createElement:tag=>webEl('created-'+tag),
  querySelector:()=>webEl('query'),
  addEventListener(name,handler){documentEvents[name]=handler}
 };
 const webStorage=new Map();
 const context=vm.createContext({
  document:webDocument,window:webWindow,navigator:{},
  localStorage:{getItem:k=>webStorage.get(k)||null,setItem:(k,v)=>webStorage.set(k,v)},
  crypto:require('node:crypto').webcrypto,structuredClone,Date,Math,JSON,String,
  console,clearTimeout,setTimeout,confirm:()=>true
 });
 vm.runInContext(source,context,{filename:'docs/app.js'});
 const evalWeb=expression=>vm.runInContext(expression,context);
 assert.equal(browserHistory.state.route.page,'dashboard');
 assert.equal(browserEntries.length,1);
 assert.equal(documentEvents.touchstart,undefined,'Safari edge gesture must not be hijacked');
 // The actual start-inspection action is synchronous and creates a real history entry.
 evalWeb("data.newInspectionOpen=true;data.newInspectionChoice='move-in';beginNewInspection()");
 assert.equal(evalWeb('data.page'),'rooms');
 assert.equal(browserEntries.length,2);
 assert.equal(browserHistory.state.route.page,'rooms');
 browserHistory.go(-1); // iPhone Safari's native left-edge Back gesture
 assert.equal(evalWeb('data.page'),'dashboard');
 assert.equal(cursor,0);
 assert.equal(evalWeb('data.drafts.length'),1);
 browserHistory.go(1);
 assert.equal(evalWeb('data.page'),'rooms');
 // Moving deeper adds another browser entry. Back returns to Rooms, not Safari.
 evalWeb("data.draft.selected=['Bedroom::Wardrobe'];data.selectedKey='Bedroom::Wardrobe';nav('condition')");
 assert.equal(evalWeb('data.page'),'condition');
 assert.equal(browserEntries.length,3);
 browserHistory.go(-1);
 assert.equal(evalWeb('data.page'),'rooms');
 // The app's visible Back button uses browser history instead of creating a loop.
 const element={dataset:{a:'nav',v:'dashboard'}};
 webEl('app').handlers.click({target:{closest(selector){return selector==='[data-a]'?element:null}}});
 assert.equal(evalWeb('data.page'),'dashboard');
 assert.equal(cursor,0);
 assert.equal(browserEntries.length,3);
});
(async()=>{

  try{
    const original={draft:run('data.draft'),drafts:run('data.drafts'),key:run('data.selectedKey'),page:run('data.page')};
    ctx.Image=class{
      constructor(){this.naturalWidth=900;this.naturalHeight=600}
      set src(v){this.srcValue=v;if(this.onload)this.onload()}
    };
    ctx.FileReader=class{
      readAsDataURL(file){this.result=file.payload||'data:image/jpeg;base64,YWJj';if(this.onload)this.onload()}
    };
    run("data.draft={id:'gallery-e2e',propertyId:'al-sadd',type:'move-in',selected:['Bedroom::Wardrobe','Kitchen::Wall'],custom:[],details:{'Bedroom::Wardrobe':{condition:'Good',photo:'data:image/jpeg;base64,Y2FtZXJh',additionalPhotos:[],ack:false},'Kitchen::Wall':{condition:'Good',photo:null,ack:false}}};data.selectedKey='Bedroom::Wardrobe';data.drafts=[data.draft];nav('condition')");
    ctx.galleryTestInput={id:'gallery-input',value:'three photos',files:[
      {name:'first.jpg',type:'image/jpeg',size:123,payload:'data:image/jpeg;base64,YWJj'},
      {name:'second.jpg',type:'image/jpeg',size:234,payload:'data:image/jpeg;base64,ZGVm'},
      {name:'unsupported.txt',type:'text/plain',size:101,payload:'data:text/plain;base64,aGVsbG8='}
    ]};
    await run('handleGalleryFiles(galleryTestInput)');
    assert.equal(ctx.galleryTestInput.value,'');
    assert.equal(run("itemPhotos(data.draft.details['Bedroom::Wardrobe']).length"),3);
    assert.equal(run("itemPhotos(data.draft.details['Kitchen::Wall']).length"),0);
    assert.equal((el('app').innerHTML.match(/data-a="view-draft-photo"/g)||[]).length,3);
    ctx.galleryTestInput.files=[{name:'third.jpg',type:'image/jpeg',size:250,payload:'data:image/jpeg;base64,Z2hp'}];
    await run('handleGalleryFiles(galleryTestInput)');
    assert.equal(run("itemPhotos(data.draft.details['Bedroom::Wardrobe']).length"),4);
    assert.equal((el('app').innerHTML.match(/data-a="view-draft-photo"/g)||[]).length,4);
    const persisted=JSON.parse(storage.get('moveproof-qatar-prototype-v1'));
    assert.equal(persisted.drafts.find(d=>d.id==='gallery-e2e').details['Bedroom::Wardrobe'].additionalPhotos.length,3);
    // Gallery works on an item with zero existing photos, too.
    run("data.selectedKey='Kitchen::Wall';nav('condition')");
    ctx.galleryTestInput.files=[{name:'kitchen.jpeg',type:'image/jpeg',size:120,payload:'data:image/jpeg;base64,a2l0Y2hlbg=='}];
    await run('handleGalleryFiles(galleryTestInput)');
    assert.equal(run("itemPhotos(data.draft.details['Kitchen::Wall']).length"),1);
    outputs.push({test:'Gallery after camera + repeated gallery + first gallery + partial failure',status:'PASS'});
    ctx.galleryOldState=original;
    run('data.draft=galleryOldState.draft;data.drafts=galleryOldState.drafts;data.selectedKey=galleryOldState.key;data.page=galleryOldState.page;render()');
    delete ctx.galleryOldState;delete ctx.galleryTestInput;delete ctx.FileReader;delete ctx.Image;
  }catch(error){
    outputs.push({test:'Gallery after camera + repeated gallery + first gallery + partial failure',status:'FAIL',error:String(error)});
    process.exitCode=1;
  }
  try {
    run("startNew();data.draft.selected=['Bedroom::Wardrobe'];data.selectedKey='Bedroom::Wardrobe';nav('condition')");
    ctx.navigator.mediaDevices={getUserMedia:async()=>({getTracks:()=>[{stop(){}}]})};
    el('camera-video').readyState=4;
    el('camera-video').videoWidth=640;
    el('camera-video').videoHeight=480;
    await run('openCamera()');
    assert.ok(el('camera-dialog').open);
    run('capture()');
    assert.equal(run("data.draft.details['Bedroom::Wardrobe'].photo"),'data:image/jpeg;base64,ZmFrZQ==');
    assert.equal(el('camera-dialog').open,false);
    outputs.push({test:'Simulated JS camera open and photo capture',status:'PASS'});
  } catch (e) { outputs.push({test:'Simulated JS camera open and photo capture',status:'FAIL',error:String(e)}); process.exitCode=1; }
  console.log(outputs.map(x=>`${x.status}: ${x.test}${x.error?' — '+x.error:''}`).join('\n'));
  fs.writeFileSync(path.join(__dirname,'test_results.json'),JSON.stringify({tests:outputs,passed:outputs.filter(x=>x.status==='PASS').length,total:outputs.length,notes:'Source-level and simulated-camera tests, NOT a compiled APK or real Android device test.'},null,2));
})();
