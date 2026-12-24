const previousKey='zest-before-restore-v1'
function wrapBackup(d) {
 return {app:'Zest',version:1,created:new Date().toISOString(),data:d}
}
function parseBackup(text){
 const b=JSON.parse(text)
 function check(test){if(!test)throw Error('Invalid Zest backup')}
 const num=(x,min=0)=>Number.isFinite(x)&&x>=min
 const positive=x=>num(x)&&x>0
 check(b?.app==='Zest'&&b.version===1&&typeof b.created==='string'&&Number.isFinite(Date.parse(b.created)))
 const d=b.data
 check(Number.isInteger(d?.goal)&&positive(d.goal)&&d.goal<=99999)
 check([d.rows,d.foods,d.recipes].every(Array.isArray))
 function food(f,entry=false){
  check(typeof f?.name==='string'&&f.name.trim().length>0&&num(f.kcal))
  check(names.every(k=>num(f[k])||(entry&&f[k]==null)))
  check(f.fibre==null||num(f.fibre));check(f.sodium==null||num(f.sodium))
  if(!entry){
   check(positive(f.size)&&['g','ml','serving','piece'].includes(f.unit))
   check(f.id==null||Number.isSafeInteger(f.id))
  }
 }
 d.rows.forEach(r=>{
  food(r,true)
  check(Number.isInteger(r.type)&&r.type>=0&&r.type<4&&Number.isInteger(r.kcal))
  check(typeof r.date==='string'&&/^\d{4}-\d\d-\d\d$/.test(r.date)&&new Date(r.date+'T00:00:00Z').toISOString().slice(0,10)===r.date)
 })
 const unique=list=>check(list.every(x=>Number.isSafeInteger(x.id))&&new Set(list.map(x=>x.id)).size===list.length)
 unique(d.foods);unique(d.recipes)
 d.foods.forEach(f=>{food(f);check(!f.parts)})
 d.recipes.forEach(r=>{
  food(r)
  check(r.unit==='serving'&&positive(r.count)&&(r.finished==null||num(r.finished))&&Array.isArray(r.parts)&&r.parts.length)
  r.parts.forEach(p=>{food(p);check(positive(p.q)&&!p.parts)})
 })
 check(!d.watchIDs||(Array.isArray(d.watchIDs)&&d.watchIDs.every(id=>typeof id==='string')))
 if(d.weights!==undefined){
  check(Array.isArray(d.weights)&&new Set(d.weights.map(w=>w.date)).size===d.weights.length)
  for(const w of d.weights){
   check(typeof w.date==='string'&&/^\d{4}-\d\d-\d\d$/.test(w.date)&&new Date(w.date+'T00:00:00Z').toISOString().slice(0,10)===w.date)
   check(positive(w.kg)&&w.kg<=1000)
  }
 }
 check(d.heightCm==null||(num(d.heightCm,30)&&d.heightCm<=300))
 validateExtras(d);return b
}
function csvDiary(rows){
 const quote=v=>{let s=String(v??'');if(/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
 return '\ufeff'+[['Date','Meal','Food','kcal','Protein (g)','Carbs (g)','Fat (g)','Fibre (g)','Sodium (mg)'],...rows.slice().sort((a,b)=>a.date.localeCompare(b.date)||a.type-b.type).map(r=>[r.date,types[r.type],r.name,r.kcal,...nutrients.map(n=>r[n]==null?'':round(r[n]))])].map(row=>row.map(quote).join(',')).join('\r\n')
}
function description(d){
 const dates=d.rows.map(r=>r.date).sort()
 return '<b>'+fmt(d.rows.length)+' diary entries</b><br>'+fmt(d.recipes.length)+' recipes · '+fmt(d.foods.length)+' custom ingredients<br>'+fmt((d.weights||[]).length)+' weigh-ins'+(d.heightCm?' · '+d.heightCm+' cm':'')+'<br>Daily goal of '+fmt(d.goal)+' kcal'+(dates.length?'<br>'+esc(dates[0])+' to '+esc(dates.at(-1)):'')
}
function backups(message=''){
 const modal=$('backupDialog')
 modal.innerHTML='<div class=line><h2>Backup & restore</h2><button aria-label="Close backup" onclick="this.closest(\'dialog\').close()">✕</button></div><div class=box>'+description(data)+'</div><p class=status id=notice role=status></p><button class=primary id=exportAll>Save full backup</button><p>On iPhone choose Save to Files, then iCloud Drive. Keep the JSON file private. Save a new copy after changes.</p><button class=tint id=direct>Download JSON directly</button><button class=tint id=csv>Export diary as CSV</button><button class=tint id=weightCSV>Export weight & BMI as CSV</button><p>CSV is for spreadsheets. Only the full JSON file can restore Zest.</p><h3>Restore your data</h3><p>Preview a backup before replacing this diary.</p><input type=file id=source hidden accept=".json,application/json,text/plain"><button class="tint accent" id=chooseBackup>Choose backup file</button>'+(localStorage.getItem(previousKey)?'<button class=tint id=undoBackup>Review pre-restore copy</button>':'')+'<p>Backups are manual. Clearing website data also removes the pre-restore copy.</p>'
 const note=$('notice')
 note.textContent=message
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 async function output(csv,direct){
  try{
   const stamp=new Date().toISOString().replace(/[:.]/g,'-')
   const raw=csv==='weight'?csvWeight(data.weights||[]):csv?csvDiary(data.rows):JSON.stringify(wrapBackup(data))
   const name=csv==='weight'?'Zest-weight-'+stamp+'.csv':csv?'Zest-diary-'+stamp+'.csv':'Zest-backup-'+stamp+'.json'
   const file=new File([raw],name,{type:csv?'text/csv':'application/json'})
   if(!direct&&navigator.share&&navigator.canShare?.({files:[file]})){
    await navigator.share({files:[file]})
    if(!csv)backupStamp();note.textContent='Check Files for '+name
   }else{
    let url=URL.createObjectURL(file),a=document.createElement('a')
    a.href=url;a.download=name;modal.append(a);a.click();a.remove()
    setTimeout(()=>URL.revokeObjectURL(url),60000)
    if(!csv)backupStamp();note.textContent='Download requested. Check Files → Downloads for '+name
   }
  }catch(e){note.textContent=e.name==='AbortError'?'Export cancelled.':'Could not share. Try downloading the JSON directly.'}
 }
 $('exportAll').onclick=()=>output(false,false)
 $('direct').onclick=()=>output(false,true)
 $('weightCSV').onclick=()=>output('weight',false)
 $('weightCSV').disabled=!data.weights?.length
 $('csv').onclick=()=>output(true,false)
 $('chooseBackup').onclick=()=>$('source').click()
 $('source').onchange=async e=>{
  const file=e.target.files[0];if(!file)return
  try{if(file.size>25000000)throw Error();previewRestore(await file.text())}
  catch{backups('Cannot read this backup. Choose a full Zest JSON backup. Your diary is unchanged.')}
 }
 if($('undoBackup'))$('undoBackup').onclick=()=>previewRestore(localStorage.getItem(previousKey))
}
function previewRestore(raw){
 let b
 try{b=parseBackup(raw)}catch{return backups('Invalid or unsupported backup. Your diary is unchanged.')}
 const legacy=b.data.weights===undefined&&data.weights?.length
 if(legacy)b.data.weights=data.weights
 if(b.data.heightCm===undefined&&data.heightCm)b.data.heightCm=data.heightCm
 const modal=$('backupDialog'),before=localStorage.getItem('zest1')
 modal.innerHTML='<h2>Review backup</h2><h3>On this device</h3><div class=box>'+description(data)+'</div><h3>Backup from '+new Date(b.created).toLocaleString()+'</h3><div class=box>'+description(b.data)+'</div><p class=warn>'+(legacy?'This older backup has no weight data. Your weigh-ins will be kept. Other data follows the preview above.':'Restoring replaces all current entries, recipes, ingredients, weigh-ins, height and the goal as shown above.')+' Zest will keep one local copy of your current diary for undo.</p><button class=primary id=restoreNow>Replace diary and restore</button><button class=tint id=cancelRestore>Cancel</button>'
 modal.scrollTop=0
 $('cancelRestore').onclick=()=>backups()
 $('restoreNow').onclick=()=>{
  if(localStorage.getItem('zest1')!==before)return backups('Diary changed. Reopen the app and try again.')
  try{
   const saved=JSON.stringify(wrapBackup({...data,weights:data.weights||[],heightCm:data.heightCm??null}))
   parseBackup(saved)
   localStorage.setItem(previousKey,saved)
   localStorage.setItem('zest1',JSON.stringify(b.data))
  }catch{return backups('Could not save a safety copy or restore this file. Your diary is unchanged. Check available storage.')}
  data=b.data;go(0);backups('Backup restored. You can review the pre-restore copy below.')
 }
}
