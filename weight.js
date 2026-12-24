let focusWeight=new Date(),weightMonth=true
const weightDate=s=>new Date(s+'T12:00:00')
const dateText=s=>weightDate(s).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
const weightNum=n=>Number(n.toFixed(2)).toString()
const sortedWeight=rows=>rows.slice().sort((a,b)=>a.date.localeCompare(b.date))
let trendMetric=0
const bmi=kg=>kg/((data.heightCm/100)**2)
function heightForm(){
 openForm('Height','<label>Height (cm)<input type=number id=heightCm min=30 max=300 step=0.1 required inputmode=decimal value="'+(data.heightCm||'')+'"></label><p>Height applies to all weigh-ins. Changing it recalculates past BMI values.</p>','Save height',()=>save({...data,heightCm:+$('heightCm').value}))
 $('heightCm').focus();$('heightCm').select()
}
function bmiPanel(latest){
 return '<article class=wlatest><div class=pair><div><small>Latest weight</small><b>'+(latest?weightNum(latest.kg)+'<em> kg</em>':'—')+'</b></div><div><small>BMI</small><b>'+(latest&&data.heightCm?bmi(latest.kg).toFixed(1):'—')+'</b></div></div><div class="line heightrow"><small>'+(latest?dateText(latest.date):'No weigh-ins yet')+'</small><button onclick="heightForm()">'+(data.heightCm?'Height · '+data.heightCm+' cm':'Set height')+'</button></div></article>'
}
function metricTrends(points){
 const days=points.map(p=>key(p.d)),isBMI=trendMetric===2
 const rows=sortedWeight(data.weights||[]).filter(w=>days.includes(w.date))
 const values=rows.map(w=>isBMI&&data.heightCm?bmi(w.kg):w.kg)
 const chart=document.querySelector('#extra .chart')
 const heading=chart.firstElementChild
 chart.replaceChildren(heading)
 const note=chart.nextElementSibling
 note.textContent='Only recorded weigh-ins count. Change compares the first and last measurements in this period.'
 if(isBMI&&!data.heightCm){
  chart.insertAdjacentHTML('beforeend','<div class="weightEmpty"><h2>Set your height to see BMI</h2><p>Zest uses your height for every saved weight.</p><button class=on onclick="heightForm()">Set height</button></div>')
  note.textContent=''
  return
 }
 if(!rows.length){
  chart.insertAdjacentHTML('beforeend','<div class="weightEmpty"><p>No weigh-ins this period.</p><button class=on onclick="go(1)">Go to Weight</button></div>')
  note.textContent=''
  return
 }
 const format=v=>isBMI?v.toFixed(1):weightNum(v)+' kg'
 const avg=values.reduce((a,b)=>a+b,0)/values.length
 const change=values.at(-1)-values[0]
 const precision=isBMI?10:100
 const delta=Math.round(change*precision)/precision
 const metrics='<div class="line stat"><div><small>Latest</small><b>'+format(values.at(-1))+'</b></div><div><small>Average</small><b>'+format(avg)+'</b></div><div><small>Change</small><b>'+(values.length>1?(delta>0?'+':'')+format(delta):'—')+'</b></div></div>'
 const details='<div class=line><small>'+rows.length+' weigh-in'+(rows.length===1?'':'s')+'</small>'+(isBMI?'<button class=accent onclick="heightForm()">Height · '+data.heightCm+' cm</button>':'<button class=accent onclick="go(1)">Weight history ›</button>')+'</div>'
 chart.insertAdjacentHTML('beforeend',metrics+weightChart(rows,days,monthly,isBMI)+details)
 chart.classList.toggle('bmiPlot',isBMI)
}

function csvWeight(rows){
 return 'Date,Weight (kg),BMI\r\n'+sortedWeight(rows).map(w=>w.date+','+w.kg+','+(data.heightCm?bmi(w.kg).toFixed(1):'')).join('\r\n')
}
function weightForm(date=key(new Date())){
 const entries=data.weights||[]
 openForm('Weigh-in','<label>Date<input type=date id=wdate required max="'+key(new Date())+'" value="'+date+'"></label><label>Body weight (kg)<input id=kg type=number min=0.01 max=1000 step=0.01 inputmode=decimal placeholder="kg" required></label><p id=whelp></p>','Save weight',()=>{
 const date=$('wdate').value,kg=+$('kg').value
 if(!date||date>key(new Date())||!(kg>0&&kg<=1000))return
 focusWeight=weightDate(date)
 save({...data,weights:entries.filter(w=>w.date!==date).concat({date,kg})})
 })
 let remove=document.createElement('button')
 remove.type='button';remove.className='danger';form.append(remove)
 function update(){
 const current=entries.find(w=>w.date===$('wdate').value)
 $('kg').value=current?.kg??''
 $('whelp').textContent=current?'Saving updates this date’s existing weight.':'One measurement per day. Select any past date to backfill.'
 remove.hidden=!current
 remove.textContent='Delete weigh-in'
 remove.onclick=()=>{remove.textContent='Confirm deletion';remove.onclick=()=>save({...data,weights:entries.filter(w=>w!==current)})}
 }
 $('wdate').onchange=update;update();$('kg').focus();$('kg').select()
}
function weightShift(dir){
 if(!dir)focusWeight=new Date()
 else if(weightMonth){focusWeight.setDate(1);focusWeight.setMonth(focusWeight.getMonth()+dir)}
 else focusWeight.setDate(focusWeight.getDate()+dir*7)
 weightPage()
}
function weightChart(values,days,month,isBMI=false){
 if(!values.length)return '<p class="weightEmpty">No weigh-ins this period.</p>'
 const weights=values.map(w=>isBMI?bmi(w.kg):w.kg),min=Math.min(...weights),max=Math.max(...weights)
 const padding=Math.max(.2,(max-min)*.18),low=Math.max(0,min-padding),high=max+padding
 const x=i=>48+247*i/(days.length-1),y=v=>12+126*(high-v)/(high-low)
 const pts=values.map(w=>[x(days.indexOf(w.date)),y(isBMI?bmi(w.kg):w.kg)])
 let svg='<svg class=wplot role=img aria-label="'+(isBMI?'Body mass index':'Weight in kilograms')+' by day. '+values.map((w,i)=>w.date+' '+weightNum(weights[i])).join(', ')+'" viewBox="0 0 310 166">'
 for(let n=0;n<=2;n++){
 const v=low+(high-low)*n/2
 svg+='<path stroke="#37463c" d="M46 '+y(v)+'H299"/><text x="40" y="'+(y(v)+4)+'" text-anchor="end">'+weightNum(v)+'</text>'
 }
 days.forEach((d,i)=>{if(!month||[0,6,13,20,days.length-1].includes(i))svg+='<text x="'+x(i)+'" y="158" text-anchor="middle">'+(month?i+1:weightDate(d).toLocaleDateString('en-US',{weekday:'short'}))+'</text>'})
 svg+='<polyline fill="none" stroke="#c4f582" stroke-width="2.5" stroke-linejoin="round" points="'+pts.map(p=>p.join(',')).join(' ')+'"/>'
 pts.forEach(([a,b],i)=>{svg+='<circle cx="'+a+'" cy="'+b+'" r="4" fill="#c4f582" stroke="#202522"/><circle cx="'+a+'" cy="'+b+'" r="9" fill="transparent" onclick="weightForm(\''+values[i].date+'\')"/>'})
 return svg+'</svg>'
}
function weightPage(){
 const all=sortedWeight(data.weights||[]),latest=all.at(-1),start=new Date(focusWeight)
 start.setDate(weightMonth?1:start.getDate()-start.getDay())
 const count=weightMonth?new Date(start.getFullYear(),start.getMonth()+1,0).getDate():7
 const days=Array.from({length:count},(_,i)=>{let d=new Date(start);d.setDate(d.getDate()+i);return key(d)})
 const values=all.filter(w=>days.includes(w.date))
 const change=values.length>1?values.at(-1).kg-values[0].kg:null
 const avg=values.length?weightNum(values.reduce((s,w)=>s+w.kg,0)/values.length):null
 const title=weightMonth?start.toLocaleDateString('en-GB',{month:'long',year:'numeric'}):dateText(days[0]).slice(0,-5)+' – '+dateText(days.at(-1))
 let html='<div class=line><h1>Weight</h1><button class=on onclick="weightForm()">＋ Log weight</button></div>'
 html+=bmiPanel(latest)
 html+='<div class=tabs><button class="'+(!weightMonth?'selected':'')+'" onclick="weightMonth=false;weightPage()">Week</button><button class="'+(weightMonth?'selected':'')+'" onclick="weightMonth=true;weightPage()">Month</button></div>'
 html+='<section class=chart><div class=line><button aria-label="Previous period" onclick="weightShift(-1)">❮</button><b>'+title+'</b><button aria-label="Next period" onclick="weightShift(1)" '+(days.at(-1)>=key(new Date())?'disabled':'')+'>❯</button></div>'
 html+='<div class="line stat"><div><small>Average</small><b>'+(avg?avg+' kg':'—')+'</b></div><div><small>Change</small><b>'+(change==null?'—':(change>0?'+':'')+weightNum(change)+' kg')+'</b></div><div><small>Weigh-ins</small><b>'+values.length+'</b></div></div>'+weightChart(values,days,weightMonth)+'</section>'
 html+='<div class=line><h2>All weigh-ins</h2><button class=accent onclick="weightShift(0)">Current period</button></div>'
 html+='<small>Change compares the first and last weigh-ins in the selected period. Tap an entry to edit.</small>'
 if(all.length)html+='<section class=whistory>'+all.reverse().map(w=>'<button class=entry onclick="weightForm(\''+w.date+'\')"><span>'+dateText(w.date)+(data.heightCm?'<small class=sub>BMI '+bmi(w.kg).toFixed(1)+'</small>':'')+'</span><b>'+weightNum(w.kg)+' kg　›</b></button>').join('')+'</section>'
 $('extra').innerHTML=html;weightExtras()
}
