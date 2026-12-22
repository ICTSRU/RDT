/**
 * =====================================================================
 *  Digital Rooms Platform — E-signatures for Service Reports · v5.6
 *  Same mechanism as the SRU SOP / ICTD Policy platforms, with this platform's OWN register
 *  (sheets Signers / SigningLog, its own Drive folders and its own secret pepper).
 *
 *  Encryption and decryption happen ONLY in the browser (Web Crypto: AES-256-GCM, key from
 *  PBKDF2-SHA256 × 310,000 of the PIN). The server never receives a PIN or a clear stored
 *  signature: it checks SHA-256(PIN-derived tag + pepper) and locks a signature for
 *  SG_LOCK_MIN minutes after SG_MAX_FAILS wrong PINs.
 *
 *  v5.7: each ticket has FOUR signature slots on its Service Report; v5.8: each slot has a set signer; v5.9: admins set them in the Admin Panel:
 *    zone    — Zone Connect Technical Support
 *    srutech — SRU Technical Support
 *    dssc    — SRU DSSC Manager
 *    ops     — SRU Operation Manager
 *  Slots signed in v5.6 are read as: tech → srutech, client → ops.
 *  A slot records who signed, with which signature, when, and the SHA-256 of the ticket
 *  content that was signed. If that content changes later, the signature shows as «changed».
 *  The picture printed in the box is kept in a private Drive vault.
 * =====================================================================
 */
var SG_MAX_FAILS = 5, SG_LOCK_MIN = 15, SG_ITER_MIN = 100000, SG_ITER_MAX = 2000000;
var SG_SIGNERS = 'Signers', SG_LOG = 'SigningLog';
var SG_SIGNER_COLS = ['id','name','position','fileId','encSalt','encIv','iter','authSalt','authHash','fails','lockUntil','status','createdBy','createdAt','updatedAt','ownerEmail'];
var SG_LOG_COLS = ['timestamp','email','action','ticket','role','signerId','signerName','docHash','result'];
var SG_ROLES = { zone:'Zone Connect Technical Support', srutech:'SRU Technical Support', dssc:'SRU DSSC Manager', ops:'SRU Operation Manager' };
var SG_LEGACY = { tech:'srutech', client:'ops' };   // v5.6 slot names
/* v5.8 — who signs each slot. 'reporter' = the account that opened the ticket. Change the e-mails here. */
/* v5.9: defaults only — admins change them from the Admin Panel (stored in script property RDT_SIGNERS). */
var SG_FIXED = { zone:'av@sr.edu.sa', srutech:'reporter', dssc:'m.omar@sr.edu.sa', ops:'m.elmahdy@sr.edu.sa' };
/** One-time (v7.1): SRU DSSC Manager changed from m.saleh@ to m.omar@ — applied only if it is still m.saleh@. */
function sgSignersMigrate_(){
  if(metaGet_('signers_dssc_omar_v1')) return;
  var m=sgFixed_();
  if(sgNorm_(m.dssc)==='m.saleh@sr.edu.sa'){ m.dssc='m.omar@sr.edu.sa'; PropertiesService.getScriptProperties().setProperty('RDT_SIGNERS',JSON.stringify(m)); }
  metaSet_('signers_dssc_omar_v1','dssc = '+sgFixed_().dssc);
}
function sgFixed_(){
  var m={}; Object.keys(SG_FIXED).forEach(function(k){ m[k]=SG_FIXED[k]; });
  try { var s=JSON.parse(sgProp_('RDT_SIGNERS')||'{}'); Object.keys(m).forEach(function(k){ if(s[k]) m[k]=s[k]; }); } catch(e){}
  return m;
}
/* v8.5: Task Report signature slots. Executed By = the task's assignee, Task Owner = its creator;
   the DSSC and Operation managers are the same fixed signers as the Service Report. */
var SG_TASK_ROLES = { exec:'Executed By (Assigned To)', owner:'Task Owner (Created By)', dssc:'SRU DSSC Manager', ops:'SRU Operation Manager' };
var SG_VOID_ROLES = { canc:'Cancelled / Closed By' };   // v10.7: a cancelled / closed request needs only the signature of whoever did it
function sgRolesFor_(t){ return tkVoid_(t.Status) ? SG_VOID_ROLES : tkIsTask_(t) ? SG_TASK_ROLES : SG_ROLES; }
function sgSignerOf_(role,t){
  if(role==='canc') return tkVoid_(t.Status) ? sgNorm_(t.ClosedBy) : '';
  if(tkIsTask_(t)){ if(role==='exec') return sgNorm_(tkAssignee_(t)); if(role==='owner') return sgNorm_(t.Reporter); }
  var v=sgFixed_()[role]; return v==='reporter' ? sgNorm_(t.Reporter) : sgNorm_(v); }
function sgIsFixedSigner_(email){ email=sgNorm_(email); var m=sgFixed_(); return Object.keys(m).some(function(k){ return m[k]!=='reporter' && sgNorm_(m[k])===email; }); }
/** Admin Panel: read / change who signs each slot. A value is 'reporter' or an @sr.edu.sa e-mail. */
function getSignersSvc(){ return sgWrap_(function(){
  var email=sgUser_(); try { sgSignersMigrate_(); } catch(e){} if(!can_(email,'users')) return { ok:false, error:'forbidden' };
  return { ok:true, signers:sgFixed_(), roles:SG_ROLES, defaults:SG_FIXED };
}); }
function saveSignersSvc(map){ return sgWrap_(function(){
  var email=sgUser_(); if(!can_(email,'users')) return { ok:false, error:'forbidden' };
  map=map||{}; var cur=sgFixed_(), out={}, changes=[];
  Object.keys(SG_ROLES).forEach(function(k){
    var v=sgNorm_(map[k]||cur[k]);
    if(v!=='reporter' && !/^[^@\s]+@sr\.edu\.sa$/.test(v)) throw new Error('بريد غير صالح لخانة «'+SG_ROLES[k]+'» — يجب أن يكون @sr.edu.sa');
    out[k]=v; if(v!==sgNorm_(cur[k])) changes.push(k+': '+cur[k]+' → '+v);
  });
  PropertiesService.getScriptProperties().setProperty('RDT_SIGNERS',JSON.stringify(out));
  if(changes.length){ logAccess_(email,'SetSigners:'+changes.join(' | ')); sgLog_(email,{action:'set-signers',signerName:changes.join(' | '),result:'success'}); }
  return { ok:true, signers:out, roles:SG_ROLES, defaults:SG_FIXED };
}); }

/* ---------------- helpers ---------------- */
function sgProp_(k){ return PropertiesService.getScriptProperties().getProperty(k); }
function sgNorm_(s){ return String(s||'').trim().toLowerCase(); }
function sgClean_(s,max){ return String(s==null?'':s).replace(/[\u0000-\u001f]/g,' ').trim().slice(0,max); }
function sgB64_(s,max){ return typeof s==='string' && s.length>0 && s.length<=max && /^[A-Za-z0-9+/=]+$/.test(s); }
function sgSha_(s){ return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)
  .map(function(b){ var h=((b+256)%256).toString(16); return h.length<2?'0'+h:h; }).join(''); }
function sgPepper_(){ var p=sgProp_('RDT_SIG_PEPPER'); if(!p){ p=Utilities.getUuid()+Utilities.getUuid(); PropertiesService.getScriptProperties().setProperty('RDT_SIG_PEPPER',p); } return p; }
function sgHashTag_(tag){ return sgSha_(tag+'|'+sgPepper_()); }
function sgFolder_(key,name){
  var id=sgProp_(key); if(id){ try { return DriveApp.getFolderById(id); } catch(e){} }
  var f=DriveApp.createFolder(name); PropertiesService.getScriptProperties().setProperty(key,f.getId()); return f;
}
function sgEncFolder_(){ return sgFolder_('RDT_SIG_FOLDER_ID','Digital Rooms Platform — Signatures (encrypted)'); }
function sgImgFolder_(){ return sgFolder_('RDT_SIG_IMG_FOLDER_ID','Digital Rooms Platform — Signature images (private)'); }
function sgImg_(v){
  if(!v) return ''; v=String(v);
  if(v.length>120000 || !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/.test(v)) throw new Error('صورة التوقيع غير صالحة أو كبيرة جدًا');
  return v;
}
function sgSheet_(){ var sh=sheet_(SG_SIGNERS,SG_SIGNER_COLS); return sh; }
function sgRows_(){
  var sh=sgSheet_(); if(sh.getLastRow()<2) return [];
  return sh.getRange(2,1,sh.getLastRow()-1,SG_SIGNER_COLS.length).getValues().map(function(r,i){
    var o={_row:i+2}; SG_SIGNER_COLS.forEach(function(k,j){ o[k]=String(r[j]==null?'':r[j]); }); return o; });
}
function sgAppend_(o){
  var sh=sgSheet_(), row=Math.max(sh.getLastRow(),1)+1;
  sh.getRange(row,1,1,SG_SIGNER_COLS.length).setNumberFormat('@').setValues([SG_SIGNER_COLS.map(function(k){ return o[k]===undefined?'':String(o[k]); })]);
}
function sgUpdate_(row,o){
  var rg=sgSheet_().getRange(row,1,1,SG_SIGNER_COLS.length), cur=rg.getValues()[0];
  SG_SIGNER_COLS.forEach(function(k,j){ if(k in o) cur[j]=String(o[k]); }); rg.setNumberFormat('@').setValues([cur]);
}
function sgRow_(id){ var r=sgRows_().filter(function(x){ return x.id===id && x.status==='active'; })[0]; if(!r) throw new Error('التوقيع غير موجود'); return r; }
function sgMine_(email,id){ var r=sgRow_(id); if(sgNorm_(r.ownerEmail)!==sgNorm_(email)) throw new Error('هذا التوقيع ليس مسجّلًا باسم حسابك'); return r; }
function sgLog_(email,o){
  try { var sh=sheet_(SG_LOG,SG_LOG_COLS); sh.appendRow(SG_LOG_COLS.map(function(k){ return k==='timestamp'?nowStr_():k==='email'?email:(o[k]==null?'':String(o[k])); })); } catch(e){}
}
function sgVerify_(r,tag){
  var now=Date.now(), until=Number(r.lockUntil)||0;
  if(until>now) return { ok:false, locked:true, error:'التوقيع مقفل مؤقتًا — حاول بعد '+Math.ceil((until-now)/60000)+' دقيقة' };
  if(!sgB64_(tag,100)) return { ok:false, error:'بيانات تحقق غير صالحة' };
  if(sgHashTag_(tag)===r.authHash){ if(Number(r.fails)) sgUpdate_(r._row,{fails:'0',lockUntil:'0'}); return { ok:true }; }
  var fails=(Number(r.fails)||0)+1;
  if(fails>=SG_MAX_FAILS){ sgUpdate_(r._row,{fails:'0',lockUntil:String(now+SG_LOCK_MIN*60000)}); return { ok:false, locked:true, error:'تجاوزت عدد المحاولات — تم قفل التوقيع '+SG_LOCK_MIN+' دقيقة' }; }
  sgUpdate_(r._row,{fails:String(fails)}); return { ok:false, error:'رقم سري غير صحيح — المحاولات المتبقية: '+(SG_MAX_FAILS-fails) };
}
function sgEnvelope_(enc,auth){
  if(!enc||!auth) throw new Error('بيانات التشفير ناقصة');
  if(!sgB64_(enc.salt,64)||!sgB64_(enc.iv,64)||!sgB64_(enc.ct,1500000)||!sgB64_(auth.salt,64)||!sgB64_(auth.tag,100)) throw new Error('بيانات التشفير غير صالحة');
  var it=Number(enc.iter); if(!(it>=SG_ITER_MIN && it<=SG_ITER_MAX)) throw new Error('إعدادات التشفير غير صالحة');
}
function sgWrap_(fn){ try { return fn(); } catch(e){ return { ok:false, error:String(e.message||e) }; } }
function sgUser_(){ var e=currentUser_(); if(!e) throw new Error('unauthorized'); return e; }

/* ---------------- the signature register ---------------- */
function sgListSvc(){ return sgWrap_(function(){
  var email=sgUser_(), now=Date.now(), rows=sgRows_().filter(function(r){ return r.status==='active'; });
  var mine=rows.filter(function(r){ return sgNorm_(r.ownerEmail)===sgNorm_(email); }).map(function(r){
    return { id:r.id, name:r.name, position:r.position, authSalt:r.authSalt, iter:Number(r.iter), createdAt:r.createdAt, locked:Number(r.lockUntil)>now }; });
  var admin=can_(email,'users');
  return { ok:true, mine:mine, admin:admin, all: admin ? rows.map(function(r){ return { id:r.id, name:r.name, position:r.position, ownerEmail:r.ownerEmail, createdAt:r.createdAt, locked:Number(r.lockUntil)>now }; }) : [] };
}); }
function sgAddSvc(p){ return sgWrap_(function(){
  var email=sgUser_(); p=p||{};
  var name=sgClean_(p.name,120); if(!name) throw new Error('الاسم مطلوب');
  sgEnvelope_(p.enc,p.auth);
  var lock=LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var id=Utilities.getUuid(), file=sgEncFolder_().createFile(id+'.enc',p.enc.ct,MimeType.PLAIN_TEXT), now=new Date().toISOString();
    sgAppend_({ id:id, name:name, position:sgClean_(p.position,120), fileId:file.getId(), encSalt:p.enc.salt, encIv:p.enc.iv, iter:String(p.enc.iter),
      authSalt:p.auth.salt, authHash:sgHashTag_(p.auth.tag), fails:'0', lockUntil:'0', status:'active', createdBy:email, createdAt:now, updatedAt:now, ownerEmail:sgNorm_(email) });
    sgLog_(email,{action:'add-signature',signerId:id,signerName:name,result:'success'});
  } finally { lock.releaseLock(); }
  return sgListSvc();
}); }
function sgUnlockSvc(id,tag){ return sgWrap_(function(){
  var email=sgUser_(), r=sgMine_(email,id), v=sgVerify_(r,tag);
  sgLog_(email,{action:'unlock',signerId:r.id,signerName:r.name,result:v.ok?'success':(v.locked?'locked':'failed')});
  if(!v.ok) return v;
  return { ok:true, enc:{ salt:r.encSalt, iv:r.encIv, ct:DriveApp.getFileById(r.fileId).getBlob().getDataAsString(), iter:Number(r.iter) } };
}); }
function sgPinSvc(id,tag,enc,auth){ return sgWrap_(function(){
  var email=sgUser_(), r=sgMine_(email,id), v=sgVerify_(r,tag); if(!v.ok) return v;
  sgEnvelope_(enc,auth); DriveApp.getFileById(r.fileId).setContent(enc.ct);
  sgUpdate_(r._row,{encSalt:enc.salt,encIv:enc.iv,iter:String(enc.iter),authSalt:auth.salt,authHash:sgHashTag_(auth.tag),updatedAt:new Date().toISOString()});
  sgLog_(email,{action:'pin-changed',signerId:r.id,signerName:r.name,result:'success'});
  return sgListSvc();
}); }
function sgDeleteSvc(id){ return sgWrap_(function(){
  var email=sgUser_(), r=can_(email,'users')?sgRow_(id):sgMine_(email,id);
  try { DriveApp.getFileById(r.fileId).setTrashed(true); } catch(e){}
  sgUpdate_(r._row,{status:'deleted',updatedAt:new Date().toISOString()});
  sgLog_(email,{action:'delete-signature',signerId:r.id,signerName:r.name,result:'success'});
  return sgListSvc();
}); }

/* ---------------- signing a ticket's Service Report ---------------- */
/** SHA-256 of the ticket content a signature vouches for. Workflow fields and the signatures themselves are excluded. */
function sgTicketHash_(t){
  var keys=['TicketID','CreatedAt','Reporter','RoomID','RoomName','Building','DeviceName','Category','Priority','Title','Description','AssignedTo','ClosedAt','ClosedBy','Resolution'];
  return sgSha_(keys.map(function(k){ return k+'='+String(t[k]==null?'':t[k]); }).join('\n'));
}
function sgSigs_(t){
  var a={}; try { a=JSON.parse(t.Signatures||'{}'); } catch(e){}
  if(!a || typeof a!=='object' || Array.isArray(a)) a={};
  Object.keys(SG_LEGACY).forEach(function(old){ var nw=SG_LEGACY[old];
    if(a[old]){ if(!a[nw]){ a[nw]=a[old]; a[nw].vk=a[nw].vk||old; } delete a[old]; } });   // vk = vault key of the picture
  return a;
}
/** Adds a «valid» flag to every slot, comparing the stored hash with the ticket as it is now. */
function sgDecorate_(t){
  var s=sgSigs_(t), h=null;
  Object.keys(s).forEach(function(k){ if(s[k]){ h=h||sgTicketHash_(t); s[k].valid=(s[k].docHash===h); } });
  t.Signatures=JSON.stringify(s); return t;
}
function sgVaultName_(id,role){ return String(id).replace(/[^A-Za-z0-9-]/g,'')+'_'+role+'.json'; }
function sgCanSee_(email,t){ return can_(email,'edit') || sgIsFixedSigner_(email) || sgNorm_(t.Reporter)===sgNorm_(email) || (tkIsTask_(t) && sgNorm_(tkAssignee_(t))===sgNorm_(email)); }

function signTicketSvc(ticketId,role,signerId,tag,img,note){ return sgWrap_(function(){
  note=String(note||'').replace(/\s+/g,' ').trim().slice(0,300);   // v9.3: optional «ملاحظة عند التوقيع»
  var email=sgUser_();
  var lock=LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var t=readTickets_().filter(function(x){ return x.TicketID===ticketId; })[0];
    if(!t) throw new Error('البلاغ غير موجود');
    var R=sgRolesFor_(t), task=tkIsTask_(t);
    if(!R[role]) throw new Error('خانة توقيع غير معروفة');
    var who=sgSignerOf_(role,t);
    if(!who) throw new Error('لا يوجد موقّع محدد لخانة «'+R[role]+'»');
    if(sgNorm_(email)!==who) throw new Error('خانة «'+R[role]+'» مخصّصة لتوقيع '+who);
    if(!tkClosed_(t.Status) && !tkVoid_(t.Status)) throw new Error(task?'يُوقَّع تقرير المهمة بعد «تم الإنجاز» فقط':'يُوقَّع تقرير الخدمة بعد «تم الإصلاح» فقط');
    var s=sgSigs_(t); if(s[role]) throw new Error('هذه الخانة موقّعة مسبقًا');
    var r=sgMine_(email,signerId), pic=sgImg_(img), v=sgVerify_(r,tag), h=sgTicketHash_(t);
    sgLog_(email,{action:'sign',ticket:ticketId,role:role,signerId:r.id,signerName:r.name,docHash:h,result:v.ok?'success':(v.locked?'locked':'failed')});
    if(!v.ok) return v;
    s[role]={ signerId:r.id, name:r.name, position:r.position, by:sgNorm_(email), at:nowStr_(), docHash:h };
    if(note) s[role].note=note;
    if(pic){
      var f=sgImgFolder_(), n=sgVaultName_(ticketId,role), it=f.getFilesByName(n); while(it.hasNext()) it.next().setTrashed(true);
      f.createFile(n,JSON.stringify({signerId:r.id,img:pic,at:new Date().toISOString()}),MimeType.PLAIN_TEXT);
    }
    t.Signatures=JSON.stringify(s);
    hist_(t,email,'توقيع إلكتروني — '+R[role],r.name+(r.position?' · '+r.position:'')+(note?' — ملاحظة: '+note:''));
    t.UpdatedAt=nowStr_(); t.UpdatedBy=email; writeTicket_(t);
  } finally { lock.releaseLock(); }
  logAccess_(email,'TicketSign:'+ticketId+':'+role);
  return listTicketsSvc();
}); }
function unsignTicketSvc(ticketId,role){ return sgWrap_(function(){
  var email=sgUser_(), lock=LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var t=readTickets_().filter(function(x){ return x.TicketID===ticketId; })[0]; if(!t) throw new Error('البلاغ غير موجود');
    var s=sgSigs_(t), a=s[role], R=sgRolesFor_(t); if(!a) throw new Error('هذه الخانة غير موقّعة');
    if(sgNorm_(a.by)!==sgNorm_(email) && !can_(email,'users')) throw new Error('يلغي التوقيعَ صاحبُه أو المدير فقط');
    delete s[role]; t.Signatures=JSON.stringify(s);
    var it=sgImgFolder_().getFilesByName(sgVaultName_(ticketId,a.vk||role)); while(it.hasNext()) it.next().setTrashed(true);
    hist_(t,email,'إلغاء توقيع — '+R[role],a.name); t.UpdatedAt=nowStr_(); t.UpdatedBy=email; writeTicket_(t);
    sgLog_(email,{action:'unsign',ticket:ticketId,role:role,signerId:a.signerId,signerName:a.name,docHash:a.docHash,result:'success'});
  } finally { lock.releaseLock(); }
  return listTicketsSvc();
}); }
/** Signature pictures for the Service Reports of the given tickets (only tickets the caller may see). */
function ticketSigImagesSvc(ids){ return sgWrap_(function(){
  var email=sgUser_(), want={}; (ids||[]).slice(0,500).forEach(function(i){ want[i]=1; });
  var out={}, f=null;
  readTickets_().forEach(function(t){
    if(!want[t.TicketID] || !sgCanSee_(email,t)) return;
    var s=sgSigs_(t);
    Object.keys(s).forEach(function(role){
      f=f||sgImgFolder_(); var it=f.getFilesByName(sgVaultName_(t.TicketID,s[role].vk||role));
      if(it.hasNext()){ try { var j=JSON.parse(it.next().getBlob().getDataAsString()); (out[t.TicketID]=out[t.TicketID]||{})[role]=j.img; } catch(e){} }
    });
  });
  return { ok:true, images:out };
}); }
