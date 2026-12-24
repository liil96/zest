const nutrients=[...names,'fibre','sodium'],baseMeals=types.slice()
const txt=(en,ar)=>arabic?ar:en
const nutriName=n=>n==='sodium'?txt('Sodium (mg)','الصوديوم (ملغ)'):n==='fibre'?txt('Fibre (g)','الألياف (غ)'):tr(n)+' ('+tr('g')+')'
const shift=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x}
const rowsAt=d=>data.rows.filter(r=>r.date===key(d))
const totalOf=(rs,n='kcal')=>rs.reduce((a,r)=>a+(Number(r[n])||0),0)
const average=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null
const val=id=>$(id).value, num=id=>+val(id)
const act=(name,code,cls='tint')=>'<button type="button" class="'+cls+'" onclick="'+code+'">'+name+'</button>'
const hint=s=>'<p class="help">'+s+'</p>'
const check=(id,label,on)=>'<label class="switch"><input id="'+id+'" type="checkbox" '+(on?'checked':'')+'>'+label+'</label>'
const selectZ=(id,label,labels,v)=>'<label>'+label+'<select id="'+id+'">'+labels.map((t,i)=>'<option value="'+i+'" '+(+v===i?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>'
const inputZ=(id,title,v='',min=0,max=99999,step='any',req=false)=>'<label>'+title+'<input id="'+id+'" type=number inputmode=decimal min="'+min+'" max="'+max+'" step="'+step+'" value="'+(Number.isFinite(v)?v:'')+'" '+(req?'required':'')+'></label>'
const microFields=(p,f)=>'<div class="flex">'+nutrients.slice(3).map(n=>inputZ(p+n,nutriName(n),f?.[n])).join('')+'</div>'
function panel(title,body,fn,action=txt('Save','حفظ')){
 if(sheet.open)sheet.close()
 openForm(title,'<div class="zplus">'+body+'</div>',action,fn||(()=>sheet.close()))
 sheet.scrollTop=0
 if(!fn)form.querySelector('button.primary').hidden=true
}
function writeZ(next){
 try{localStorage.setItem('zest1',JSON.stringify(next));data=next;return true}
 catch{alert(txt('Could not save. Check storage.','تعذر الحفظ. تحقق من التخزين.'));return false}
}
function validateExtras(d){
 const bad=()=>{throw Error('Invalid settings')}
 if(d.meals&&(!Array.isArray(d.meals)||d.meals.length!==4||d.meals.some(n=>typeof n!=='string'||n.length>35)))bad()
 if(d.favs&&(!Array.isArray(d.favs)||d.favs.some(f=>typeof f?.name!=='string'||!Number.isInteger(f.kcal)||f.type<0||f.type>3||!Number.isInteger(f.type)||nutrients.some(k=>f[k]!=null&&!Number.isFinite(f[k])))))bad()
 if(d.metrics&&(!Array.isArray(d.metrics)||d.metrics.some(x=>!/^\d{4}-\d\d-\d\d$/.test(x?.date)||[x.waist,x.fat].some(v=>v!=null&&!Number.isFinite(v)))))bad()
 if(d.plan){
  if(typeof d.plan!=='object'||(d.plan.days&&(!Array.isArray(d.plan.days)||d.plan.days.some(i=>!Number.isInteger(i))))||['train','rest','mode',...nutrients].some(k=>d.plan[k]!=null&&!Number.isFinite(d.plan[k])))bad()
 }
 if(d.goalPlan&&(!['target','amount','duration','end','mode'].every(k=>Number.isFinite(d.goalPlan[k]))||d.goalPlan.start&&(!/^\d{4}-\d\d-\d\d$/.test(d.goalPlan.start)||!Number.isFinite(d.goalPlan.startKg))))bad()
 if(d.plan?.adaptive&&![0,1,2,3].includes(d.plan.mode))bad()
 if(d.plan?.days&&d.plan.days.some(n=>n<0||n>6))bad()
 if(d.fast&&(!Number.isFinite(d.fast.begin)||!Number.isFinite(d.fast.hours)))bad()
}
function applyTypes(){baseMeals.forEach((n,i)=>types[i]=data.meals?.[i]||n)}
function cookFields(){
 $('qty').closest('label').insertAdjacentHTML('afterend','<details class="zplus"><summary>'+txt('Convert raw to cooked weight','تحويل الوزن النيء إلى مطبوخ')+'</summary>'+hint(txt('Choose a raw ingredient and enter the cooked portion above. Weigh the entire batch before and after cooking. Log added oil separately.','اختر مكوّناً نيئاً وأدخل وزن حصتك المطبوخة أعلاه ووزن الكمية قبل الطهي وبعده أدناه. سجّل الزيت منفصلاً.'))+'<div class=flex>'+inputZ('rawBatch',txt('Raw batch (g)','قبل الطهي (غ)'),'',.1)+inputZ('doneBatch',txt('Cooked batch (g)','بعد الطهي (غ)'),'',.1)+'</div></details>')
 for(const id of ['rawBatch','doneBatch'])$(id).oninput=()=>{for(const k of ['rawBatch','doneBatch'])$(k).required=!!(val('rawBatch')||val('doneBatch'));$('qty').oninput()}
}
function entryTools(old,idx){
 let favs=data.favs||[],i=favs.findIndex(f=>f.name===old.name&&f.kcal===old.kcal)
 form.querySelector('#error').insertAdjacentHTML('beforebegin','<div class="flex zplus">'+act(i<0?txt('☆ Favourite','☆ تفضيل'):txt('★ Unpin','★ إزالة'),'pinItem('+idx+')')+act(txt('Copy to date','نسخ لتاريخ'),'copyItem('+idx+')')+'</div>')
}
function pinItem(i){
 let f=data.rows[i],favs=data.favs||[],j=favs.findIndex(x=>x.name===f.name&&x.kcal===f.kcal)
 save({...data,favs:j<0?[{...f},...favs]:favs.filter((_,k)=>k!==j)})
}
function copyItem(i){
 const r=data.rows[i]
 panel(txt('Copy entry','نسخ التسجيل'),'<b>'+esc(r.name)+'</b><label>'+tr('Date')+'<input type=date id=dest required value="'+key(new Date())+'"></label>'+selectZ('destMeal',tr('Meal'),types.map(tr),r.type),()=>save({...data,rows:data.rows.concat({...r,date:val('dest'),type:num('destMeal')})}),txt('Add copy','إضافة نسخة'))
}
function copyDay(){
 panel(txt('Copy meals','نسخ الوجبات'),hint(txt('Add selected items to ','إضافة العناصر المحددة إلى ')+dateText(key(day)))+'<label>'+txt('Copy from','نسخ من')+'<input type=date id=fromDay required value="'+key(shift(day,-1))+'"></label><div id=copyRows></div>',()=>{
 const copies=rowsAt(weightDate(val('fromDay'))).filter((r,i)=>$('copy'+i)?.checked).map(r=>({...r,date:key(day)}))
 if(!copies.length){$('error').textContent=txt('Select at least one item.','اختر عنصرًا واحدًا على الأقل.');return}
 save({...data,rows:data.rows.concat(copies)})
 },txt('Copy selected','نسخ المحدد'))
 $('fromDay').onchange=()=>{$('copyRows').innerHTML=rowsAt(weightDate(val('fromDay'))).map((r,i)=>check('copy'+i,esc(tr(types[r.type])+' · '+r.name+' · '+r.kcal+' '+tr('kcal')),true)).join('')||hint(txt('No entries. Choose another day.','لا توجد وجبات. اختر يومًا آخر.'))}
 $('fromDay').onchange()
}
function favMenu(){
 panel(txt('Favourites','المفضلة'),hint(txt('Tap a saved portion to log it. To favourite a meal, open a diary entry and tap ☆ Favourite.','اضغط على حصة محفوظة لتسجيلها. لإضافة وجبة افتحها في اليوميات واضغط ☆ تفضيل.'))+(data.favs||[]).map((r,i)=>'<div class=line>'+act(esc(r.name)+' · '+r.kcal,'repeatFav('+i+')','grow tint')+act('✕','unpin('+i+')')+'</div>').join(''))
}
function repeatFav(i){
 const r=data.favs[i]
 if(!allowed(r))return
 if(writeZ({...data,rows:[...data.rows,{...r,date:key(day)}]})){sheet.close();render()}
}
function unpin(i){if(writeZ({...data,favs:data.favs.filter((_,j)=>i!==j)})){render();favMenu()}}
function weightsBetween(start,end){return sortedWeight(data.weights||[]).filter(x=>x.date>=key(start)&&x.date<=key(end))}
function rolling(d){return average(weightsBetween(shift(d,-6),d).map(x=>x.kg))}
function observed(d){
 const end=shift(d,-1),start=shift(end,-27)
 const days=Array.from({length:28},(_,i)=>rowsAt(shift(start,i))).filter(rs=>rs.length)
 const a=weightsBetween(start,shift(start,6)),b=weightsBetween(shift(end,-6),end)
 if(days.length<21||a.length<2||b.length<2)return null
 const diff=average(b.map(x=>x.kg))-average(a.map(x=>x.kg))
 const value=Math.round(average(days.map(r=>totalOf(r)))-diff*7700/21)
 return value>=1200&&value<=6500?value:null
}
const modes=()=>[txt('Custom','مخصص'),txt('Cut','تنشيف'),txt('Bulk','زيادة الكتلة'),txt('Recomposition','إعادة تركيب الجسم')]
function dailyBase(d){
 const p=data.plan||{},level=p.days?.includes(d.getDay())?p.train:p.rest
 let target=level||data.goal
 if(p.adaptive){
  const maintenance=observed(d)
  if(maintenance)target=Math.max(1500,Math.min(target+150,Math.max(target-150,Math.round(maintenance*[1,.9,1.08,1][p.mode]))))
 }
 return target
}
function weekInfo(d){
 const start=shift(d,-d.getDay())
 let budget=0,spent=0,carry=0
 for(let i=0;i<7;i++){
  const at=shift(start,i),base=dailyBase(at),rs=rowsAt(at),sum=totalOf(rs)
  budget+=base;spent+=sum
  if(i<d.getDay()&&rs.length)carry+=base-sum
 }
 return {budget,spent,carry}
}
function goalFor(d){
 const base=dailyBase(d)
 if(!data.plan?.roll)return base
 const {carry}=weekInfo(d)
 return Math.round(base+Math.max(0,Math.min(300,carry/(7-d.getDay()))))
}
function targets(){
 const p=data.plan||{}
 panel(txt('Nutrition plan','الخطة الغذائية'),selectZ('zMode',txt('Training goal','الهدف الرياضي'),modes(),p.mode||0)+hint(txt('Presets split your daily goal into editable macro targets. Training and rest targets override your usual calories. Leave blank to use your daily goal.','توزّع الأوضاع السعرات على المغذيات ويمكنك تعديلها. اترك سعرات التمرين والراحة فارغة لاستخدام الهدف المعتاد.'))+'<div class=nutgrid>'+nutrients.map(k=>inputZ('z'+k,nutriName(k),p[k],0)).join('')+'</div><small id=macroEnergy></small><div class=flex>'+inputZ('train',txt('Training kcal','سعرات التمرين'),p.train,1,99999,1)+inputZ('rest',txt('Rest kcal','سعرات الراحة'),p.rest,1,99999,1)+'</div><div class=days>'+Array.from({length:7},(_,i)=>check('d'+i,tr(['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][i]),p.days?.includes(i))).join('')+'</div>'+check('roll',txt('Roll unused calories forward','ترحيل السعرات المتبقية'),p.roll)+hint(txt('Spread unused calories from logged days over the remaining week, up to 300 extra per day. Sunday reset.','يوزع المتبقي من الأيام المسجلة حتى ٣٠٠ سعرة إضافية يوميًا. يبدأ الأسبوع الأحد.'))+check('adaptive',txt('Adaptive target · adults only','هدف متكيّف للبالغين'),p.adaptive)+hint(txt('After 21 logged days in 28 and two weights in each end week, adjust up to ±150 kcal from baseline. Cut −10%, bulk +8%, other modes use estimated maintenance. Incomplete logs distort estimates.','بعد تسجيل ٢١ يومًا من ٢٨ ووزنين في كل من الأسبوع الأول والأخير يتغير الهدف بحد أقصى ١٥٠ سعرة. التنشيف −١٠٪ والزيادة +٨٪ والباقي للثبات. التسجيل الناقص يؤثر على التقدير.')),()=>{
 const plan={mode:num('zMode'),days:[0,1,2,3,4,5,6].filter(i=>$('d'+i).checked),train:num('train')||null,rest:num('rest')||null,roll:$('roll').checked,adaptive:$('adaptive').checked}
 for(let n of nutrients)plan[n]=num('z'+n)||null
 save({...data,plan})
 })
 const refresh=()=>{$('macroEnergy').textContent=txt('Macro total · ','مجموع المغذيات · ')+round(4*num('zProtein')+4*num('zCarbs')+9*num('zFat'))+' '+tr('kcal')}
 $('zMode').onchange=()=>{let split=[null,[.30,.4,.3],[.25,.5,.25],[.30,.45,.25]][num('zMode')];if(split)names.forEach((n,i)=>$('z'+n).value=Math.round(data.goal*split[i]/[4,4,9][i]));refresh()}
 names.forEach(n=>$('z'+n).oninput=refresh);refresh()
}
function measures(){
 const list=data.metrics||[]
 panel(txt('Body measurements','قياسات الجسم'),'<label>'+tr('Date')+'<input type=date required id=mDate max="'+key(new Date())+'" value="'+key(new Date())+'"></label><div class=flex>'+inputZ('waist',txt('Waist (cm)','الخصر (سم)'),'',1,400)+inputZ('fatPct',txt('Body fat %','دهون الجسم ٪'),'',.1,100)+'</div>'+hint(txt('One record per date. Select a date to edit. Clear both fields to remove that record.','سجل واحد لكل يوم. اختر تاريخًا للتعديل وامسح القيمتين لحذف القياس.'))+sortedWeight(list).reverse().map(r=>act(dateText(r.date)+' · '+(r.waist??'—')+' '+tr('cm')+' / '+(r.fat??'—')+'%','loadMeasure(\''+r.date+'\')','wide tint')).join(''),()=>{
 const date=val('mDate'),metrics=list.filter(m=>m.date!==date)
 if(num('waist')||num('fatPct'))metrics.push({date,waist:num('waist')||null,fat:num('fatPct')||null})
 save({...data,metrics})
 })
 $('mDate').onchange=()=>loadMeasure(val('mDate'));loadMeasure(val('mDate'))
}
function loadMeasure(date){
 $('mDate').value=date
 const r=data.metrics?.find(x=>x.date===date)
 $('waist').value=r?.waist??'';$('fatPct').value=r?.fat??''
}
function fasting(){
 const f=data.fast
 panel(txt('Fasting timer','مؤقت الصيام'),f?'<h2 id=fastClock></h2>'+hint(new Date(f.begin).toLocaleString()+' → '+new Date(f.begin+3600000*f.hours).toLocaleString()):inputZ('hours',txt('Duration (hours)','المدة بالساعات'),12,1,24,.5,true),()=>save({...data,fast:f?null:{begin:Date.now(),hours:num('hours')}}),f?txt('End fast','إنهاء الصيام'):txt('Start now','ابدأ الآن'))
 tick()
}
function tick(){
 if(!data.fast)return
 const seconds=Math.max(0,Math.floor((Date.now()-data.fast.begin)/1000))
 const label=[Math.floor(seconds/3600),Math.floor(seconds%3600/60),seconds%60].map(v=>String(v).padStart(2,'0')).join(':')+' / '+data.fast.hours+' h'
 for(const id of ['fastClock','timerMini'])if($(id))$(id).textContent=label
}
function dashboard(){
 if(!$('cards'))return
 const p=data.plan||{},rs=rowsAt(day),w=weekInfo(day),v=data.view||{}
 let html=''
 $('summary').hidden=!!v.hideRing
 if(!v.hideNutrients){
 const show=nutrients.filter(n=>p[n]||n==='sodium'||n==='fibre')
 html+='<div class="nutgrid nutrientRow">'+show.map(n=>{
 const sum=round(totalOf(rs,n)),known=rs.filter(r=>r[n]!=null).length
 return '<div><small>'+nutriName(n)+'</small><b>'+(rs.length&&!known?'—':sum+(known<rs.length?'*':''))+(p[n]?' / '+p[n]:'')+'</b>'+(p[n]?'<progress max="'+p[n]+'" value="'+sum+'"></progress>':'')+'</div>'
 }).join('')+'</div>'
 if(rs.some(r=>show.some(n=>r[n]==null)))html+='<small>'+txt('— missing · * partial','— غير متوفر · * جزئي')+'</small>'
 }
 if(!v.hideWeek)html+='<div class="line weekbudget"><small>'+txt('Week · consumed / budget','الأسبوع · المستهلك / المتاح')+'</small><b>'+fmt(w.spent)+' / '+fmt(w.budget)+'</b></div>'
 if(data.fast)html+=act('<span id="timerMini"></span>','fasting()','wide tint')
 if(backupDue())html+=act(txt('Backup reminder · save a copy','تذكير بالنسخ الاحتياطي'),'backups()','wide tint')
 if(data.favs?.length)html+='<div id="favRail">'+data.favs.map((r,i)=>act('★ '+esc(r.name)+' · '+r.kcal,'repeatFav('+i+')')).join('')+'</div>'
 $('cards').className='zplus';$('cards').innerHTML=html
 $('actions').className='zplus toolgrid'
 $('actions').innerHTML=act(txt('☆ Favourites','☆ المفضلة'),'favMenu()')+act(txt('Copy meals','نسخ وجبات'),'copyDay()')+act(txt('Barcode','باركود'),'scanFood(false)')+act(txt('Scan label','تصوير الملصق'),'scanFood(true)')
 $('gear').classList.toggle('on',page===4)
 tick();applyLook()
}
function graph(series,labels){
 const all=series.flat().filter(x=>x!=null)
 if(!all.length)return ''
 let lo=Math.min(...all),hi=Math.max(...all)
 const colors=['var(--lime)','#ff9c52','#67c8fa']
 return '<svg viewBox="0 0 300 95" style="width:100%;direction:ltr" role=img aria-label="'+esc(labels.join(' / '))+'">'+[12,47,82].map(y=>'<path stroke="currentColor" opacity=".1" d="M5 '+y+'h290"/>').join('')+series.map((a,j)=>{
 const pts=a.flatMap((x,i)=>x==null?[]:[[6+288*i/Math.max(1,a.length-1),hi===lo?47:82-70*(x-lo)/(hi-lo)]])
 return '<polyline points="'+pts.map(t=>t.join(',')).join(' ')+'" stroke="'+colors[j]+'" fill="none" stroke-width="2" '+(j===1?'stroke-dasharray="4 3"':'')+'/>'+pts.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="2.2" fill="'+colors[j]+'"/>').join('')
 }).join('')+'</svg><small>'+labels.map((l,i)=>'<span style="color:'+colors[i]+'">●</span> '+l).join(' · ')+' · '+round(lo)+' – '+round(hi)+'</small>'
}
function report(points){
 const ds=points.map(p=>p.d),a=ds[0],b=ds.at(-1),rs=ds.map(rowsAt),logged=rs.filter(r=>r.length)
 const gp=data.goalPlan,days=gp?.start?Math.round(gp.duration*(gp.unit==='months'?365.25/12:7)):0
 const end=days?shift(weightDate(gp.start),days):null
 const series=ds.map(d=>(data.weights||[]).find(x=>x.date===key(d))?.kg??null)
 const mean=ds.map(d=>key(d)<=key(new Date())?rolling(d):null)
 const path=ds.map(d=>!days||key(d)<gp.start||key(d)>key(end)?null:gp.startKg+(gp.end-gp.startKg)*Math.min(1,(d-weightDate(gp.start))/86400000/days))
 const observedNow=observed(new Date()),protein=rs.map(r=>r.some(x=>x.Protein!=null)?round(totalOf(r,'Protein')):null)
 let out='<section class="zplus report"><h2>'+txt(monthly?'Monthly report':'Weekly report',monthly?'التقرير الشهري':'التقرير الأسبوعي')+'</h2><small>'+dateText(key(a))+' – '+dateText(key(b))+'</small>'
 out+='<h3>'+txt('Calorie adherence','الالتزام بالسعرات')+'</h3><div class=heat>'+points.map((p,i)=>{
 let frac=p.v/goalFor(p.d)
 return '<button onclick="day=weightDate(\''+key(p.d)+'\');go(0)" class="'+(!p.logged?'blank':frac<.9?'low':frac<=1.1?'match':'high')+'">'+p.d.getDate()+'</button>'
 }).join('')+'</div>'+hint(txt('Blue below 90% · green 90–110% · orange above 110% · grey unlogged. Tap a date to open it.','أزرق أقل من ٩٠٪ · أخضر من ٩٠ إلى ١١٠٪ · برتقالي أعلى · رمادي بلا تسجيل. اضغط على التاريخ لفتحه.'))
 out+='<h3>'+txt('Daily averages','المتوسطات اليومية')+'</h3><div class=nutgrid>'+['kcal',...nutrients].map(n=>{
 const items=logged.filter(r=>r.some(x=>x[n]!=null))
 return '<div><small>'+(n==='kcal'?tr(n):nutriName(n))+'</small><b>'+(items.length?round(average(items.map(r=>totalOf(r,n)))):'—')+'</b></div>'
 }).join('')+'</div>'+hint(txt('Based on days with recorded values. Partial days may lower averages.','تعتمد على الأيام التي تتضمن قيمًا مسجلة. الأيام الناقصة قد تخفض المتوسطات.'))
 out+=graph([protein],[txt('Protein · g','البروتين · غ')])
 out+='<h3>'+txt('Weight trajectory · kg','مسار الوزن · كغ')+'</h3>'+graph([series,path,mean],[txt('Actual','الفعلي'),txt('Planned','المخطط'),txt('7-day mean','متوسط ٧ أيام')])
 out+=hint(end?txt('Estimated goal date · ','موعد الهدف التقديري · ')+dateText(key(end))+' · '+gp.end+' '+tr('kg'):txt('Save a weight-change plan in Goal for a projected line.','احفظ خطة تغيير الوزن من الهدف لعرض المسار المتوقع.'))
 if(end){
 const now=new Date(),prev=shift(now,-21),first=rolling(prev),last=rolling(now)
 if(first&&last&&weightsBetween(shift(prev,-6),prev).length>=2&&weightsBetween(shift(now,-6),now).length>=2){
 const speed=(last-first)/21,eta=Math.ceil((gp.end-last)/speed)
 out+=hint(txt('At your recent pace · ','وفق وتيرتك الأخيرة · ')+((gp.end-last)*gp.mode<=0?txt('Goal reached','تحقق الهدف'):eta>0&&eta<3650?dateText(key(shift(now,eta))):txt('No reliable arrival date','لا يوجد تاريخ موثوق')))
 }
 }
 out+=hint(txt('Estimated maintenance today · ','تقدير سعرات الثبات اليوم · ')+(observedNow?observedNow+' '+tr('kcal'):txt('Needs 21 logged days in the last 28 and two weigh-ins in each of the first and last weeks.','يلزم ٢١ يوم تسجيل من ٢٨ وقياسان في كل من الأسبوع الأول والأخير.')))
 const m=ds.map(d=>data.metrics?.find(x=>x.date===key(d)))
 for(const k of ['waist','fat'])out+=graph([m.map(x=>x?.[k]??null)],[k==='fat'?txt('Body fat %','دهون الجسم ٪'):txt('Waist cm','الخصر سم')])
 $('extra').insertAdjacentHTML('beforeend',out+'</section>')
}
function weightExtras(){
 const avg=rolling(new Date())
 $('extra').querySelector('article').insertAdjacentHTML('afterend','<div class="zplus line">'+hint(txt('7-day average · ','متوسط آخر ٧ أيام · ')+(avg?round(avg)+' '+tr('kg'):'—'))+act(txt('Waist & body fat','الخصر والدهون'),'measures()')+'</div>')
}
function settingsExtras(){
 const a=[['targets()',txt('Macros & weekly plan','المغذيات والخطة الأسبوعية')],['design()',txt('Theme & dashboard','المظهر واللوحة')],['mealNames()',txt('Meal categories','فئات الوجبات')],['fasting()',txt('Fasting timer','مؤقت الصيام')],['measures()',txt('Waist & body fat','الخصر والدهون')],['security()',txt('Privacy & PIN','الخصوصية والرمز')],['transfer()',txt('Sync devices','مزامنة الأجهزة')],['reminders()',txt('Backup reminders','تذكير النسخ الاحتياطي')]]
 $('moreSets').className='zplus'
 $('moreSets').innerHTML='<section class="preferences">'+a.map(([code,name])=>act(name+'<b>›</b>',code,'')).join('')+'</section><p id="offlineStatus"></p>'
 offlineText()
}
function mealNames(){
 panel(txt('Meal categories','فئات الوجبات'),hint(txt('Rename the four meal slots across your diary. Leave blank for defaults.','غيّر أسماء الوجبات الأربع في كل السجل. اترك الحقل فارغًا للاسم الافتراضي.'))+types.map((t,i)=>'<label>'+tr(baseMeals[i])+'<input id="mealName'+i+'" maxlength=30 value="'+esc(data.meals?.[i]||'')+'" placeholder="'+tr(baseMeals[i])+'"></label>').join(''),()=>save({...data,meals:types.map((t,i)=>val('mealName'+i).trim())}))
}
function design(){
 const v=data.view||{}
 panel(txt('Theme & dashboard','المظهر واللوحة'),selectZ('theme',txt('Theme','السمة'),[txt('Dark','داكن'),txt('Light','فاتح'),txt('Automatic','تلقائي')],v.theme||0)+selectZ('ring',txt('Calorie ring','حلقة السعرات'),[txt('Citrus','حمضيات'),txt('Simple','بسيطة'),txt('Dashed','متقطعة')],v.ring||0)+check('showRing',txt('Calorie summary','ملخص السعرات'),!v.hideRing)+check('showN',txt('Nutrition card','بطاقة التغذية'),!v.hideNutrients)+check('showW',txt('Weekly budget','ميزانية الأسبوع'),!v.hideWeek)+check('animate',txt('Animate progress','تحريك التقدم'),!v.static),()=>save({...data,view:{theme:num('theme'),ring:num('ring'),hideRing:!$('showRing').checked,hideNutrients:!$('showN').checked,hideWeek:!$('showW').checked,static:!$('animate').checked}}))
}
const lightPref=matchMedia('(prefers-color-scheme: light)')
function applyLook(){
 const v=data.view||{},r=document.documentElement
 r.classList.toggle('light',v.theme===1||v.theme===2&&lightPref.matches)
 r.classList.toggle('still',!!v.static)
 r.dataset.ring=v.ring||0
 r.classList.toggle('masked',localStorage.getItem('zest.mask')==='yes')
}
lightPref.addEventListener('change',applyLook)
function backupStamp(){localStorage.setItem('zest.lastBackup',Date.now());dashboard()}
function backupDue(){const n=data.remind;return n>0&&Date.now()-Number(localStorage.getItem('zest.lastBackup')||0)>n*86400000}
function reminders(){
 const periods=[0,1,7,30]
 panel(txt('Backup reminders','تذكير النسخ الاحتياطي'),hint(txt('An in-app reminder appears on Diary until you export a full backup. Check the file was saved.','يظهر تذكير في اليوميات حتى تصدير نسخة كاملة. تأكد من حفظ الملف.'))+selectZ('periodZ',txt('Frequency','التكرار'),[txt('Off','إيقاف'),txt('Daily','يوميًا'),txt('Weekly','أسبوعيًا'),txt('Monthly','شهريًا')],Math.max(0,periods.indexOf(data.remind))),()=>save({...data,remind:periods[num('periodZ')]}))
}
function prepZ(){
 const recipes=data.recipes.filter(allowed)
 panel(txt('Meal prep','تحضير الوجبات'),selectZ('prepRecipe',txt('Batch source','مصدر الطبخة'),[txt('Enter total calories','إدخال مجموع السعرات'),...recipes.map(f=>f.name)],0)+inputZ('batchK',txt('Total calories','مجموع السعرات'),'',1,999999,'any',true)+'<div class=flex>'+inputZ('batchG',txt('Cooked batch (g)','بعد الطهي (غ)'),'',.1,99999,'any',true)+inputZ('boxes',txt('Portions','الحصص'),4,1,100,1,true)+'</div>'+inputZ('servG',txt('My cooked portion (g) · optional','حصتي المطبوخة (غ) · اختياري'),'',.1)+selectZ('boxMeal',tr('Meal'),types.map(tr),currentMeal())+'<div class=box id=boxTotal role=status></div>'+hint(txt('Leave your portion blank for one equal share. Weigh the food without its container.','اترك الحصة فارغة لحساب حصة متساوية. زن الطعام دون الوعاء.')),()=>{
 const row=estimate()
 if(!row)return
 save({...data,rows:data.rows.concat(row)})
 if(!sheet.open)go(0)
 },txt('Log portion · ','تسجيل الحصة · ')+dateText(key(day)))
 function estimate(){
  const f=recipes[num('prepRecipe')-1],grams=num('batchG'),box=grams/num('boxes'),portion=num('servG')||box
  const result=$('boxTotal')
  if(!(box>0&&num('batchK')>0&&Number.isFinite(box))){result.textContent=txt('Enter the batch values.','أدخل بيانات الطبخة.');return}
  if(portion>grams){result.textContent=txt('Portion exceeds batch weight.','الحصة أكبر من الطبخة.');return}
  const row={date:key(day),name:((f?.name||txt('Meal prep','تحضير الوجبات'))+' · '+round(portion)+' '+tr('g')).slice(0,100),type:num('boxMeal'),kcal:Math.round(num('batchK')*portion/grams)}
  for(const k of nutrients)row[k]=f?.[k]==null?null:f[k]*f.count*portion/grams
  result.textContent=txt('Each','لكل حصة')+' · '+round(box)+' '+tr('g')+' / '+Math.round(num('batchK')/num('boxes'))+' '+tr('kcal')+' · '+txt('Yours','حصتك')+' '+row.kcal+' '+tr('kcal')
  return row
 }
 $('prepRecipe').onchange=()=>{
  const f=recipes[num('prepRecipe')-1]
  $('batchK').readOnly=!!f;$('batchK').value=f?f.kcal*f.count:'';$('batchG').value=f?.finished||'';$('boxes').value=Math.max(1,Math.round(f?.count||4));estimate()
 }
 for(const k of ['batchK','batchG','boxes','servG'])$(k).oninput=estimate
 estimate()
}
