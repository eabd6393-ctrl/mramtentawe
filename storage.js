/* تخزين تجريبي على الجهاز الحالي فقط. لا يستخدم لحماية الإدارة أو لمشاركة البيانات بين الأجهزة. */
window.PlatformStore = (() => {
  const KEY = "computerEduPlatform_v2";
  const defaults = {
    stages: ["الصف الرابع الابتدائي","الصف الخامس الابتدائي","الصف السادس الابتدائي","الصف الأول الإعدادي","الصف الثاني الإعدادي","الصف الثالث الإعدادي","الصف الأول الثانوي","الصف الثاني الثانوي","الصف الثالث الثانوي","البكالوريا","الجامعات","المعاهد"].map((name,i)=>({id:"s"+i,name,description:"مسار تعليمي منظم يناسب هذه المرحلة.",visible:true})),
    courses: [],
    resources:[],
    lessons:[], exams:[], questions:[], files:[], users:[], currentUser:null, progress:{}, results:[]
  };
  function read(){try{const raw=localStorage.getItem(KEY);if(!raw)return structuredClone(defaults);const d=JSON.parse(raw);return {...structuredClone(defaults),...d};}catch(e){return structuredClone(defaults)}}
  let data=read();
  function save(){localStorage.setItem(KEY,JSON.stringify(data));window.dispatchEvent(new CustomEvent("platform:updated"));}
  return {get:()=>data,save,reset(){data=structuredClone(defaults);save()},add(type,item){item.id=type[0]+Date.now();data[type].push(item);save();return item},update(type,id,patch){const i=data[type].findIndex(x=>x.id===id);if(i<0)return false;data[type][i]={...data[type][i],...patch};save();return true},remove(type,id){data[type]=data[type].filter(x=>x.id!==id);save()},setUser(user){data.currentUser=user;save()},logout(){data.currentUser=null;save()},register(user){if(data.users.some(u=>u.email===user.email))throw Error("هذا البريد مسجل بالفعل");data.users.push(user);data.currentUser={name:user.name,email:user.email,stage:user.stage,studentPhone:user.studentPhone||"",guardianPhone:user.guardianPhone||""};save()},login(email,password){const u=data.users.find(x=>x.email===email&&x.password===password);if(!u)throw Error("البريد الإلكتروني أو كلمة المرور غير صحيحة");data.currentUser={name:u.name,email:u.email,stage:u.stage,studentPhone:u.studentPhone||"",guardianPhone:u.guardianPhone||""};save();return data.currentUser},markLesson(id){data.progress[id]=true;save()},isComplete(id){return !!data.progress[id]},addResult(result){data.results.push(result);save()}};
})();
