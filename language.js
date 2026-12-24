let arabic=false
try{arabic=localStorage.getItem('zest.lang')==='ar'}catch{}
function switchZestLanguage(){
 try{localStorage.setItem('zest.lang',arabic?'en':'ar');sessionStorage.setItem('zest.returnSettings','1');location.reload()}
 catch{alert('Enable storage to save your language. فعّل التخزين لحفظ اللغة.')}
}
const lex=new Map(`Settings|الإعدادات
Language|اللغة
Appearance|المظهر
Estimate from photo|تقدير السعرات من صورة
Backup|النسخ الاحتياطي
◎ Goal|◎ الهدف
Today|اليوم
Diary|اليوميات
Recipes|الوصفات
Weight|الوزن
Trends|المؤشرات
Calories remaining|السعرات المتبقية
Calories over goal|السعرات الزائدة
Food diary|سجل الطعام
Calories|السعرات
Protein|البروتين
Carbs|الكربوهيدرات
Fat|الدهون
Breakfast|الفطور
Lunch|الغداء
Dinner|العشاء
Snacks|الوجبات الخفيفة
＋ Log food|＋ تسجيل طعام
＋ Add calories|＋ إضافة سعرات
Saved on this device|محفوظ على هذا الجهاز
Calorie calculator|حاسبة السعرات
Daily goal|الهدف اليومي
Goal method|طريقة تحديد الهدف
Calculate|حساب
Manual|يدوي
Weight goal|الهدف من الوزن
Lose weight|خسارة الوزن
Maintain weight|تثبيت الوزن
Gain weight|زيادة الوزن
Loss (kg)|الخسارة (كغ)
Gain (kg)|الزيادة (كغ)
Duration|المدة
Unit|الوحدة
Weeks|أسابيع
Months|أشهر
Weight (kg)|الوزن (كغ)
Height (cm)|الطول (سم)
Age (years)|العمر (سنة)
Sex|الجنس
Female|أنثى
Male|ذكر
Select|اختر
Activity level|مستوى النشاط
Inactive|خامل
Low active|قليل النشاط
Active|نشيط
Very active|نشيط جدًا
Select typical activity|اختر مستوى نشاطك المعتاد
Include work, walking and workouts across a typical week.|احسب العمل والمشي والتمارين خلال أسبوع عادي.
Mostly seated with little extra movement.|معظم الوقت جلوس مع حركة محدودة.
Mostly seated with some regular walking or light exercise.|جلوس معظم الوقت مع مشي منتظم أو تمارين خفيفة.
Regular moderate exercise or a job with plenty of movement.|تمارين معتدلة بانتظام أو عمل يتطلب حركة كثيرة.
Strenuous training or heavy physical work most days.|تدريب شاق أو مجهود بدني كبير معظم الأيام.
Target weight is too low. Choose a smaller loss or speak to a dietitian.|الوزن المستهدف منخفض جدًا. قلّل مقدار الخسارة أو استشر اختصاصي تغذية.
Please ask a dietitian for an individual estimate.|استشر اختصاصي تغذية لتقدير احتياجك.
Try a longer timeframe. Minimum weeks for this amount|اختر مدة أطول. الحد الأدنى لعدد الأسابيع لهذا المقدار
Complete the fields to see your daily target.|أكمل البيانات لعرض هدفك اليومي.
Check the numbers and age (19+).|تحقق من القيم والعمر (١٩ سنة فأكثر).
Estimated target · kcal/day|الهدف التقديري · سعرة يوميًا
Maintenance|سعرات الثبات
Deficit|العجز
Surplus|الفائض
Saved plan|الخطة المحفوظة
Goal weight|الوزن المستهدف
kg/week|كغ أسبوعيًا
kcal|سعرة
kg|كغ
cm|سم
g|غ
serving|حصة
piece|قطعة
ml|مل
For adults 19+ outside pregnancy and breastfeeding. Uses|للبالغين من عمر ١٩ سنة، باستثناء الحمل والرضاعة. يعتمد الحساب على
Health Canada energy equations|معادلات وزارة الصحة الكندية
. Weight change uses a rough 7,700 kcal/kg estimate. Review your progress regularly. Only the target and plan summary are saved.|. يعتمد تغير الوزن على تقدير تقريبي قدره ٧٧٠٠ سعرة لكل كيلوغرام. راجع تقدمك بانتظام. يُحفظ الهدف وملخص الخطة فقط.
Changes apply to every diary day.|يسري الهدف على جميع أيام السجل.
Save goal|حفظ الهدف
Calories per day|السعرات اليومية
Add calories|إضافة سعرات
Meal|الوجبة
Calories (kcal)|السعرات الحرارية
Description (optional)|الوصف (اختياري)
e.g. Afternoon coffee|مثال القهوة
e.g. 350|مثل ٣٥٠
Quick calories|سعرات سريعة
Log food|تسجيل طعام
Food or meal|الطعام أو الوجبة
e.g. Chicken and rice|مثل الدجاج والأرز
Total for this serving|مجموع هذه الحصة
Optional|اختياري
Search foods & recipes|البحث في الأطعمة والوصفات
Add to diary|إضافة إلى السجل
Edit food|تعديل الطعام
Save changes|حفظ التغييرات
Delete entry|حذف التسجيل
Confirm deletion|تأكيد الحذف
— Missing macros · * Partial total|— قيم غذائية غير مسجّلة · * مجموع جزئي
Choose date|اختر التاريخ
View diary|عرض السجل
View diary ›|عرض السجل ‹
Close|إغلاق
Previous week|الأسبوع السابق
Next week|الأسبوع التالي
Previous period|الفترة السابقة
Next period|الفترة التالية
My recipes|وصفاتي
＋ New recipe|＋ وصفة جديدة
My ingredients · Add or edit|مكوّناتي · إضافة أو تعديل
Search my recipes|البحث في وصفاتي
No matches. Try another name.|لا توجد نتائج. جرّب اسمًا آخر.
Create your first recipe by weighing each ingredient in grams.|أنشئ وصفتك الأولى بوزن كل مكوّن بالغرام.
New recipe|وصفة جديدة
Edit recipe|تعديل الوصفة
Name|الاسم
Servings in batch|عدد الحصص
＋ Add ingredient|＋ إضافة مكوّن
Finished batch weight in grams (optional)|وزن الطبخة بعد الطهي بالغرام (اختياري)
Weigh after cooking, without the pot|الوزن بعد الطهي من دون القدر
Save recipe|حفظ الوصفة
Whole batch|الوصفة كاملة
Per serving|لكل حصة
Per 100 g cooked|لكل ١٠٠ غ بعد الطهي
Add at least one ingredient.|أضف مكوّنًا واحدًا على الأقل.
My ingredients|مكوّناتي
Add ingredient|إضافة مكوّن
Choose food|اختر طعامًا
Search my ingredients|البحث في مكوّناتي
＋ New ingredient|＋ مكوّن جديد
New ingredient|مكوّن جديد
Edit ingredient|تعديل المكوّن
Check halal sourcing|تحقق من أن المصدر حلال
Use halal-sourced meat and check packaged ingredients. Estimates per label or 100 g. Trace values rounded to 0.|اختر لحومًا حلالًا وتحقق من مكونات المنتجات المعبأة. القيم تقديرية حسب الملصق أو لكل ١٠٠ غ. تُقرّب الكميات الضئيلة إلى صفر.
No match. Add the nutrition from your label above.|لا توجد نتائج. أضف القيم الغذائية من الملصق.
Show more|عرض المزيد
Label weight (g)|الوزن على الملصق (غ)
Calories for this weight|السعرات لهذا الوزن
Enter the values for the weight on the label. Check halal sourcing before saving.|أدخل القيم للوزن المذكور على الملصق وتحقق من أن المصدر حلال.
Save ingredient|حفظ المكوّن
Delete ingredient|حذف المكوّن
Delete recipe|حذف الوصفة
Back|رجوع
Edit|تعديل
Ingredient weight|وزن المكوّن
Weight on your scale (g)|الوزن على الميزان (غ)
Add to recipe|إضافة إلى الوصفة
Enter the measured weight in grams.|أدخل الوزن بالغرام.
Log serving|تسجيل حصة
Log by|وحدة القياس
Quantity|الكمية
Close picker|إغلاق البحث
Enter a name.|أدخل الاسم.
Enter an ingredient name.|أدخل اسم المكوّن.
Enter a food name.|أدخل اسم الطعام.
This name matches an excluded ingredient.|الاسم يطابق مكوّنًا مستبعدًا.
Height|الطول
Height applies to all weigh-ins. Changing it recalculates past BMI values.|تغيير الطول يعيد حساب مؤشر كتلة الجسم لجميع القياسات.
Save height|حفظ الطول
Set height|تحديد الطول
Latest weight|آخر وزن
BMI|مؤشر كتلة الجسم
No weigh-ins yet|لا توجد قياسات بعد
No weigh-ins this period.|لا توجد قياسات في هذه الفترة.
Go to Weight|انتقل إلى الوزن
Set your height to see BMI|أدخل طولك لعرض مؤشر كتلة الجسم
Zest uses your height for every saved weight.|يُستخدم طولك لجميع قياسات الوزن المحفوظة.
Latest|الأحدث
Average|المتوسط
Change|التغير
Weight history ›|سجل الوزن ‹
Weigh-in|تسجيل الوزن
Date|التاريخ
Body weight (kg)|وزن الجسم (كغ)
Save weight|حفظ الوزن
Delete weigh-in|حذف القياس
Saving updates this date’s existing weight.|سيحدّث الحفظ وزن هذا اليوم.
One measurement per day. Select any past date to backfill.|قياس واحد يوميًا. يمكنك اختيار يوم سابق.
＋ Log weight|＋ تسجيل الوزن
Week|أسبوع
Month|شهر
Weigh-ins|القياسات
All weigh-ins|كل القياسات
Current period|الفترة الحالية
Change compares the first and last weigh-ins in the selected period. Tap an entry to edit.|التغير هو الفرق بين أول وآخر قياس في الفترة المحددة. اضغط على قياس لتعديله.
Only recorded weigh-ins count. Change compares the first and last measurements in this period.|يُحسب الفرق بين أول وآخر قياس مسجّل في هذه الفترة.
Total kcal|مجموع السعرات
Avg / logged day|متوسط اليوم المسجل
Logged|أيام التسجيل
● Within goal|● ضمن الهدف
● Above goal|● فوق الهدف
– Unlogged|– غير مسجّل
Tap a day to inspect it. Only logged days count towards the average, including partially logged days.|اضغط على يوم لعرضه. يشمل المتوسط الأيام المسجلة فقط حتى لو كانت غير مكتملة.
App colour|لون التطبيق
Reset|إعادة ضبط
Custom colour|لون مخصص
Save colour|حفظ اللون
Cancel|إلغاء
Lime|ليموني
Mint|نعناعي
Ocean|بحري
Blue|أزرق
Violet|بنفسجي
Rose|وردي
Coral|مرجاني
Honey|عسلي
Applies to the background, buttons and charts.|ينطبق على الخلفية والأزرار والرسوم البيانية.
A lighter accent keeps text readable on dark surfaces.|تُستخدم درجة أفتح لسهولة القراءة على الخلفيات الداكنة.
Backup & restore|النسخ الاحتياطي والاستعادة
Save full backup|حفظ نسخة احتياطية كاملة
On iPhone choose Save to Files, then iCloud Drive. Keep the JSON file private. Save a new copy after changes.|على آيفون اختر حفظ في الملفات ثم iCloud Drive. احتفظ بملف JSON بسرية واحفظ نسخة جديدة بعد التعديلات.
Download JSON directly|تنزيل JSON مباشرة
Export diary as CSV|تصدير السجل بصيغة CSV
Export weight & BMI as CSV|تصدير الوزن ومؤشر الكتلة بصيغة CSV
CSV is for spreadsheets. Only the full JSON file can restore Zest.|ملف CSV للجداول. لاستعادة البيانات استخدم ملف JSON الكامل فقط.
Restore your data|استعادة بياناتك
Preview a backup before replacing this diary.|راجع النسخة قبل استبدال السجل.
Choose backup file|اختيار ملف النسخة الاحتياطية
Review pre-restore copy|مراجعة النسخة السابقة
Backups are manual. Clearing website data also removes the pre-restore copy.|النسخ يدوي. مسح بيانات الموقع يحذف النسخة السابقة أيضًا.
Review backup|مراجعة النسخة
On this device|على هذا الجهاز
Replace diary and restore|استبدال السجل والاستعادة
Restoring replaces all current entries, recipes, ingredients, weigh-ins, height and the goal as shown above. Zest will keep one local copy of your current diary for undo.|ستحل النسخة محل السجل والوصفات والمكونات والوزن والطول والهدف. سيحتفظ التطبيق بنسخة محلية للتراجع.
This older backup has no weight data. Your weigh-ins will be kept. Other data follows the preview above. Zest will keep one local copy of your current diary for undo.|لا تتضمن النسخة القديمة بيانات الوزن. ستبقى قياسات الوزن وتُستبدل بقية البيانات مع حفظ نسخة للتراجع.
Backup restored. You can review the pre-restore copy below.|تمت الاستعادة. يمكنك مراجعة النسخة السابقة أدناه.
Invalid or unsupported backup. Your diary is unchanged.|النسخة غير صالحة أو غير مدعومة. لم يتغير السجل.
Cannot read this backup. Choose a full Zest JSON backup. Your diary is unchanged.|تعذرت القراءة. اختر نسخة JSON كاملة. لم يتغير السجل.
Export cancelled.|تم إلغاء التصدير.
Storage unavailable. Changes could not be saved.|تعذر حفظ التغييرات. تحقق من مساحة التخزين.`.split('\n').map(row=>row.split('|')))
function tr(s){return arabic?(lex.get(s)||s):s}
const foodWords=Object.entries({'صدر':'breast','صدور':'breast','دجاج':'chicken','لحم':'meat','بقر':'beef','بقري':'beef','غنم':'lamb','ضأن':'lamb','سلمون':'salmon','سمك':'fish','روبيان':'shrimp','جمبري':'shrimp','تونة':'tuna','سردين':'sardine','بيض':'egg','بيضة':'egg','بطاطس':'potato','بطاطا':'potato','حلوة':'sweet','أرز':'rice','ارز':'rice','رز':'rice','بسمتي':'rice','شوفان':'oat','خبز':'bread','مكرونة':'pasta','معكرونة':'pasta','دقيق':'flour','طحين':'flour','حمص':'chickpea','عدس':'lentil','فاصوليا':'beans','حليب':'milk','لبن':'yogurt','زبادي':'yogurt','جبن':'cheese','كريمة':'cream','زبدة':'butter','زيت':'oil','زيتون':'olive','عسل':'honey','سكر':'sugar','ملح':'salt','تمر':'date','تفاح':'apple','موز':'banana','برتقال':'orange','ليمون':'lemon','فراولة':'strawberr','عنب':'grape','مانجو':'mango','خيار':'cucumber','طماطم':'tomato','جزر':'carrot','بصل':'onion','ثوم':'garlic','خس':'lettuce','سبانخ':'spinach','فلفل':'pepper','ماء':'water','قهوة':'coffee','شاي':'tea','لوز':'almond','فستق':'pistachio','كاجو':'cashew','شيا':'chia','مطبوخ':'cooked','نيء':'raw','نيئ':'raw','جاف':'dry','أبيض':'white','بني':'brown','مفروم':'ground'})
const findFood=matching
matching=function(arr,s){
 const q=s.replace(/لحم (?:البقر|بقري|بقر)/g,'beef').replace(/لحم (?:الغنم|غنم)/g,'lamb').trim().split(/\s+/).map(w=>foodWords.find(([a])=>a===w||'ال'+a===w)?.[1]||w).join(' ')
 const first=findFood(arr,s)
 return q===s.trim()?first:[...new Set([...first,...findFood(arr,q)])]
}
if(arabic){
 document.documentElement.lang='ar'
 document.documentElement.dir='rtl'
 document.title='Zest · سجل السعرات'
 $('language').textContent='English'
 const months='يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر'.split(' ')
 'January February March April May June July August September October November December'.split(' ').forEach((m,i)=>{lex.set(m,months[i]);lex.set(m.slice(0,3),months[i])})
 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ').forEach((d,i)=>{let a='الأحد الاثنين الثلاثاء الأربعاء الخميس الجمعة السبت'.split(' ')[i];lex.set(d,a);lex.set(d.slice(0,3),a)})
 function translate(s){
  const t=s.trim().replace(/\s+/g,' ')
  if(!/[A-Za-z]/.test(t))return s
  if(lex.has(t))return s.replace(s.trim(),tr(t))
  if(/^Search [\d,]+ ingredients$/.test(t))return 'ابحث بالعربية أو الإنجليزية'
  if(/^◎\s*Goal$/.test(t))return '◎ الهدف'
  if(/^Add (Breakfast|Lunch|Dinner|Snacks)$/.test(t))return 'إضافة إلى '+tr(t.slice(4))
  return s.replace(/Current goal/g,'الهدف الحالي').replace(/Daily goal of/g,'الهدف اليومي').replace(/Height ·/g,'الطول ·').replace(/Goal (?=\d)/g,'الهدف ').replace(/Backup from/g,'نسخة بتاريخ').replace(/Add to diary/g,'إضافة إلى السجل').replace(/Ingredients before cooking/g,'المكوّنات قبل الطهي').replace(/\b(Protein|Carbs|Fat|BMI|Sun\w*|Mon(?:day)?|Tue\w*|Wed\w*|Thu\w*|Fri\w*|Sat\w*|Jan\w*|Feb\w*|Mar\w*|Apr\w*|May|Jun\w*|Jul\w*|Aug\w*|Sep\w*|Oct\w*|Nov\w*|Dec\w*)\b/g,tr).replace(/\bP (?=\d)/g,'بروتين ').replace(/\bC (?=\d)/g,'كربوهيدرات ').replace(/\bF (?=\d)/g,'دهون ').replace(/Fibre /g,'ألياف ').replace(/\b(kcal|kg|cm|g|serving|piece|ml)\b/g,tr).replace(/سعرة\/day/g,'سعرة يوميًا').replace(/ of /g,' من ').replace(/ per /g,' لكل ').replace(/\bitems?\b/g,'عنصر').replace(/matches$/,'نتيجة').replace(/weigh-ins?/g,'قياس').replace(/diary entries/g,'تسجيل').replace(/custom ingredients/g,'مكوّن مخصص').replace(/recipes/g,'وصفة')
 }
 function localise(node){
  if(node.nodeType===3){
   const el=node.parentElement
   if(!el||el.closest('script,style,textarea,.zplus,#mealPhoto,#language,.entry .grow,.part .grow,#shortcuts')||el.matches('h3:not(#backupDialog h3)'))return
   if(el.matches('.item button.grow')){
    const original=node.data.trim()
    if(!basics.some(f=>f.name===original))return
    const words=[...new Map(foodWords.filter(([,en])=>original.toLowerCase().split(/[^a-z]+/).some(w=>w===en||w===en+'s'||w===en+'es')).map(([a,en])=>[en,a])).values()]
    if(words.length)node.data=words.slice(0,3).join(' · ')+' — '+original
    return
   }
   if(el.tagName==='OPTION'&&!el.hasAttribute('value'))el.value=el.textContent
   const label=translate(node.data)
   if(label!==node.data)node.data=label
  }else if(node.nodeType===1){
   if(node.matches('script,style'))return
   for(const key of ['placeholder','aria-label','title'])if(node.hasAttribute(key))node.setAttribute(key,translate(node.getAttribute(key)))
   for(const child of node.childNodes)localise(child)
  }
 }
 localise(document.body)
 new MutationObserver(list=>{for(const m of list)for(const node of m.addedNodes)if(node.isConnected)localise(node)}).observe(document.body,{subtree:true,childList:true})
}

try{if(sessionStorage.getItem('zest.returnSettings')){sessionStorage.removeItem('zest.returnSettings');page=4}}catch{}
