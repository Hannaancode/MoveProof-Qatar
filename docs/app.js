/* MoveProof Qatar iPhone Safari test build. All records remain local to this web app. */
const MOVE_PROOF_WEB = true;
'use strict';
const STORE = 'moveproof-qatar-ios-pwa-v1';
const ROOMS = [
  {name:'Living Room', icon:'sofa', items:['Wall','Flooring','Sofa','Window']},
  {name:'Bedroom', icon:'bed', items:['Wall','Flooring','Wardrobe','AC','Door','Window']},
  {name:'Kitchen', icon:'grid', items:['Wall','Countertop','Cabinets','Flooring']},
  {name:'Bathroom', icon:'droplet', items:['Wall','Flooring','Sink','Door']},
  {name:'Other Room', icon:'plus', items:[]},
];
const DEFAULT_PROPERTIES = [{id:'al-sadd',name:'Al Sadd Apartment',type:'Apartment'},{id:'west-bay',name:'West Bay Apartment',type:'Apartment'}];
// The old test version accidentally persisted fictional 2025 records as real history.
// Omit them on new installs, and filter them from existing installs without touching real user records.
const isRealRecord = r => !!r && typeof r === 'object' && r.demo !== true && r.id !== 'sample-in' && r.id !== 'sample-out';
const paths={
  home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  clipboard:'<rect x="5" y="5" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M9 13h6M9 17h4"/>',
  folder:'<path d="M3 7V5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  file:'<path d="M5 2h9l5 5v15H5zM14 2v6h5M9 13h6M9 17h6"/>',
  chevron:'<path d="m9 18 6-6-6-6"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  up:'<path d="m6 15 6-6 6 6"/>',
  arrow:'<path d="M19 12H5m6-6-6 6 6 6"/>',
  camera:'<path d="M4 6h4l2-3h4l2 3h4a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/><circle cx="12" cy="13" r="4"/>',
  image:'<rect x="2" y="3" width="20" height="18" rx="2"/><circle cx="8" cy="9" r="2"/><path d="m2 19 6-6 4 3 3-3 7 6"/>',
  alert:'<path d="m10.5 3-9 16a2 2 0 0 0 1.7 3h17.6a2 2 0 0 0 1.7-3l-9-16a2 2 0 0 0-3 0zM12 9v5M12 18h.01"/>',
  check:'<path d="m5 12 4 4 10-10"/>',
  clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  bed:'<path d="M2 4v17M22 21V4M2 16h20M4 10h16a2 2 0 0 1 2 2v4H2v-4a2 2 0 0 1 2-2zM5 8V6h6v4"/>',
  sofa:'<path d="M4 12V8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v4M3 12a2 2 0 0 1 3 1v4h12v-4a2 2 0 1 1 4 0v6H2v-6a2 2 0 0 1 1-1zM5 19v3M19 19v3"/>',
  grid:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 9v12M15 9v12"/>',
  droplet:'<path d="M12 2s-7 8-7 13a7 7 0 0 0 14 0c0-5-7-13-7-13z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  refresh:'<path d="M20 7V3l-4 1M20 4a9 9 0 1 0 3 8"/>',
  shield:'<path d="m12 2 9 4v6c0 5-3.5 8.5-9 10-5.5-1.5-9-5-9-10V6z"/><path d="m8 12 3 3 5-6"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',
  lock:'<rect x="4" y="10" width="16" height="12" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  video:'<rect x="2" y="5" width="15" height="14" rx="2"/><path d="m17 10 5-3v10l-5-3"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',
  info:'<circle cx="12" cy="12" r="10"/><path d="M12 11v6M12 7h.01"/>',
  edit:'<path d="m3 17 14-14 4 4-14 14H3zM14 6l4 4"/>',
};
const ico=(name,size=20)=>`<span class="icon" style="width:${size}px;height:${size}px" aria-hidden="true"><svg viewBox="0 0 24 24">${paths[name]||paths.info}</svg></span>`;
const escapeHtml=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtDate=x=>new Date(x).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});
const id=()=>globalThis.crypto?.randomUUID?.()||'id-'+Date.now()+'-'+Math.floor(Math.random()*9999);
const itemKey=(room,name)=>`${room}::${name}`;
const parseKey=k=>{const pos=k.indexOf('::');return {room:k.slice(0,pos),name:k.slice(pos+2)};};
const propertyById=x=>data.properties.find(p=>p.id===x);
const propName=x=>propertyById(x)?.name||'Property';
const propAddress=x=>{const p=propertyById(x);if(!p)return '';return [p.zone&&`Zone ${p.zone}`,p.street&&`Street ${p.street}`,p.building&&`${p.type==='Villa'?'Villa':'Building'} ${p.building}`,p.unit&&`Unit ${p.unit}`].filter(Boolean).join(' · ')};
const stored=(()=>{try{return JSON.parse(localStorage.getItem(STORE)||'null');}catch{return null}})();
const storedDrafts=(Array.isArray(stored?.drafts)?stored.drafts:(stored?.draft?[stored.draft]:[])).filter(d=>d&&typeof d==='object'&&d.id&&Array.isArray(d.selected)&&d.details);
const activeDraft=storedDrafts.find(d=>d.id===stored?.activeDraftId)||(stored?.draft?storedDrafts[0]:null);
const data={properties:Array.isArray(stored?.properties)?stored.properties.filter(p=>p&&p.id):structuredClone(DEFAULT_PROPERTIES),showPropertyForm:false,editingPropertyId:null,deletePropertyMode:false,propertyMenuOpen:false,newInspectionOpen:false,newInspectionChoice:null,moveoutIndependentOpen:false,records:Array.isArray(stored?.records)?stored.records.filter(isRealRecord):[],drafts:storedDrafts,draft:activeDraft,propertyId:(Array.isArray(stored?.properties)?(stored.properties.some(p=>p?.id===stored?.propertyId)?stored.propertyId:(stored.properties.find(p=>p?.id)?.id||null)):'al-sadd'),type:stored?.type||'move-in',page:'dashboard',flashInspectHeader:false,itemPickerOpen:false,openedRoom:'',roomFormOpen:false,roomFormType:'Other',customFormRoom:null,selectedKey:null,returnReview:false,photoError:'',skipPhoto:false,recordsProperty:stored?.propertyId||null,lastInspectionId:null,recordsItem:'Bedroom::Wardrobe',recordsRoom:'',recordsDeleteOpen:false,lastFinishedId:null,toastTimer:null,cameraStream:null};
const app=document.getElementById('app');const dlg=document.getElementById('camera-dialog');const video=document.getElementById('camera-video');
function persist(){try{if(data.draft)data.draft.updatedAt=new Date().toISOString();localStorage.setItem(STORE,JSON.stringify({properties:data.properties,records:data.records,drafts:data.drafts,activeDraftId:data.draft?.id||null,propertyId:data.propertyId,type:data.type}));return true}catch(err){toast('Storage limit reached. Photos may not survive a refresh; try fewer or smaller pictures.');return false}}
function toast(message){const t=document.getElementById('toast');t.textContent=message;t.classList.add('show');clearTimeout(data.toastTimer);data.toastTimer=setTimeout(()=>t.classList.remove('show'),4000)}
// Safari owns its edge-back gesture. Give each user-initiated screen transition
// a genuine same-document history entry, rather than trying to cancel Safari's swipe.
const moveProofBrowserRoutes=[];
let moveProofBrowserIndex=-1;
let moveProofRestoringHistory=false;
function moveProofRouteSnapshot(){
 return {page:data.page,draftId:data.draft?.id||null,selectedKey:data.selectedKey,
  returnReview:data.returnReview,openedRoom:data.openedRoom,
  recordsProperty:data.recordsProperty,recordsRoom:data.recordsRoom,
  recordsItem:data.recordsItem,lastInspectionId:data.lastInspectionId,lastFinishedId:data.lastFinishedId};
}
function moveProofBrowserState(index,route){
 return {__moveProofRoute:true,index,route};
}
function moveProofRecordBrowserRoute(){
 if(moveProofRestoringHistory||moveProofBrowserIndex<0)return;
 const history=window.history;
 if(typeof history?.pushState!=='function')return;
 const route=moveProofRouteSnapshot();
 const next=moveProofBrowserIndex+1;
 try{
  // Called synchronously from the screen's user action. WebKit can skip
  // script-created entries that lack user activation during a native swipe.
  history.pushState(moveProofBrowserState(next,route),'');
  moveProofBrowserRoutes.splice(next);
  moveProofBrowserRoutes.push(route);
  moveProofBrowserIndex=next;
 }catch(err){console.warn('MoveProof browser navigation history unavailable',err)}
}
function moveProofNavigatePreviously(page){
 if(moveProofBrowserIndex<=0||typeof window.history?.go!=='function')return false;
 // A back control should traverse actual browser history, not add another entry.
 let index=-1;
 if(page==='dashboard'){
  for(let i=moveProofBrowserIndex-1;i>=0;i--){
   if(moveProofBrowserRoutes[i]?.page==='dashboard'){index=i;break}
  }
 }else if(moveProofBrowserRoutes[moveProofBrowserIndex-1]?.page===page){
  index=moveProofBrowserIndex-1;
 }
 if(index<0)return false;
 window.history.go(index-moveProofBrowserIndex);
 return true;
}
function moveProofInitBrowserHistory(){
 const history=window.history;
 if(typeof history?.replaceState!=='function'||typeof history?.pushState!=='function')return;
 const route=moveProofRouteSnapshot();
 try{
  history.replaceState(moveProofBrowserState(0,route),'');
  moveProofBrowserRoutes.splice(0,moveProofBrowserRoutes.length,route);
  moveProofBrowserIndex=0;
 }catch(err){console.warn('MoveProof browser navigation setup unavailable',err);return}
 window.addEventListener('popstate',event=>{
  const state=event.state;
  if(!state?.__moveProofRoute||!state.route)return;
  const route=state.route;
  moveProofRestoringHistory=true;
  try{
   if(route.draftId){
    const matchingDraft=data.drafts.find(d=>d.id===route.draftId);
    if(matchingDraft)data.draft=matchingDraft;
   }
   data.selectedKey=route.selectedKey||null;
   data.returnReview=!!route.returnReview;
   data.openedRoom=route.openedRoom||'';
   data.recordsProperty=route.recordsProperty||null;
   data.recordsRoom=route.recordsRoom||'';
   data.recordsItem=route.recordsItem||'';
   data.lastInspectionId=route.lastInspectionId||null;
   data.lastFinishedId=route.lastFinishedId||null;
   const needsDraft=['rooms','condition','review'].includes(route.page);
   nav(needsDraft&&!data.draft?'dashboard':route.page);
   moveProofBrowserIndex=state.index;
   moveProofBrowserRoutes[state.index]=route;
  }finally{moveProofRestoringHistory=false}
 });
}
function nav(page){
 const previousPage=data.page;
 if(page==='dashboard'&&data.draft)persist();
 if(page!=='dashboard'){data.propertyMenuOpen=false;data.deletePropertyMode=false}
 if(page!=='record-items')data.recordsDeleteOpen=false;
 if(page!=='moveout-select')data.moveoutIndependentOpen=false;
 if(page!=='dashboard'){data.newInspectionOpen=false;data.newInspectionChoice=null}
 stopCamera();data.itemPickerOpen=false;data.page=page;
 data.flashInspectHeader=page==='condition';data.photoError='';render();window.scrollTo(0,0);
 if(page!==previousPage)moveProofRecordBrowserRoute();
}
function header(){return `<header class="topbar"><div class="brand"><div class="brandmark">${ico('home',22)}</div><div class="brandname">MoveProof <span style="font-weight:500">Qatar</span></div></div></header>`}
function navhead(title,sub,back='dashboard',flash=false,picker=false){return `<div class="nav-header"><button type="button" class="back-icon" data-a="nav" data-v="${back}" aria-label="Back to previous screen">${ico('arrow',20)}</button><${picker?'button':'div'} ${picker?'type="button" data-a="inspect-toggle-picker" aria-controls="inspect-item-picker" aria-expanded="'+data.itemPickerOpen+'"':''} class="nav-copy${flash?' inspect-context-flash':''}${picker?' inspect-context-trigger':''}"><h1 class="nav-title">${escapeHtml(title)}</h1>${sub?`<div class="nav-sub">${escapeHtml(sub)}</div>`:''}${picker?ico(data.itemPickerOpen?'up':'down',17):''}</${picker?'button':'div'}><button type="button" class="home-icon" data-a="nav" data-v="dashboard" aria-label="Go directly to main menu" title="Main menu">${ico('home',20)}</button></div>`}
function stepper(active){const names=['Type','Rooms & Items','Inspect','Review'];return `<div class="stepper" aria-label="Inspection progress">${names.map((n,i)=>`<button type="button" class="step ${active===i+1?'active':active>i+1?'done':''}" data-a="inspection-step" data-v="${i+1}" ${active===i+1?'aria-current="step"':''} aria-label="Go to ${n} step"><span class="num">${active>i+1?ico('check',15):i+1}</span><span>${n}</span></button>`).join('')}</div>`}
function goToInspectionStep(step){
 if(!data.draft)return;
 if(step===1){nav('dashboard');return}
 if(step===2){nav('rooms');return}
 if(!data.draft.selected.length){toast('Select at least one item in Rooms & Items first.');return}
 if(step===3){
  if(!data.draft.selected.includes(data.selectedKey))data.selectedKey=data.draft.selected.find(k=>!data.draft.details[k]?.condition)||data.draft.selected[0];
  data.returnReview=false;nav('condition');return;
 }
 if(step===4){data.openedRoom=data.openedRoom||parseKey(data.draft.selected[0]).room;nav('review')}
}
function footer(content){return `<div class="sticky-foot">${content}</div>`}
function recentInspectionsForProperty(propertyId){
 // Only completed inspections containing saved evidence for the selected property.
 // Use saved timestamps, falling back to insertion order for identical timestamps.
 return savedRecordsForProperty(propertyId).slice().sort((a,b)=>{
  const byDate=(Date.parse(b.date)||0)-(Date.parse(a.date)||0);
  return byDate||data.records.indexOf(b)-data.records.indexOf(a);
 });
}
function lastRecord(){return recentInspectionsForProperty(data.propertyId)[0]}
function propertyForm(){
 const existing=data.editingPropertyId?propertyById(data.editingPropertyId):null;
 const edit=!!existing;
 const value=(v)=>escapeHtml(v||'');
 return `<div class="property-modal-backdrop"><div class="property-modal" role="dialog" aria-modal="true" aria-labelledby="property-modal-title"><form id="property-form" novalidate><h2 id="property-modal-title">${edit?'Edit Property':'Add Property'}</h2>
 <label class="field-label" for="property-type">Property Type</label><select class="select" id="property-type" required><option value="Apartment" ${existing?.type==='Apartment'?'selected':''}>Apartment</option><option value="Villa" ${existing?.type==='Villa'?'selected':''}>Villa</option></select>
 <label class="field-label" for="property-name">Property Name</label><input class="input" id="property-name" maxlength="65" value="${value(existing?.name)}" placeholder="Property name" autocomplete="off">
 <label class="field-label" for="property-building">House Number</label><input class="input" id="property-building" type="text" inputmode="text" maxlength="12" value="${value(existing?.building)}" placeholder="e.g. 12A" required aria-describedby="property-building-error"><small id="property-building-error" class="property-input-error" role="alert"></small>
 <label class="field-label" for="property-street">Street Number</label><input class="input" id="property-street" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="12" value="${value(existing?.street)}" placeholder="Numbers only" required aria-describedby="property-street-error"><small id="property-street-error" class="property-input-error" role="alert"></small>
 <label class="field-label" for="property-zone">Zone Number</label><input class="input" id="property-zone" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="10" value="${value(existing?.zone)}" placeholder="Numbers only" required aria-describedby="property-zone-error"><small id="property-zone-error" class="property-input-error" role="alert"></small>
 <div class="property-form-actions"><button class="action-btn" type="submit">${edit?'Save Changes':'Add Property'}</button><button class="outline-btn" type="button" data-a="close-property-form">Cancel</button></div>
 <p class="property-form-footnote">Property details are saved locally on this device.</p></form></div></div>`;
}
function propertyManager(){
 const selected=propertyById(data.propertyId);
 const address=[['House No.',selected?.building],['Street',selected?.street],['Zone',selected?.zone]];
 return `<section class="property-box property-manager" aria-label="Manage properties"><span class="field-label" id="selected-property-label">Selected property</span>
 <button id="main-property" type="button" class="property-primary-trigger" data-a="toggle-property-menu" aria-controls="property-options" aria-expanded="${data.propertyMenuOpen}" aria-labelledby="selected-property-label selected-property-name"><span id="selected-property-name">${escapeHtml(selected?.name||'No available apartments')}</span>${ico(data.propertyMenuOpen?'up':'down',19)}</button>
 ${data.propertyMenuOpen?`<section id="property-options" class="property-list-panel" aria-label="Apartments and villas"><h3>APARTMENTS &amp; VILLAS</h3><div class="property-list" role="radiogroup" aria-label="Choose property">
 ${!data.properties.length?'<p class="property-delete-hint" role="status">No available apartments. Add an apartment or villa to get started.</p>':''}
  ${data.properties.map(p=>`<div class="property-row ${p.id===data.propertyId?'is-selected':''}"><button type="button" class="property-choose" data-a="select-property" data-v="${escapeHtml(p.id)}" role="radio" aria-checked="${p.id===data.propertyId}" aria-label="Select ${escapeHtml(p.name)}"><span class="property-radio" aria-hidden="true"></span><span class="property-identity"><strong>${escapeHtml(p.name)}</strong><small>${escapeHtml(p.type)}</small></span></button>${data.deletePropertyMode?`<button type="button" class="property-small-action property-delete" data-a="delete-property" data-v="${escapeHtml(p.id)}" aria-label="Delete ${escapeHtml(p.name)}">${ico('trash',19)}</button>`:`<button type="button" class="property-small-action property-edit" data-a="edit-property" data-v="${escapeHtml(p.id)}" aria-label="Edit ${escapeHtml(p.name)}">${ico('edit',18)}</button>`}</div>`).join('')}
 </div><div class="property-manager-actions">${data.deletePropertyMode?`<button type="button" class="outline-btn" data-a="toggle-delete-property-mode">Exit Delete Mode</button>`:`<button type="button" class="outline-btn" data-a="add-property">${ico('plus',16)} Add Property</button>${data.properties.length?'<button type="button" class="action-btn" data-a="toggle-delete-property-mode">Delete Property</button>':''}`}</div>${data.deletePropertyMode?`<p class="property-delete-hint">Choose the delete icon beside a property, or exit deletion mode.</p>`:''}</section>`:''}
 <div class="property-address-bar">${address.map(([label,val])=>`<div><strong>${label}</strong><span>${escapeHtml(val||'Not entered')}</span></div>`).join('')}</div></section>`;
}
function propertyFieldError(field,message){
 const node=document.getElementById('property-'+field+'-error');
 const input=document.getElementById('property-'+field);
 if(node)node.textContent=message;
 if(input)input.setAttribute('aria-invalid',message?'true':'false');
}
function validatePropertyInput(field,value){
 if(field==='building')return /^\d+[A-Za-z]?$/.test(value)?'':'Enter a house number, optionally ending with one letter (e.g. 12A).';
 if(field==='street'||field==='zone')return /^\d+$/.test(value)?'':'Numbers only.';
 return '';
}
function openPropertyForm(propertyId=null){
 data.editingPropertyId=propertyId;
 data.showPropertyForm=true;
 data.deletePropertyMode=false;
 render();document.getElementById('property-type')?.focus();
}
function closePropertyForm(){data.showPropertyForm=false;data.editingPropertyId=null;render()}
function requestPropertyDeletion(propertyId){
 const p=propertyById(propertyId);
 if(!p)return;
 
 if(data.records.some(r=>r.propertyId===propertyId)||data.drafts.some(d=>d.propertyId===propertyId)){
  toast('This property has inspections or drafts. Delete those records first to protect your evidence.');return;
 }
 requestDeletion({kind:'property',id:propertyId},'Delete Property?',`Delete ${p.name} from your saved properties? This cannot be undone.`);
}
function dashboard(){const last=lastRecord();return `${header()}<div class="page dashboard"><div class="dashboard-intro"><h1 class="workspace-title">Your inspection workspace</h1><p class="subhead">Keep a clear record of your rental home's condition at move-in and move-out. Document rooms and furniture with photos, written notes and dates, then review the evidence whenever you need it.</p><button type="button" class="learn-more-link" data-a="learn-more">Learn more ${ico('chevron',15)}</button></div>
${propertyManager()}
${data.showPropertyForm?propertyForm():''}
<section class="hero-card" aria-label="Start new inspection"><button type="button" class="hero-dropdown-trigger" id="new-inspection-toggle" data-a="toggle-new-inspection" aria-expanded="${data.newInspectionOpen}" aria-controls="new-inspection-options"><span class="hero-top"><span class="hero-icon">${ico('clipboard',26)}</span><span class="hero-heading"><strong>New inspection</strong><small>Choose an inspection type to begin</small></span><span class="hero-chevron" aria-hidden="true">${ico(data.newInspectionOpen?'up':'down',19)}</span></span></button>
${data.newInspectionOpen?`<div id="new-inspection-options" class="hero-dropdown-content"><div class="choice-grid"><button type="button" data-a="set-type" data-v="move-in" class="choice ${data.newInspectionChoice==='move-in'?'selected':''}" aria-pressed="${data.newInspectionChoice==='move-in'}"><div class="choice-header">${ico('home',19)}<span class="radio-dot"></span></div><strong style="font-size:0.8125rem">Move-in</strong><span class="mini-text">Record existing conditions</span></button><button type="button" data-a="set-type" data-v="move-out" class="choice ${data.newInspectionChoice==='move-out'?'selected':''}" aria-pressed="${data.newInspectionChoice==='move-out'}"><div class="choice-header">${ico('file',19)}<span class="radio-dot"></span></div><strong style="font-size:0.8125rem">Move-out</strong><span class="mini-text">Compare with move-in</span></button></div>
<button type="button" class="action-btn light full" data-a="new" ${!data.newInspectionChoice?'disabled':''}>Start ${data.newInspectionChoice?data.newInspectionChoice+' ':''}inspection ${ico('chevron',17)}</button></div>`:''}</section>
<div class="section-title">Your activity <small>On this device</small></div>
<button class="quick-link" type="button" data-a="drafts"><span class="link-icon">${ico('file',21)}</span><span class="grow"><strong>Saved drafts</strong><small>${data.drafts.length} unfinished inspection${data.drafts.length===1?'':'s'} · Resume or delete</small></span><span class="chevron">${ico('chevron',17)}</span></button>
<button class="quick-link" type="button" data-a="records"><span class="link-icon">${ico('folder',21)}</span><span class="grow"><strong>Previous records</strong><small>View history and compare conditions</small></span><span class="chevron">${ico('chevron',17)}</span></button>
<button class="quick-link" type="button" data-a="last"><span class="link-icon">${ico('clock',21)}</span><span class="grow"><strong>Last inspection</strong><small>${last?`${last.type==='move-in'?'Move-in':'Move-out'} · ${fmtDate(last.date)}${last.demo?' · Sample':''}`:'No inspections saved'}</small></span><span class="chevron">${ico('chevron',17)}</span></button>
  <p class="footer-note">${ico('lock',13)} iPhone test version · records remain on this device · no cloud backup</p></div>`}

function selectInspectionType(value){if(value==='move-in'||value==='move-out'){data.newInspectionChoice=data.newInspectionChoice===value?null:value;render()}}
function toggleNewInspectionDropdown(){data.newInspectionOpen=!data.newInspectionOpen;data.newInspectionChoice=null;render();document.getElementById('new-inspection-toggle')?.focus()}
function beginNewInspection(){if(!propertyById(data.propertyId)){toast('Add an apartment or villa before starting an inspection.');data.newInspectionOpen=false;data.newInspectionChoice=null;data.propertyMenuOpen=true;render();return}const choice=data.newInspectionChoice;if(choice!=='move-in'&&choice!=='move-out'){toast('Choose Move-in or Move-out first.');return}data.type=choice;persist();if(choice==='move-out'){data.moveoutIndependentOpen=false;nav('moveout-select')}else startNew()}
function beginLinkedMoveOut(propertyId){if(!propertyById(propertyId))return;const state=moveOutState(propertyId);if(!state.missing.length){toast('There are no outstanding move-out items for this property.');return}startMoveOutFromHistory(propertyId,state.missing)}
function toggleIndependentOptions(){data.moveoutIndependentOpen=!data.moveoutIndependentOpen;render()}
function moveOutSelectionPage(){
 const pending=data.properties.map(property=>({property,state:moveOutState(property.id)})).filter(entry=>entry.state.missing.length>0);
 return `${header()}<div class="page">${navhead('Start move-out inspection','Choose an existing move-in or create a standalone record')}
 <div class="eyebrow">Move-out inspection</div><h2 class="flow-title">Choose how to proceed</h2>
 <p class="subhead">Properties with outstanding move-out items appear below. You can also record a move-out without a previous move-in.</p>
 <section class="section-card moveout-selector-section" aria-labelledby="moveout-pending-title">
 <h3 id="moveout-pending-title">Properties awaiting move-out</h3>
 ${pending.length?`<div class="moveout-selector-list">${pending.map(({property:p,state})=>{
   const draft=data.drafts.find(d=>d.propertyId===p.id&&d.type==='move-out'&&d.rentalPeriodId===state.periodId);
   return `<button type="button" class="moveout-selector-choice" data-a="moveout-linked" data-v="${escapeHtml(p.id)}" aria-label="${draft?'Resume':'Start'} linked move-out for ${escapeHtml(p.name)}, ${state.missing.length} outstanding items"><span class="item-badge">${ico('home',20)}</span><span class="grow"><strong>${escapeHtml(p.name)}</strong><small>${state.missing.length} item${state.missing.length===1?'':'s'} awaiting move-out</small>${draft?'<small>Resume existing move-out draft</small>':''}</span>${ico('chevron',18)}</button>`;
 }).join('')}</div>`:`<div class="notice neutral" role="status">${ico('info',18)} <span>No properties currently have outstanding move-out items.</span></div>`}
 </section>
 <section class="section-card moveout-selector-section" aria-labelledby="moveout-independent-title">
 <h3 id="moveout-independent-title">No previous move-in record?</h3>
 <p class="small-meta">Create an independent move-out inspection. It will not be linked to a move-in inspection, so historical comparison will be unavailable.</p>
 <button type="button" class="outline-btn full" data-a="moveout-independent-toggle" aria-expanded="${data.moveoutIndependentOpen}" aria-controls="moveout-independent-options">${ico('plus',16)} ${data.moveoutIndependentOpen?'Hide independent options':'Start independent move-out'} ${ico(data.moveoutIndependentOpen?'up':'down',16)}</button>
 ${data.moveoutIndependentOpen?`<div class="moveout-selector-list" id="moveout-independent-options">${data.properties.map(p=>{
   const draft=data.drafts.find(d=>d.propertyId===p.id&&d.type==='move-out'&&!d.baselineId&&!d.rentalPeriodId);
   return `<button type="button" class="moveout-selector-choice" data-a="moveout-independent" data-v="${escapeHtml(p.id)}" aria-label="${draft?'Resume independent move-out draft':'Start independent move-out'} for ${escapeHtml(p.name)}"><span class="item-badge">${ico('home',20)}</span><span class="grow"><strong>${escapeHtml(p.name)}</strong><small>${draft?'Resume independent move-out draft':'New inspection without comparison'}</small></span>${ico('chevron',18)}</button>`;
 }).join('')}</div>`:''}
 </section></div>`;
}
function startIndependentMoveOut(propertyId){
 if(!propertyById(propertyId)){toast('Select a valid property first.');return}
 const existing=data.drafts.find(d=>d.propertyId===propertyId&&d.type==='move-out'&&!d.baselineId&&!d.rentalPeriodId);
 if(existing){resumeDraft(existing.id);return}
 const oldDraft=data.draft,oldPropertyId=data.propertyId,oldType=data.type;
 const created={id:id(),propertyId,type:'move-out',rentalPeriodId:null,baselineId:null,startedAt:new Date().toISOString(),updatedAt:new Date().toISOString(),selected:[],custom:[],rooms:baseDraftRooms(),details:{}};
 data.drafts.push(created);data.draft=created;data.propertyId=propertyId;data.type='move-out';
 if(!persist()){
  data.drafts=data.drafts.filter(d=>d.id!==created.id);
  data.draft=oldDraft;data.propertyId=oldPropertyId;data.type=oldType;return;
 }
 data.openedRoom='';data.selectedKey=null;data.returnReview=false;
 nav('rooms');
}

function startNew(){
  if(!propertyById(data.propertyId)){toast('Add an apartment or villa before starting an inspection.');nav('dashboard');return}
  const status=data.type==='move-out'?moveOutState(data.propertyId):null;
  const selected=[];
  const custom=selected.filter(key=>!isStandardKey(key)).map(key=>{const found=status?.baseline? savedItemsInRecord(status.baseline).find(item=>item.key===key):null;return {...parseKey(key),category:found?.category||'',notes:''}});
  const created={id:id(),propertyId:data.propertyId,type:data.type,rentalPeriodId:data.type==='move-in'?'rental-'+id():(status?.periodId||null),baselineId:status?.baseline?.id||null,startedAt:new Date().toISOString(),updatedAt:new Date().toISOString(),selected,custom,rooms:baseDraftRooms(),details:{}};
 const previous=data.draft;
 data.drafts.push(created);
 data.draft=created;
 if(!persist()){data.drafts.pop();data.draft=previous;return}
 data.openedRoom='';data.selectedKey=null;data.returnReview=false;
 nav('rooms');
}
function resumeDraft(draftId){
 const draft=data.drafts.find(d=>d.id===draftId);
 if(!draft){toast('That draft is no longer available.');return}
 data.draft=draft;
 data.propertyId=draft.propertyId;
 data.type=draft.type;
 data.openedRoom=draft.selected.length?parseKey(draft.selected[0]).room:'';
 data.selectedKey=draft.selected[0]||null;
 data.returnReview=false;
 persist();nav('rooms');
}
// An app-owned modal is required because the WebView does not implement onJsConfirm.
// Never delete a record or draft until the user presses the dialog's Delete button.
const confirmDialog=document.getElementById('confirm-dialog');
let pendingDeletion=null;
function requestDeletion(request,title,message){
 if(confirmDialog.open)return;
 pendingDeletion=request;
 document.getElementById('confirm-title').textContent=title;
 document.getElementById('confirm-description').textContent=message;
 document.getElementById('confirm-accept').textContent=request.kind==='draft'?'Delete draft':request.kind==='property'?'Delete Property':request.kind==='inspection'?'Delete inspection':'Delete record';
 confirmDialog.showModal();
 document.getElementById('confirm-cancel').focus();
}
function deleteDraft(draftId){
 const draft=data.drafts.find(d=>d.id===draftId);
 if(!draft)return;
 requestDeletion({kind:'draft',id:draftId},'Delete this draft?',
  `Delete the unfinished ${draft.type==='move-out'?'move-out':'move-in'} inspection for ${propName(draft.propertyId)}? Its saved conditions, photos and web-app videos will be removed. This cannot be undone.`);
}
function deleteRecord(recordId,itemKey){
 const record=data.records.find(r=>r.id===recordId&&r.propertyId===data.recordsProperty);
 if(!record||!savedItemsInRecord(record).some(item=>item.key===itemKey))return;
 const item=parseKey(itemKey);
 requestDeletion({kind:'record',id:recordId,key:itemKey},'Delete this saved record?',
  `Delete the ${record.type==='move-in'?'move-in':'move-out'} record for ${item.name} in ${item.room}, ${propName(record.propertyId)}, dated ${fmtDate(record.date)}? Other items in the inspection will remain. A video stored only in this web app will also be deleted. Copies saved to Photos remain. This cannot be undone.`);
}
function executeDeletion(){
 const request=pendingDeletion;
 pendingDeletion=null;
 if(confirmDialog.open)confirmDialog.close();
 if(!request)return;
 if(request.kind==='draft'){
  const draft=data.drafts.find(d=>d.id===request.id);
  if(!draft)return;
  const oldDrafts=data.drafts,oldActive=data.draft,oldKey=data.selectedKey;
  data.drafts=data.drafts.filter(d=>d.id!==request.id);
  if(data.draft?.id===request.id){data.draft=null;data.selectedKey=null}
  if(!persist()){data.drafts=oldDrafts;data.draft=oldActive;data.selectedKey=oldKey;return}
  for(const dt of Object.values(draft.details||{}))if(dt.videoUri)void cleanUnusedVideo(dt.videoUri);
  render();toast('Draft deleted');
 }else if(request.kind==='property'){
  const existing=propertyById(request.id);
  if(!existing)return;
  if(data.records.some(r=>r.propertyId===request.id)||data.drafts.some(d=>d.propertyId===request.id)){
   toast('This property has saved evidence. Delete its inspections and drafts first.');return;
  }
  const oldProperties=data.properties,oldPropertyId=data.propertyId,oldRecordsProperty=data.recordsProperty;
  data.properties=data.properties.filter(p=>p.id!==request.id);
  if(data.propertyId===request.id)data.propertyId=data.properties[0]?.id||null;
  if(data.recordsProperty===request.id)data.recordsProperty=data.propertyId;
  if(!persist()){
   data.properties=oldProperties;data.propertyId=oldPropertyId;data.recordsProperty=oldRecordsProperty;return;
  }
  data.deletePropertyMode=false;render();toast('Property deleted');
 }else if(request.kind==='inspection'){
  const rec=data.records.find(r=>r.id===request.id&&r.propertyId===data.recordsProperty);
  if(!rec)return;
  const oldRecords=data.records,oldFinished=data.lastFinishedId;
  data.records=data.records.filter(r=>r.id!==request.id);
  if(data.lastFinishedId===request.id)data.lastFinishedId=null;
  if(!persist()){data.records=oldRecords;data.lastFinishedId=oldFinished;return}
  data.recordsDeleteOpen=false;
  if(!savedRecordsForProperty(rec.propertyId).length)nav('record-properties');
  else nav('record-items');
  toast('Inspection deleted. Other inspections were kept.');
 }else if(request.kind==='record'){
  const idx=data.records.findIndex(r=>r.id===request.id);
  if(idx<0)return;
  const rec=data.records[idx];
  const remaining=(rec.items||[]).filter(item=>item.key!==request.key);
  if(remaining.length===(rec.items||[]).length)return;
  const oldRecords=data.records,oldFinished=data.lastFinishedId;
  data.records=data.records.map((r,i)=>i===idx?{...r,items:remaining}:r).filter(r=>Array.isArray(r.items)&&r.items.length>0);
  if(!data.records.some(r=>r.id===data.lastFinishedId))data.lastFinishedId=null;
  if(!persist()){data.records=oldRecords;data.lastFinishedId=oldFinished;return}
  const removed=rec.items.find(item=>item.key===request.key);if(removed?.videoUri)void cleanUnusedVideo(removed.videoUri);
  if(data.page==='record-detail'){
   const history=savedRecordsForProperty(data.recordsProperty).some(r=>savedItemsInRecord(r).some(item=>item.key===data.recordsItem));
   nav(history?'record-detail':'record-items');
  }else render();
  toast('Saved record deleted. Other inspection items were kept.');
 }
}
document.getElementById('confirm-cancel').addEventListener('click',()=>{pendingDeletion=null;confirmDialog.close()});
document.getElementById('confirm-accept').addEventListener('click',executeDeletion);
confirmDialog.addEventListener('close',()=>{if(!confirmDialog.open)pendingDeletion=null});
function draftsPage(){
 const saved=[...data.drafts].sort((a,b)=>new Date(b.updatedAt||b.startedAt)-new Date(a.updatedAt||a.startedAt));
 return `${header()}<div class="page">${navhead('Saved drafts','Continue an unfinished inspection or delete a draft')}
 <div class="eyebrow">Unfinished inspections</div><h2 class="flow-title">Your drafts</h2><p class="subhead">Starting a new inspection will not replace any of these drafts. Records stay on this device until you finish or delete them.</p>
 ${saved.length?saved.map(d=>{const count=(d.selected||[]).length;const completed=(d.selected||[]).filter(k=>d.details?.[k]?.condition).length;return `<section class="draft-card"><div class="draft-card-main"><span class="item-badge">${ico('file',19)}</span><div class="grow"><h3>${escapeHtml(propName(d.propertyId))}</h3><p>${d.type==='move-out'?'Move-out':'Move-in'} · ${completed}/${count} item${count===1?'':'s'} recorded</p><small>Last edited ${fmtDate(d.updatedAt||d.startedAt)}</small></div></div><div class="draft-actions"><button type="button" class="action-btn" data-a="resume-draft" data-v="${escapeHtml(d.id)}">Continue ${ico('chevron',16)}</button><button type="button" class="outline-btn delete-draft" data-a="delete-draft" data-v="${escapeHtml(d.id)}" aria-label="Delete draft for ${escapeHtml(propName(d.propertyId))}">${ico('trash',17)} Delete</button></div></section>`}).join(''):`<div class="card empty"><div class="empty-icon">${ico('file',29)}</div><h3>No drafts saved</h3><p>Unfinished inspections will appear here. Start a new inspection whenever you're ready.</p></div>`}
 <button class="outline-btn full" type="button" data-a="nav" data-v="dashboard" style="margin-top:16px">${ico('arrow',17)} Back to dashboard</button></div>`;
}
function learnMore(){return `${header()}<div class="page">${navhead('How MoveProof works','A simple guide to inspections')}<div class="eyebrow">About this app</div><h2 class="flow-title">Record the condition of your home</h2><p class="subhead">MoveProof helps renters create a private, dated record of a property's visible condition, especially when moving in or moving out.</p><div class="guide-stack"><section class="guide-step"><span class="guide-number">1</span><div><h3>Choose your property</h3><p>Add your apartment or villa and select move-in or move-out.</p></div></section><section class="guide-step"><span class="guide-number">2</span><div><h3>Inspect rooms and items</h3><p>Select items, mark their condition and add photographs or written notes. You can save multiple unfinished inspections as drafts.</p></div></section><section class="guide-step"><span class="guide-number">3</span><div><h3>Review your records</h3><p>Finish the inspection to save a dated record. Browse it by property, room and item, and compare move-in and move-out records when both exist.</p></div></section></div><div class="notice neutral">${ico('info',18)}<div class="notice-body">Records are kept on this device. This app does not provide cloud backup or determine legal responsibility for damage. Do not rely on it as the only copy of evidence.</div></div><button type="button" class="action-btn full" data-a="nav" data-v="dashboard" style="margin-top:22px">Back to inspection workspace</button></div>`}


function baseDraftRooms(){return ROOMS.filter(r=>r.name!=='Other Room').map(r=>({name:r.name,type:r.name}))}
function roomTypeFromName(name){
 const found=ROOMS.find(r=>r.name!=='Other Room'&&(r.name===name||(name.startsWith(r.name+' ')&&/^\d+$/.test(name.slice(r.name.length+1)))));
 return found?.name||'Other';
}
function roomTemplate(type){return ROOMS.find(r=>r.name===type)||ROOMS[ROOMS.length-1]}
function draftRooms(){
 const dr=data.draft;if(!dr)return [];
 const configured=Array.isArray(dr.rooms)?dr.rooms:baseDraftRooms();
 const result=[],seen=new Set();
 for(const r of configured){
  if(!r||typeof r.name!=='string'||!r.name.trim()||seen.has(r.name))continue;
  seen.add(r.name);const type=roomTemplate(r.type||roomTypeFromName(r.name));
  result.push({name:r.name,type:type.name,icon:type.icon,items:type.items});
 }
 const extras=[...(dr.selected||[]).map(k=>parseKey(k).room),...(dr.custom||[]).map(x=>x.room)];
 for(const name of extras){
  if(!name||seen.has(name))continue;
  seen.add(name);const type=roomTemplate(roomTypeFromName(name));
  result.push({name,type:type.name,icon:type.icon,items:type.items});
 }
 return result;
}
function allItems(room){
 const descriptor=draftRooms().find(r=>r.name===room);
 const template=roomTemplate(descriptor?.type||roomTypeFromName(room));
 return [...new Set([...(template.items||[]),...(data.draft?.custom||[]).filter(x=>x.room===room).map(x=>x.name)])];
}
function isStandardKey(key){
 const {room,name}=parseKey(key);
 return roomTemplate(draftRooms().find(r=>r.name===room)?.type||roomTypeFromName(room)).items.includes(name);
}
function openRoomForm(type='Other'){
 if(!data.draft)return;
 data.roomFormOpen=true;data.roomFormType=ROOMS.some(r=>r.name===type)?type:'Other';
 render();setTimeout(()=>document.getElementById(data.roomFormType==='Other'?'room-name':'room-type')?.focus(),0);
}
function setRoomFormType(type){if(!data.roomFormOpen||!['Living Room','Bedroom','Kitchen','Bathroom','Other'].includes(type))return;data.roomFormType=type;render();if(type==='Other')document.getElementById('room-name')?.focus()}
function addRoomFromForm(){
 if(!data.draft)return;
 const type=document.getElementById('room-type')?.value||'Other';
 if(!['Living Room','Bedroom','Kitchen','Bathroom','Other'].includes(type)){toast('Choose a valid room type.');return}
 let name=(type==='Other'?(document.getElementById('room-name')?.value||''):'').trim().replace(/\s+/g,' ');
 const existing=draftRooms();
 if(!name){
  if(type==='Other'){toast('Enter a name for the other room.');return}
  let number=2;while(existing.some(r=>r.name.toLowerCase()===(type+' '+number).toLowerCase()))number++;
  name=type+' '+number;
 }
 if(name.length>55||name.includes('::')||/[<>\r\n]/.test(name)){toast('Enter a valid room name up to 55 characters.');return}
 if(existing.some(r=>r.name.toLowerCase()===name.toLowerCase())){toast('That room name already exists.');return}
 const oldRooms=data.draft.rooms;
 data.draft.rooms=[...existing.map(r=>({name:r.name,type:r.type})),{name,type}];
 if(!persist()){data.draft.rooms=oldRooms;return}
 data.roomFormOpen=false;data.openedRoom=name;data.customFormRoom=null;render();toast(name+' added');
}

function moveInReference(draft,key){if(draft?.type!=='move-out')return '';const baseline=data.records.find(r=>r.id===draft.baselineId&&r.type==='move-in');const item=savedItemsInRecord(baseline).find(it=>it.key===key);if(!item)return '';return `<section class="section-card baseline-card"><h3>Recorded at move-in · ${escapeHtml(fmtDate(baseline.date))}</h3><div class="baseline-info"><span class="pill">${escapeHtml(item.condition)}</span>${item.description?`<p>${escapeHtml(item.description)}</p>`:''}${item.notes?`<p>${escapeHtml(item.notes)}</p>`:''}
${itemPhotos(item).map((image,i)=>`<button type="button" class="outline-btn button-inline" data-a="view-photo" data-v="${escapeHtml(baseline.id)}" data-k="${escapeHtml(key)}" data-i="${i}">${ico('image',15)} View move-in photo ${i+1}</button>`).join('')}
${item.videoUri?`<button type="button" class="outline-btn button-inline" data-a="play-video" data-v="${escapeHtml(item.videoUri)}">${ico('video',15)} View move-in video</button>`:''}</div><p class="small-meta">Use this as a reference. Record the condition you see today rather than copying it.</p></section>`}

function rooms(){if(!data.draft){nav('dashboard');return ''}return `${header()}<div class="page">${navhead('Rooms & items','')}${stepper(2)}<div class="eyebrow">Step 02 · Choose what to inspect</div><h2 style="font-size:1.25rem;letter-spacing:-.6px;margin:7px 0 6px">Select rooms and items</h2><p class="subhead">Expand a room and check the items you want to document. No items are selected by default.</p>
${draftRooms().map(r=>{const open=data.openedRoom===r.name;const selectedCount=(data.draft.selected||[]).filter(k=>parseKey(k).room===r.name).length;return `<section class="room-card"><button type="button" class="room-head" data-a="toggle-room" data-v="${escapeHtml(r.name)}" aria-expanded="${open}"><span class="room-icon">${ico(r.icon,19)}</span><strong>${escapeHtml(r.name)}</strong>${selectedCount?`<small>${selectedCount} selected</small>`:''}${ico(open?'up':'down',17)}</button>${open?`<div class="room-body">${allItems(r.name).map(n=>{const key=itemKey(r.name,n);return `<label class="item-line"><input type="checkbox" data-field="item-check" value="${escapeHtml(key)}" ${data.draft.selected.includes(key)?'checked':''}><span class="item-name">${escapeHtml(n)}</span>${(data.draft.details[key]?.condition)?`<span class="selected-note">Recorded</span>`:''}</label>`}).join('')}${!allItems(r.name).length?`<p class="small-meta">No preset items. Add your own item below.</p>`:''}${data.customFormRoom===r.name?`<div class="inline-form"><div class="inline-form-title"><span>Add custom item</span><span class="mini-label">Optional</span></div><div class="form-grid"><div><label class="field-label" for="custom-name">Item name</label><input id="custom-name" class="input" placeholder="e.g. Mirror, light switch" maxlength="55"></div><div><label class="field-label" for="custom-category">Category (optional)</label><select id="custom-category" class="select"><option value="">Select category</option><option value="Furniture">Furniture (Movable items)</option><option value="Fixture">Fixture (Items attached to property)</option><option value="Other">Other</option></select></div><div><label class="field-label" for="custom-notes">Notes (optional)</label><textarea id="custom-notes" class="textarea" placeholder="Any additional details"></textarea></div><div class="row-actions"><button type="button" class="outline-btn button-inline" data-a="custom-cancel">Cancel</button><button type="button" class="action-btn button-inline" data-a="custom-add">${ico('plus',15)} Add item</button></div></div></div>`:`<button type="button" class="outline-btn full button-inline" style="margin-top:11px" data-a="custom-open" data-v="${escapeHtml(r.name)}">${ico('plus',16)} Add custom item</button>`}</div>`:''}</section>`}).join('')}

<div class="room-add-actions"><button type="button" class="outline-btn full" data-a="room-form-open" data-v="Bedroom">${ico('plus',16)} Add another room</button></div>
${data.roomFormOpen?`<section class="section-card room-add-form" aria-label="Add room"><h3>Add room</h3><label class="field-label" for="room-type">Room type</label><select id="room-type" class="select" data-field="room-type" aria-controls="room-custom-name">${['Living Room','Bedroom','Kitchen','Bathroom','Other'].map(t=>`<option value="${t}" ${t===data.roomFormType?'selected':''}>${t==='Other'?'Other Room':t}</option>`).join('')}</select>${data.roomFormType==='Other'?`<div id="room-custom-name"><label class="field-label" for="room-name">Room name</label><input id="room-name" class="input" maxlength="55" placeholder="e.g. Guest Room, Study, Storage Room" autocomplete="off" required></div>`:''}<div class="row-actions room-add-form-buttons"><button type="button" class="outline-btn" data-a="room-form-cancel">Cancel</button><button type="button" class="action-btn" data-a="room-form-save">${ico('plus',15)} Add room</button></div></section>`:''}
<p class="footer-note">${data.draft.selected.length} item(s) selected · You can revise this list later.</p>${footer(`<button type="button" class="action-btn full" data-a="rooms-next" ${!data.draft.selected.length?'disabled':''}>Continue to condition recording ${ico('chevron',17)}</button>`)}</div>`}

function itemPhotos(item){return [...(item?.photo?[item.photo]:[]),...(Array.isArray(item?.additionalPhotos)?item.additionalPhotos.filter(Boolean):[])]}
function hasItemPhoto(item){return itemPhotos(item).length>0}
function updateItemPhotos(item,incoming,replaceIndex=null){
 if(!item||!Array.isArray(incoming)||!incoming.length||incoming.some(src=>typeof src!=='string'||!/^data:image\/(?:jpeg|png|webp);base64,/i.test(src)))return false;
 const old={photo:item.photo,additionalPhotos:item.additionalPhotos,ack:item.ack,skipPhoto:item.skipPhoto};
 const photos=itemPhotos(item);
 if(replaceIndex!==null){
  if(!Number.isInteger(replaceIndex)||replaceIndex<0||replaceIndex>=photos.length||incoming.length!==1)return false;
  photos[replaceIndex]=incoming[0];
 }else photos.push(...incoming);
 item.photo=photos[0]||null;item.additionalPhotos=photos.slice(1);item.ack=false;item.skipPhoto=false;
 if(persist())return true;
 Object.assign(item,old);return false;
}
function removeItemPhoto(item,index){
 const photos=itemPhotos(item);
 if(!item||!Number.isInteger(index)||index<0||index>=photos.length)return false;
 const old={photo:item.photo,additionalPhotos:item.additionalPhotos,ack:item.ack,skipPhoto:item.skipPhoto};
 photos.splice(index,1);item.photo=photos[0]||null;item.additionalPhotos=photos.slice(1);
 item.ack=false;item.skipPhoto=!photos.length;
 if(persist())return true;
 Object.assign(item,old);return false;
}

function detail(){if(!data.draft)return null;const key=data.selectedKey||data.draft.selected[0];if(!key)return null;return data.draft.details[key]||(data.draft.details[key]={condition:'',description:'',notes:'',photo:null,ack:false,timestamp:null,skipPhoto:false})}
function condition(){if(!data.draft){nav('dashboard');return ''}if(!data.draft.selected.includes(data.selectedKey))data.selectedKey=data.draft.selected[0];const k=data.selectedKey;const {room,name}=parseKey(k);const d=detail();const n=data.draft.selected.indexOf(k);return `${header()}<div class="page inspect-page">${navhead(`${name}`,`${room} · Item ${n+1} of ${data.draft.selected.length}`,'rooms',data.flashInspectHeader,true)}
${data.itemPickerOpen?`<section class="inspect-item-picker" id="inspect-item-picker" aria-label="Choose item to inspect"><div class="inspect-item-picker-heading">Select an item to inspect</div>
${data.draft.selected.map(key=>{const info=parseKey(key),d=data.draft.details[key];return `<button type="button" class="inspect-item-option ${key===data.selectedKey?'is-current':''}" data-a="inspect-select-item" data-v="${escapeHtml(key)}" ${key===data.selectedKey?'aria-current="true"':''}><span class="grow"><strong>${escapeHtml(info.name)}</strong><small>${escapeHtml(info.room)}</small></span><span class="inspect-item-state">${d?.condition?'Recorded':'Not recorded'}</span>${ico('chevron',16)}</button>`}).join('')}</section>`:''}
${stepper(3)}<div class="eyebrow">Step 03 · Capture condition</div><h2 style="font-size:1.25rem;margin:7px 0 3px;letter-spacing:-.6px">What is the item's condition?</h2><p class="subhead">Choose an option, add photos or notes, and save.</p>${moveInReference(data.draft,k)}
<section class="section-card"><h3>Condition <span style="color:var(--wine)">*</span></h3><div class="condition-grid">${['Good','Damaged','Unsure'].map(c=>`<label class="condition-choice ${d.condition===c?'selected':''}" data-condition="${c}"><input type="radio" name="condition" value="${c}" ${d.condition===c?'checked':''} data-field="condition"><span>${c}</span></label>`).join('')}</div><label class="field-label condition-description-label" for="condition-description">Describe the condition (optional)</label><textarea class="textarea" id="condition-description" data-field="description" placeholder="e.g. Wardrobe door is loose and has two scratches">${escapeHtml(d.description||'')}</textarea><p class="small-meta">You can record the condition in writing even without a photograph.</p></section>
<section class="section-card"><h3 style="display:flex;justify-content:space-between;align-items:center">Photograph <span class="pill">Optional</span></h3>
<div class="photo-drop">${hasItemPhoto(d)?`<div class="photo-gallery-grid">${itemPhotos(d).map((image,i)=>`<button type="button" class="photo-gallery-thumb" data-a="view-draft-photo" data-i="${i}" aria-label="View photo ${i+1} of ${itemPhotos(d).length}"><img src="${image}" alt="Photo ${i+1} of ${escapeHtml(name)}"><span class="preview-caption">${ico('search',13)} Photo ${i+1}</span></button>`).join('')}</div>`:`<span class="photo-icon">${ico('image',28)}</span><strong style="font-size:0.75rem;color:#818b96">No photo selected</strong><span class="photo-hint">A visual record can help at move-out</span>`}</div><div class="photo-buttons"><button type="button" class="outline-btn" data-a="camera">${ico('camera',17)} ${hasItemPhoto(d)?'Add photo':'Take photo'}</button><label class="outline-btn gallery-picker" aria-label="Add photos from Gallery">${ico('image',17)} Gallery<input type="file" id="gallery-input" class="gallery-file-input" accept="image/*,.heic,.heif" multiple aria-label="Choose photographs from device"></label></div>
<p class="capture-helper">Take photos with the iPhone camera. Record video using the iPhone camera app.</p><div class="video-evidence">${d.videoUri?`<span class="video-saved">${ico('check',15)} Video saved in this web app</span><button type="button" class="outline-btn button-inline" data-a="play-video" data-v="${escapeHtml(d.videoUri)}">${ico('video',15)} Play video</button><button type="button" class="outline-btn button-inline" data-a="unlink-video">Unlink</button>`:`<span class="small-meta">Videos are stored offline in this web app until deleted. Save an extra copy to Photos if needed.</span><button type="button" class="outline-btn button-inline" data-a="record-video">${ico('video',15)} Record video</button><button type="button" class="outline-btn button-inline" data-a="import-video">${ico('folder',15)} Choose video</button>`}</div>
${data.photoError?`<div class="notice error" role="alert">${ico('alert',19)}<div class="notice-body"><strong>Photo could not be added</strong><div>${escapeHtml(data.photoError)}</div><div class="notice-actions"><button type="button" class="outline-btn" data-a="camera">${ico('refresh',14)} Retry photo</button><button type="button" class="outline-btn" data-a="skip-photo">Continue without photo</button></div></div></div>`:d.skipPhoto&&!d.photo?`<div class="notice neutral">${ico('info',18)}<div class="notice-body">Continuing without a photograph. If you do not attach a photo or video, you must acknowledge the missing evidence for this item during review.</div></div>`:''}</section>
<section class="section-card"><h3>Notes <span class="pill">Optional</span></h3><label class="field-label" for="condition-notes">Describe any visible marks or damage</label><textarea class="textarea" id="condition-notes" data-field="notes" placeholder="e.g. Small scratch on right door">${escapeHtml(d.notes)}</textarea><div class="help-row" style="margin-top:10px">${ico('clock',14)} Date & time saved when you save this item</div></section>
${footer(`<div class="row-actions"><button type="button" class="outline-btn" data-a="nav" data-v="${data.returnReview?'review':'rooms'}">Back</button><button type="button" class="action-btn" data-a="save-item">Save item ${ico('chevron',16)}</button></div>`)}</div>`}
function checkDraft(){const dr=data.draft;if(!dr)return {total:0,done:0,missing:[],incomplete:[],canFinish:false};const selected=dr.selected;const incomplete=selected.filter(k=>!dr.details[k]?.condition);const missing=selected.filter(k=>dr.details[k]?.condition&&!hasItemPhoto(dr.details[k])&&!dr.details[k]?.videoUri&&!dr.details[k]?.ack);return {total:selected.length,done:selected.length-incomplete.length,missing,incomplete,canFinish:selected.length>0&&!incomplete.length&&!missing.length}}
function statusFor(k){const d=data.draft.details[k];if(!d?.condition)return ['Incomplete','neutral','info'];if(!hasItemPhoto(d)&&!d.videoUri&&!d.ack)return ['Missing visual evidence','warning','alert'];if(!hasItemPhoto(d)&&!d.videoUri&&d.ack)return ['Acknowledged','success','check'];return ['Complete','success','check']}
function review(){if(!data.draft){nav('dashboard');return ''}const c=checkDraft();const pct=Math.round(c.done/Math.max(1,c.total)*100);return `${header()}<div class="page">${navhead('Review inspection',`${propName(data.draft.propertyId)} · ${data.draft.type==='move-in'?'Move-in':'Move-out'}`,'condition')}${stepper(4)}<div class="eyebrow">Step 04 · Check everything</div><h2 style="font-size:1.3125rem;letter-spacing:-.5px;margin:8px 0 7px">Ready to finish?</h2><p class="subhead">Resolve incomplete items and acknowledge each recorded item without a photo or video.</p>
<div class="progress-line"><div class="progress-track" role="progressbar" aria-valuenow="${c.done}" aria-valuemin="0" aria-valuemax="${c.total}"><div class="progress-bar" style="width:${pct}%"></div></div><span class="progress-label">${c.done} / ${c.total} recorded</span></div>

${c.missing.length?`<section class="missing-evidence-summary section-card" aria-labelledby="missing-evidence-title"><h3 id="missing-evidence-title">Missing photos or videos · ${c.missing.length} item${c.missing.length===1?'':'s'}</h3><p class="small-meta">Acknowledge each item separately or add its evidence. One acknowledgment does not apply to other items.</p>
${c.missing.map(k=>{const item=parseKey(k);return `<div class="missing-evidence-entry" data-evidence-key="${escapeHtml(k)}"><span class="grow"><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.room)} · ${escapeHtml(data.draft.details[k]?.condition||'Not recorded')}</small></span><div class="missing-evidence-actions"><button type="button" class="outline-btn button-inline" data-a="edit-item" data-v="${escapeHtml(k)}">${ico('camera',14)} Add evidence</button><button type="button" class="outline-btn button-inline" data-a="ack" data-v="${escapeHtml(k)}">${ico('check',14)} Acknowledge this item</button></div></div>`}).join('')}</section>`:''}

${draftRooms().filter(r=>data.draft.selected.some(k=>parseKey(k).room===r.name)).map(r=>{const keys=data.draft.selected.filter(k=>parseKey(k).room===r.name);const expanded=data.openedRoom===r.name;return `<section class="review-room"><button type="button" class="review-head" data-a="toggle-review-room" data-v="${escapeHtml(r.name)}" aria-expanded="${expanded}"><span style="color:var(--wine)">${ico(r.icon,18)}</span><strong>${escapeHtml(r.name)}</strong><span class="count">${keys.length} items</span>${ico(expanded?'up':'down',17)}</button>${expanded?`<div class="review-lines">${keys.map(k=>{const {name}=parseKey(k);const [label,tone,symbol]=statusFor(k);const d=data.draft.details[k];const needsPhoto=!!d?.condition&&!hasItemPhoto(d)&&!d?.videoUri&&!d?.ack;return `<div><button type="button" class="review-item" data-a="edit-item" data-v="${escapeHtml(k)}"><span style="color:#87909b">${ico('file',16)}</span><span>${escapeHtml(name)}</span><span class="status ${tone}">${ico(symbol,14)} ${label}</span>${ico('chevron',14)}</button>${needsPhoto?`<div class="review-inline"><div class="notice" role="alert">${ico('alert',19)}<div class="notice-body"><strong>Missing visual evidence</strong><div>“${escapeHtml(name)}” has no photo or video. Add visual evidence or explicitly acknowledge the omission.</div><div class="notice-actions"><button type="button" class="outline-btn" data-a="edit-item" data-v="${escapeHtml(k)}">${ico('camera',14)} Add evidence</button><button type="button" class="outline-btn" data-a="ack" data-v="${escapeHtml(k)}">${ico('check',14)} Acknowledge</button></div></div></div></div>`:!!d?.condition&&!hasItemPhoto(d)&&!d?.videoUri&&d?.ack?`<div class="notice success" style="margin:7px 0 11px">${ico('check',17)} <span>Missing visual evidence explicitly acknowledged for this item.</span><button type="button" class="outline-btn button-inline" data-a="undo-ack" data-v="${escapeHtml(k)}" aria-label="Undo missing evidence acknowledgment for ${escapeHtml(name)}">Undo acknowledgment</button></div>`:''}</div>`}).join('')}</div>`:''}</section>`}).join('')}
${!c.canFinish?`<div class="notice neutral" role="status">${ico('lock',18)}<div class="notice-body"><strong>Finish inspection unavailable</strong>${c.incomplete.length?`${c.incomplete.length} item(s) need a condition. `:''}${c.missing.length?`${c.missing.length} item(s) need a photo, video or individual acknowledgment.`:''}</div></div>`:`<div class="notice success">${ico('shield',18)}<div class="notice-body"><strong>Review complete</strong>All required conditions have been recorded and photo exceptions are resolved.</div></div>`}
${footer(`<div class="row-actions"><button type="button" class="outline-btn" data-a="save-draft">Save draft</button><button type="button" class="action-btn" data-a="finish" ${!c.canFinish?'disabled':''}>${ico('check',16)} Finish inspection</button></div>`)}</div>`}
// The latest completed move-in is the baseline for the current rental period.
// Older move-outs without a rental-period link remain visible, but must never silently
// satisfy a different tenant's current move-out checklist.
function moveOutState(propertyId){
 const ins=savedRecordsForProperty(propertyId).filter(r=>r.type==='move-in').sort((a,b)=>new Date(b.date)-new Date(a.date));
 const baseline=ins[0]||null;
 if(!baseline)return {baseline:null,periodId:null,keys:[],done:[],missing:[]};
 const periodId=baseline.rentalPeriodId||`legacy-${baseline.id}`;
 const keys=[...new Set(savedItemsInRecord(baseline).map(item=>item.key))];
 const completed=new Set(savedRecordsForProperty(propertyId).filter(r=>r.type==='move-out'&&r.rentalPeriodId===periodId).flatMap(r=>savedItemsInRecord(r).map(item=>item.key)));
 return {baseline,periodId,keys,done:keys.filter(key=>completed.has(key)),missing:keys.filter(key=>!completed.has(key))};
}
function startMoveOutFromHistory(propertyId, requested){
 const state=moveOutState(propertyId);
 if(!state.baseline){toast('Save a move-in inspection first.');return}
 const missing=requested.filter(key=>state.missing.includes(key));
 if(!missing.length){toast('There are no missing move-out conditions for this selection.');return}
 data.propertyId=propertyId;data.type='move-out';
 let draft=data.drafts.find(d=>d.propertyId===propertyId&&d.type==='move-out'&&d.rentalPeriodId===state.periodId);
 if(!draft){draft={id:id(),propertyId,type:'move-out',rentalPeriodId:state.periodId,baselineId:state.baseline.id,startedAt:new Date().toISOString(),updatedAt:new Date().toISOString(),selected:[],custom:[],rooms:[...new Set(state.keys.map(k=>parseKey(k).room))].map(name=>({name,type:roomTypeFromName(name)})),details:{}};data.drafts.push(draft)}
 draft.baselineId=state.baseline.id;
 for(const key of missing){
  if(!draft.selected.includes(key))draft.selected.push(key);
  if(!isStandardKey(key)&&!draft.custom.some(c=>itemKey(c.room,c.name)===key)){
   const item=savedItemsInRecord(state.baseline).find(i=>i.key===key);
   draft.custom.push({...parseKey(key),category:item?.category||'',notes:''});
  }
 }
 data.draft=draft;data.selectedKey=missing.find(key=>!draft.details[key]?.condition)||missing[0];data.openedRoom=parseKey(data.selectedKey).room;data.returnReview=false;
 if(!persist()){toast('Could not save the move-out draft.');return}
 nav(requested.length===1?'condition':'rooms');
}
// Previous Records is an archive of completed, recorded conditions, not the inspection catalogue.
// Ignore unrecorded selections and malformed/empty legacy records without modifying stored data.
function savedItemsInRecord(record){
 return Array.isArray(record?.items)?record.items.filter(item=>item&&typeof item.key==='string'&&item.key.includes('::')&&typeof item.condition==='string'&&item.condition.trim()):[];
}
function savedRecordsForProperty(property){
 return data.records.filter(record=>record.propertyId===property&&savedItemsInRecord(record).length>0);
}
function getKeysForProp(property){
 const keys=new Set(savedRecordsForProperty(property).flatMap(record=>savedItemsInRecord(record).map(item=>item.key)));
 // Keep standard items in their normal order, followed by recorded custom items.
 const standard=ROOMS.flatMap(room=>room.items.map(name=>itemKey(room.name,name)));
 return [...standard.filter(key=>keys.has(key)),...[...keys].filter(key=>!standard.includes(key)).sort((a,b)=>a.localeCompare(b))];
}
function recordHtml(rec,item){const src=rec.items.find(it=>it.key===item);if(!src)return '';return `<article class="record-card"><div class="record-head"><h3>${rec.type==='move-in'?'Move-in':'Move-out'}</h3><small>${fmtDate(rec.date)} ${rec.demo?'· Demo':''}</small><button type="button" class="delete-record-icon" data-a="delete-record" data-v="${escapeHtml(rec.id)}" data-k="${escapeHtml(item)}" aria-label="Delete this ${rec.type==='move-in'?'move-in':'move-out'} record for ${escapeHtml(parseKey(item).name)}" title="Delete record">${ico('trash',16)}</button></div>
<div class="record-preview">${hasItemPhoto(src)?`<div class="record-photo-gallery">${itemPhotos(src).map((image,i)=>`<button type="button" class="record-photo-thumb" data-a="view-photo" data-v="${escapeHtml(rec.id)}" data-k="${escapeHtml(item)}" data-i="${i}" aria-label="View saved photo ${i+1} of ${itemPhotos(src).length}"><img src="${image}" alt="Saved condition photo ${i+1}"><span class="preview-caption">${ico('search',13)} Photo ${i+1}</span></button>`).join('')}</div>`:`<div class="no-photo-label">${ico('image',28)}<span>No photo attached</span><small>Condition recorded in writing</small></div>`}</div>
<div class="record-pairs"><div><span>Condition</span><p><strong>${escapeHtml(src.condition||'Not recorded')}</strong></p></div><div><span>Condition description</span><p>${src.description?escapeHtml(src.description):'No description recorded'}</p></div><div><span>Notes</span><p>${src.notes?escapeHtml(src.notes):'No notes recorded'}</p></div>${src.ack?`<div><span>Evidence</span><p>No visual evidence — explicitly acknowledged</p></div>`:''}</div>${src.videoUri?`<div class="record-video"><span>${ico('video',18)} Video saved in this web app</span><button type="button" class="outline-btn button-inline" data-a="play-video" data-v="${escapeHtml(src.videoUri)}">${ico('video',16)} Play saved video</button></div>`:''}</article>`}
function lastInspectionsPage(){
 const property=data.recordsProperty;
 const inspections=recentInspectionsForProperty(property);
 return `${header()}<div class="page">${navhead('Last inspection',propName(property),'dashboard')}
 <div class="eyebrow">Inspection history</div><h2 class="flow-title">Saved inspections</h2>
 <p class="subhead">All saved inspections for ${escapeHtml(propName(property))}, newest first. Choose an inspection to see its recorded rooms and items.</p>
 ${inspections.length?`<div class="history-property-list">${inspections.map((rec,i)=>`<button type="button" class="history-property recent-inspection-entry" data-a="choose-last-inspection" data-v="${escapeHtml(rec.id)}" aria-label="Open ${i===0?'latest ':''}${rec.type==='move-in'?'move-in':'move-out'} inspection from ${escapeHtml(fmtDate(rec.date))}"><span class="item-badge">${ico('folder',21)}</span><span class="grow"><strong>${rec.type==='move-in'?'Move-in':'Move-out'} inspection</strong><small>${savedItemsInRecord(rec).length} recorded item${savedItemsInRecord(rec).length===1?'':'s'}</small></span><span class="recent-inspection-meta"><time class="recent-inspection-date" datetime="${escapeHtml(rec.date)}">${escapeHtml(fmtDate(rec.date))}</time>${i===0?'<span class="recent-inspection-latest">Latest</span>':''}</span>${ico('chevron',18)}</button>`).join('')}</div>`:`<div class="card empty" role="status"><div class="empty-icon">${ico('folder',32)}</div><h3>No saved inspections for this property</h3><p>Complete an inspection for ${escapeHtml(propName(property))} to see it here.</p></div>`}
 <button type="button" class="outline-btn full" style="margin-top:18px" data-a="nav" data-v="dashboard">${ico('arrow',17)} Back to dashboard</button></div>`;
}
function lastInspectionRecordPage(){
 const rec=data.records.find(r=>r.id===data.lastInspectionId&&r.propertyId===data.recordsProperty&&savedItemsInRecord(r).length>0);
 if(!rec)return `${header()}<div class="page">${navhead('Inspection record','','last-inspections')}<div class="card empty"><h3>Inspection not available</h3><p>This inspection has been deleted or has no saved items.</p><button type="button" class="outline-btn" data-a="nav" data-v="last-inspections">Back to saved inspections</button></div></div>`;
 const items=savedItemsInRecord(rec);
 const rooms=[...new Set(items.map(item=>parseKey(item.key).room))];
 return `${header()}<div class="page">${navhead('Inspection record',propName(rec.propertyId),'last-inspections')}
 <div class="eyebrow">${escapeHtml(propName(rec.propertyId))}</div>
 <h2 class="flow-title">${rec.type==='move-in'?'Move-in':'Move-out'} inspection</h2>
 <p class="subhead">Saved ${escapeHtml(fmtDate(rec.date))} · ${items.length} recorded item${items.length===1?'':'s'}</p>
 ${rooms.map(room=>{const roomItems=items.filter(item=>parseKey(item.key).room===room);const roomInfo=ROOMS.find(entry=>entry.name===room);return `<details class="room-card history-room inspection-record-room"><summary class="room-head inspection-record-room-toggle"><span class="room-icon">${ico(roomInfo?.icon||'folder',19)}</span><strong>${escapeHtml(room)}</strong><small>${roomItems.length} recorded item${roomItems.length===1?'':'s'}</small><span class="inspection-record-chevron">${ico('down',17)}</span></summary><div class="inspection-record-room-body">${roomItems.map(item=>`<h4 class="inspection-item-heading">${escapeHtml(parseKey(item.key).name)}</h4>${recordHtml(rec,item.key)}`).join('')}</div></details>`}).join('')}
 <button type="button" class="outline-btn full" style="margin-top:18px" data-a="nav" data-v="last-inspections">${ico('arrow',17)} Back to saved inspections</button>
 <button type="button" class="outline-btn full" style="margin-top:10px" data-a="last-to-previous-records">${ico('folder',17)} View in Previous Records</button></div>`;
}
function recordsProperties(){
 const properties=data.properties.map(property=>({property,records:savedRecordsForProperty(property.id),state:moveOutState(property.id)})).filter(entry=>entry.records.length>0);
 return `${header()}<div class="page">${navhead('Previous records','Select a property to browse its inspection history')}<div class="eyebrow">Inspection history</div><h2 class="flow-title">Choose a property</h2><p class="subhead">Only properties with completed inspections appear here. Properties with missing move-out records are marked below.</p>
 ${properties.length?`<div class="history-property-list">${properties.map(({property:p,records,state})=>`<button class="history-property" type="button" data-a="choose-record-property" data-v="${escapeHtml(p.id)}"><span class="item-badge">${ico('home',22)}</span><span class="grow"><strong>${escapeHtml(p.name)}</strong><small>${escapeHtml(propAddress(p.id)||'No address added')}</small><span class="history-count">${records.length} saved inspection${records.length===1?'':'s'}</span>${state.baseline?`<span class="history-progress ${state.missing.length?'needs-action':'is-complete'}">${state.missing.length?`${state.missing.length} item${state.missing.length===1?'':'s'} awaiting move-out`:'Move-out documented for all move-in items'}</span>`:''}</span>${ico('chevron',20)}</button>`).join('')}</div>`:`<div class="card empty" role="status"><div class="empty-icon">${ico('folder',32)}</div><h3>No saved inspections yet</h3><p>Complete an inspection to see its property and recorded items here. Drafts do not appear in Previous records.</p><button type="button" class="outline-btn" data-a="nav" data-v="dashboard">${ico('arrow',16)} Back to dashboard</button></div>`}
 <p class="footer-note">Move-out progress is based on the latest saved move-in inspection for each property. Older unlinked move-outs are not automatically counted.</p></div>`;
}

function inspectionDeletionPanel(records){
 if(!records.length)return '';
 const content = data.recordsDeleteOpen
  ? '<div id="inspection-delete-options" class="inspection-delete-options"><p class="small-meta">Choose one saved inspection to delete. Other inspections will remain.</p>'
   +records.slice().sort((a,b)=>new Date(b.date)-new Date(a.date)).map(r=>{
     const count=savedItemsInRecord(r).length;
     return '<button type="button" class="inspection-delete-choice" data-a="delete-inspection" data-v="'+escapeHtml(r.id)+'" aria-label="Delete '+(r.type==='move-in'?'move-in':'move-out')+' inspection dated '+escapeHtml(fmtDate(r.date))+'"><span class="grow"><strong>'+(r.type==='move-in'?'Move-in':'Move-out')+' inspection</strong><small>'+escapeHtml(fmtDate(r.date))+' · '+count+' item'+(count===1?'':'s')+'</small></span>'+ico('trash',17)+'</button>';
   }).join('')+'</div>'
  :'';
 return '<section class="inspection-delete-panel"><button type="button" class="outline-btn full inspection-delete-toggle" data-a="toggle-inspection-delete" aria-expanded="'+!!data.recordsDeleteOpen+'"'+(records.length>1?' aria-controls="inspection-delete-options"':'')+'>'+ico('trash',17)+' Delete inspection'+(records.length===1?'':'s')+'</button>'+content+'</section>';
}
function requestInspectionDeletion(recordId){
 const rec=data.records.find(r=>r.id===recordId&&r.propertyId===data.recordsProperty&&savedItemsInRecord(r).length>0);
 if(!rec)return;
 const count=savedItemsInRecord(rec).length;
 const dependencies=rec.type==='move-in'&&data.records.some(r=>r.type==='move-out'&&r.propertyId===rec.propertyId&&r.baselineId===rec.id);
 const message='Are you sure you want to delete the '+(rec.type==='move-in'?'move-in':'move-out')+' inspection for '+propName(rec.propertyId)+', dated '+fmtDate(rec.date)+'? This removes all '+count+' recorded item'+(count===1?'':'s')+' and photos in that inspection. Other inspections remain; Gallery video files are not deleted.'+(dependencies?' Related move-out comparisons may no longer be available.':'')+' This cannot be undone.';
 requestDeletion({kind:'inspection',id:rec.id},'Delete this inspection?',message);
}

function recordsItems(){
 const property=data.recordsProperty;
 const records=savedRecordsForProperty(property);
 const keys=getKeysForProp(property);
 const state=moveOutState(property);
 const roomNames=[...new Set(keys.map(key=>parseKey(key).room))];
 return `${header()}<div class="page">${navhead('Rooms & items',propName(property),'record-properties')}<div class="eyebrow">Inspection history</div><h2 class="flow-title">Choose a room and item</h2><p class="subhead">Open a room to view its saved items. You can see missing move-out documentation without opening each record.</p><div class="history-context">${ico('home',17)}<div><strong>${escapeHtml(propName(property))}</strong><small>${escapeHtml(propAddress(property)||'No address added')}</small></div></div>
 ${state.baseline?`<section class="moveout-overview"><div class="moveout-top"><div><strong>Move-out checklist</strong><small>Based on move-in · ${escapeHtml(fmtDate(state.baseline.date))}</small></div><span class="moveout-count">${state.done.length}/${state.keys.length}</span></div><div class="moveout-progress"><span style="width:${Math.round(state.done.length/Math.max(1,state.keys.length)*100)}%"></span></div><p>${state.missing.length?`${state.missing.length} item${state.missing.length===1?'':'s'} still ${state.missing.length===1?'needs':'need'} a move-out inspection.`:'All items from this move-in inspection have a matching move-out record.'}</p>${state.missing.length?`<button type="button" class="action-btn full" data-a="record-moveout-all">${ico('clipboard',17)} Document remaining ${state.missing.length} item${state.missing.length===1?'':'s'}</button>`:''}</section>`:''}
 ${roomNames.length?roomNames.map(room=>{const opened=data.recordsRoom===room;const roomKeys=keys.filter(key=>parseKey(key).room===room);const roomInfo=ROOMS.find(entry=>entry.name===room);const pendingCount=roomKeys.filter(k=>state.missing.includes(k)).length;return `<section class="room-card history-room"><button type="button" class="room-head" data-a="toggle-record-room" data-v="${escapeHtml(room)}" aria-expanded="${opened}"><span class="room-icon">${ico(roomInfo?.icon||'folder',19)}</span><strong>${escapeHtml(room)}</strong><small>${pendingCount?`${pendingCount} awaiting move-out`:`${roomKeys.length} recorded`}</small>${ico(opened?'up':'down',17)}</button>${opened?`<div class="history-item-list">${roomKeys.map(key=>{const name=parseKey(key).name;const count=records.filter(record=>savedItemsInRecord(record).some(item=>item.key===key)).length;const status=state.missing.includes(key)?'Move-out needed':state.done.includes(key)?'Both recorded':'Saved record';return `<button type="button" class="history-item" data-a="choose-record-item" data-v="${escapeHtml(key)}"><span>${escapeHtml(name)}</span><small>${status} · ${count} record${count===1?'':'s'}</small>${ico('chevron',16)}</button>`}).join('')}</div>`:''}</section>`}).join(''):`<div class="card empty" role="status"><div class="empty-icon">${ico('folder',32)}</div><h3>No recorded items available</h3><p>This property does not have any completed inspections with recorded conditions.</p></div>`}
 ${inspectionDeletionPanel(records)}
 <button type="button" class="outline-btn full" style="margin-top:18px" data-a="nav" data-v="record-properties">${ico('arrow',17)} All properties</button></div>`;
}
function recordDetail(){
 const property=data.recordsProperty;
 const item=data.recordsItem;
 const {room,name}=parseKey(item||'::');
 const all=savedRecordsForProperty(property).filter(record=>savedItemsInRecord(record).some(entry=>entry.key===item)).sort((a,b)=>new Date(b.date)-new Date(a.date));
 const moveIn=all.filter(r=>r.type==='move-in');
 const moveOut=all.filter(r=>r.type==='move-out');
 const state=moveOutState(property);
 const paired=moveIn.some(inRec=>moveOut.some(outRec=>!!outRec.rentalPeriodId&&outRec.rentalPeriodId===(inRec.rentalPeriodId||`legacy-${inRec.id}`)));
 const pending=state.missing.includes(item);
 return `${header()}<div class="page">${navhead('Record history',`${room} · ${name}`,'record-items')}<div class="eyebrow">${escapeHtml(propName(property))}</div><h2 class="flow-title">${escapeHtml(name)} records</h2><p class="subhead">${escapeHtml(room)} · ${escapeHtml(propName(property))}</p>
 ${all.length?`<div class="history-summary">${ico('folder',18)} ${all.length} saved record${all.length===1?'':'s'} for this item</div>${paired?`<div class="notice success">${ico('check',17)} <span>Comparison available · Matching move-in and move-out records for the same rental period.</span></div>`:moveIn.length&&moveOut.length?`<div class="notice neutral">${ico('info',17)} <span>Both inspection types exist, but their rental periods are not confirmed to match.</span></div>`:''}${pending?`<div class="moveout-prompt"><div><strong>Move-out condition missing</strong><p>Your latest move-in inspection includes this item, but no matching move-out record exists.</p></div><button type="button" class="action-btn full" data-a="record-moveout-one" data-v="${escapeHtml(item)}">${ico('camera',17)} Record move-out condition</button></div>`:''}<div class="section-title">Move-in <small>${moveIn.length} record${moveIn.length===1?'':'s'}</small></div>${moveIn.length?moveIn.map(r=>recordHtml(r,item)).join(''):`<div class="notice neutral">${ico('info',17)} <span>No move-in record is available for this item yet.</span></div>`}<div class="section-title">Move-out <small>${moveOut.length} record${moveOut.length===1?'':'s'}</small></div>${moveOut.length?moveOut.map(r=>recordHtml(r,item)).join(''):`<div class="notice neutral">${ico('info',17)} <span>No move-out record is available for this item yet.</span></div>`}`:`<div class="card empty" style="margin-top:20px"><div class="empty-icon">${ico('folder',32)}</div><h3>No record available</h3><p>There is no saved inspection for <strong>${escapeHtml(name)}</strong> at this property.</p><button type="button" class="outline-btn" data-a="nav" data-v="record-items">${ico('arrow',16)} Choose another item</button></div>`}
 <button type="button" class="outline-btn full" style="margin-top:18px" data-a="nav" data-v="record-items">${ico('arrow',17)} Back to rooms & items</button><p class="footer-note">Photos can be zoomed. Videos play here and are stored within this web app. Back up anything important separately.</p></div>`;
}

// Full-size photo viewer: fit whole photo first, then pinch/drag or use +/- controls.
const photoDialog=document.getElementById('photo-dialog');
const photoStage=document.getElementById('photo-stage');
const photoFull=document.getElementById('photo-full');
const photoZoomValue=document.getElementById('photo-zoom-value');
const photoPointers=new Map();

let activePhotoView=null;
let photoReplacementIndex=null;
function showPhotoEditActions(context){
 const panel=document.getElementById('photo-edit-actions');
 const canEdit=!!(context?.kind==='draft'&&data.draft?.id===context.draftId&&data.draft.selected.includes(context.key)&&itemPhotos(data.draft.details[context.key])[context.index]);
 activePhotoView=canEdit?context:null;panel.hidden=!canEdit;
 if(canEdit)photoDialog.classList.add('photo-dialog-editable');else photoDialog.classList.remove('photo-dialog-editable');
}

const photoState={scale:1,x:0,y:0,previousDistance:0,previousMid:null};
function updatePhotoTransform(){
 const maxX=Math.max(0,(photoStage.clientWidth*(photoState.scale-1))/2);
 const maxY=Math.max(0,(photoStage.clientHeight*(photoState.scale-1))/2);
 photoState.x=Math.max(-maxX,Math.min(maxX,photoState.x));
 photoState.y=Math.max(-maxY,Math.min(maxY,photoState.y));
 photoFull.style.transform=`translate(${photoState.x}px,${photoState.y}px) scale(${photoState.scale})`;
 photoZoomValue.textContent=`${Math.round(photoState.scale*100)}%`;
}
function zoomPhoto(scale){photoState.scale=Math.max(1,Math.min(5,scale));if(photoState.scale===1){photoState.x=0;photoState.y=0}updatePhotoTransform()}
function closePhoto(){if(photoDialog.open)photoDialog.close()}
function openPhoto(src,caption,context=null){
 if(!/^data:image\/(?:jpeg|png|webp);base64,/i.test(src||'')){toast('The saved photo could not be opened.');return}
 photoFull.src=src;
 document.getElementById('photo-caption').textContent=caption;
 showPhotoEditActions(context);
 photoPointers.clear();photoState.previousDistance=0;photoState.previousMid=null;
 photoState.scale=1;photoState.x=0;photoState.y=0;
 if(!photoDialog.open)photoDialog.showModal();
 updatePhotoTransform();
}
photoDialog.addEventListener('click',e=>{const action=e.target.closest('[data-photo]')?.dataset.photo;if(action==='close')closePhoto();if(action==='in')zoomPhoto(photoState.scale+.5);if(action==='out')zoomPhoto(photoState.scale-.5);if(action==='reset')zoomPhoto(1);
 if(action==='retake'){
  const ctx=activePhotoView;
  if(!ctx||data.draft?.id!==ctx.draftId||!itemPhotos(data.draft.details[ctx.key])[ctx.index])return;
  data.selectedKey=ctx.key;photoReplacementIndex=ctx.index;closePhoto();void openCamera();
 }
 if(action==='remove'){
  const ctx=activePhotoView;if(!ctx||data.draft?.id!==ctx.draftId)return;
  if(removeItemPhoto(data.draft.details[ctx.key],ctx.index)){closePhoto();render();toast('Photo removed from this item.')}
 }
});
photoDialog.addEventListener('close',()=>{photoFull.removeAttribute('src');photoPointers.clear();activePhotoView=null});
photoStage.addEventListener('wheel',e=>{e.preventDefault();zoomPhoto(photoState.scale+(e.deltaY<0?.25:-.25))},{passive:false});
const photoDistance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const photoMid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
photoStage.addEventListener('pointerdown',e=>{
 if(!photoDialog.open)return;
 photoStage.setPointerCapture(e.pointerId);
 photoPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 photoState.previousDistance=0;photoState.previousMid=null;
});
photoStage.addEventListener('pointermove',e=>{
 if(!photoPointers.has(e.pointerId))return;
 const old=photoPointers.get(e.pointerId);
 photoPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(photoPointers.size===1&&photoState.scale>1){photoState.x+=e.clientX-old.x;photoState.y+=e.clientY-old.y;updatePhotoTransform()}
 else if(photoPointers.size>=2){
  const [a,b]=[...photoPointers.values()].slice(0,2);
  const distance=photoDistance(a,b),mid=photoMid(a,b);
  if(photoState.previousDistance>0)photoState.scale=Math.min(5,Math.max(1,photoState.scale*distance/photoState.previousDistance));
  if(photoState.previousMid&&photoState.scale>1){photoState.x+=mid.x-photoState.previousMid.x;photoState.y+=mid.y-photoState.previousMid.y}
  if(photoState.scale===1){photoState.x=0;photoState.y=0}
  photoState.previousDistance=distance;photoState.previousMid=mid;updatePhotoTransform();
 }
});
const clearPhotoPointer=e=>{photoPointers.delete(e.pointerId);photoState.previousDistance=0;photoState.previousMid=null};
photoStage.addEventListener('pointerup',clearPhotoPointer);
photoStage.addEventListener('pointercancel',clearPhotoPointer);
photoStage.addEventListener('dblclick',()=>zoomPhoto(photoState.scale>1?1:2));
function openCompletedInspectionHistory(){
 const rec=data.records.find(r=>r.id===data.lastFinishedId&&savedItemsInRecord(r).length>0);
 if(!rec){nav('record-properties');return}
 data.recordsProperty=rec.propertyId;
 data.recordsRoom=parseKey(savedItemsInRecord(rec)[0].key).room;
 data.recordsDeleteOpen=false;
 nav('record-items');
}
function completedPage(){const rec=data.records.find(r=>r.id===data.lastFinishedId);return `${header()}<div class="page finished-page">${navhead('Inspection completed','Your record is saved')}<div class="completed-panel">${ico('check',34)}<h2>Inspection saved successfully</h2><p>${rec?`${escapeHtml(propName(rec.propertyId))} · ${rec.type==='move-in'?'Move-in':'Move-out'} · ${rec.items.length} documented item${rec.items.length===1?'':'s'}`:'Your inspection is saved on this device.'}</p></div><button class="action-btn full" data-a="nav" data-v="dashboard">${ico('home',18)} Return to Main Menu</button><button class="outline-btn full" style="margin-top:10px" data-a="view-completed-record">${ico('folder',17)} View saved inspection</button><p class="footer-note">Your inspection remains on this device. Back up important evidence separately.</p></div>`}
function render(){let contents='';if(data.page==='dashboard')contents=dashboard();else if(data.page==='rooms')contents=rooms();else if(data.page==='condition')contents=condition();else if(data.page==='review')contents=review();else if(data.page==='drafts')contents=draftsPage();else if(data.page==='moveout-select')contents=moveOutSelectionPage();else if(data.page==='learn-more')contents=learnMore();else if(data.page==='record-properties')contents=recordsProperties();else if(data.page==='last-inspections')contents=lastInspectionsPage();else if(data.page==='last-inspection-record')contents=lastInspectionRecordPage();else if(data.page==='record-items')contents=recordsItems();else if(data.page==='record-detail')contents=recordDetail();else if(data.page==='completed')contents=completedPage();app.innerHTML=contents;data.flashInspectHeader=false}

const itemSavedDialog=document.getElementById('item-saved-dialog');
function showItemSavedPrompt(){
 const current=data.selectedKey&&parseKey(data.selectedKey);
 document.getElementById('item-saved-description').textContent=current?current.name+' saved successfully.':'Item saved successfully.';
 const next=document.getElementById('item-saved-next');
 const incomplete=data.draft?.selected.filter(k=>!data.draft.details[k]?.condition)||[];
 next.textContent=data.returnReview?'Return to review':incomplete.length?'Move to next item':'Review inspection';
 if(!itemSavedDialog.open)itemSavedDialog.showModal();
}
function saveDraftAndExit(){
 if(!data.draft)return false;
 const previousDraft=data.draft,previousKey=data.selectedKey;
 data.draft.updatedAt=new Date().toISOString();
 data.draft=null;data.selectedKey=null;
 if(!persist()){data.draft=previousDraft;data.selectedKey=previousKey;return false}
 if(itemSavedDialog.open)itemSavedDialog.close();
 if(roomCompleteDialog.open)roomCompleteDialog.close();
 nav('drafts');toast('Draft saved locally');
 return true;
}
document.getElementById('item-saved-next').addEventListener('click',()=>{
 if(!itemSavedDialog.open)return;
 itemSavedDialog.close();
 if(data.returnReview){data.returnReview=false;data.openedRoom=parseKey(data.selectedKey).room;nav('review')}
 else selectNextItem();
});
document.getElementById('item-saved-draft').addEventListener('click',saveDraftAndExit);
const roomCompleteDialog=document.getElementById('room-complete-dialog');
let pendingNextRooms=[];
function showRoomCompletion(completed,nextRooms){
 pendingNextRooms=[...nextRooms];
 document.getElementById('room-complete-title').textContent=completed+' completed';
 document.getElementById('room-complete-description').textContent='Choose the next selected room to inspect.';
 document.getElementById('room-complete-choices').innerHTML=pendingNextRooms.map(room=>{
  const count=data.draft.selected.filter(k=>parseKey(k).room===room&&!data.draft.details[k]?.condition).length;
  return '<button type="button" class="action-btn full room-next-choice" data-room-next="'+escapeHtml(room)+'">'+escapeHtml(room)+' · '+count+' remaining item'+(count===1?'':'s')+'</button>';
 }).join('');
 if(!roomCompleteDialog.open)roomCompleteDialog.showModal();
}
function proceedToSelectedRoom(room){
 if(!room||!pendingNextRooms.includes(room))return;
 const next=data.draft?.selected.find(k=>parseKey(k).room===room&&!data.draft.details[k]?.condition);
 if(!next)return;
 roomCompleteDialog.close();
 data.selectedKey=next;data.openedRoom=room;data.returnReview=false;
 nav('condition');
}
roomCompleteDialog.addEventListener('click',e=>{
 const room=e.target.closest('[data-room-next]')?.dataset.roomNext;
 if(room)proceedToSelectedRoom(room);
});
document.getElementById('room-complete-edit').addEventListener('click',()=>{roomCompleteDialog.close();nav('rooms')});
document.getElementById('room-complete-save-draft').addEventListener('click',saveDraftAndExit);
roomCompleteDialog.addEventListener('close',()=>{pendingNextRooms=[]});

function selectNextItem(){
 const dr=data.draft;if(!dr)return;
 const currentRoom=parseKey(data.selectedKey).room;
 const incomplete=dr.selected.filter(k=>!dr.details[k]?.condition);
 const same=incomplete.find(k=>parseKey(k).room===currentRoom);
 if(same){data.selectedKey=same;data.returnReview=false;nav('condition');return}
 const waiting=[...new Set(incomplete.map(k=>parseKey(k).room))];
 if(waiting.length){showRoomCompletion(currentRoom,waiting);return}
 data.openedRoom=currentRoom;nav('review');
}
function saveItem(){
 const d=detail();if(!d?.condition){toast('Choose Good, Damaged or Unsure before saving this item.');document.querySelector('input[name="condition"]')?.focus();return}
 d.timestamp=new Date().toISOString();if(hasItemPhoto(d)||d.videoUri)d.ack=false;
 data.draft.details[data.selectedKey]=d;
 if(!persist())return;
 if(data.returnReview){showItemSavedPrompt();return}
 const currentRoom=parseKey(data.selectedKey).room;
 const incomplete=data.draft.selected.filter(k=>!data.draft.details[k]?.condition);
 const sameRoom=incomplete.some(k=>parseKey(k).room===currentRoom);
 const waiting=[...new Set(incomplete.filter(k=>parseKey(k).room!==currentRoom).map(k=>parseKey(k).room))];
 if(!sameRoom&&waiting.length){showRoomCompletion(currentRoom,waiting);return}
 showItemSavedPrompt();
}
function editItem(key){data.selectedKey=key;data.returnReview=true;nav('condition')}
function ack(key){if(!data.draft?.selected.includes(key))return;const d=data.draft.details[key];if(!d?.condition||hasItemPhoto(d)||d.videoUri||d.ack)return;d.ack=true;if(!persist()){d.ack=false;return}toast('Missing evidence acknowledged for '+parseKey(key).room+' · '+parseKey(key).name);render()}
function finish(){const c=checkDraft();if(!c.canFinish){toast('Resolve outstanding items before finishing.');return}const dr=data.draft;const rec={id:id(),propertyId:dr.propertyId,type:dr.type,rentalPeriodId:dr.rentalPeriodId||(dr.type==='move-in'?'rental-'+id():null),baselineId:dr.baselineId||null,date:new Date().toISOString(),demo:false,items:dr.selected.map(k=>({key:k,...parseKey(k),...structuredClone(dr.details[k])}))};data.records.push(rec);data.drafts=data.drafts.filter(d=>d.id!==dr.id);data.draft=null;data.recordsProperty=rec.propertyId;data.recordsItem=rec.items[0].key;data.lastFinishedId=rec.id;data.selectedKey=null;if(!persist())toast('Storage could not be updated. Check available device storage.');nav('completed')}
function stopCamera(){photoReplacementIndex=null;if(data.cameraStream){for(const track of data.cameraStream.getTracks())track.stop();data.cameraStream=null}video.srcObject=null;if(dlg.open)dlg.close()}
async function openCamera(){data.photoError='';if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){data.photoError='Camera preview is unavailable. Allow camera access in Safari settings, or use Gallery separately.';render();return}try{if(!dlg.open)dlg.showModal();const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}});if(!dlg.open){stream.getTracks().forEach(t=>t.stop());return}data.cameraStream=stream;video.srcObject=stream;try{await video.play()}catch{}document.getElementById('camera-hint').textContent='Position the item clearly in the frame.'}catch(err){stopCamera();const messages={NotAllowedError:'Camera permission was denied. Allow camera access in Safari settings, then retry.',NotFoundError:'No available camera was found on this device.',NotReadableError:'The camera is unavailable or being used by another application.',OverconstrainedError:'The requested camera configuration is unavailable.'};data.photoError=messages[err.name]||`Camera could not start (${err.name||'unknown error'}). Retry or continue without a photo.`;render()}}
function resizePhoto(src,maxWidth=1300,quality=.72){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{try{const factor=Math.min(1,maxWidth/Math.max(img.naturalWidth,img.naturalHeight));const w=Math.max(1,Math.round(img.naturalWidth*factor));const h=Math.max(1,Math.round(img.naturalHeight*factor));const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(img,0,0,w,h);resolve(cv.toDataURL('image/jpeg',quality))}catch(e){reject(e)}};img.onerror=()=>reject(Error('Unable to read photo'));img.src=src})}

function capture(){
 if(!data.cameraStream||video.readyState<2){document.getElementById('camera-hint').textContent='Camera is still starting. Try again.';return}
 try{
  const cv=document.createElement('canvas'),w=video.videoWidth,h=video.videoHeight;
  if(!w||!h)throw Error('Camera did not provide a frame');
  const scale=Math.min(1,1300/Math.max(w,h));cv.width=Math.round(w*scale);cv.height=Math.round(h*scale);
  cv.getContext('2d').drawImage(video,0,0,cv.width,cv.height);
  const index=photoReplacementIndex;
  const ok=updateItemPhotos(detail(),[cv.toDataURL('image/jpeg',.7)],index);
  stopCamera();data.photoError=ok?'':'Photo could not be saved. Check available storage.';
  render();if(ok)toast(index===null?'Photo added to this item':'Photo retaken');
 }catch(err){stopCamera();data.photoError='Photo capture failed. Please retry.';render()}
}

async function handleGalleryFiles(input){
 const files=Array.from(input?.files||[]);
 if(input)input.value='';
 if(!files.length)return;
 const dr=data.draft,key=data.selectedKey;
 if(!dr||!key||!dr.selected.includes(key)){toast('Choose an inspection item before adding photos.');return}
 data.photoError='';
 const photos=[];let failed=0;
 for(const file of files){
  const imageLike=file.type?.startsWith('image/')||/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name||'');
  if(!imageLike||!file.size){failed++;continue}
  try{
   const raw=await new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=()=>reject(Error('Unable to read gallery image'));
    reader.readAsDataURL(file);
   });
   const resized=await resizePhoto(raw,1024,.65);
   photos.push(resized);
  }catch(err){failed++}
 }
 if(!photos.length){
  data.photoError='The selected images could not be processed. Try a JPEG or PNG image, or take a new photo.';
  render();return;
 }
 if(data.draft?.id!==dr.id||!dr.selected.includes(key)){toast('The inspection changed. Gallery photos were not attached.');return}
 const item=dr.details[key]||(dr.details[key]={condition:'',description:'',notes:'',photo:null,ack:false,timestamp:null,skipPhoto:false});
 if(!updateItemPhotos(item,photos)){
  data.photoError='The photos could not be stored. Your previous photos are unchanged. Check available device storage.';
  render();return;
 }
 data.photoError='';
 render();
 toast(photos.length===1?'Photo added from Gallery':photos.length+' photos added from Gallery');
 if(failed)toast(failed+' photo'+(failed===1?'':'s')+' could not be processed. Others were saved.');
}

// The Safari version records through iOS's native file-picker/camera flow.
// Files are stored as Blobs in IndexedDB, NOT inside localStorage or as Base64.

const videoCaptureInput=document.getElementById('pwa-video-capture');
const videoLibraryInput=document.getElementById('pwa-video-library');
const videoDialog=document.getElementById('pwa-video-dialog');
const videoPlayer=document.getElementById('pwa-video-player');
const videoCaption=document.getElementById('pwa-video-caption');
let activeVideoObjectURL=null;
let activeVideoId=null;
let activeVideoEntry=null;
let videoBusy=false;
function launchNativeVideo(autoStart=false){
 if(!data.draft||!data.selectedKey){toast('Select an inspection item first.');return}
 stopCamera();
 beginVideoFilePick(videoCaptureInput);
}
function chooseExistingVideo(){
 if(!data.draft||!data.selectedKey){toast('Select an inspection item first.');return}
 beginVideoFilePick(videoLibraryInput);
}
async function receiveVideoFile(file,draftId,key){
 if(!file)return;
 if(videoBusy){toast('A video is already being saved.');return}
 if(!file.type.startsWith('video/') && !/\.(mov|mp4|m4v|webm)$/i.test(file.name||'')){
  toast('Please select a video file.');return;
 }
 if(file.size>150*1024*1024){toast('Video is over 150 MB. Please record a shorter clip.');return}
 const selectedDraft=data.drafts.find(dr=>dr.id===draftId);
 if(!selectedDraft||!selectedDraft.selected.includes(key)){toast('The inspection item is no longer available.');return}
 videoBusy=true;
 const existing=selectedDraft.details[key]||{};
 let newId=null;
 try {
  newId=await MoveProofMedia.save(file);
  const current=selectedDraft.details[key]||(selectedDraft.details[key]={condition:'',description:'',notes:'',photo:null,ack:false,timestamp:null,skipPhoto:false});
  const old=current.videoUri;
  current.videoUri=newId;current.ack=false;
  if(!persist()){
   current.videoUri=old;
   await MoveProofMedia.remove(newId);
   toast('Not enough inspection storage. Video could not be linked.');
   return;
  }
  if(old && old!==newId)void cleanUnusedVideo(old);
  if(data.draft?.id===draftId && data.selectedKey===key)render();
  toast('Video saved to this web app. Save a copy to Photos if important.');
 } catch(err) {
  if(newId)void MoveProofMedia.remove(newId);
  console.warn('Unable to store captured video',err);
  toast('Video could not be saved on this device. Check free storage or use a smaller video.');
 } finally{videoBusy=false}
}
async function videoInputChanged(event){
 const file=event.target.files?.[0];
 const draftId=event.target.dataset.draftId;
 const key=event.target.dataset.itemKey;
 event.target.value='';
 if(file)await receiveVideoFile(file,draftId,key);
}
function beginVideoFilePick(input){
 if(!data.draft||!data.selectedKey)return;
 input.dataset.draftId=data.draft.id;
 input.dataset.itemKey=data.selectedKey;
 input.value='';input.click();
}
videoCaptureInput.addEventListener('change',videoInputChanged);
videoLibraryInput.addEventListener('change',videoInputChanged);
async function cleanUnusedVideo(uri){
 if(!String(uri||'').startsWith('pwa-video:'))return;
 const inDraft=data.drafts.some(dr=>Object.values(dr.details||{}).some(dt=>dt?.videoUri===uri));
 const inRecord=data.records.some(rec=>(rec.items||[]).some(it=>it.videoUri===uri));
 if(!inDraft&&!inRecord)await MoveProofMedia.remove(uri).catch(()=>{});
}
function closeVideoDialog(){
 videoPlayer.pause();videoPlayer.removeAttribute('src');videoPlayer.load();
 if(activeVideoObjectURL){URL.revokeObjectURL(activeVideoObjectURL);activeVideoObjectURL=null}
 activeVideoId=null;activeVideoEntry=null;if(videoDialog.open)videoDialog.close();
}
async function playSavedVideo(uri){
 if(!String(uri||'').startsWith('pwa-video:')){toast('This video was recorded on Android and is not available in Safari.');return}
 try{
  const entry=await MoveProofMedia.read(uri);
  if(!entry){toast('Video file is no longer stored in this web app.');return}
  closeVideoDialog();
  activeVideoId=uri;activeVideoEntry=entry;activeVideoObjectURL=URL.createObjectURL(entry.blob);
  videoPlayer.src=activeVideoObjectURL;
  videoCaption.textContent=entry.name||'Inspection video';
  videoDialog.showModal();
 }catch(err){console.warn('Could not read video',err);toast('Unable to open the video. It may have been removed.')}
}
async function shareCurrentVideo(){
 if(!activeVideoId)return;
 try{
  const entry=activeVideoEntry;
  if(!entry){toast('Video is missing from this web app.');return}
  const ext=entry.mime==='video/quicktime'?'mov':'mp4';
  const filename=entry.name&&/\.(mov|mp4|m4v|webm)$/i.test(entry.name)?entry.name:`MoveProof-video.${ext}`;
  const file=new File([entry.blob],filename,{type:entry.mime||'video/mp4'});
  if(navigator.canShare?.({files:[file]}) && navigator.share){
   try{await navigator.share({files:[file],title:'MoveProof video'});return}
   catch(err){if(err?.name==='AbortError')return}
  }
  const url=URL.createObjectURL(entry.blob);
  const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
  toast('Video download started. Save the copy somewhere safe.');
 }catch(err){toast('Could not share this video.')}
}
document.getElementById('pwa-video-close').addEventListener('click',closeVideoDialog);
document.getElementById('pwa-video-share').addEventListener('click',shareCurrentVideo);
videoDialog.addEventListener('close',()=>{videoPlayer.pause();videoPlayer.removeAttribute('src');videoPlayer.load();if(activeVideoObjectURL){URL.revokeObjectURL(activeVideoObjectURL);activeVideoObjectURL=null}activeVideoId=null;activeVideoEntry=null});
// A PWA cannot automatically write into the iOS Photos library. Testers can use Share / Save copy.
// Legacy shutter events kept for compatibility with the shared UI; Safari uses native file inputs.
const shutter=document.getElementById('camera-shutter');let pressTimer=null,pressActive=false,longPressed=false;
shutter.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;pressActive=true;longPressed=false;clearTimeout(pressTimer);pressTimer=setTimeout(()=>{if(pressActive){longPressed=true;pressActive=false;launchNativeVideo(true)}},550)});
shutter.addEventListener('pointerup',()=>{if(!pressActive)return;pressActive=false;clearTimeout(pressTimer);if(!longPressed)capture()});
shutter.addEventListener('pointercancel',()=>{pressActive=false;clearTimeout(pressTimer)});
shutter.addEventListener('contextmenu',e=>e.preventDefault());
shutter.addEventListener('click',e=>{e.preventDefault();if(e.detail===0)capture()});


dlg.addEventListener('click',e=>{const btn=e.target.closest('[data-camera]');if(!btn)return;if(btn.dataset.camera==='close')stopCamera();if(btn.dataset.camera==='record-video')launchNativeVideo()});
dlg.addEventListener('close',()=>{if(data.cameraStream){for(const track of data.cameraStream.getTracks())track.stop();data.cameraStream=null}video.srcObject=null});
app.addEventListener('submit',e=>{
 if(e.target.id!=='property-form')return;
 e.preventDefault();
 const value=name=>(document.getElementById('property-'+name)?.value||'').trim();
 const type=value('type'),building=value('building'),street=value('street'),zone=value('zone');
 const old=data.editingPropertyId?propertyById(data.editingPropertyId):null;
 if(!['Apartment','Villa'].includes(type)){toast('Choose Apartment or Villa.');return}
 let invalid=false;
 for(const field of ['building','street','zone']){
  const val={building,street,zone}[field];
  const error=validatePropertyInput(field,val);
  propertyFieldError(field,error);if(error)invalid=true;
 }
 if(invalid){toast('Check the address fields. Street and zone must contain numbers only.');return}
 const name=value('name')||`${type} ${building} · Zone ${zone}`;
 if(data.properties.some(p=>p.id!==old?.id&&p.name.toLowerCase()===name.toLowerCase())){
  toast('Choose a different property name.');return;
 }
 const previousProperties=data.properties,previousId=data.propertyId;
 if(old){data.properties=data.properties.map(p=>p.id===old.id?{...p,name,type,building,street,zone}:p);data.propertyId=old.id}
 else{const created={id:id(),name,type,building,street,zone,unit:''};data.properties=[...data.properties,created];data.propertyId=created.id}
 if(!persist()){data.properties=previousProperties;data.propertyId=previousId;return}
 data.showPropertyForm=false;data.editingPropertyId=null;data.propertyMenuOpen=false;render();toast(old?'Property updated':'Property added and selected');
});
function setItemCondition(value){
 const d=detail();
 if(!d||!['Good','Damaged','Unsure'].includes(value))return false;
 if(d.condition!==value){d.condition=value;d.ack=false;persist()}
 render();return true;
}
function clearSelectedCondition(value){
 const d=detail();
 if(!d||!value||d.condition!==value)return false;
 d.condition='';d.ack=false;persist();render();return true;
}
function undoEvidenceAcknowledgment(key){
 const d=data.draft?.details?.[key];
 if(!d?.ack||hasItemPhoto(d)||d.videoUri)return false;
 d.ack=false;persist();render();toast('Acknowledgment removed. Add evidence or acknowledge again before finishing.');return true;
}
app.addEventListener('click',async(e)=>{
 // Labels and their radio inputs both allow a second tap to clear the condition.
 const selectedLabel=e.target.closest('.condition-choice');
 const tappedCondition=e.target.closest('input[type="radio"][data-field="condition"]');
 const value=tappedCondition?.value||selectedLabel?.dataset?.condition;
 if(data.page==='condition'&&value&&detail()?.condition===value){
  e.preventDefault();clearSelectedCondition(value);return;
 }
 const button=e.target.closest('[data-a]');if(!button)return;const action=button.dataset.a,v=button.dataset.v;
switch(action){
case 'nav':if(!moveProofNavigatePreviously(v))nav(v);break;
case 'toggle-property':if(data.showPropertyForm)closePropertyForm();else openPropertyForm();break;
case 'add-property':openPropertyForm();break;
case 'edit-property':openPropertyForm(v);break;
case 'close-property-form':closePropertyForm();break;
case 'toggle-new-inspection':toggleNewInspectionDropdown();break;
case 'toggle-property-menu':data.propertyMenuOpen=!data.propertyMenuOpen;if(!data.propertyMenuOpen)data.deletePropertyMode=false;render();document.getElementById('main-property')?.focus();break;
case 'toggle-delete-property-mode':data.deletePropertyMode=!data.deletePropertyMode;render();break;
case 'delete-property':requestPropertyDeletion(v);break;
case 'select-property':if(!propertyById(v))break;data.propertyId=v;data.propertyMenuOpen=false;data.deletePropertyMode=false;persist();render();document.getElementById('main-property')?.focus();break;
case 'view-photo':{const rec=data.records.find(r=>r.id===v),item=rec?.items.find(i=>i.key===button.dataset.k),index=Number(button.dataset.i||0),photo=itemPhotos(item)[index];if(photo)openPhoto(photo,`${propName(rec.propertyId)} · ${parseKey(button.dataset.k).name} · Photo ${index+1} of ${itemPhotos(item).length} · ${fmtDate(rec.date)}`);break}
case 'view-draft-photo':{const d=detail(),index=Number(button.dataset.i||0),photo=itemPhotos(d)[index];if(photo)openPhoto(photo,`${parseKey(data.selectedKey).name} · Photo ${index+1} of ${itemPhotos(d).length}`,{kind:'draft',draftId:data.draft.id,key:data.selectedKey,index});break}
case 'set-type':selectInspectionType(v);break;
case 'new':beginNewInspection();break;
case 'moveout-linked':beginLinkedMoveOut(v);break;
case 'moveout-independent-toggle':toggleIndependentOptions();break;
case 'moveout-independent':startIndependentMoveOut(v);break;
case 'drafts':nav('drafts');break;
case 'resume-draft':resumeDraft(v);break;
case 'delete-draft':deleteDraft(v);break;
case 'delete-record':deleteRecord(v,button.dataset.k);break;
case 'learn-more':nav('learn-more');break;
case 'records':data.recordsProperty=data.propertyId;data.recordsRoom='';nav('record-properties');break;
 case 'record-moveout-all':{const state=moveOutState(data.recordsProperty);startMoveOutFromHistory(data.recordsProperty,state.missing);break}
 case 'record-moveout-one':startMoveOutFromHistory(data.recordsProperty,[v]);break;
 case 'view-completed-record':openCompletedInspectionHistory();break;
case 'last':data.recordsProperty=data.propertyId;data.lastInspectionId=null;nav('last-inspections');break;
case 'choose-last-inspection':{
 const rec=recentInspectionsForProperty(data.recordsProperty).find(r=>r.id===v);
 if(!rec)break;
 data.lastInspectionId=rec.id;
 nav('last-inspection-record');
 break;
}
case 'last-to-previous-records':{
 const rec=data.records.find(r=>r.id===data.lastInspectionId&&r.propertyId===data.recordsProperty&&savedItemsInRecord(r).length>0);
 if(!rec){toast('This inspection is no longer available.');break}
 data.recordsProperty=rec.propertyId;
 data.recordsRoom='';
 data.recordsItem=savedItemsInRecord(rec)[0].key;
 data.recordsDeleteOpen=false;
 nav('record-items');
 break;
}
case 'choose-record-property':data.recordsProperty=v;data.recordsRoom='';data.recordsDeleteOpen=false;nav('record-items');break;
case 'toggle-inspection-delete':{const records=savedRecordsForProperty(data.recordsProperty);if(records.length===1)requestInspectionDeletion(records[0].id);else{data.recordsDeleteOpen=!data.recordsDeleteOpen;render()}break}
case 'delete-inspection':requestInspectionDeletion(v);break;
case 'toggle-record-room':data.recordsRoom=data.recordsRoom===v?'':v;render();break;
case 'choose-record-item':data.recordsItem=v;nav('record-detail');break;
case 'toggle-room':data.openedRoom=data.openedRoom===v?'':v;data.customFormRoom=null;data.roomFormOpen=false;render();break;
case 'room-form-open':openRoomForm(v);break;
case 'room-form-cancel':data.roomFormOpen=false;render();break;
case 'room-form-save':addRoomFromForm();break;
case 'custom-open':data.customFormRoom=v;render();setTimeout(()=>document.getElementById('custom-name')?.focus(),0);break;
case 'custom-cancel':data.customFormRoom=null;render();break;
case 'custom-add':{const name=document.getElementById('custom-name')?.value.trim();if(!name){toast('Enter a name for the custom item.');return}if(allItems(data.openedRoom).some(x=>x.toLowerCase()===name.toLowerCase())){toast('That item already exists in this room.');return}const category=document.getElementById('custom-category')?.value||'';const notes=document.getElementById('custom-notes')?.value||'';const key=itemKey(data.openedRoom,name);data.draft.custom.push({room:data.openedRoom,name,category,notes});data.draft.selected.push(key);data.draft.details[key]={condition:'',notes,photo:null,ack:false,timestamp:null,skipPhoto:false};data.customFormRoom=null;persist();render();toast('Custom item added');break}
case 'rooms-next':if(!data.draft.selected.length){toast('Select at least one item first.');return}data.selectedKey=data.draft.selected.find(k=>!data.draft.details[k]?.condition)||data.draft.selected[0];data.returnReview=false;nav('condition');break;
case 'camera':photoReplacementIndex=null;await openCamera();break;

 case 'record-video':launchNativeVideo();break;
case 'import-video':chooseExistingVideo();break;
 case 'play-video':playSavedVideo(v);break;
 case 'unlink-video':if(detail()){const former=detail().videoUri;detail().videoUri=null;if(persist()){render();void cleanUnusedVideo(former);toast('Video unlinked and removed from this web app.')}else detail().videoUri=former}break;
case 'skip-photo':data.photoError='';detail().skipPhoto=true;persist();render();break;
case 'remove-photo':if(removeItemPhoto(detail(),0)){render();toast('Photo removed.')}break;
case 'save-item':saveItem();break;
case 'inspection-step':goToInspectionStep(Number(v));break;
case 'inspect-toggle-picker':data.itemPickerOpen=!data.itemPickerOpen;render();break;
case 'inspect-select-item':if(data.draft?.selected.includes(v)){data.selectedKey=v;data.openedRoom=parseKey(v).room;data.returnReview=false;nav('condition')}break;
case 'edit-item':editItem(v);break;
case 'toggle-review-room':data.openedRoom=data.openedRoom===v?'':v;render();break;
case 'ack':ack(v);break;
case 'undo-ack':undoEvidenceAcknowledgment(v);break;
case 'save-draft':saveDraftAndExit();break;
case 'finish':finish();break;

}});
app.addEventListener('change',e=>{const t=e.target;if(t.id==='gallery-input'){photoReplacementIndex=null;void handleGalleryFiles(t);return}switch(t.dataset.field){
case 'property':data.propertyId=t.value;persist();render();break;
case 'room-type':setRoomFormType(t.value);break;
case 'item-check':{const key=t.value;if(t.checked&&!data.draft.selected.includes(key))data.draft.selected.push(key);else if(!t.checked)data.draft.selected=data.draft.selected.filter(k=>k!==key);persist();render();break}
case 'condition':setItemCondition(t.value);break;

}});
app.addEventListener('input',e=>{
 const field=e.target.id?.match(/^property-(building|street|zone)$/)?.[1];
 if(field){
  const input=e.target;
  if(field==='street'||field==='zone'){
   const before=input.value;input.value=before.replace(/[^0-9]/g,'');
   propertyFieldError(field,before===input.value?'':'Numbers only.');
  }else{
   const before=input.value;input.value=before.replace(/[^0-9A-Za-z]/g,'');
   propertyFieldError(field,before===input.value?'':'Use a number, optionally followed by one letter.');
  }
  return;
 }
 if(!data.draft)return;if(e.target.dataset.field==='notes'){detail().notes=e.target.value;persist()}if(e.target.dataset.field==='description'){detail().description=e.target.value;persist()}});

// Safari/browser edge gestures are handled by the browser History API.
// Do not cancel touchstart: Safari may take the gesture before a page receives touchend.
// Keep the existing navigation destination mapping for ordinary in-app Back controls.
function leftEdgeBackDestination(){
 if(data.page==='dashboard')return null;
 if(data.showPropertyForm||['camera-dialog','photo-dialog','confirm-dialog','room-complete-dialog','item-saved-dialog','pwa-video-dialog'].some(id=>document.getElementById(id)?.open))return null;
 const destinations={
  'learn-more':'dashboard','drafts':'dashboard','moveout-select':'dashboard',
  'rooms':'dashboard','condition':data.returnReview?'review':'rooms',
  'review':'condition','record-properties':'dashboard',
  'record-items':'record-properties','record-detail':'record-items','last-inspections':'dashboard','last-inspection-record':'last-inspections','completed':'dashboard'
 };
 return destinations[data.page]||null;
}
function moveProofLeftEdgeBack(){
 const target=leftEdgeBackDestination();
 if(!target)return false;
 if(!moveProofNavigatePreviously(target))nav(target);
 return true;
}

window.addEventListener('beforeunload',stopCamera);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&data.showPropertyForm){closePropertyForm()}});
// Clean up old fictional sample entries stored by the earlier Android app.
// This runs once on upgrade and saves the corrected history without resetting other data.
if ((Array.isArray(stored?.records) && stored.records.length !== data.records.length) || (stored?.draft && !Array.isArray(stored?.drafts))) persist();
render();
moveProofInitBrowserHistory();
