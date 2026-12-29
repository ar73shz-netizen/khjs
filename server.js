const http=require('http'),fs=require('fs'),crypto=require('crypto'),{Core}=require('./www/core.js');
const F=__dirname+'/data.json';
const hash=(d,p)=>crypto.scryptSync(String(p),d.salt,32).toString('hex');
let db;
if(fs.existsSync(F))db=JSON.parse(fs.readFileSync(F));else{db=Core.init();db.salt=crypto.randomBytes(16).toString('hex');db.users[0].p=hash(db,'1234')}
const save=()=>{fs.writeFileSync(F+'.tmp',JSON.stringify(db));fs.renameSync(F+'.tmp',F)};
http.createServer((q,r)=>{
 const send=(c,o)=>{r.writeHead(c,{'Access-Control-Allow-Origin':'*','Content-Type':'application/json'});r.end(JSON.stringify(o))};
 if(q.method!=='POST'||q.url!=='/api')return send(404,{error:'not found'});
 let b='';q.on('data',c=>{b+=c;if(b.length>1e5)q.destroy()});
 q.on('end',()=>{try{
  const {token,act,a={}}=JSON.parse(b);
  if(act==='login'){const u=db.users.find(u=>u.u===a.u&&u.p===hash(db,a.p));if(!u)return send(400,{error:'نام یا رمز اشتباه است'});
   const t=crypto.randomBytes(24).toString('hex');db.sessions[t]=u.id;save();return send(200,{token:t,...Core.view(db,u)})}
  const me=db.users.find(u=>u.id===db.sessions[token]);if(!me)return send(401,{error:'دوباره وارد شوید'});
  if(act!=='sync'){if((act==='user'||act==='pass')&&a.p)a.p=hash(db,a.p);Core.apply(db,me,act,a);save()}
  send(200,Core.view(db,me));
 }catch(e){send(400,{error:e.message})}});
}).listen(process.env.PORT||8080,()=>console.log('Rasa server is running'));
