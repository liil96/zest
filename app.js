let page=0,monthly=false,draft=[],pickItems=[],currentItems=[],meal=0
const round=n=>Math.round(n*10)/10,fields=['kcal',...nutrients],pd=$('pickerDlg')
data.foods??=[];data.recipes??=[]
function allowed(f){
return !/\b(?:pork|porcine|bacon|ham|prosciutto|pancetta|pigs?|boar|lard|swine|alcohol|wine|whiskey|whisky|vodka|rum|gin|beer|tequila|brandy|bourbon|salami|chorizo|sake|pepperoni|blood|mirin|cooking wine|champagne|cognac|liqueur)\b|خنزير|خمر|فودكا|بيرة/i.test(f.name)&&(!f.parts||f.parts.every(allowed))
}
const seen=new Set()
const basics=[...referenceFoods,...ingredientsExtra].filter(([name])=>{
let clean=name.toLowerCase().replace(/[^a-z0-9]/g,'')
if(seen.has(clean)||/mashed potato|prepared from recipe/i.test(name))return false
seen.add(clean);return true
}).map(([name,kcal,Protein,Carbs,Fat,fdc])=>({name,kcal,Protein,Carbs,Fat,fdc,size:100,unit:'g'}))
const scale=(f,q)=>Object.fromEntries(fields.map(k=>[k,f[k]==null?null:f[k]*q/f.size]))
const info=f=>'<b>'+fmt(Math.round(f.kcal))+' kcal</b><small class=sub>'+nutrients.filter(n=>f[n]!=null).map(n=>nutriName(n)+' '+round(f[n])).join(' · ')+'</small>'
const badge=f=>f.size+' '+f.unit
const icons=['M5 3h14v18H5z M9 8h6M9 12h6M9 16h3','M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2Z M7 8Q12 5 17 8L15 12H9Z M12 12l1-3','M6 15a5 5 0 0 1 1-10 6 6 0 0 1 10 0 5 5 0 0 1 1 10v6H6z M6 17h12','M4 20V10h3v10zM11 20V4h3v16zM18 20V7h3v13z']
icons.push('M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0')
function go(i){page=i;render();window.scrollTo(0,0)}
function render(){
draw();sendSummary();dashboard()
$('nav').innerHTML=['Diary','Recipes','Weight','Trends'].map((n,j)=>{let i=[0,2,1,3,4][j];return '<button class="'+(page==i?'active':'')+'" onclick="go('+i+')"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="'+icons[i]+'"/></svg>'+n+'</button>'}).join('')
$('home').hidden=page!==0;$('extra').hidden=!page;$('extra').innerHTML=''
$('settingsPage').hidden=page!==4
if(page===4){settingsExtras();$('extra').hidden=true;return}
if(page==1)return weightPage()
if(page==3)return trends()
if(!page)return
$('extra').innerHTML='<div class=line><h1>My recipes</h1><button class="on" onclick="recipeForm()">＋ New recipe</button></div><button class="tint accent" style="width:100%;margin:0 0 12px" onclick="myIngredients()">My ingredients · Add or edit</button><input type=search id=query placeholder="Search my recipes" oninput="browse()"><section id=results></section>'
browse()
}
function matching(arr,s){
arr=arr.filter(allowed)
const raw=s.toLowerCase().trim()
s=s.toLowerCase().trim().replace(/prawns?/g,'shrimp').replace(/yoghurt/g,'yogurt').replace(/potatoes/g,'potato').replace(/eggs/g,'egg').replace(/basmati/g,'white rice')
s=s.replace(/aubergine/g,'eggplant').replace(/courgette/g,'zucchini').replace(/capsicum/g,'pepper').replace(/cilantro/g,'coriander').replace(/garbanzo/g,'chickpea').replace(/chilli/g,'chili')
return arr.filter(f=>f.name.toLowerCase().includes(raw)||s.split(/\s+/).every(w=>f.name.toLowerCase().includes(w)))
}
const meatName=/\b(?:steak|chicken|veal|turkey|beef|lamb|sirloin)\b/i
function item(f,i,pick){
let custom=!!f.id,action=pick?'picked('+i+')':'portion(currentItems['+i+'])'
return '<div class=item><button type=button class=grow onclick="'+action+'">'+esc(f.name)+(meatName.test(f.name)?'<small class=accent>Check halal sourcing</small>':'')+'<small>'+badge(f)+' · '+Math.round(f.kcal)+' kcal</small><small>P '+round(f.Protein)+' g　 C '+round(f.Carbs)+' g　 F '+round(f.Fat)+' g'+(f.fibre!=null?' · Fibre '+f.fibre+' g':'')+'</small></button>'+(custom?'<button class=accent onclick="'+(pick?'customForm(pickItems[':'recipeForm(currentItems[')+i+'])">Edit</button>':'')+'<button type=button aria-label="Add '+esc(f.name)+'" onclick="'+action+'"><span class=plus>+</span></button></div>'
}
function browse(){
currentItems=matching(data.recipes,$('query').value)
$('results').innerHTML=currentItems.map((f,i)=>item(f,i,false)).join('')||'<p class=note>'+($('query').value?'No matches. Try another name.':'Create your first recipe by weighing each ingredient in grams.')+'</p>'
}
function defaultMeal(){return [11,16,22,24].findIndex(h=>new Date().getHours()<h)}
function portion(f,m=defaultMeal()){
openForm('Log serving','<h3>'+esc(f.name)+'</h3><label>Meal<select id=meal>'+types.map((t,i)=>'<option value="'+i+'">'+esc(t)+'</option>').join('')+'</select></label>'+(f.finished?'<label>Log by<select id=mode><option>serving</option><option>g</option></select></label>':'')+'<label>Quantity <span id=measure>('+f.unit+')</span><input type=number inputmode=decimal step=any min=0.01 max=99999 required id=qty value="'+f.size+'"></label><div class=box id=calc></div>','Add to diary · '+$('date').textContent.slice(0,-2),()=>{
let q=+$('qty').value,r=measure(q)
r.kcal=Math.round(r.kcal);r.name=f.name+($('rawBatch')?.value?txt(' cooked',' مطبوخ'):'')+' · '+q+' '+($('mode')?.value||f.unit);r.type=+$('meal').value;r.date=key(day)
save({...data,rows:[...data.rows,r]});if(!sheet.open)go(0)
})
function measure(q){if($('rawBatch')?.value&&$('doneBatch')?.value)q*=+$('rawBatch').value/+$('doneBatch').value;return scale(f,$('mode')?.value==='g'?q*f.count/f.finished:q)}
if(f.finished)$('mode').onchange=()=>{$('measure').textContent='('+$('mode').value+')';$('qty').value=$('mode').value==='g'?round(f.finished/f.count):1;$('qty').oninput()}
if(f.unit==='g')cookFields();$('meal').value=m;$('qty').oninput=()=>$('calc').innerHTML=info(measure(Math.max(0,+$('qty').value)));$('qty').oninput()
}
function field(id,label,val='',min=0){
return '<label>'+label+'<input type=number step=any inputmode=decimal required max=99999 min="'+min+'" id="'+id+'" value="'+val+'"></label>'
}
function titleField(f){return '<label>Name<input id=titleInput required maxlength=80 value="'+esc(f?.name||'')+'"></label>'}
function persist(kind,f,obj){
let name=$('titleInput').value.trim()
if(!name){$('error').textContent='Enter a name.';return}
if(!allowed({name})){$('error').textContent='This name matches an excluded ingredient.';return}
let row={...obj,name,id:f?.id||Date.now()}
save({...data,[kind]:[row,...data[kind].filter(v=>v.id!==row.id)]})
}
function removeBtn(kind,f){
if(!f)return
let btn=document.createElement('button');btn.type='button';btn.className='danger';btn.textContent='Delete '+(kind=='foods'?'food':'recipe')
btn.onclick=()=>{btn.textContent='Confirm deletion';btn.onclick=()=>save({...data,[kind]:data[kind].filter(v=>v.id!==f.id)})};form.append(btn)
}
let isPart=false,limit=40,onlyMine=false
function chooseFood(part){
onlyMine=false;isPart=part;if(!part)meal=+$('type').value
picker('');pd.showModal();$('search').focus()
}
function myIngredients(){
isPart=false;onlyMine=true;meal=defaultMeal();picker('');pd.showModal()
}
function picker(value){
pd.innerHTML='<div class=line><h2>'+(onlyMine?'My ingredients':isPart?'Add ingredient':'Choose food')+'</h2><button aria-label="Close picker" onclick="pd.close()">✕</button></div><input type=search id=search placeholder="Search '+(onlyMine?'my':fmt(basics.length))+' ingredients" oninput="pickList()"><div class=line><small id=found></small><button class=accent onclick="customForm()">＋ New ingredient</button></div><div id=picklist></div><small class=sub>Use halal-sourced meat and check packaged ingredients. Estimates per label or 100 g. Trace values rounded to 0.</small>'
$('search').insertAdjacentHTML('beforebegin',scanButton('picker'))
$('search').value=value;pickList()
}
function pickList(more=false){
if(!more)limit=40;else limit+=40
pickItems=matching(onlyMine?data.foods:[...(isPart?[]:data.recipes),...data.foods,...basics],$('search').value)
$('found').textContent=fmt(pickItems.length)+' matches'
$('picklist').innerHTML=pickItems.slice(0,limit).map((f,i)=>item(f,i,true)).join('')+(pickItems.length>limit?'<button class=accent onclick="pickList(true)">Show more</button>':'')||'<p>No match. Add the nutrition from your label above.</p>'
if(!more)$('picklist').scrollTop=0
}
function customForm(f){
let previous=$('search').value
let legacy=f&&f.unit!=='g'
pd.innerHTML='<form id=custom><div class=line><h2>'+(f?'Edit':'New')+' ingredient</h2><button type=button id=back>Back</button></div><label>Name<input required maxlength=80 id=cname value="'+esc(f?.name||previous)+'"></label>'+(legacy?'<p>Enter the measured weight of '+badge(f)+' to use grams. The amounts below are for that label portion.</p>':'')+field('csize','Label weight (g)',legacy?'':f?.size??100,.01)+field('ckcal','Calories for this weight',f?.kcal)+'<div class=flex>'+names.map(n=>field('c'+n,n+' (g)',f?.[n])).join('')+'</div><p>Enter the values for the weight on the label. Check halal sourcing before saving.</p><p id=cerror role=alert></p><button class=primary>Save ingredient</button>'+(f?'<button type=button class=danger id=erase>Delete ingredient</button>':'')+'</form>'
$('custom').querySelector('.flex').insertAdjacentHTML('afterend',microFields('c',f))
if(!f)$('custom').querySelector('.line').insertAdjacentHTML('afterend',scanButton('custom'))
$('back').onclick=()=>picker(previous)
function commit(foods,query){
let next={...data,foods}
try{localStorage.setItem('zest1',JSON.stringify(next))}catch{$('cerror').textContent='Unable to save. Check device storage.';return}
data=next;picker(query);sendSummary()
}
let others=data.foods.filter(v=>v.id!==f?.id)
if(f)$('erase').onclick=()=>{$('erase').textContent='Confirm deletion';$('erase').onclick=()=>commit(others,'')}
$('custom').onsubmit=e=>{
e.preventDefault()
let name=$('cname').value.trim()
if(!name){$('cerror').textContent='Enter an ingredient name.';return}
if(!allowed({name})){$('cerror').textContent='This name matches an excluded ingredient.';return}
let obj={name,id:f?.id||Date.now(),unit:'g',size:+$('csize').value,kcal:+$('ckcal').value}

for(let n of nutrients)obj[n]=$('c'+n).value===''?null:+$('c'+n).value
commit([obj,...others],name)
}
}
function picked(i){
let f=pickItems[i]
if(!isPart){pd.close();sheet.close();portion(f,meal);return}
let previous=$('search').value
pd.innerHTML='<form id=weigh><div class=line><h2>Ingredient weight</h2><button type=button id=back>Back</button></div><h3>'+esc(f.name)+'</h3><small>'+round(f.kcal)+' kcal per '+badge(f)+'</small>'+(f.unit==='g'?'':field('equiv','How many grams in '+badge(f)+'?','',.01))+field('grams','Weight on your scale (g)','',.01)+'<div class=box id=nutrition></div><button class=primary>Add to recipe</button></form>'
$('back').onclick=()=>picker(previous)
function amount(){return {...f,unit:'g',size:f.unit==='g'?f.size:+$('equiv').value,q:+$('grams').value}}
$('weigh').oninput=()=>{let v=amount();$('nutrition').innerHTML=v.q>0&&v.size>0?info(scale(v,v.q)):'Enter the measured weight in grams.'}
$('weigh').oninput();$('grams').focus()
$('weigh').onsubmit=e=>{e.preventDefault();draft.push(amount());pd.close();parts();$('part'+(draft.length-1)).scrollIntoView({block:'nearest'})}
}
function recipeForm(f){
draft=f?f.parts.map(p=>({...p})):[]
openForm(f?'Edit recipe':'New recipe',titleField(f)+field('yieldCount','Servings in batch',f?.count??1,.01)+'<div id=parts></div><button type=button class="tint accent" style="width:100%" onclick="chooseFood(true)">＋ Add ingredient</button><label>Finished batch weight in grams (optional)<input type=number id=finished min=0.01 step=any inputmode=decimal placeholder="Weigh after cooking, without the pot" value="'+(f?.finished||'')+'"></label><div class=box id=calc></div>','Save recipe',()=>{
if(!draft.length){$('error').textContent='Add at least one ingredient.';return}
persist('recipes',f,{...totals(),parts:draft,finished:+$('finished').value,size:1,unit:'serving',count:+$('yieldCount').value})
})
$('finished').oninput=totals;$('yieldCount').oninput=totals;parts();removeBtn('recipes',f)
}
function parts(){
$('parts').innerHTML=draft.map((f,i)=>'<div class=part><span class=grow>'+esc(f.name)+'<small id=amount'+i+' class=sub></small></span><input aria-label="'+esc(f.name)+' quantity" required type=number step=any min=0.01 max=99999 inputmode=decimal id=part'+i+' value="'+f.q+'" oninput="draft['+i+'].q=+this.value;totals()"><small>'+f.unit+'</small><button type=button aria-label="Remove '+esc(f.name)+'" onclick="draft.splice('+i+',1);parts()">✕</button></div>').join('')
totals()
}
function totals(){
let batch={kcal:0,Protein:0,Carbs:0,Fat:0,size:Math.max(.01,+$('yieldCount').value)}
draft.forEach((p,i)=>{let v=scale(p,Math.max(0,p.q));fields.forEach(k=>batch[k]=batch[k]===null||v[k]==null?null:(batch[k]||0)+v[k]);$('amount'+i).textContent=Math.round(v.kcal)+' kcal'})
let each=scale(batch,1)
$('calc').innerHTML='<small>Whole batch</small><br>'+info(batch)+'<br><small>Per serving</small><br>'+info(each)
let weight=+$('finished').value
if(weight>0)$('calc').innerHTML+='<br><small>Per 100 g cooked</small><br>'+info(scale({...batch,size:weight},100))
else if(draft.length&&draft.every(p=>p.unit=='g'))$('calc').innerHTML+='<small class=sub>Ingredients before cooking · '+round(draft.reduce((a,f)=>a+Math.max(0,f.q),0))+' g</small>'
if(weight>0)$('calc').innerHTML+='<p>'+txt('Cooked grams per portion','غرامات لكل حصة بعد الطهي')+' · '+round(weight/batch.size)+'</p>'
return each
}
function shiftPeriod(dir){
if(monthly){day.setDate(1);day.setMonth(day.getMonth()+dir)}
else day.setDate(day.getDate()+7*dir)
render()
}
function trends(){
const start=new Date(day)
if(monthly)start.setDate(1);else start.setDate(day.getDate()-day.getDay())
let count=monthly?new Date(day.getFullYear(),day.getMonth()+1,0).getDate():7
let points=Array.from({length:count},(_,i)=>{
let d=new Date(start);d.setDate(start.getDate()+i)
let rows=data.rows.filter(r=>r.date===key(d))
return {d,logged:rows.length>0,v:rows.reduce((n,r)=>n+r.kcal,0)}
})
let varies=points.some(p=>goalFor(p.d)!==data.goal);let logged=points.filter(p=>p.logged),total=logged.reduce((a,p)=>a+p.v,0),max=Math.max(data.goal,...points.map(p=>p.v))*1.2
let label=d=>d.toLocaleDateString('en-US',{month:'short',day:'numeric'}),end=points[count-1].d
let title=monthly?day.toLocaleDateString('en-US',{month:'long',year:'numeric'}):label(start)+' – '+label(end)+', '+end.getFullYear()
let sel=points.find(p=>key(p.d)==key(day))
$('extra').innerHTML='<div class=line><h1>Trends</h1><button class=accent onclick="today();render()">Today</button></div><div class="tabs metrics">'+['Calories','Weight','BMI'].map((t,i)=>'<button aria-pressed="'+(trendMetric===i)+'" class="'+(trendMetric===i?'selected':'')+'" onclick="trendMetric='+i+';trends()">'+t+'</button>').join('')+'</div><div class=tabs><button class="'+(!monthly?'selected':'')+'" onclick="monthly=false;render()">Week</button><button class="'+(monthly?'selected':'')+'" onclick="monthly=true;render()">Month</button></div><section class=chart><div class=line><button aria-label="Previous period" onclick="shiftPeriod(-1)">❮</button><b>'+title+'</b><button aria-label="Next period" onclick="shiftPeriod(1)">❯</button></div><div class="line stat"><div><small>Total kcal</small><b>'+fmt(total)+'</b></div><div><small>Avg / logged day</small><b>'+(logged.length?fmt(Math.round(total/logged.length)):'—')+'</b></div><div><small>Logged</small><b>'+logged.length+' / '+count+'</b></div></div><div class=plot>'+points.map((p,i)=>'<button aria-label="'+label(p.d)+' '+(p.logged?p.v+' kcal':'unlogged')+'" class="bar '+(p==sel?'focus':'')+'" onclick="move('+(i-points.indexOf(sel))+');trends()"><i style="height:'+p.v/max*100+'%;background:'+(!p.logged?'#506058':p.v>goalFor(p.d)?'#ff9759':'var(--lime)')+'"></i><small>'+(monthly?(i%5===0?i+1:''):p.d.toLocaleDateString('en-US',{weekday:'short'}))+'</small></button>').join('')+'<div class=goalLine '+(varies?'hidden':'')+' style="bottom:'+data.goal/max*100+'%"><small>Goal '+fmt(data.goal)+'</small></div></div><div class=line><small class=accent>● Within goal</small><small style="color:#ff9759">● Above goal</small><small>– Unlogged</small></div><div class="box line"><div><small>'+label(day)+'</small><br><b>'+(sel.logged?fmt(sel.v)+' kcal':'No entries')+'</b></div><button class=accent onclick="go(0)">View diary ›</button></div></section><p>Tap a day to inspect it. Only logged days count towards the average, including partially logged days.</p>'
if(trendMetric)metricTrends(points);report(points)
}
