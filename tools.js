const localKey='zest.pin2'
async function derivePin(pin,salt){
 const enc=new TextEncoder()
 const key=await crypto.subtle.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveBits'])
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:600000,hash:'SHA-256'},key,256)
 return btoa(String.fromCharCode(...new Uint8Array(bits)))
}
function pinInput(id,label){return '<label>'+label+'<input autocomplete="off" id="'+id+'" type=password pattern="[0-9]{6}" maxlength=6 inputmode=numeric required></label>'}
function security(){
 const set=localStorage.getItem(localKey)
 panel(txt('Privacy & PIN','الخصوصية والرمز'),check('maskZ',txt('Hide dashboard numbers & charts','إخفاء أرقام اللوحة والمخططات'),localStorage.getItem('zest.mask')==='yes')+hint(txt('Privacy mode blurs summaries. Editing forms still show values. The optional 6-digit PIN locks the screen on open or after a minute away. It does not encrypt data or backup files. Keep a backup in case you forget it.','وضع الخصوصية يموّه الملخصات فقط. تبقى القيم ظاهرة في نماذج التحرير. يقفل الرمز الشاشة عند الفتح أو بعد دقيقة من المغادرة. لا يشفّر البيانات أو النسخ. احتفظ بنسخة في حال نسيانه.'))+check('togglePin',set?txt('Remove PIN','إزالة الرمز'):txt('Set PIN','تعيين رمز'),false)+'<fieldset hidden disabled id=pins>'+pinInput('pin1',set?txt('Current PIN','الرمز الحالي'):txt('New PIN','رمز جديد'))+(set?'':pinInput('pin2',txt('Confirm PIN','تأكيد الرمز')))+'</fieldset>'+(set?act(txt('Lock now','قفل الآن'),'sheet.close();lockZ()'):''),
 async()=>{
  if($('togglePin').checked){
   const pin=val('pin1')
   if(set){
    const [salt,digest]=set.split(':')
    if(await derivePin(pin,salt)!==digest){$('error').textContent=txt('Incorrect PIN','الرمز غير صحيح');return}
    localStorage.removeItem(localKey)
   }else{
    if(pin!==val('pin2')){$('error').textContent=txt('PINs differ','الرمزان مختلفان');return}
    const salt=crypto.randomUUID()
    localStorage.setItem(localKey,salt+':'+await derivePin(pin,salt))
   }
  }
  localStorage.setItem('zest.mask',$('maskZ').checked?'yes':'no');applyLook();sheet.close()
 })
 $('togglePin').onchange=e=>$('pins').hidden=$('pins').disabled=!e.target.checked
}
function lockZ(){
 const code=localStorage.getItem(localKey)
 if(!code||$('pinLock'))return
 const m=document.createElement('dialog');m.id='pinLock';m.className='zplus'
 m.innerHTML='<form><h2>Zest</h2>'+pinInput('unlockZ',txt('Enter PIN','أدخل الرمز'))+'<p role=alert></p><button class=primary>'+txt('Unlock','فتح')+'</button></form>'
 document.body.append(m);m.oncancel=e=>e.preventDefault();m.showModal()
 m.firstChild.onsubmit=async e=>{
  e.preventDefault();const b=m.querySelector('button');if(b.disabled)return;b.disabled=true
  const [salt,digest]=code.split(':')
  if(await derivePin(val('unlockZ'),salt)===digest){m.close();m.remove()}
  else{m.querySelector('p').textContent=txt('Incorrect PIN','الرمز غير صحيح');$('unlockZ').value='';setTimeout(()=>b.disabled=false,1800)}
 }
}
function loadZ(url,global){
 if(window[global])return Promise.resolve(window[global])
 return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=url;s.onload=()=>window[global]?resolve(window[global]):reject();s.onerror=reject;document.head.append(s)})
}
function parseLabel(raw){
 const t=raw.replace(/[٠-٩]/g,n=>'٠١٢٣٤٥٦٧٨٩'.indexOf(n)).replace(/(\d)[٫,](?=\d)/g,'$1.')
 const get=re=>{const m=t.match(re);return m?Number(m[1]):null}
 const out={kcal:get(/([\d.]+)\s*kcal/i)??get(/(?:calories|سعرات حرارية)\s*:?\s*([\d.]+)/i),Protein:get(/(?:protein|بروتين)\s*:?\s*([\d.]+)/i),Carbs:get(/(?:carbohydrates?|carbs|كربوهيدرات)\s*:?\s*([\d.]+)/i),Fat:get(/(?:total fat|^\s*fat|الدهون الكلية|إجمالي الدهون)\s*:?\s*([\d.]+)/im),fibre:get(/(?:fib[er]{2}|ألياف)\s*:?\s*([\d.]+)/i),size:get(/(?:per|لكل|serving size|حجم الحصة)[^\n]{0,22}?([\d.]+)\s*(?:g\b|غ|جم)/i)}
 const sodium=t.match(/(?:sodium|صوديوم)\s*:?\s*([\d.]+)\s*(mg|ملغ|g|غ)?/i)
 if(sodium)out.sodium=+sodium[1]*(/^(g|غ)$/i.test(sodium[2])?1000:1)
 return out
}
function scanFood(label=false,context='meal',chosen=currentMeal()){
 const dlg=$('scanDialog')
 function dismiss(){dlg.close();dlg.replaceChildren()}
 function scannerPanel(title,body,submit,action){
  const modes=[txt('Barcode','باركود'),txt('Scan label','مسح الملصق')]
  dlg.innerHTML='<form id="scanForm"><div class="line"><h2 id="scanTitle">'+title+'</h2><button type="button" id="exitScan" aria-label="'+tr('Close')+'">✕</button></div><div class="scanModes">'+modes.map((m,i)=>'<button type="button" aria-pressed="'+(i===+label)+'">'+m+'</button>').join('')+'</div>'+body+'<p role="alert" id="scanError"></p><button class="primary">'+action+'</button></form>'
  $('exitScan').onclick=dismiss
  dlg.oncancel=()=>dlg.replaceChildren()
  dlg.querySelectorAll('.scanModes button').forEach((b,i)=>b.onclick=()=>{
   if(i===+label)return
   const fields=['scanName','sSize',...labels.map(n=>'sc'+n)].map(id=>[id,val(id)])
   scanFood(!!i,context,chosen)
   fields.forEach(([id,v])=>$(id).value=v)
  })
  $('scanForm').onsubmit=e=>{e.preventDefault();submit()}
  if(!dlg.open)dlg.showModal()
  dlg.scrollTop=0
 }
 const library=context==='picker'&&onlyMine
 const labels=['kcal',...nutrients]
 scannerPanel(label?txt('Nutrition label','ملصق التغذية'):txt('Barcode','باركود'),hint(label?txt('Photograph one nutrition column. Text recognition runs here after a download. Verify the serving weight and all values.','صوّر عمودًا واحدًا من الملصق. تتم القراءة على الجهاز بعد التنزيل. راجع الحصة وجميع القيم.'):txt('Use a clear barcode photo or type the number. Lookup sends only the code to Open Food Facts. Check the label and halal source.','صوّر الباركود أو أدخل رقمه. يرسل البحث الرقم فقط إلى Open Food Facts. تحقق من الملصق والمصدر الحلال.'))+'<input type=file accept="image/*" id=scanFile>'+(label?'':'<div class=flex><input id=ean placeholder="EAN / UPC" inputmode=numeric>'+act(txt('Look up','بحث'),'lookupZ()')+'</div><small><a href="https://world.openfoodfacts.org/" rel="noopener" target="_blank">Open Food Facts · ODbL</a></small>')+'<p role=status id=scanStatus></p><label>'+tr('Name')+'<input id=scanName maxlength=80 required></label><div class=nutgrid>'+inputZ('sSize',txt('Basis (g)','الكمية (غ)'),'',.01,99999,'any',true)+labels.map(n=>inputZ('sc'+n,n==='kcal'?tr(n):nutriName(n),'',0,99999,'any',!['fibre','sodium'].includes(n))).join('')+'</div>',()=>{
  const obj={id:Date.now(),name:val('scanName').trim(),unit:'g',size:num('sSize')}
  if(!obj.name||!allowed(obj)){$('scanError').textContent=txt('Check the name and ingredients.','تحقق من الاسم والمكونات.');return}
  labels.forEach(n=>obj[n]=val('sc'+n)===''?null:num('sc'+n))
  if(context==='custom'){
   for(const k of ['name','size',...labels])$('c'+k).value=obj[k]??''
   dismiss();return
  }
  if(!writeZ({...data,foods:[obj,...data.foods]}))return
  dismiss()
  if(library){picker(obj.name);return}
  if(context==='picker'){pickItems=[obj];picked(0);return}
  sheet.close();portion(obj,chosen)
 },context==='custom'?txt('Use values','استخدام القيم'):library?txt('Save ingredient','حفظ المكوّن'):context==='picker'&&isPart?txt('Save & weigh ingredient','حفظ ووزن المكوّن'):txt('Save & choose portion','حفظ وتحديد الحصة'))
 const status=$('scanStatus')
 function fillScan(f){
  if(!status.isConnected)return
  $('scanName').value=f.name||'';$('sSize').value=f.size||''
  labels.forEach(n=>$('sc'+n).value=Number.isFinite(f[n])?round(f[n]):'')
  status.textContent=txt('Review the values. Fill missing fields from the label.','راجع القيم وأكمل الحقول الناقصة من الملصق.')
 }
 window.lookupZ=async()=>{
  let code=val('ean').replace(/\s/g,'')
  if(!/^(\d{8}|\d{12,14})$/.test(code)){status.textContent=txt('Check the barcode number.','تحقق من رقم الباركود.');return}
  status.textContent=txt('Looking up…','جارٍ البحث…')
  try{
   const response=await fetch('https://world.openfoodfacts.org/api/v2/product/'+code+'.json?fields=product_name,nutriments,ingredients_text',{credentials:'omit',referrerPolicy:'no-referrer'})
   const {product:p}=await response.json(),n=p.nutriments
   if(!allowed({name:(p.product_name||'')+' '+(p.ingredients_text||'')})){status.textContent=txt('Excluded ingredient detected.','تم رصد مكوّن مستبعد.');return}
   fillScan({name:p.product_name,size:100,kcal:n['energy-kcal_100g']??n['energy-kj_100g']/4.184,Protein:n.proteins_100g,Carbs:n.carbohydrates_100g,Fat:n.fat_100g,fibre:n.fiber_100g,sodium:n.sodium_100g*1000})
  }catch{status.textContent=txt('No result. Check the code or enter values manually.','لا توجد نتيجة. راجع الرقم أو أدخل القيم يدويًا.')}
 }
 $('scanFile').onchange=async e=>{
  const file=e.target.files[0];if(!file)return
  status.textContent=txt('Reading image…','قراءة الصورة…')
  let worker,url
  try{
   if(label){
    const ocr=await loadZ('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js','Tesseract')
    worker=await ocr.createWorker(arabic?'ara+eng':'eng')
    const result=await worker.recognize(file);fillScan(parseLabel(result.data.text))
   }else{
    const lib=await loadZ('https://cdn.jsdelivr.net/npm/@zxing/browser@0.1.5/umd/zxing-browser.min.js','ZXingBrowser')
    url=URL.createObjectURL(file)
    const result=await new lib.BrowserMultiFormatReader().decodeFromImageUrl(url)
    if(status.isConnected){$('ean').value=result.getText();await lookupZ()}
   }
  }catch{status.textContent=txt('Could not read this image. Retry with a closer photo or type the values.','تعذرت القراءة. جرّب صورة أوضح أو أدخل القيم.')}
  finally{worker?.terminate();if(url)URL.revokeObjectURL(url)}
 }
}
function transfer(){
 panel(txt('Sync devices','مزامنة الأجهزة'),hint(txt('One-way transfer between two open devices. The receiver previews the diary before replacing its copy. No automatic merge. PeerJS handles connection setup. Share the code only with your own device.','نقل باتجاه واحد بين جهازين مفتوحين. يعاين المستلم السجل قبل الاستبدال دون دمج تلقائي. تستخدم خدمة PeerJS للاتصال. شارك الرمز مع جهازك فقط.'))+act(txt('Receive · create code','استلام وإنشاء رمز'),'connectZ(true)','wide tint')+'<label>'+txt('Receiving device code','رمز جهاز الاستلام')+'<input id=peerCode autocomplete=off autocapitalize=none></label>'+act(txt('Connect to send','اتصال للإرسال'),'connectZ(false)','wide tint')+'<p id=peerState role=status></p><div id=confirmZ></div><hr>'+hint(txt('Or send your full diary with AirDrop or Files, then select it on the receiving device.','أو أرسل السجل عبر AirDrop أو الملفات ثم اختر النسخة على الجهاز المستلم.'))+act(txt('Share full diary','مشاركة السجل'),'sheet.close();backups();document.getElementById(&quot;exportAll&quot;).click()','wide tint')+act(txt('Receive a diary file','استلام ملف سجل'),'sheet.close();backups();document.getElementById(&quot;source&quot;).click()','wide tint'))
 const note=$('peerState')
 let peer,connection,timer
 function stop(){
   clearTimeout(timer)
   const prior=peer;peer=null;connection=null
   prior?.destroy()
   if(note.isConnected)$('confirmZ')?.replaceChildren()
 }
 sheet.addEventListener('close',stop,{once:true})
 const error=()=>{stop();note.textContent=txt('Connection failed. Retry or transfer a full backup via AirDrop.','تعذر الاتصال. حاول مجددًا أو انقل نسخة كاملة عبر AirDrop.')}
 window.connectZ=async receive=>{
  if(peer)return
  let code=receive?crypto.randomUUID().replaceAll('-','').slice(0,16):val('peerCode').toLowerCase().replace(/[ -]/g,'')
  if(!/^[0-9a-f]{16}$/.test(code)){note.textContent=txt('Enter the 16-character code.','أدخل الرمز المكوّن من ١٦ خانة.');return}
  note.textContent=txt('Connecting…','اتصال…')
  try{
   await loadZ('https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js','Peer')
   if(!note.isConnected||!sheet.open)return
   peer=new Peer(receive?'zest-'+code:crypto.randomUUID())
   peer.on('error',error);timer=setTimeout(error,receive?180000:25000)
   const match=crypto.getRandomValues(new Uint32Array(1))[0]%900000+100000
   peer.on('open',()=>{
    if(receive)note.textContent=code.match(/.{4}/g).join('-')
    else wire(peer.connect('zest-'+code,{reliable:true,serialization:'binary'}))
   })
   function wire(c){
    if(connection){c.close();return}
    connection=c;c.on('error',error)
    c.on('open',()=>{clearTimeout(timer)
     if(!receive){c.send({match});note.textContent=txt('Verify both screens show ','تأكد أن الجهازين يعرضان ')+match
      const btn=document.createElement('button');btn.className='primary';btn.textContent=txt('Codes match · send full diary','الرمزان متطابقان · إرسال السجل')
      btn.onclick=()=>{btn.disabled=true;c.send({raw:JSON.stringify(wrapBackup(data))});note.textContent=txt('Sending…','إرسال…')}
      $('confirmZ').append(btn)}
    })
    c.on('data',msg=>{
     if(receive&&Number.isInteger(msg?.match))note.textContent=txt('Verification number · ','رقم التحقق · ')+msg.match
     else if(receive&&typeof msg?.raw==='string'){
      try{parseBackup(msg.raw)}catch{return error()}
      c.send({ok:true});sheet.close();backups();previewRestore(msg.raw)
     }else if(!receive&&msg?.ok)note.textContent=txt('Delivered. Review on the other device.','تم الإرسال. راجع الجهاز الآخر.')
    })
   }
   if(receive)peer.on('connection',wire)
  }catch{error()}
 }
}
function offlineText(){if($('offlineStatus'))$('offlineStatus').textContent=localStorage.getItem('zest.cached')==='27'?txt('Offline diary ready · scanners and sync need internet.','السجل متاح بلا اتصال. المسح والمزامنة يحتاجان الإنترنت.'):txt('Connect once to cache the diary for offline use.','اتصل مرة لتجهيز السجل بلا إنترنت.')}
function bootPlus(){
 render()
 lockZ()
 setInterval(tick,1000)
 let left
 document.addEventListener('visibilitychange',()=>{if(document.hidden)left=Date.now();else if(left&&Date.now()-left>60000)lockZ()})
 if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{localStorage.setItem('zest.cached','27');offlineText()}).catch(()=>{})
}
