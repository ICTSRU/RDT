/**
 * =====================================================================
 *  Digital Rooms Platform — Device transfer requests · v7.6
 *  Move one or more devices from a room to another room. When a request is
 *  completed («تم النقل») the devices are removed from the source room and added to
 *  the destination room in the same step — with their specs, photos, files and
 *  stored credentials — so both rooms are up to date at once.
 *
 *  Sheet: Transfers.  IDs: N-0001 …
 *  Statuses: جديد → قيد التنفيذ → تم النقل   (or ملغى)
 *  Who: editor / tech / admin create, follow up and complete; viewers can only read.
 * =====================================================================
 */
var TR_COLS = ['TransferID','CreatedAt','Requester','FromRoomID','FromRoomName','ToRoomID','ToRoomName','Devices',
               'Reason','Status','AssignedTo','UpdatedAt','UpdatedBy','CompletedAt','CompletedBy','History'];
var TR_STATUS = ['جديد','قيد التنفيذ','تم النقل','ملغى'];

function trSheet_(){
  var sh=sheet_('Transfers',TR_COLS), lastCol=Math.max(sh.getLastColumn(),1), head=sh.getRange(1,1,1,lastCol).getValues()[0];
  var miss=TR_COLS.filter(function(c){ return head.indexOf(c)<0; }); if(miss.length) sh.getRange(1,lastCol+1,1,miss.length).setValues([miss]);
  return sh;
}
function trRead_(){
  var sh=trSheet_(), v=sh.getDataRange().getValues(); if(v.length<2) return [];
  var head=v[0], tz=ss_().getSpreadsheetTimeZone()||'Asia/Riyadh', out=[];
  for(var r=1;r<v.length;r++){ if(!v[r][head.indexOf('TransferID')]) continue;
    var o={_row:r+1}; TR_COLS.forEach(function(c){ var i=head.indexOf(c), x=i>=0?v[r][i]:''; o[c]=(x instanceof Date)?Utilities.formatDate(x,tz,'yyyy-MM-dd HH:mm:ss'):String(x==null?'':x); });
    out.push(o); }
  return out;
}
function trWrite_(t){
  var sh=trSheet_(), head=sh.getRange(1,1,1,sh.getLastColumn()).getValues()[0], at=t._row||(sh.getLastRow()+1); t._row=at;
  sh.getRange(at,1,1,head.length).setNumberFormat('@').setValues([head.map(function(c){ return t[c]==null?'':String(t[c]); })]);
}
function trPub_(t){ var o={}; TR_COLS.forEach(function(c){ o[c]=t[c]; }); return o; }
function trDevs_(room){ try { var a=JSON.parse(room.Devices||'[]'); return Array.isArray(a)?a:[]; } catch(e){ return []; } }

function listTransfersSvc(){
  var email=currentUser_(); if(!email) return { ok:false, error:'unauthorized' };
  return { ok:true, transfers:trRead_().map(trPub_), manage:can_(email,'edit') };
}
/** d = { FromRoomID, ToRoomID, DeviceIDs:[did…], Reason, AssignedTo } */
function createTransferSvc(d){
  var email=currentUser_(); if(!email) return { ok:false, error:'unauthorized' };
  if(!can_(email,'edit')) return { ok:false, error:'forbidden' };
  d=d||{}; var ids=(d.DeviceIDs||[]).map(String);
  if(!d.FromRoomID || !d.ToRoomID || !ids.length) return { ok:false, error:'required' };
  if(d.FromRoomID===d.ToRoomID) return { ok:false, error:'sameRoom' };
  var rooms=listRooms_(), from=rooms.filter(function(r){ return r.RoomID===d.FromRoomID; })[0], to=rooms.filter(function(r){ return r.RoomID===d.ToRoomID; })[0];
  if(!from || !to) return { ok:false, error:'room' };
  var devs=trDevs_(from).filter(function(x){ return ids.indexOf(String(x.did))>=0; });
  if(devs.length!==ids.length) return { ok:false, error:'device' };
  var asg=String(d.AssignedTo||'').trim().toLowerCase(); if(asg && asg.split('@')[1]!==ALLOWED_DOMAIN) return { ok:false, error:'domain' };
  var lock=LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var max=0; trRead_().forEach(function(t){ var m=/(\d+)$/.exec(t.TransferID); if(m) max=Math.max(max,+m[1]); });
    var now=nowStr_(), t={ TransferID:'N-'+('0000'+(max+1)).slice(-4), CreatedAt:now, Requester:email,
      FromRoomID:from.RoomID, FromRoomName:from.RoomName, ToRoomID:to.RoomID, ToRoomName:to.RoomName,
      Devices:JSON.stringify(devs.map(function(x){ return { did:x.did, name:x.name||'', model:x.model||'' }; })),
      Reason:String(d.Reason||'').trim().slice(0,2000), Status:'جديد', AssignedTo:asg, UpdatedAt:now, UpdatedBy:email, CompletedAt:'', CompletedBy:'', History:'[]' };
    hist_(t,email,'إنشاء طلب نقل',devs.length+' جهاز: '+from.RoomName+' ← '+to.RoomName);
    if(asg) hist_(t,email,'إسناد إلى '+asg,'');
    trWrite_(t);
  } finally { lock.releaseLock(); }
  logAccess_(email,'TransferCreate:'+t.TransferID);
  var res=listTransfersSvc(); res.created=t.TransferID; return res;
}
/** action: status | assign | note | complete | cancel */
function updateTransferSvc(id, action, value){
  var email=currentUser_(); if(!email) return { ok:false, error:'unauthorized' };
  if(!can_(email,'edit')) return { ok:false, error:'forbidden' };
  value=String(value==null?'':value).trim();
  var moved=null, lock=LockService.getScriptLock(); lock.waitLock(30000);
  try {
    var t=trRead_().filter(function(x){ return x.TransferID===id; })[0]; if(!t) return { ok:false, error:'notfound' };
    var final=(t.Status==='تم النقل'||t.Status==='ملغى');
    if(final && action!=='note') return { ok:false, error:'closed' };
    if(action==='status'){
      if(value!=='جديد' && value!=='قيد التنفيذ') return { ok:false, error:'status' };
      hist_(t,email,'الحالة: '+t.Status+' ← '+value,''); t.Status=value;
    } else if(action==='assign'){
      if(value && value.split('@')[1]!==ALLOWED_DOMAIN) return { ok:false, error:'domain' };
      hist_(t,email,value?'إسناد إلى '+value:'إلغاء الإسناد',''); t.AssignedTo=value.toLowerCase();
      if(value && t.Status==='جديد') t.Status='قيد التنفيذ';
    } else if(action==='note'){
      if(!value) return { ok:false, error:'required' }; hist_(t,email,'ملاحظة',value);
    } else if(action==='cancel'){
      hist_(t,email,'إلغاء الطلب',value); t.Status='ملغى';
    } else if(action==='complete'){
      moved=trMove_(t,email);
      if(!moved.ok) return moved;
      t.Status='تم النقل'; t.CompletedAt=nowStr_(); t.CompletedBy=email;
      hist_(t,email,'تم النقل',moved.count+' جهاز نُقل من '+t.FromRoomName+' إلى '+t.ToRoomName+(value?' — '+value:''));
    } else return { ok:false, error:'action' };
    t.UpdatedAt=nowStr_(); t.UpdatedBy=email; trWrite_(t);
  } finally { lock.releaseLock(); }
  logAccess_(email,'Transfer:'+id+':'+action);
  var res=listTransfersSvc(); if(moved) res.rooms=listRooms_(); return res;
}
/** Moves the request's devices between the two rooms (devices + credentials), all in one step. */
function trMove_(t,email){
  var want=[]; try { want=JSON.parse(t.Devices||'[]').map(function(x){ return String(x.did); }); } catch(e){}
  var rooms=listRooms_(), from=rooms.filter(function(r){ return r.RoomID===t.FromRoomID; })[0], to=rooms.filter(function(r){ return r.RoomID===t.ToRoomID; })[0];
  if(!from || !to) return { ok:false, error:'room' };
  var src=trDevs_(from), dst=trDevs_(to), moving=src.filter(function(x){ return want.indexOf(String(x.did))>=0; });
  if(moving.length!==want.length) return { ok:false, error:'deviceGone' };   // a device is no longer in the source room
  var remaining=src.filter(function(x){ return want.indexOf(String(x.did))<0; });
  var used={}; dst.forEach(function(x){ used[x.did]=1; });
  // credentials follow their device: RoomID|did → ToRoomID|did
  var cs=credSheet_(), cm=credMap_();
  moving.forEach(function(x){
    var old=x.did, nw=old; while(used[nw]) nw='D'+Utilities.getUuid().replace(/-/g,'').slice(0,12); used[nw]=1;
    var c=cm[from.RoomID+'|'+old]; if(c){ cs.getRange(c.row,1,1,2).setValues([[to.RoomID,nw]]); cs.getRange(c.row,5,1,2).setValues([[email,nowStr_()]]); }
    x.did=nw; x.movedFrom=from.RoomName; x.movedAt=nowStr_(); dst.push(x);
  });
  from.Devices=remaining.length?JSON.stringify(remaining):'';
  to.Devices=JSON.stringify(dst);
  saveRoom_(from,email,false); saveRoom_(to,email,false);
  return { ok:true, count:moving.length };
}
