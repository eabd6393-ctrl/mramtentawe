(() => {
 const $=s=>document.querySelector(s);
 const root=document.querySelector("#adminContent"),toastEl=document.querySelector("#adminToast"),store=PlatformStore;
 const labels={overview:"نظرة عامة",stages:"المراحل الدراسية",courses:"الكورسات",lessons:"الدروس",files:"الملفات التعليمية",exams:"الاختبارات"};
 let current="overview";
 const toast=m=>{toastEl.textContent=m;toastEl.classList.add("show");setTimeout(()=>toastEl.classList.remove("show"),2600)};
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-view]").forEach(x=>x.classList.remove("active"));b.classList.add("active");render(b.dataset.view)});
 function render(view){if(window.AdminGate&&!AdminGate.isUnlocked())return;current=view;document.querySelector("#viewName").textContent=labels[view];document.querySelector("#pageTitle").textContent=view==="overview"?"مرحباً بك في لوحة الإدارة":"إدارة "+labels[view];const d=store.get();
 if(view==="overview"){root.innerHTML=`<div class="metrics">${[["المراحل",d.stages.length],["الكورسات",d.courses.length],["الدروس",d.lessons.length],["الملفات",d.files.length]].map(x=>`<div class="metric"><small>${x[0]}</small><strong>${x[1]}</strong></div>`).join("")}</div><div class="panel"><div class="panel-head"><h2>آخر الكورسات المضافة</h2><span class="muted">بيانات هذا المتصفح</span></div>${table(d.courses.slice(-6).reverse(),["title","stage","level"],"courses")}</div><div class="panel"><h2>اختصارات الإدارة</h2><p class="muted">أضف المراحل والكورسات والدروس والملفات من الأقسام المخصصة. ستظهر المراحل والكورسات المنشورة في الصفحة الرئيسية على هذا الجهاز.</p><button class="admin-btn" data-go="courses">إضافة كورس جديد</button></div>`}
 if(view==="stages"){root.innerHTML=`<div class="panel"><div class="panel-head"><h2>قائمة المراحل</h2><button class="admin-btn" id="addStage">+ إضافة مرحلة</button></div>${table(d.stages,["name","description"],"stages")}</div><div id="formHost"></div>`;$("#addStage").onclick=()=>form("stages",[["name","اسم المرحلة"],["description","وصف المرحلة"]])}
 if(view==="courses"){root.innerHTML=`<div class="panel"><div class="panel-head"><h2>الكورسات التعليمية</h2><button class="admin-btn" id="addCourse">+ إضافة كورس</button></div>${table(d.courses,["title","stage","level"],"courses")}</div><div id="formHost"></div>`;$("#addCourse").onclick=()=>form("courses",[["title","اسم الكورس"],["stage","المرحلة","select"],["description","الوصف","textarea"],["teacher","اسم المدرس"],["duration","المدة"],["lessons","عدد الدروس"],["level","المستوى"]])}
 if(view==="lessons"){root.innerHTML=`<div class="panel"><div class="panel-head"><h2>الدروس</h2><button class="admin-btn" id="addLesson">+ إضافة درس</button></div>${table(d.lessons,["title","course","unit"],"lessons")}</div><div id="formHost"></div>`;$("#addLesson").onclick=()=>form("lessons",[["title","عنوان الدرس"],["course","الكورس","selectCourse"],["unit","رقم الوحدة"],["description","وصف الدرس","textarea"],["video","رابط الفيديو"],["summary","ملخص الدرس","textarea"]])}
 if(view==="files"){root.innerHTML=`<div class="panel"><div class="panel-head"><h2>رفع ملفات تعليمية إلى هذا المتصفح</h2></div><div class="drop-zone" id="dropZone"><b>اسحب الملفات إلى هنا أو اخترها</b><p>PDF, DOCX, PPTX, JPG, PNG, WEBP, MP4, MP3, ZIP وغيرها. تخزن الملفات محلياً على هذا الجهاز فقط.</p><input type="file" id="filePicker" multiple></div><div class="file-list">${d.files.map(f=>`<div class="file-line"><span>${esc(f.name)} · ${formatSize(f.size)}</span><button class="admin-btn red" data-delete-file="${f.id}">حذف</button></div>`).join("")||'<div class="empty-state">لم ترفع ملفات بعد.</div>'}</div></div>`;const picker=$("#filePicker");picker.onchange=()=>[...picker.files].forEach(addFile);const dz=$("#dropZone");dz.ondragover=e=>{e.preventDefault();dz.style.borderColor="#0d9488"};dz.ondrop=e=>{e.preventDefault();[...e.dataTransfer.files].forEach(addFile)}}
 if(view==="exams"){root.innerHTML=`<div class="panel"><div class="panel-head"><h2>اختبارات المنصة</h2><button class="admin-btn" id="addExam">+ إنشاء اختبار</button></div>${d.exams.length?`<table class="data-table"><thead><tr><th>الاسم</th><th>المرحلة</th><th>المدة</th><th>عدد الأسئلة</th><th>إجراءات</th></tr></thead><tbody>${d.exams.map(x=>`<tr><td>${esc(x.title)}</td><td>${esc(x.stage||"—")}</td><td>${esc(x.duration||"—")}</td><td>${(x.questions||[]).length}</td><td><div class="row-actions"><button data-edit-exam="${x.id}">تعديل الأسئلة</button><button data-remove="exams:${x.id}">حذف</button></div></td></tr>`).join("")}</tbody></table>`:'<div class="empty-state">لا توجد اختبارات بعد. أنشئ أول اختبار وأضف أسئلته.</div>'}</div><div id="formHost"></div>`;$("#addExam").onclick=()=>examForm(null)}
 }
 function table(items,fields,type){if(!items.length)return '<div class="empty-state">لا توجد بيانات بعد.</div>';return `<table class="data-table"><thead><tr>${fields.map(f=>`<th>${({title:"الاسم",name:"المرحلة",description:"الوصف",stage:"المرحلة",level:"المستوى",unit:"الوحدة",course:"الكورس",duration:"المدة"})[f]||f}</th>`).join("")}<th>إجراءات</th></tr></thead><tbody>${items.map(x=>`<tr>${fields.map(f=>`<td>${esc(x[f])}</td>`).join("")}<td><div class="row-actions"><button data-edit="${type}:${x.id}">تعديل</button><button class="delete" data-remove="${type}:${x.id}">حذف</button></div></td></tr>`).join("")}</tbody></table>`}
 function form(type,fields,item){const host=$("#formHost");host.innerHTML=`<div class="panel"><div class="panel-head"><h2>${item?"تعديل":"إضافة"} ${labels[current]}</h2></div><form class="admin-form" id="itemForm">${fields.map(([key,label,kind])=>`<label class="${kind==="textarea"?"full":""}">${label}${kind==="textarea"?`<textarea name="${key}">${esc(item?.[key]||"")}</textarea>`:kind==="select"?`<select name="${key}">${store.get().stages.map(s=>`<option ${item?.[key]===s.name?"selected":""}>${esc(s.name)}</option>`).join("")}</select>`:kind==="selectCourse"?`<select name="${key}">${store.get().courses.map(c=>`<option ${item?.[key]===c.title?"selected":""}>${esc(c.title)}</option>`).join("")}</select>`:`<input name="${key}" ${key==="lessons"||key==="unit"||key==="duration"?"type=number":""} value="${esc(item?.[key]||"")}" ${key==="title"||key==="name"?"required":""}>`}</label>`).join("")}<div class="full"><button class="admin-btn" type="submit">حفظ البيانات</button> <button class="admin-btn light" type="button" id="cancelForm">إلغاء</button></div></form></div>`;$("#cancelForm").onclick=()=>host.innerHTML="";$("#itemForm").onsubmit=e=>{e.preventDefault();const obj=Object.fromEntries(new FormData(e.currentTarget).entries());if(obj.lessons)obj.lessons=+obj.lessons;if(item)store.update(type,item.id,obj);else{obj.published=true;store.add(type,obj)}toast("تم حفظ البيانات محلياً");render(current)}}

 function examForm(exam){
  const host=$("#formHost");const isEdit=!!exam;
  let questions=(exam?.questions||[]).map(q=>({type:q.type||"mcq",text:q.text||"",options:Array.isArray(q.options)?[...q.options]:[],correct:(q.correct!==undefined?q.correct:0)}));
  let draft={title:exam?.title||"",stage:exam?.stage||"",duration:exam?.duration||"",description:exam?.description||""};
  if(!questions.length)questions=[{type:"mcq",text:"",options:["","","",""],correct:0}];
  const stages=store.get().stages;
  function qCard(q,i){
   const letters=["أ","ب","ج","د","هـ","و"];
   const opts=q.type==="tf"?["صح","خطأ"]:q.options;
   return `<div class="panel q-card" data-qindex="${i}">
    <div class="panel-head"><h2>السؤال ${i+1}</h2><button type="button" class="admin-btn red" data-remove-q="${i}">حذف السؤال</button></div>
    <div class="admin-form">
     <label>نوع السؤال<select data-qtype="${i}"><option value="mcq" ${q.type==="mcq"?"selected":""}>اختيار من متعدد</option><option value="tf" ${q.type==="tf"?"selected":""}>صح / خطأ</option></select></label>
     <label class="full">نص السؤال<textarea data-qtext="${i}" placeholder="اكتب نص السؤال هنا...">${esc(q.text)}</textarea></label>
    </div>
    <div class="q-options">${opts.map((op,oi)=>`
     <div class="q-option-row">
      <label class="q-correct"><input type="radio" name="correct_${i}" value="${oi}" ${q.correct===oi?"checked":""}> الإجابة الصحيحة</label>
      ${q.type==="tf"
        ? `<input type="text" value="${esc(op)}" readonly>`
        : `<input type="text" data-qoption="${i}:${oi}" value="${esc(op)}" placeholder="نص الاختيار ${letters[oi]||oi+1}">`}
      ${q.type!=="tf"?`<button type="button" class="admin-btn light" data-remove-opt="${i}:${oi}">حذف</button>`:""}
     </div>`).join("")}
    </div>
    ${q.type!=="tf"?`<button type="button" class="admin-btn light" data-add-opt="${i}">+ إضافة اختيار</button>`:""}
   </div>`;
  }
  function draw(){
   host.innerHTML=`<form id="examFormEl">
    <div class="panel"><div class="panel-head"><h2>${isEdit?"تعديل":"إنشاء"} اختبار</h2></div>
     <div class="admin-form">
      <label>اسم الاختبار<input name="title" required value="${esc(draft.title)}" placeholder="مثال: اختبار أساسيات الحاسب"></label>
      <label>المرحلة الدراسية<select name="stage">${stages.map(s=>`<option ${draft.stage===s.name?"selected":""}>${esc(s.name)}</option>`).join("")}</select></label>
      <label>المدة بالدقائق<input name="duration" type="number" min="0" value="${esc(draft.duration)}"></label>
      <label>وصف الاختبار<input name="description" value="${esc(draft.description)}"></label>
     </div>
    </div>
    <div id="qList">${questions.map((q,i)=>qCard(q,i)).join("")}</div>
    <div class="panel"><div class="panel-head"><h2>إضافة سؤال جديد</h2><span class="muted">حدّد نوع السؤال ثم الإجابة الصحيحة</span></div>
     <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button type="button" class="admin-btn" id="addMcqQ">+ سؤال اختيار من متعدد</button>
      <button type="button" class="admin-btn" id="addTfQ">+ سؤال صح / خطأ</button>
     </div>
     <div style="margin-top:16px;display:flex;gap:8px;flex-wrap:wrap">
      <button type="submit" class="admin-btn">حفظ الاختبار</button>
      <button type="button" class="admin-btn light" id="cancelExamForm">إلغاء</button>
     </div>
    </div>
   </form>`;
   $("#cancelExamForm").onclick=()=>host.innerHTML="";
   $("#addMcqQ").onclick=()=>{collect();questions.push({type:"mcq",text:"",options:["","","",""],correct:0});draw()};
   $("#addTfQ").onclick=()=>{collect();questions.push({type:"tf",text:"",options:["صح","خطأ"],correct:0});draw()};
   host.querySelectorAll("[data-qtype]").forEach(sel=>sel.onchange=()=>{const i=+sel.dataset.qtype;collect();questions[i].type=sel.value;questions[i].options=sel.value==="tf"?["صح","خطأ"]:["","","",""];questions[i].correct=0;draw()});
   host.querySelectorAll("[data-remove-q]").forEach(b=>b.onclick=()=>{collect();if(questions.length<=1){toast("يجب أن يحتوي الاختبار على سؤال واحد على الأقل");return}questions.splice(+b.dataset.removeQ,1);draw()});
   host.querySelectorAll("[data-add-opt]").forEach(b=>b.onclick=()=>{collect();questions[+b.dataset.addOpt].options.push("");draw()});
   host.querySelectorAll("[data-remove-opt]").forEach(b=>b.onclick=()=>{const [qi,oi]=b.dataset.removeOpt.split(":").map(Number);collect();const q=questions[qi];if(q.options.length<=2){toast("يجب أن يحتوي السؤال على اختيارين على الأقل");return}q.options.splice(oi,1);if(q.correct>=q.options.length)q.correct=q.options.length-1;if(q.correct===oi)q.correct=0;draw()});
   $("#examFormEl").onsubmit=e=>{
    e.preventDefault();collect();
    for(let i=0;i<questions.length;i++){const q=questions[i];if(!q.text.trim()){toast("اكتب نص السؤال رقم "+(i+1));return}if(q.type==="mcq"&&q.options.some(o=>!String(o).trim())){toast("اكتب كل اختيارات السؤال رقم "+(i+1));return}if(q.correct<0||q.correct>=q.options.length){toast("حدّد الإجابة الصحيحة للسؤال رقم "+(i+1));return}}
    const fd=new FormData(e.currentTarget);
    const obj={title:fd.get("title").trim(),stage:fd.get("stage"),duration:fd.get("duration"),description:fd.get("description"),questions:questions.map(q=>({type:q.type,text:q.text.trim(),options:q.options.map(o=>String(o).trim()),correct:q.correct}))};
    if(isEdit)store.update("exams",exam.id,obj);else{obj.published=true;store.add("exams",obj)}
    toast("تم حفظ الاختبار محلياً");render("exams");
   };
  }
  function collect(){
   const tf=host.querySelector("#examFormEl");if(tf){const fd=new FormData(tf);draft={title:fd.get("title")||"",stage:fd.get("stage")||"",duration:fd.get("duration")||"",description:fd.get("description")||""}}
   host.querySelectorAll("[data-qtext]").forEach(t=>{questions[+t.dataset.qtext].text=t.value});
   host.querySelectorAll("[data-qoption]").forEach(inp=>{const [qi,oi]=inp.dataset.qoption.split(":").map(Number);questions[qi].options[oi]=inp.value});
   host.querySelectorAll('input[type="radio"][name^="correct_"]').forEach(r=>{if(r.checked)questions[+r.name.split("_")[1]].correct=+r.value});
  }
  draw();
 }
 function addFile(file){const reader=new FileReader();reader.onload=()=>{const d=store.get();d.files.push({id:"f"+Date.now()+Math.random(),name:file.name,size:file.size,type:file.type,data:reader.result});try{store.save();toast("تم حفظ الملف على هذا الجهاز");render("files")}catch(e){d.files.pop();toast("تعذر الحفظ: الملف أكبر من المساحة المتاحة في المتصفح")}};reader.readAsDataURL(file)}
 function formatSize(n){return n<1024? n+" B":n<1048576?(n/1024).toFixed(1)+" KB":(n/1048576).toFixed(1)+" MB"}
 root.addEventListener("click",e=>{const rm=e.target.closest("[data-remove]");if(rm){const [t,id]=rm.dataset.remove.split(":");if(confirm("هل تريد حذف هذا العنصر؟")){store.remove(t,id);toast("تم الحذف");render(current)}}const ed=e.target.closest("[data-edit]");if(ed){const [t,id]=ed.dataset.edit.split(":");const item=store.get()[t].find(x=>x.id===id);const defs={stages:[["name","اسم المرحلة"],["description","وصف المرحلة"]],courses:[["title","اسم الكورس"],["stage","المرحلة","select"],["description","الوصف","textarea"],["teacher","اسم المدرس"],["duration","المدة"],["lessons","عدد الدروس"],["level","المستوى"]],lessons:[["title","عنوان الدرس"],["course","الكورس","selectCourse"],["unit","رقم الوحدة"],["description","وصف الدرس","textarea"],["video","رابط الفيديو"],["summary","ملخص الدرس","textarea"]],exams:[["title","اسم الاختبار"],["stage","المرحلة","select"],["duration","المدة"],["description","الوصف","textarea"]]};form(t,defs[t],item)}const del=e.target.closest("[data-delete-file]");if(del){store.remove("files",del.dataset.deleteFile);render("files")}const edEx=e.target.closest("[data-edit-exam]");if(edEx){const item=store.get().exams.find(x=>x.id===edEx.dataset.editExam);if(item)examForm(item)}const go=e.target.closest("[data-go]");if(go){document.querySelector('[data-view="courses"]').click()}});
 if(window.AdminGate){AdminGate.init(()=>render("overview"))}else{render("overview")} // فتح بعد إدخال كلمة سر الإدارة
})();