const tones=[
 ['Lime','#c4f582'],['Mint','#63e2b3'],['Ocean','#62d8f5'],['Blue','#86adff'],
 ['Violet','#c1a2ff'],['Rose','#ff97c0'],['Coral','#ff9479'],['Honey','#ffce61']
]
const defaultColour=tones[0][1],colourStorage='zest.colour.v1'
const colourEl=id=>document.getElementById(id)
function validColour(hex){return /^#[0-9a-f]{6}$/i.test(hex)}
let savedColour=defaultColour
try{
 const local=localStorage.getItem(colourStorage)
 if(validColour(local))savedColour=local.toLowerCase()
}catch{}
function paletteFor(hex){
 let channels=hex.slice(1).match(/../g).map(s=>parseInt(s,16))
 function mix(rgb,other,t){return rgb.map((v,i)=>Math.round(v+(other[i]-v)*t))}
 function form(rgb){return '#'+rgb.map(c=>c.toString(16).padStart(2,'0')).join('')}
 function luminance(rgb){
  const [r,g,b]=rgb.map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
  return .2126*r+.7152*g+.0722*b
 }
 const white=[255,255,255]
 let accent=channels
 for(let p=1;luminance(accent)<0.46&&p<=20;p++)accent=mix(channels,white,p/20)
 return {accent:form(accent),top:form(mix(accent,white,.26)),bottom:form(mix(accent,[0,0,0],.07)),base:form(mix([6,9,14],channels,.065)),panel:form(mix([13,17,24],accent,.09)),lifted:form(accent)!==hex}
}
function applyColour(hex){
 const root=document.documentElement, palette=paletteFor(hex)
 root.toggleAttribute('data-tinted',hex!==defaultColour)
 for(const k of ['accent','top','bottom','base','panel'])root.style.setProperty('--tone-'+k,palette[k])
 document.querySelector('meta[name=theme-color]').content=hex===defaultColour?'#101411':palette.base
 return palette
}
applyColour(savedColour)
let candidate=savedColour
function previewColour(hex,typing=false){
 if(!validColour(hex))return
 candidate=hex.toLowerCase()
 const result=applyColour(candidate)
 colourEl('pickerColour').value=candidate
 if(!typing)colourEl('hexColour').value=candidate.toUpperCase()
 colourEl('confirmColour').disabled=false
 colourEl('colourHint').textContent=result.lifted?'A lighter accent keeps text readable on dark surfaces.':'Applies to the background, buttons and charts.'
 for(const btn of colourEl('swatches').children)btn.setAttribute('aria-pressed',String(btn.dataset.hex===candidate))
}
function showColour(){
 const modal=colourEl('appearance'),grid=colourEl('swatches')
 if(!grid.children.length){
  for(const [label,hex] of tones){
   const b=document.createElement('button')
   b.type='button';b.dataset.hex=hex;b.style.setProperty('--swatch',hex)
   b.innerHTML='<span aria-hidden="true"></span>'+label
   b.onclick=()=>previewColour(hex);grid.append(b)
  }
  colourEl('pickerColour').oninput=e=>previewColour(e.target.value)
  colourEl('hexColour').oninput=e=>{
   const hex='#'+e.target.value.replace(/^#/,'').trim()
   if(validColour(hex))previewColour(hex,true)
   else {colourEl('confirmColour').disabled=true;colourEl('colourHint').textContent='Enter six hex digits, for example #86ADFF.'}
  }
  modal.onclose=()=>applyColour(savedColour)
 }
 colourEl('previewGoal').textContent=data.goal.toLocaleString()+' kcal'
 previewColour(savedColour)
 modal.showModal()
}
function saveColour(){
 try{localStorage.setItem(colourStorage,candidate)}
 catch{colourEl('colourHint').textContent='Could not save. Check storage on this device.';return}
 savedColour=candidate
 colourEl('appearance').close()
}
