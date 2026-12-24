// Only the bundled iOS app installs this message handler.
function sendSummary(){
 const bridge=window.webkit?.messageHandlers?.zest
 if(!bridge)return
 const date=key(new Date()),rows=data.rows.filter(r=>r.date===date)
 const foods=[...data.recipes.filter(allowed).slice(0,35),...data.foods.filter(allowed).slice(0,35)].map(f=>{
   let {name,kcal,Protein,Carbs,Fat,size,unit}=f
   return {name,kcal,Protein,Carbs,Fat,size,unit}
 })
 bridge.postMessage(JSON.stringify({date,goal:data.goal,total:rows.reduce((t,r)=>t+r.kcal,0),foods,acks:(data.watchIDs||[]).slice(-120)}))
}
function receiveWatch(payload){
 let events=JSON.parse(payload),ids=new Set(data.watchIDs||[]),rows=data.rows.slice()
 for(let e of events){
   if(!e.id||ids.has(e.id)||!/^\d{4}-\d\d-\d\d$/.test(e.date)||!Number.isInteger(e.kcal)||e.kcal<0||!types[e.type]||!allowed(e))continue
   ids.add(e.id)
   const {date,kcal,name,type,Protein,Carbs,Fat}=e
   rows.push({date,kcal,name,type,Protein,Carbs,Fat})
 }
 let next={...data,rows,watchIDs:Array.from(ids)}
 localStorage.setItem('zest1',JSON.stringify(next))
 data=next;draw();if(page===3)trends();sendSummary()
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sendSummary()})
