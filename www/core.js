(function(x){
const bad=m=>{throw Error(m||'دسترسی ندارید')};
const init=()=>({seq:10,users:[{id:1,u:'مدیر',p:'1234',admin:true,secs:[]}],secs:[{id:2,n:'فروش'}],rooms:[],msgs:[],tasks:[],sessions:{}});
const can=(me,s)=>me.admin||me.secs.includes(s);
const sees=(me,t)=>can(me,t.sec)||t.who.includes(me.id);
const inRoom=(d,me,r)=>r===0||d.rooms.some(g=>g.id===r&&(me.admin||g.m.includes(me.id)));
function apply(d,me,act,a){
 const adm=()=>me.admin||bad(), find=(l,id)=>d[l].find(i=>i.id===id)||bad('پیدا نشد');
 const drop=(l,id)=>d[l]=d[l].filter(i=>i.id!==id);
 const text=s=>String(s||'').trim().slice(0,2000)||bad('متن خالی است');
 const save=(l,o)=>a.id?Object.assign(find(l,a.id),o):d[l].push(Object.assign({id:++d.seq},o));
 if(act==='user'){adm();const u=text(a.u);if(d.users.some(i=>i.u===u&&i.id!==a.id))bad('این نام تکراری است');
  if(a.id===me.id&&!a.admin)bad('نمی‌توانید مدیریت خود را بردارید');
  const o={u,admin:!!a.admin,secs:a.secs};if(a.p)o.p=a.p;else if(!a.id)bad('رمز لازم است');save('users',o)}
 else if(act==='delUser'){adm();if(a.id===me.id)bad('حذف خودتان ممکن نیست');drop('users',a.id);
  d.rooms.forEach(r=>r.m=r.m.filter(i=>i!==a.id));d.tasks.forEach(t=>t.who=t.who.filter(i=>i!==a.id))}
 else if(act==='pass'){me.p=a.p||bad('رمز خالی است')}
 else if(act==='sec'){adm();save('secs',{n:text(a.n)})}
 else if(act==='delSec'){adm();if(d.tasks.some(t=>t.sec===a.id))bad('این قسمت کار دارد');drop('secs',a.id)}
 else if(act==='room'){adm();save('rooms',{n:text(a.n),m:a.m})}
 else if(act==='delRoom'){adm();drop('rooms',a.id);d.msgs=d.msgs.filter(m=>m.r!==a.id)}
 else if(act==='msg'){inRoom(d,me,a.r)||bad();d.msgs.push({id:++d.seq,r:a.r,by:me.id,t:text(a.t),re:a.re,at:Date.now()});if(d.msgs.length>3000)d.msgs.shift()}
 else if(act==='delMsg'){const m=find('msgs',a.id);(me.admin||m.by===me.id)||bad();drop('msgs',a.id)}
 else if(act==='task'){adm();const o={sec:a.sec,title:text(a.title),desc:a.desc,from:a.from,to:a.to,pri:Math.min(10,Math.max(1,+a.pri||1)),who:a.who};
  find('secs',a.sec);if(!a.id)Object.assign(o,{prog:0,status:'open',reports:[]});save('tasks',o)}
 else if(act==='delTask'){adm();drop('tasks',a.id)}
 else if(act==='report'){const t=find('tasks',a.id);t.who.includes(me.id)||bad();t.status==='open'||bad('کار بسته شده');
  t.prog=a.done?100:Math.min(100,Math.max(0,+a.prog||0));if(a.done)t.status='done';
  t.reports.push({by:me.id,at:Date.now(),prog:t.prog,t:a.done?(a.t?a.t+' — ':'')+'کار با موفقیت به اتمام رسید':text(a.t)})}
 else if(act==='archive'){adm();const t=find('tasks',a.id);t.status==='done'||bad();t.status='arch'}
 else if(act==='reopen'){adm();const t=find('tasks',a.id);t.status='open';t.prog=90}
}
function view(d,me){return{me:me.id,
 users:d.users.map(u=>({id:u.id,u:u.u,admin:u.admin,secs:u.secs})),
 secs:d.secs.filter(s=>can(me,s.id)||d.tasks.some(t=>t.sec===s.id&&t.who.includes(me.id))),
 rooms:d.rooms.filter(r=>inRoom(d,me,r.id)),msgs:d.msgs.filter(m=>inRoom(d,me,m.r)),tasks:d.tasks.filter(t=>sees(me,t))}}
x.Core={init,apply,view};
})(typeof module==='object'?module.exports:window);
