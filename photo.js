// Food-101 labels with editable example servings in grams and approximate kcal/100g.
// The classifier predicts a dish category only. Energy values are independent estimates.
const photoFoods=`apple pie|فطيرة التفاح|125|237
baklava|بقلاوة|50|430
beef carpaccio|شرائح لحم بقري|100|160
beef tartare|لحم بقري مفروم|130|190
beet salad|سلطة الشمندر|150|95
beignets|عجينة مقلية|85|370
bibimbap|أرز كوري بالخضار|400|150
bread pudding|بودينغ الخبز|150|200
breakfast burrito|بوريتو البيض|220|205
bruschetta|خبز بالطماطم|100|200
caesar salad|سلطة سيزر|200|165
cannoli|كانولي|90|350
caprese salad|سلطة الطماطم والموزاريلا|180|145
carrot cake|كيكة الجزر|110|410
ceviche|سمك بالليمون|180|95
cheesecake|تشيز كيك|125|320
cheese plate|تشكيلة أجبان|85|355
chicken curry|كاري الدجاج|250|160
chicken quesadilla|كاساديا الدجاج|200|260
chicken wings|أجنحة الدجاج|150|270
chocolate cake|كيكة الشوكولاتة|110|380
chocolate mousse|موس الشوكولاتة|100|240
churros|تشوروز|90|400
clam chowder|حساء المحار|250|95
club sandwich|ساندويتش دجاج|220|225
crab cakes|أقراص السلطعون|140|230
creme brulee|كريم بروليه|130|280
croque madame|توست البيض والجبن|200|245
cup cakes|كب كيك|75|385
deviled eggs|بيض محشو|100|200
donuts|دونات|75|420
dumplings|عجائن محشوة|170|200
edamame|إدامامي|100|121
eggs benedict|بيض بندكت|220|225
falafel|فلافل|100|333
filet mignon|فيليه لحم بقري|170|220
fish and chips|سمك وبطاطس مقلية|350|230
foie gras|كبد البط|60|460
french fries|بطاطس مقلية|120|312
french onion soup|حساء البصل|250|90
french toast|توست فرنسي|150|225
fried calamari|حبار مقلي|150|230
fried rice|أرز مقلي|250|175
frozen yogurt|زبادي مثلج|150|130
garlic bread|خبز بالثوم|70|350
gnocchi|نيوكي|220|160
greek salad|سلطة يونانية|200|105
grilled cheese sandwich|ساندويتش الجبن المشوي|140|330
grilled salmon|سلمون مشوي|150|206
guacamole|غواكامولي|80|155
gyoza|غيوزا|150|215
hamburger|برغر لحم|200|255
hot and sour soup|حساء حار وحامض|250|48
hot dog|نقانق بقري حلال بالخبز|130|260
huevos rancheros|بيض مكسيكي|250|160
hummus|حمص بالطحينة|100|166
ice cream|مثلجات|125|207
lasagna|لازانيا|280|170
lobster bisque|حساء الكركند|250|110
lobster roll sandwich|ساندويتش الكركند|180|225
macaroni and cheese|معكرونة بالجبن|240|180
macarons|ماكارون|40|420
miso soup|حساء الميسو|220|35
mussels|بلح البحر|150|170
nachos|ناتشوز|180|300
omelette|عجة|150|155
onion rings|حلقات البصل|110|330
oysters|محار|100|80
pad thai|نودلز تايلاندية|300|190
paella|أرز إسباني|300|165
pancakes|بان كيك|150|227
panna cotta|بانا كوتا|125|250
peking duck|بط مشوي|150|335
pho|حساء النودلز|450|90
pizza|بيتزا|120|266
prime rib|ضلوع بقر مشوية|170|290
ramen|رامن|400|110
ravioli|رافيولي|220|160
red velvet cake|كيكة ريد فيلفت|110|380
risotto|ريزوتو|250|165
samosa|سمبوسة|90|260
sashimi|ساشيمي|130|155
scallops|محار الإسكالوب|130|111
seaweed salad|سلطة الأعشاب البحرية|100|85
shrimp and grits|روبيان بالذرة|300|155
spaghetti bolognese|سباغيتي باللحم|300|155
spaghetti carbonara|سباغيتي بالبيض والجبن|280|210
spring rolls|لفائف الربيع|120|220
steak|ستيك|180|250
strawberry shortcake|كيكة الفراولة|140|285
sushi|سوشي|200|150
tacos|تاكو|170|215
takoyaki|كرات الأخطبوط|150|200
tiramisu|تيراميسو|120|300
tuna tartare|تونة مقطعة|130|145
waffles|وافل|120|291
white rice cooked|أرز أبيض مطبوخ|150|130
mashed potatoes|بطاطس مهروسة|200|113
chicken breast cooked|صدر دجاج مطبوخ|150|165
olive oil|زيت زيتون|10|884
cooking cream|كريمة طبخ|30|200
biryani|برياني|300|180
butter|زبدة|10|717`.split('\n').map(row=>{
 const [key,ar,g,k]=row.split('|')
 return {key,ar,name:key[0].toUpperCase()+key.slice(1),g:+g,k:+k}
})
const say=(en,ar)=>arabic?ar:en
const foodLabel=f=>arabic&&f.ar?f.ar:f.name
let photoWorker,photoSession=0,photoTimer
function photoRecognise(canvas,progress,finish,failed){
 const task=++photoSession
 if(!photoWorker){
  const workerScript=async()=>{
   let classifier
   self.onmessage=async({data:{pixels,w,h,task}})=>{
    const report=(msg)=>self.postMessage({task,...msg})
    try{
     const {pipeline,env,RawImage}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/transformers.min.js')
     env.allowLocalModels=false
     env.backends.onnx.wasm.numThreads=1
     classifier??=await pipeline('image-classification','onnx-community/swin-finetuned-food101-ONNX',{device:'wasm',dtype:'q8',progress_callback:e=>{
      if(e.status==='progress'&&e.file?.endsWith('.onnx')&&e.progress)report({pct:Math.floor(e.progress)})
     }})
     report({pct:100})
     const predictions=await classifier(new RawImage(pixels,w,h,4),{top_k:6})
     report({predictions})
    }catch(e){report({error:String(e.message)})}
   }
  }
  const url=URL.createObjectURL(new Blob(['('+workerScript.toString()+')()'],{type:'text/javascript'}))
  try{photoWorker=new Worker(url)}finally{URL.revokeObjectURL(url)}
 }
 function fail(reason){
  if(task!==photoSession)return
  clearTimeout(photoTimer);photoWorker?.terminate();photoWorker=null
  console.warn('Recognition unavailable',reason);failed()
 }
 photoWorker.onerror=e=>fail(e.message)
 photoWorker.onmessage=({data:r})=>{
  if(task!==photoSession||r.task!==task)return
  if(r.error)return fail(r.error)
  if(r.predictions){
   clearTimeout(photoTimer)
   const guesses=r.predictions.map(p=>photoFoods.find(f=>f.key===p.label.toLowerCase().replace(/_/g,' '))).filter(Boolean)
   if(!guesses.length)return fail('No supported dish')
   return finish(guesses.slice(0,3),r.predictions[0].score)
  }
  progress(r.pct)
 }
 const {width:w,height:h}=canvas
 const pixels=canvas.getContext('2d').getImageData(0,0,w,h).data
 photoWorker.postMessage({pixels,w,h,task},[pixels.buffer])
 photoTimer=setTimeout(()=>fail('Timeout'),150000)
}
function openPhoto(type=currentMeal()){
 const modal=$('mealPhoto'),date=key(day)
 const parts=[]
 let canvas,job=0
 modal.innerHTML=`<div class=line><h2 id=photoHeading>${say('Meal photo','صورة الوجبة')}</h2><button aria-label="${tr('Close')}" onclick="this.closest('dialog').close()">✕</button></div>
 <p>${say('Choose a photo of one dish. Recognition runs on this device. First use downloads about 110 MB. The photo is neither saved nor uploaded.','اختر صورة لطبق واحد. التحليل على جهازك ويتطلب تنزيل نحو ١١٠ ميغابايت أول مرة. لا تُحفظ الصورة ولا تُرفع.')}</p>
 <canvas hidden id=photoView></canvas><input hidden id=photoFile type=file accept="image/*">
 <button class="tint accent" style="width:100%" id=photoChoose>${say('Take or choose photo','التقاط صورة أو اختيارها')}</button>
 <p id=photoStatus role=status></p><div id=photoGuesses class=photoList></div>
 <div id=photoReview hidden>
 <p>${say('Suggestions can be wrong. Tap a match, then check grams. Suggested portions are examples. A photo can’t measure weight, oils or halal sourcing. Add extras separately.','قد تخطئ الاقتراحات. اختر الطبق ثم راجع الوزن. الحصص أمثلة تقريبية. لا تحدد الصورة الوزن أو الزيوت أو المصدر الحلال. أضف المكونات الأخرى بشكل منفصل.')}</p>
 <input type=search id=photoSearch placeholder="${say('Find a dish or ingredient','ابحث عن طبق أو مكوّن')}">
 <div class=photoList id=photoHits></div>
 <div class=line style="margin-top:16px"><b>${say('Your plate','طبقك')}</b><small>${say('Grams','غرام')}</small></div><div id=photoParts></div>
 <div class=line style="margin-top:14px"><small>${say('Estimated total','المجموع التقديري')}</small><span id=photoTotal aria-live=polite></span></div>
 <label>${tr('Meal')} · ${date}<select id=photoMeal>${types.map((m,i)=>'<option value="'+i+'">'+esc(tr(m))+'</option>').join('')}</select></label>
 <p id=photoError role=alert></p><button class=primary disabled id=photoSave>${tr('Add to diary')}</button></div>`
 $('photoMeal').value=type
 const status=$('photoStatus'),choose=$('photoChoose'),file=$('photoFile'),search=$('photoSearch'),saveBtn=$('photoSave')
 modal.showModal();modal.scrollTop=0
 function stop(){++job;++photoSession;clearTimeout(photoTimer);photoWorker?.terminate();photoWorker=null}
 modal.onclose=()=>{stop();modal.innerHTML=''}
 function recalc(){
  let total=0,valid=parts.length>0
  parts.forEach((f,i)=>{
   const n=$('portion'+i)
   if(!n.validity.valid)valid=false
   const k=f.k*(+n.value)/100
   total+=k
   $('est'+i).textContent=Math.round(k)+' '+tr('kcal')
  })
  $('photoTotal').textContent=(valid?fmt(Math.round(total)):'—')+' '+tr('kcal')
  saveBtn.disabled=!valid||total>99999
  $('photoError').textContent=total>99999?say('Check the serving sizes.','راجع أحجام الحصص.'):''
  return Math.round(total)
 }
 function drawParts(){
  $('photoParts').innerHTML=parts.map((f,i)=>'<div><span>'+esc(foodLabel(f))+'<small id="est'+i+'"></small></span><input id="portion'+i+'" aria-label="'+esc(foodLabel(f))+' ('+tr('g')+')" type=number inputmode=decimal required min="0.1" step="any" max="9999" value="'+f.g+'"><button aria-label="'+say('Remove','حذف')+' '+esc(foodLabel(f))+'">✕</button></div>').join('')
  parts.forEach((f,i)=>{
   const input=$('portion'+i)
   input.oninput=()=>{f.g=input.value;recalc()}
   input.nextElementSibling.onclick=()=>{parts.splice(i,1);drawParts()}
  })
  recalc()
 }
 function choices(el,foods){
  el.replaceChildren()
  for(const f of foods){
   let b=document.createElement('button')
   b.innerHTML='<span>'+esc(foodLabel(f))+'<small style="display:block">'+f.g+' '+tr('g')+'</small></span><b>＋ '+Math.round(f.k*f.g/100)+' '+tr('kcal')+'</b>'
   b.onclick=()=>{parts.push({...f});search.value='';$('photoHits').replaceChildren();drawParts();$('photoTotal').scrollIntoView({block:'nearest'})}
   el.append(b)
  }
 }
 search.oninput=()=>{
  const q=search.value.trim().toLowerCase()
  const list=q?[...photoFoods.filter(f=>f.key.includes(q)||f.ar.includes(q)),...matching([...data.foods,...basics],q).filter(f=>f.unit==='g').map(f=>({name:f.name,g:100,k:f.kcal*100/f.size}))].slice(0,7):[]
  choices($('photoHits'),list)
  if(q&&!list.length)$('photoHits').textContent=say('No match. Try a different name.','لا توجد نتائج. جرّب اسمًا آخر.')
 }
 choose.onclick=()=>file.click()
 file.onchange=async()=>{
  const src=file.files[0];if(!src)return
  file.value=''
  stop();const token=job
  $('photoGuesses').replaceChildren()
  status.textContent=say('Reading photo…','قراءة الصورة…')
  const url=URL.createObjectURL(src)
  try{
   const img=new Image();img.src=url;await img.decode()
   if(job!==token)return
   canvas=$('photoView')
   const ratio=Math.min(1,640/Math.max(img.naturalWidth,img.naturalHeight))
   canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio))
   canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
   canvas.hidden=false
  }catch{status.textContent=say('Cannot read that photo. Try a JPEG or PNG.','تعذر فتح الصورة. جرّب JPEG أو PNG.');return}
  finally{URL.revokeObjectURL(url)}
  $('photoReview').hidden=false;drawParts()
  choose.textContent=say('Choose another photo','اختيار صورة أخرى')
  status.textContent=say('Loading recognition… You can search below while it loads.','جارٍ تحميل النموذج… يمكنك البحث أدناه.')
  const fail=()=>{status.textContent=say('Recognition unavailable. Check your connection and retry or search for the food below.','تعذر التعرف على الصورة. تحقق من الاتصال وأعد المحاولة أو ابحث عن الطعام أدناه.')}
  try{photoRecognise(canvas,pct=>status.textContent=pct===100?say('Analysing…','جارٍ التحليل…'):say('Downloading model ','تنزيل النموذج ')+pct+'%',(list,score)=>{
   status.textContent=score<0.4?say('Uncertain match. Check the suggestions or search below.','النتيجة غير مؤكدة. راجع الاقتراحات أو ابحث أدناه.'):say('Possible matches · tap to add','نتائج محتملة · اضغط للإضافة')
   choices($('photoGuesses'),list)
  },fail)}catch{fail()}
 }
 saveBtn.onclick=()=>{
  const kcal=recalc();if(saveBtn.disabled)return
  const row={date,type:+$('photoMeal').value,name:parts.map(foodLabel).join(' + ').slice(0,100),kcal,Protein:null,Carbs:null,Fat:null}
  const next={...data,rows:[...data.rows,row]}
  try{localStorage.setItem('zest1',JSON.stringify(next))}catch{$('photoError').textContent=tr('Storage unavailable. Changes could not be saved.');return}
  data=next;modal.close();render()
 }
}
