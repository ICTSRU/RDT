/*  SRU Rooms Digital Twin — Apps Script (same-origin HtmlService app)
    منصة القاعات الرقمية — خادم وواجهة بنفس الأصل
    Version: 2.9
    Hosting : the app is SERVED by this Apps Script (doGet -> HtmlService),
              so the browser <-> server calls use google.script.run (NO CORS,
              NO anonymous access needed).
    Security: deploy with  Execute as: Me  |  Who has access: Anyone within <domain>
              => only @sr.edu.sa users reach the app; identity read server-side.
    Backend : Google Sheet (tabs: Rooms, AccessLog) + Drive folder for photos.
*/

// ===== CONFIG =================================================
var ALLOWED_DOMAIN  = 'sr.edu.sa';
var SHEET_ID        = '1wxe--_wSBtwwZsjUMYLNqAs0JhqUJIgzgNdpRMSZKbs';
var PHOTO_FOLDER_ID = '17_syqcbSD47oQYiluI5sUUT4wiCRQD9q';
var ADMIN_EMAILS    = ['m.elmahdy@sr.edu.sa', 'av@sr.edu.sa'];
var APP_VERSION = '10.8';
// Logos are loaded from GitHub (image loads are not CORS-restricted):
var LOGO_BASE       = 'https://ictsru.github.io/RDT/assets/logos/';
// ==============================================================

var ROOM_COLS = ['RoomID','RoomName','Category','SourceType','Gender','Building','Floor',
                 'Capacity','Status','Devices','Specs','PhotoURLs','Notes','UpdatedBy','UpdatedAt'];
var LOG_COLS  = ['Email','Date','Time','Action','Platform'];
// Device credentials live in their OWN tab and are never sent to non-admins.
var CRED_COLS = ['RoomID','DeviceID','UserName','Password','UpdatedBy','UpdatedAt'];
var PLATFORM  = 'Rooms Digital Twin';

// ---- web entry: serve the app ------------------------------
var RDT_FAVICON = 'https://raw.githubusercontent.com/ICTSRU/RDT/main/assets/logos/rdt-icon-32.png';   // v10.0
function doGet(){
  var out = HtmlService.createTemplateFromFile('Index').evaluate()
    .setTitle('منصة القاعات الرقمية')
    .addMetaTag('viewport','width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
  try { out.setFaviconUrl(RDT_FAVICON); } catch(e) {}   // the tab icon never blocks the page
  return out;
}
function include(name){ return HtmlService.createHtmlOutputFromFile(name).getContent(); }
function cfgForClient(){ return { LOGO_BASE: LOGO_BASE, VERSION: APP_VERSION, DOMAIN: ALLOWED_DOMAIN }; }

// ---- identity (server-side, no tokens needed) --------------
function currentUser_(){
  var email = (Session.getActiveUser().getEmail() || '').toLowerCase();
  if(!email || email.split('@')[1] !== ALLOWED_DOMAIN) return null;
  return email;
}
// ---- roles & permissions (Admin Panel) ----------------------
// viewer = every @sr.edu.sa user (default) · editor = add/edit rooms + uploads
// tech = editor + device credentials · admin = everything + manage users
var OWNER_EMAILS = ['m.elmahdy@sr.edu.sa'];               // always admin, cannot be removed
var ROLES = { viewer:{edit:false,creds:false,users:false}, editor:{edit:true,creds:false,users:false},
              tech:{edit:true,creds:true,users:false},     admin:{edit:true,creds:true,users:true} };
var USER_COLS = ['Email','Role','Note','AddedBy','AddedAt'];
function usersSheet_(){
  var sh = sheet_('Users', USER_COLS);
  if(sh.getLastRow() < 2){                                  // first run: carry over the former admin list
    ADMIN_EMAILS.forEach(function(e){ sh.appendRow([e.toLowerCase(), 'admin', 'نُقل من قائمة المشرفين السابقة', 'system', nowStr_()]); });
  }
  return sh;
}
/* v7.1: ITOC Team Directory v1.0 — every member with an e-mail gets the «editor» role (one time).
   Members who already have a role keep it; the platform owner is skipped. سراج has no e-mail yet. */
var ITOC_TEAM_EDITORS = [
  ['nabounar@sr.edu.sa','Dr. Nasser Abounar — Chief Executive (CIO) · ICTD'],
  ['m.elmahdy@sr.edu.sa','Mohamed ElMahdy — IT Operations Manager · ITOC'],
  ['m.nawaz@sr.edu.sa','Mohamed Nawaz — Networks & Cybersecurity Manager · NOC'],
  ['m.omar@sr.edu.sa','Mohamed Omar — Digital Support & Services Center Manager · DSSC'],
  ['m.saleh@sr.edu.sa','Mohamed Saleh — Application Developer · AAU'],
  ['a.alrowedan@sr.edu.sa','Ammar Alrowedan — Technical Support, E-Learning · DSSC'],
  ['n.alrashidi@sr.edu.sa','Nayed Alrashidi — Technical Support Officer · DSSC'],
  ['a.alawaji@sr.edu.sa','Abd Alazez Alawaji — Technical Support Officer · DSSC'],
  ['a.alaqeel@sr.edu.sa','Azzam Alaqeel — Technical Support, Audio-Visual · DSSC'],
  ['a.alolayan@sr.edu.sa','Asma Alolayan — Technical Support, Female Campus · DSSC'],
  ['s.albusayli@sr.edu.sa','Shath Albusyli — Technical Support, Female Campus · DSSC'],
  ['i.almutairi@sr.edu.sa','Inshrah Almutairi — Technical Support, Female Campus · DSSC']
];
function itocEditorsSeed_(){
  if(metaGet_('users_itoc_editors_v1')) return;
  var sh=usersSheet_(), m=usersMap_(), added=[];
  ITOC_TEAM_EDITORS.forEach(function(x){ var e=x[0];
    if(isOwner_(e) || m[e]) return;
    sh.appendRow([e,'editor',x[1]+' (ITOC Team Directory v1.0)','system',nowStr_()]); added.push(e); });
  metaSet_('users_itoc_editors_v1','added '+added.length+': '+added.join(', '));
  if(added.length) logAccess_('system','SetRole:editor:'+added.join(','));
}
function usersMap_(){
  var v = usersSheet_().getDataRange().getValues(), m = {};
  for(var i=1;i<v.length;i++){ var e = String(v[i][0]||'').trim().toLowerCase(); if(!e) continue;
    m[e] = { row:i+1, email:e, role:ROLES[v[i][1]] ? String(v[i][1]) : 'viewer', note:String(v[i][2]||''), addedBy:String(v[i][3]||''), addedAt:String(v[i][4]||'') }; }
  return m;
}
function isOwner_(email){ return OWNER_EMAILS.indexOf((email||'').toLowerCase()) !== -1; }
function roleOf_(email){ email=(email||'').toLowerCase(); if(isOwner_(email)) return 'admin'; var u = usersMap_()[email]; return u ? u.role : 'viewer'; }
function can_(email, perm){ return !!ROLES[roleOf_(email)][perm]; }
function isAdmin_(email){ return can_(email, 'users'); }   // kept for older call sites

// ---- floor rule: first digit of the room number -> floor ----
// 1 = الأرضي · 2 = الأول · 3 = الثاني · 4 = الثالث   (e.g. "(3254)" -> الثاني)
var FLOOR_BY_DIGIT = {'1':'الأرضي','2':'الأول','3':'الثاني','4':'الثالث'};
function roomNumber_(name){
  var s = String(name||'');
  var m = /\(\s*(\d{3,5})\s*\)/.exec(s) || /(?:^|\D)(\d{4})(?:\D|$)/.exec(s);
  return m ? m[1] : '';
}
function floorFromName_(name){ var n = roomNumber_(name); return n ? (FLOOR_BY_DIGIT[n.charAt(0)] || '') : ''; }

// Writes the Floor column in one call. overwrite=true applies the rule to every
// numbered room; rooms without a number in their name are left untouched.
function applyFloorRule_(overwrite){
  var sh = sheet_('Rooms', ROOM_COLS); ensureCols_(sh);
  var values = sh.getDataRange().getValues(); var head = values[0];
  var iN = head.indexOf('RoomName'), iF = head.indexOf('Floor'), iId = head.indexOf('RoomID');
  var col = [], changed = [];
  for(var r=1; r<values.length; r++){
    var cur = String(values[r][iF]==null ? '' : values[r][iF]).trim();
    var f = floorFromName_(values[r][iN]);
    var next = (f && (overwrite || !cur)) ? f : cur;
    if(next !== cur) changed.push({ id:String(values[r][iId]), name:String(values[r][iN]), from:cur, to:next });
    col.push([next]);
  }
  if(changed.length && col.length) sh.getRange(2, iF+1, col.length, 1).setValues(col);
  return { changed: changed.length, details: changed };
}
// Manual re-run from the Apps Script editor if ever needed.
function applyFloorRuleNow(){ var res = applyFloorRule_(true); Logger.log(JSON.stringify(res)); return res; }

// One-time migrations, recorded in a _Meta tab (no extra OAuth scope needed).
function metaGet_(key){
  var v = sheet_('_Meta',['Key','Value','At']).getDataRange().getValues();
  for(var i=1;i<v.length;i++){ if(v[i][0]===key) return v[i][1]; }
  return null;
}
function metaSet_(key, val){
  var sh = sheet_('_Meta',['Key','Value','At']); var v = sh.getDataRange().getValues();
  for(var i=1;i<v.length;i++){ if(v[i][0]===key){ sh.getRange(i+1,2,1,2).setValues([[val, nowStr_()]]); return; } }
  sh.appendRow([key, val, nowStr_()]);
}
function runMigrations_(email){
  if(metaGet_('floor_rule_v1')) return null;            // already applied once
  var res = applyFloorRule_(true);
  metaSet_('floor_rule_v1', 'applied to ' + res.changed + ' rooms');
  logAccess_(email, 'Migration:FloorRule(' + res.changed + ')');
  return res;
}

// ---- client-callable API (google.script.run) ---------------
function getBootstrap(){
  var email = currentUser_();
  if(!email) return { ok:false, error:'unauthorized' };
  logAccess_(email, 'Login');
  try { itocEditorsSeed_(); } catch(e) {}
  var migration = null;
  if(can_(email,'edit')){
    try { var m = runMigrations_(email); if(m) migration = { changed: m.changed }; }
    catch(err){ migration = { error: String(err) }; }
  }
  var role = roleOf_(email), perms = ROLES[role];
  return { ok:true, email:email, role:role, perms:perms, isAdmin:perms.edit, version:APP_VERSION,
           rooms:listRooms_(), migration:migration,
           creds: perms.creds ? credMeta_() : {} };     // user names + "has password" flags only, never passwords
}
/** v8.9: «تحديث» button / auto-refresh — rooms only, no access-log line, no migrations. */
function listRoomsSvc(){
  var email = currentUser_(); if(!email) return { ok:false, error:'unauthorized' };
  var role = roleOf_(email), perms = ROLES[role];
  return { ok:true, role:role, perms:perms, rooms:listRooms_(), creds: perms.creds ? credMeta_() : {} };
}
function saveRoomSvc(room){
  var email = currentUser_();
  if(!email) return { ok:false, error:'unauthorized' };
  if(!can_(email,'edit')) return { ok:false, error:'forbidden' };
  var saved = saveRoom_(room, email, can_(email,'creds'));
  logAccess_(email, 'SaveRoom:'+saved.RoomID);
  return { ok:true, room:saved, creds: can_(email,'creds') ? credMeta_() : {} };
}
// One password on demand, admin only; every reveal is written to AccessLog.
function getDeviceCredentialSvc(roomId, deviceId){
  var email = currentUser_();
  if(!email) return { ok:false, error:'unauthorized' };
  if(!can_(email,'creds')){ logAccess_(email, 'RevealCredDenied:' + roomId + '/' + deviceId); return { ok:false, error:'forbidden' }; }
  var c = credMap_()[roomId + '|' + deviceId];
  logAccess_(email, 'RevealCred:' + roomId + '/' + deviceId);
  if(!c) return { ok:true, password:'' };
  return { ok:true, password:String(credSheet_().getRange(c.row, 4).getValue() || '') };
}
// PDF attachments (manuals, datasheets…): shared inside the university domain only.
function uploadFileSvc(roomId, filename, mimeType, dataBase64){
  var email = currentUser_();
  if(!email) return { ok:false, error:'unauthorized' };
  if(!can_(email,'edit')) return { ok:false, error:'forbidden' };
  if(mimeType !== 'application/pdf') return { ok:false, error:'type' };
  var folder = PHOTO_FOLDER_ID ? DriveApp.getFolderById(PHOTO_FOLDER_ID) : DriveApp.getRootFolder();
  var file = folder.createFile(Utilities.newBlob(Utilities.base64Decode(dataBase64), mimeType, (roomId||'room') + '_' + filename));
  try { file.setSharing(DriveApp.Access.DOMAIN_WITH_LINK, DriveApp.Permission.VIEW); } catch(e) {}
  return { ok:true, file:{ name:filename, url:'https://drive.google.com/file/d/' + file.getId() + '/view' } };
}

// ---- Admin Panel API (admin role only) ---------------------
function listUsersSvc(){
  try { itocEditorsSeed_(); } catch(e) {}
  var email = currentUser_(); if(!email) return { ok:false, error:'unauthorized' };
  if(!can_(email,'users')) return { ok:false, error:'forbidden' };
  var m = usersMap_(), list = Object.keys(m).map(function(k){ var u=m[k]; return {email:u.email, role:u.role, note:u.note, addedBy:u.addedBy, addedAt:u.addedAt, owner:isOwner_(u.email)}; });
  OWNER_EMAILS.forEach(function(o){ if(!m[o]) list.unshift({email:o, role:'admin', note:'مالك المنصة', addedBy:'system', addedAt:'', owner:true}); });
  return { ok:true, users:list, me:email };
}
function saveUserSvc(target, role, note){
  var email = currentUser_(); if(!email) return { ok:false, error:'unauthorized' };
  if(!can_(email,'users')) return { ok:false, error:'forbidden' };
  target = String(target||'').trim().toLowerCase(); note = String(note||'').slice(0,200);
  if(!/^[a-z0-9._%+-]+@/.test(target) || target.split('@')[1] !== ALLOWED_DOMAIN) return { ok:false, error:'domain' };
  if(!ROLES[role]) return { ok:false, error:'role' };
  if(isOwner_(target)) return { ok:false, error:'owner' };
  var sh = usersSheet_(), m = usersMap_(), cur = m[target];
  if(cur){ sh.getRange(cur.row, 2, 1, 4).setValues([[role, note, email, nowStr_()]]); }
  else   { sh.appendRow([target, role, note, email, nowStr_()]); }
  logAccess_(email, 'SetRole:' + target + '=' + role);
  return listUsersSvc();
}
function removeUserSvc(target){
  var email = currentUser_(); if(!email) return { ok:false, error:'unauthorized' };
  if(!can_(email,'users')) return { ok:false, error:'forbidden' };
  target = String(target||'').trim().toLowerCase();
  if(isOwner_(target)) return { ok:false, error:'owner' };
  var cur = usersMap_()[target]; if(cur) usersSheet_().deleteRow(cur.row);
  logAccess_(email, 'RemoveUser:' + target);
  return listUsersSvc();
}

// ---- device credentials ------------------------------------
function credSheet_(){ return sheet_('DeviceCredentials', CRED_COLS); }
function credMap_(){
  var v = credSheet_().getDataRange().getValues(), m = {};
  for(var i=1;i<v.length;i++){ if(!v[i][0]) continue;
    m[v[i][0] + '|' + v[i][1]] = { row:i+1, user:String(v[i][2]||''), hasPw: String(v[i][3]||'') !== '' }; }
  return m;
}
function credMeta_(){ var m = credMap_(), out = {}; Object.keys(m).forEach(function(k){ out[k] = { user:m[k].user, hasPw:m[k].hasPw }; }); return out; }
// Pulls user name / password out of every device before Devices is written,
// upserts them into DeviceCredentials (empty password = keep the stored one),
// and deletes the credentials of devices removed from the room.
function splitCreds_(room, email, allowCreds){
  var devs; try { devs = JSON.parse(room.Devices || '[]'); } catch(e){ return; }
  if(!Array.isArray(devs)) return;
  var sh = credSheet_(), m = credMap_(), keep = {};
  var used = {}; devs.forEach(function(d){ if(d.did) used[d.did] = 1; });
  devs.forEach(function(d){
    if(!d.did || used[d.did] === 2){                 // new device, or a duplicated id
      var id; do { id = 'D' + Utilities.getUuid().replace(/-/g,'').slice(0, 12); } while(used[id]);
      d.did = id;
    }
    used[d.did] = 2;
    var key = room.RoomID + '|' + d.did; keep[key] = 1;
    var u = d.username, pw = d.password; delete d.username; delete d.password;
    if(!allowCreds){ u = undefined; pw = undefined; }   // editors cannot set or change credentials
    var cur = m[key];
    if(cur){
      var changed = false;
      if(u !== undefined && u !== cur.user){ sh.getRange(cur.row, 3).setValue(u); changed = true; }
      if(pw){ sh.getRange(cur.row, 4).setValue(pw); changed = true; }
      if(changed) sh.getRange(cur.row, 5, 1, 2).setValues([[email, nowStr_()]]);
    } else if((u || '') !== '' || pw){
      sh.appendRow([room.RoomID, d.did, u || '', pw || '', email, nowStr_()]);
    }
  });
  Object.keys(m).filter(function(k){ return k.indexOf(room.RoomID + '|') === 0 && !keep[k]; })
    .map(function(k){ return m[k].row; }).sort(function(a,b){ return b - a; })
    .forEach(function(r){ sh.deleteRow(r); });
  room.Devices = devs.length ? JSON.stringify(devs) : '';
}
function uploadPhotoSvc(roomId, filename, mimeType, dataBase64){
  var email = currentUser_();
  if(!email) return { ok:false, error:'unauthorized' };
  if(!can_(email,'edit')) return { ok:false, error:'forbidden' };
  return { ok:true, url: uploadPhoto_(roomId, filename, mimeType, dataBase64) };
}

// ---- sheet helpers -----------------------------------------
function ss_(){ return SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet(); }
function sheet_(name, cols){
  var ss = ss_(); var sh = ss.getSheetByName(name);
  if(!sh){ sh = ss.insertSheet(name); sh.appendRow(cols); sh.setFrozenRows(1); }
  return sh;
}
function ensureCols_(sh){
  var lastCol = Math.max(sh.getLastColumn(), 1);
  var header = sh.getRange(1,1,1,lastCol).getValues()[0];
  var missing = ROOM_COLS.filter(function(c){ return header.indexOf(c) < 0; });
  if(missing.length){ sh.getRange(1, lastCol+1, 1, missing.length).setValues([missing]); }
}

function listRooms_(){
  var sh = sheet_('Rooms', ROOM_COLS); ensureCols_(sh);
  var values = sh.getDataRange().getValues();
  if(values.length < 2) return [];
  var head = values[0]; var idx = {}; ROOM_COLS.forEach(function(c){ idx[c] = head.indexOf(c); });
  var out = [];
  for(var r=1;r<values.length;r++){
    var row = values[r]; if(!row[idx.RoomID]) continue;
    var o = {}; ROOM_COLS.forEach(function(c){ o[c] = idx[c]>=0 ? String(row[idx[c]]==null?'':row[idx[c]]) : ''; });
    out.push(o);
  }
  return out;
}

function saveRoom_(room, email, allowCreds){
  var sh = sheet_('Rooms', ROOM_COLS); ensureCols_(sh);
  var values = sh.getDataRange().getValues();
  var head = values[0]; var idIdx = head.indexOf('RoomID');
  room = room || {};
  if(!room.RoomID){
    var max = 0;
    for(var r=1;r<values.length;r++){ var m = /R(\d+)/.exec(String(values[r][idIdx]||'')); if(m) max = Math.max(max, parseInt(m[1],10)); }
    room.RoomID = 'R' + ('000'+(max+1)).slice(-3);
  }
  room.UpdatedBy = email; room.UpdatedAt = nowStr_();
  // new/edited room with no floor chosen: derive it from the room number
  if(!room.Floor){ var df = floorFromName_(room.RoomName); if(df) room.Floor = df; }
  splitCreds_(room, email, allowCreds);                       // credentials never reach the Rooms tab
  var found = -1;
  for(var i=1;i<values.length;i++){ if(String(values[i][idIdx]) === String(room.RoomID)){ found = i+1; break; } }
  var base = found > 0 ? values[found-1].slice() : head.map(function(){ return ''; });
  head.forEach(function(colName, idx){ if(room[colName] !== undefined) base[idx] = room[colName]; });
  if(found > 0) sh.getRange(found,1,1,head.length).setValues([base]);
  else          sh.appendRow(base);
  return room;
}

function uploadPhoto_(roomId, filename, mimeType, dataBase64){
  var folder = PHOTO_FOLDER_ID ? DriveApp.getFolderById(PHOTO_FOLDER_ID) : DriveApp.getRootFolder();
  var bytes = Utilities.base64Decode(dataBase64);
  var blob  = Utilities.newBlob(bytes, mimeType || 'image/jpeg', (roomId||'room')+'_'+filename);
  var file  = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return 'https://drive.google.com/uc?export=view&id=' + file.getId();
}

function logAccess_(email, action){
  var sh = sheet_('AccessLog', LOG_COLS);
  var tz = Session.getScriptTimeZone() || 'Asia/Riyadh'; var now = new Date();
  sh.appendRow([ email,
                 Utilities.formatDate(now, tz, 'yyyy-MM-dd'),
                 Utilities.formatDate(now, tz, 'HH:mm:ss'),
                 action || 'Login', PLATFORM ]);
}
function nowStr_(){
  var tz = Session.getScriptTimeZone() || 'Asia/Riyadh';
  return Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm:ss');
}

// ---- one-time seeding (paste rooms-seed.json into SEED) -----
function seedRooms(){
  var SEED = [];
  if(!SEED.length){ throw new Error('Paste rooms-seed.json into SEED first.'); }
  var sh = sheet_('Rooms', ROOM_COLS);
  if(sh.getLastRow() > 1) sh.getRange(2,1,sh.getLastRow()-1,ROOM_COLS.length).clearContent();
  var rows = SEED.map(function(o){ return ROOM_COLS.map(function(c){ return o[c]!=null?o[c]:''; }); });
  if(rows.length) sh.getRange(2,1,rows.length,ROOM_COLS.length).setValues(rows);
}

// ============================================================
// v4.2 · Tickets (البلاغات) — submit, follow up, close, report
// Anyone signed in can submit and follow their own tickets;
// editor/tech/admin (perm "edit") see all tickets and manage them.
// ============================================================
var TICKET_COLS = ['TicketID','CreatedAt','Reporter','RoomID','RoomName','Building','DeviceID','DeviceName',
                   'Category','Priority','Title','Description','Status','AssignedTo','UpdatedAt','UpdatedBy',
                   'ClosedAt','ClosedBy','Resolution','History','Signatures','Notified','Kind','Attachments'];
/* v7.6: Kind = 'ticket' (default, T-####) or 'task' (M-####). Tasks share this engine: assign → follow up → done. */
function tkIsTask_(t){ return String(t.Kind||'')==='task'; }
function tkAssignee_(t){ return String(t.AssignedTo||'').toLowerCase(); }
var TICKET_STATUS = ['جديد','قيد المعالجة','تحت الاختبار','معلّق','تم الإصلاح'];
var TICKET_DONE = 'تم الإصلاح';
function tkClosed_(s){ return s === TICKET_DONE || s === 'مغلق'; }   // «مغلق» = tickets saved before v4.7
/* v10.7: a request can be cancelled («ملغى») or closed without action («مغلق إدارياً») with a reason — only the person who did it signs */
var TICKET_VOID = ['ملغى','مغلق إدارياً'];
function tkVoid_(s){ return TICKET_VOID.indexOf(s) >= 0; }
var TICKET_PRIO   = ['عاجل','عالي','متوسط','منخفض'];
var TICKET_DEFAULT_ASSIGNEE = 'av@sr.edu.sa';   // v6.1: every ticket is assigned here automatically
/** One-time (v6.2): before v6.2 every save shifted CreatedAt / ClosedAt / UpdatedAt by the Sheet-vs-script time-zone gap.
 *  The follow-up log (History, stored as text) kept the true times, so take them from there. */
function tkDateRepair_(){
  if(metaGet_('tk_date_repair_v1')) return;
  var n=0;
  readTickets_().forEach(function(t){
    var h=[]; try { h=JSON.parse(t.History||'[]'); } catch(e){} if(!h.length) return;
    var created=(h.filter(function(x){ return x.act==='إنشاء'; })[0]||h[0]).at, last=h[h.length-1].at, closed='';
    if(tkClosed_(t.Status)){ var c=h.filter(function(x){ return x.act==='تم الإصلاح'||x.act==='إغلاق'; }).pop(); closed=c?c.at:''; }
    var before=t.CreatedAt+'|'+t.ClosedAt+'|'+t.UpdatedAt;
    t.CreatedAt=created||t.CreatedAt; if(tkClosed_(t.Status)) t.ClosedAt=closed||t.ClosedAt; t.UpdatedAt=last||t.UpdatedAt;
    if(before!==t.CreatedAt+'|'+t.ClosedAt+'|'+t.UpdatedAt){ writeTicket_(t); n++; } else writeTicket_(t);   // rewrite all as text
  });
  metaSet_('tk_date_repair_v1','repaired '+n+' tickets');
}
/** One-time (v6.1): assign every existing unassigned ticket to TICKET_DEFAULT_ASSIGNEE. */
function tkDefaultAssignMigrate_(){
  if(metaGet_('tk_default_assignee_v1')) return;
  var n=0; readTickets_().forEach(function(t){ if(!t.AssignedTo){ t.AssignedTo=TICKET_DEFAULT_ASSIGNEE; hist_(t,'system','إسناد تلقائي إلى '+TICKET_DEFAULT_ASSIGNEE,''); writeTicket_(t); n++; } });
  metaSet_('tk_default_assignee_v1','assigned '+n+' tickets to '+TICKET_DEFAULT_ASSIGNEE);
}
function ticketsSheet_(){
  var sh = sheet_('Tickets', TICKET_COLS);
  var lastCol = Math.max(sh.getLastColumn(),1), head = sh.getRange(1,1,1,lastCol).getValues()[0];
  var miss = TICKET_COLS.filter(function(c){ return head.indexOf(c) < 0; });
  if(miss.length) sh.getRange(1,lastCol+1,1,miss.length).setValues([miss]);
  return sh;
}
function readTickets_(){
  var sh = ticketsSheet_(), v = sh.getDataRange().getValues(); if(v.length < 2) return [];
  // v6.2: a Date cell is read back in the SPREADSHEET's time zone (the one it was parsed in), so it no longer drifts
  var head = v[0], out = [], tz = ss_().getSpreadsheetTimeZone() || Session.getScriptTimeZone() || 'Asia/Riyadh';
  for(var r=1;r<v.length;r++){ if(!v[r][head.indexOf('TicketID')]) continue;
    var o = { _row:r+1 }; TICKET_COLS.forEach(function(c){ var i=head.indexOf(c), x=i>=0?v[r][i]:'';
      // v6.0: the Sheet turns "2026-12-07 10:00:00" into a Date — keep it as the same text
      o[c] = (x instanceof Date) ? Utilities.formatDate(x, tz, 'yyyy-MM-dd HH:mm:ss') : String(x==null?'':x); });
    out.push(o); }
  return out;
}
function writeTicket_(t){
  var sh = ticketsSheet_(), head = sh.getRange(1,1,1,sh.getLastColumn()).getValues()[0];
  var row = head.map(function(c){ return t[c] !== undefined ? t[c] : ''; });
  // v6.2: write as plain text so the Sheet never converts "2026-12-07 10:00:00" into a Date again
  var at = t._row || (sh.getLastRow() + 1);
  t._row = at;
  sh.getRange(at,1,1,head.length).setNumberFormat('@').setValues([row.map(function(x){ return x==null ? '' : String(x); })]);
}
function pubTicket_(t){ var o = {}; TICKET_COLS.forEach(function(c){ o[c]=t[c]; }); return o; }
function hist_(t, email, act, text){
  var h = []; try { h = JSON.parse(t.History || '[]'); } catch(e) {}
  h.push({ at:nowStr_(), by:email, act:act, text:String(text||'').slice(0,1000) });
  t.History = JSON.stringify(h);
}
function listTicketsSvc(){
  var email = currentUser_(); if(!email) return { ok:false, error:'unauthorized' };
  try { itocEditorsSeed_(); } catch(e) {}
  try { sgSignersMigrate_(); } catch(e) {}
  try { tkDateRepair_(); } catch(e) {}
  try { tkDefaultAssignMigrate_(); } catch(e) {}
  var all = can_(email,'edit'), seeAll = all || sgIsFixedSigner_(email);   // fixed report signers see every ticket (read-only)
  var list = readTickets_().filter(function(t){
      if(tkIsTask_(t)) return seeAll || t.Reporter.toLowerCase() === email || tkAssignee_(t) === email;   // tasks: team, report signers, creator, assignee
      return seeAll || t.Reporter.toLowerCase() === email; }).map(pubTicket_).map(sgDecorate_);
  return { ok:true, tickets:list, manage:all, me:email, signers:sgFixed_() };
}
function createTicketSvc(d){
  var email = currentUser_(); if(!email) return { ok:false, error:'unauthorized' };
  d = d || {};
  var title = String(d.Title||'').trim().slice(0,150), desc = String(d.Description||'').trim().slice(0,3000);
  var isTask = d.Kind === 'task';
  if(isTask && !can_(email,'edit')) return { ok:false, error:'forbidden' };
  if((!isTask && !d.RoomID) || !title) return { ok:false, error:'required' };
  var room = d.RoomID ? listRooms_().filter(function(r){ return r.RoomID === d.RoomID; })[0] : null;
  if(d.RoomID && !room) return { ok:false, error:'room' };
  room = room || { RoomID:'', RoomName:'', Building:'' };
  var asg = String(d.AssignedTo||'').trim().toLowerCase();
  if(isTask){ if(!asg) asg = TICKET_DEFAULT_ASSIGNEE; if(asg.split('@')[1] !== ALLOWED_DOMAIN) return { ok:false, error:'domain' }; }
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var pre = isTask ? 'M-' : 'T-', max = 0;
    readTickets_().forEach(function(t){ if(t.TicketID.indexOf(pre)!==0) return; var m=/(\d+)$/.exec(t.TicketID); if(m) max=Math.max(max,parseInt(m[1],10)); });
    var now = nowStr_();
    var t = { TicketID:pre+('0000'+(max+1)).slice(-4), CreatedAt:now, Reporter:email, Kind:isTask?'task':'ticket',
      RoomID:room.RoomID, RoomName:room.RoomName, Building:room.Building,
      DeviceID:String(d.DeviceID||'').slice(0,40), DeviceName:String(d.DeviceName||'').slice(0,120),
      Category:String(d.Category||'أخرى').slice(0,60), Priority: TICKET_PRIO.indexOf(d.Priority)>=0 ? d.Priority : 'متوسط',
      Title:title, Description:desc, Status:'جديد', AssignedTo:isTask?asg:TICKET_DEFAULT_ASSIGNEE, UpdatedAt:now, UpdatedBy:email,
      ClosedAt:'', ClosedBy:'', Resolution:'', History:'[]' };
    hist_(t, email, 'إنشاء', title);
    if(isTask) hist_(t, email, 'إسناد إلى '+asg, ''); else hist_(t, 'system', 'إسناد تلقائي إلى '+TICKET_DEFAULT_ASSIGNEE, '');
    writeTicket_(t);
  } finally { lock.releaseLock(); }
  logAccess_(email, (isTask?'TaskCreate:':'TicketCreate:') + t.TicketID);
  try { if(isTask) ntOnTaskAssigned_(t, email); else ntOnCreated_(t); if(t.Notified) writeTicket_(t); } catch(e) {}
  var res = listTicketsSvc(); res.created = t.TicketID; return res;
}
// action: status | assign | note | close | reopen
function updateTicketSvc(id, action, value, note){
  var email = currentUser_(); if(!email) return { ok:false, error:'unauthorized' };
  var t = readTickets_().filter(function(x){ return x.TicketID === id; })[0];
  if(!t) return { ok:false, error:'notfound' };
  var manage = can_(email,'edit'), own = t.Reporter.toLowerCase() === email;
  if(tkIsTask_(t) && tkAssignee_(t) === email && action !== 'assign') manage = true;   // the assignee works on the task
  if(!manage && !(own && (action === 'note' || action === 'cancel'))) return { ok:false, error:'forbidden' };   // v10.7: the reporter may cancel his own request
  // v9.2: once anyone has signed the report the document is locked — remove the signature(s) first to edit
  if(Object.keys(sgSigs_(t)).length) return { ok:false, error:'signedLocked' };
  var prevAsg = tkAssignee_(t);
  value = String(value==null?'':value).trim(); note = String(note||'').trim();
  if(action === 'status'){
    if(TICKET_STATUS.indexOf(value) < 0 || tkClosed_(value)) return { ok:false, error:'status' };
    if(tkClosed_(t.Status) || tkVoid_(t.Status)) return { ok:false, error:'closed' };
    hist_(t, email, 'الحالة: ' + t.Status + ' ← ' + value, note); t.Status = value;
  } else if(action === 'assign'){
    if(value && value.split('@')[1] !== ALLOWED_DOMAIN) return { ok:false, error:'domain' };
    hist_(t, email, value ? 'إسناد إلى ' + value : 'إلغاء الإسناد', note); t.AssignedTo = value.toLowerCase();
    if(value && t.Status === 'جديد') t.Status = 'قيد المعالجة';
  } else if(action === 'note'){
    if(!value) return { ok:false, error:'required' }; hist_(t, email, 'ملاحظة', value);
  } else if(action === 'close'){
    if(!value) return { ok:false, error:'resolution' };
    if(tkVoid_(t.Status)) return { ok:false, error:'closed' };
    t.Status = TICKET_DONE; t.ClosedAt = nowStr_(); t.ClosedBy = email; t.Resolution = value.slice(0,2000);
    hist_(t, email, 'تم الإصلاح', value);
  } else if(action === 'cancel' || action === 'adminclose'){
    if(!value) return { ok:false, error:'reason' };
    if(tkClosed_(t.Status) || tkVoid_(t.Status)) return { ok:false, error:'closed' };
    t.Status = action === 'cancel' ? 'ملغى' : 'مغلق إدارياً'; t.ClosedAt = nowStr_(); t.ClosedBy = email; t.Resolution = value.slice(0,2000);
    hist_(t, email, action === 'cancel' ? 'إلغاء الطلب وإغلاقه' : 'إغلاق الطلب دون تنفيذ', value);
  } else if(action === 'reopen'){
    if(!tkClosed_(t.Status) && !tkVoid_(t.Status)) return { ok:false, error:'status' };
    t.Status = 'قيد المعالجة'; t.ClosedAt = ''; t.ClosedBy = ''; hist_(t, email, 'إعادة فتح', note || value);
  } else return { ok:false, error:'action' };
  t.UpdatedAt = nowStr_(); t.UpdatedBy = email;
  if(action === 'close'){ try { if(tkIsTask_(t)) ntOnTaskDone_(t); else ntOnFixed_(t); } catch(e) {} }   // v8.5: tasks → Task Report signature request
  if(action === 'close' || action === 'cancel' || action === 'adminclose'){ try { ntOnSolvedCopy_(t); } catch(e) {} }   // v10.8: copy group → «issue resolved» / cancelled notice
  if(action === 'reopen' && tkIsTask_(t)){ try { var nf=JSON.parse(t.Notified||'{}'); delete nf.taskDone; delete nf.signRemindN; delete nf.signRemindAt; t.Notified=JSON.stringify(nf); } catch(e) {} }
  if(action === 'assign' && tkIsTask_(t) && tkAssignee_(t) && tkAssignee_(t) !== prevAsg){ try { ntOnTaskAssigned_(t, email); } catch(e) {} }
  writeTicket_(t);
  logAccess_(email, 'Ticket:' + id + ':' + action);
  return listTicketsSvc();
}

/* ---------- v8.7 · Ticket / task attachments (photos and videos) ----------
   Files go to a private Drive folder «Digital Rooms Platform — Ticket attachments», shared with SRU accounts only (view).
   Attachments = JSON [{id,name,mime,size,by,at}]. Anyone who can see the ticket may add; the uploader or an admin may delete. */
var TK_ATT_MAX_BYTES = 25 * 1024 * 1024, TK_ATT_MAX_FILES = 15;
function tkAttFolder_(){ return sgFolder_('RDT_TK_ATT_FOLDER_ID','Digital Rooms Platform — Ticket attachments'); }
function tkAtts_(t){ try { var a=JSON.parse(t.Attachments||'[]'); return Array.isArray(a)?a:[]; } catch(e){ return []; } }
function tkAttCanSee_(email,t){ return sgCanSee_(email,t); }
function uploadTicketAttachmentSvc(ticketId, filename, mimeType, dataBase64, caption){
  var email = currentUser_(); if(!email) return { ok:false, error:'unauthorized' };
  mimeType = String(mimeType||'');
  if(!/^(image|video)\//.test(mimeType)) return { ok:false, error:'attType' };
  var bytes = Utilities.base64Decode(String(dataBase64||''));
  if(!bytes.length) return { ok:false, error:'attEmpty' };
  if(bytes.length > TK_ATT_MAX_BYTES) return { ok:false, error:'attSize' };
  var lock = LockService.getScriptLock(); lock.waitLock(30000);
  try {
    var t = readTickets_().filter(function(x){ return x.TicketID===ticketId; })[0];
    if(!t) return { ok:false, error:'notfound' };
    if(!tkAttCanSee_(email,t)) return { ok:false, error:'forbidden' };
    var list = tkAtts_(t); if(list.length >= TK_ATT_MAX_FILES) return { ok:false, error:'attMany' };
    var name = String(filename||'file').replace(/[\\/:*?"<>|]+/g,'_').slice(0,120);
    var file = tkAttFolder_().createFile(Utilities.newBlob(bytes, mimeType, ticketId+'_'+name));
    try { file.setSharing(DriveApp.Access.DOMAIN_WITH_LINK, DriveApp.Permission.VIEW); } catch(e) {}
    var cap = String(caption||'').trim().slice(0,300);   // v8.8: caption under the photo / video
    list.push({ id:file.getId(), name:name, mime:mimeType, size:bytes.length, by:email, at:nowStr_(), caption:cap });
    try { if(cap) file.setDescription(cap); } catch(e) {}
    t.Attachments = JSON.stringify(list);
    hist_(t, email, 'إرفاق '+(/^video/.test(mimeType)?'فيديو':'صورة'), name+(cap?' — '+cap:''));
    t.UpdatedAt = nowStr_(); t.UpdatedBy = email; writeTicket_(t);
    return { ok:true, ticketId:ticketId, attachments:list };
  } finally { lock.releaseLock(); }
}
function deleteTicketAttachmentSvc(ticketId, fileId){
  var email = currentUser_(); if(!email) return { ok:false, error:'unauthorized' };
  var lock = LockService.getScriptLock(); lock.waitLock(30000);
  try {
    var t = readTickets_().filter(function(x){ return x.TicketID===ticketId; })[0];
    if(!t) return { ok:false, error:'notfound' };
    var list = tkAtts_(t), a = list.filter(function(x){ return x.id===fileId; })[0];
    if(!a) return { ok:false, error:'notfound' };
    if(String(a.by).toLowerCase()!==email && !can_(email,'users')) return { ok:false, error:'forbidden' };
    try { DriveApp.getFileById(fileId).setTrashed(true); } catch(e) {}
    t.Attachments = JSON.stringify(list.filter(function(x){ return x.id!==fileId; }));
    hist_(t, email, 'حذف مرفق', a.name); t.UpdatedAt = nowStr_(); t.UpdatedBy = email; writeTicket_(t);
    return { ok:true, ticketId:ticketId, attachments:tkAtts_(t) };
  } finally { lock.releaseLock(); }
}

/** v8.8: add / edit the caption under an attachment (its uploader or an admin). */
function setTicketAttachmentCaptionSvc(ticketId, fileId, caption){
  var email = currentUser_(); if(!email) return { ok:false, error:'unauthorized' };
  var lock = LockService.getScriptLock(); lock.waitLock(30000);
  try {
    var t = readTickets_().filter(function(x){ return x.TicketID===ticketId; })[0];
    if(!t) return { ok:false, error:'notfound' };
    var list = tkAtts_(t), a = list.filter(function(x){ return x.id===fileId; })[0];
    if(!a) return { ok:false, error:'notfound' };
    if(String(a.by).toLowerCase()!==email && !can_(email,'users')) return { ok:false, error:'forbidden' };
    a.caption = String(caption||'').trim().slice(0,300); a.captionBy = email; a.captionAt = nowStr_();
    try { DriveApp.getFileById(fileId).setDescription(a.caption); } catch(e) {}
    t.Attachments = JSON.stringify(list);
    hist_(t, email, 'تعليق على مرفق', a.name+(a.caption?' — '+a.caption:''));
    t.UpdatedAt = nowStr_(); t.UpdatedBy = email; writeTicket_(t);
    return { ok:true, ticketId:ticketId, attachments:list };
  } finally { lock.releaseLock(); }
}
