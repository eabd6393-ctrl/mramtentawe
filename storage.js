/* تخزين تجريبي على الجهاز الحالي فقط. لا يستخدم لحماية الإدارة أو لمشاركة البيانات بين الأجهزة. */
window.PlatformStore = (() => {
  const KEY = "computerEduPlatform_v1";
  const defaults = {
    stages: ["الصف الرابع الابتدائي","الصف الخامس الابتدائي","الصف السادس الابتدائي","الصف الأول الإعدادي","الصف الثاني الإعدادي","الصف الثالث الإعدادي","الصف الأول الثانوي","الصف الثاني الثانوي","الصف الثالث الثانوي","البكالوريا","الجامعات","المعاهد"].map((name,i)=>({id:"s"+i,name,description:"مسار تعليمي منظم يناسب هذه المرحلة.",visible:true})),
    courses: [
      ["أساسيات الحاسب الآلي","تعرف على مكونات الحاسب وطريقة عمله.","الصف الرابع الابتدائي","مبتدئ","⌘",6],
      ["تكنولوجيا المعلومات ICT","المعلومات والاتصالات والاستخدام الآمن للتكنولوجيا.","الصف الخامس الابتدائي","مبتدئ","◎",8],
      ["نظام التشغيل Windows","تعلم التعامل مع الملفات والنوافذ والإعدادات.","الصف السادس الابتدائي","مبتدئ","▣",7],
      ["Microsoft Word","أنشئ المستندات ونسقها باحتراف.","الصف الأول الإعدادي","مبتدئ","W",9],
      ["Microsoft Excel","الجداول والصيغ والرسوم البيانية.","الصف الثاني الإعدادي","متوسط","X",10],
      ["PowerPoint","صمم عروضاً تقديمية جذابة.","الصف الثالث الإعدادي","مبتدئ","P",7],
      ["الإنترنت والأمن السيبراني","تصفح آمن وحماية بياناتك الرقمية.","الصف الأول الثانوي","متوسط","⌁",8],
      ["مقدمة في البرمجة","فكر كمبرمج وحل المشكلات خطوة بخطوة.","الصف الثاني الثانوي","متوسط","</>",10],
      ["HTML وCSS","ابنِ صفحات ويب بتصميم متجاوب.","الصف الثالث الثانوي","متوسط","◇",12],
      ["JavaScript","أضف التفاعل والذكاء إلى صفحات الويب.","البكالوريا","متقدم","JS",12],
      ["قواعد البيانات","نظم البيانات وافهم أساسيات SQL.","الجامعات","متقدم","▤",9],
      ["مدخل إلى الذكاء الاصطناعي","اكتشف مفاهيم الذكاء الاصطناعي وتطبيقاته.","المعاهد","متوسط","✧",8]
    ].map((c,i)=>({id:"c"+i,title:c[0],description:c[1],stage:c[2],level:c[3],icon:c[4],lessons:c[5],teacher:"فريق المنصة",duration:"3 ساعات",published:true,createdAt:new Date().toISOString()})),
    resources:[{id:"r1",title:"ملخص أساسيات الحاسب",type:"PDF",category:"ملخصات"},{id:"r2",title:"تدريبات تطبيقية على Word",type:"DOCX",category:"أوراق عمل"},{id:"r3",title:"عرض تقديمي: الأمان الرقمي",type:"PPTX",category:"عروض"},{id:"r4",title:"قاموس مصطلحات الحاسب",type:"PDF",category:"مراجع"}],
    lessons:[], exams:[], questions:[], files:[], users:[], currentUser:null, progress:{}, results:[]
  };
  function read(){try{const raw=localStorage.getItem(KEY);if(!raw)return structuredClone(defaults);const d=JSON.parse(raw);return {...structuredClone(defaults),...d};}catch(e){return structuredClone(defaults)}}
  let data=read();
  function save(){localStorage.setItem(KEY,JSON.stringify(data));window.dispatchEvent(new CustomEvent("platform:updated"));}
  return {get:()=>data,save,reset(){data=structuredClone(defaults);save()},add(type,item){item.id=type[0]+Date.now();data[type].push(item);save();return item},update(type,id,patch){const i=data[type].findIndex(x=>x.id===id);if(i<0)return false;data[type][i]={...data[type][i],...patch};save();return true},remove(type,id){data[type]=data[type].filter(x=>x.id!==id);save()},setUser(user){data.currentUser=user;save()},logout(){data.currentUser=null;save()},register(user){if(data.users.some(u=>u.email===user.email))throw Error("هذا البريد مسجل بالفعل");data.users.push(user);data.currentUser={name:user.name,email:user.email,stage:user.stage};save()},login(email,password){const u=data.users.find(x=>x.email===email&&x.password===password);if(!u)throw Error("البريد الإلكتروني أو كلمة المرور غير صحيحة");data.currentUser={name:u.name,email:u.email,stage:u.stage};save();return data.currentUser},markLesson(id){data.progress[id]=true;save()},isComplete(id){return !!data.progress[id]},addResult(result){data.results.push(result);save()}};
})();