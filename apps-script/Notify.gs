/**
 * =====================================================================
 *  Digital Rooms Platform — Ticket e-mail notifications · v7.3
 *  Sent from the account that deploys the web app (MailApp).
 *
 *    created   → reporter + NOTIFY.team                         (immediately)
 *    fixed     → the 4 Service-Report signers: signature request   (immediately)
 *    reminder  → NOTIFY.team, 24 h after opening if not fixed yet, and
 *                24 h after «Fixed» if the report is not fully signed
 *    escalate  → NOTIFY.escalate when a ticket is open more than 48 h,
 *                and NOTIFY.escalateInfo is told the ticket was escalated
 *
 *  Reminders / escalations run from an hourly trigger: run setupTicketNotifications() ONCE
 *  from the Apps Script editor (it asks for the e-mail permission and creates the trigger).
 *  Each notice is sent once per ticket; what was sent is kept in the ticket's Notified column.
 * =====================================================================
 */
var NOTIFY = {
  team:         ['av@sr.edu.sa','m.omar@sr.edu.sa','m.elmahdy@sr.edu.sa'],
  escalate:     ['nabounar@sr.edu.sa','m.elmahdy@sr.edu.sa'],
  escalateInfo: ['av@sr.edu.sa'],
  manualRemind: ['av@sr.edu.sa'],   // v7.4: «📧 تذكير» button on every ticket
  remindHours: 24, escalateHours: 48, signRemindHours: 24
};
var NOTIFY_APP_URL = 'https://script.google.com/a/macros/sr.edu.sa/s/AKfycbwX4dYFJ_YQsXZY3cUBxLfwy2mbsFb0acLl6GejTYnMjNOKNwrPzmMuE6N1O1YS1ngT/exec';
var NOTIFY_SENDER = 'منصة القاعات الرقمية · Digital Rooms Platform';

/* ---------- helpers ---------- */
function ntFlags_(t){ try { var f=JSON.parse(t.Notified||'{}'); return (f&&typeof f==='object')?f:{}; } catch(e){ return {}; } }
function ntUniq_(list){ var s={}, out=[]; list.forEach(function(e){ e=String(e||'').trim().toLowerCase(); if(/@sr\.edu\.sa$/.test(e) && !s[e]){ s[e]=1; out.push(e); } }); return out; }
function ntDate_(s){ var m=/^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d):?(\d\d)?/.exec(String(s||'')); return m?new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5],+(m[6]||0)):null; }
function ntHoursSince_(s){ var d=ntDate_(s); return d?(Date.now()-d.getTime())/36e5:0; }
function ntEsc_(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
function ntSignersOf_(t){
  var m=sgFixed_(), sg=sgSigs_(t), all=[], pending=[];
  Object.keys(SG_ROLES).forEach(function(k){ var who=sgSignerOf_(k,t); if(!who) return; all.push(who); if(!sg[k]) pending.push({role:SG_ROLES[k],email:who}); });
  return { all:ntUniq_(all), pending:pending };
}
function ntMail_(to, subject, titleAr, titleEn, color, t, extraAr, extraEn){
  to=ntUniq_(to); if(!to.length) return false;
  var rows=[['رقم البلاغ · Ticket',t.TicketID],['القاعة · Room',t.RoomName+(t.Building?' — '+t.Building:'')],['الجهاز · Device',t.DeviceName||'—'],
    ['نوع المشكلة · Type',t.Category],['الأولوية · Priority',t.Priority],['الحالة · Status',t.Status],['المبلّغ · Reported by',t.Reporter],
    ['المسند إليه · Assigned to',t.AssignedTo||'—'],['تاريخ الفتح · Opened',t.CreatedAt]];
  if(t.ClosedAt) rows.push(['تاريخ الإصلاح · Fixed',t.ClosedAt]);
  if(t.Resolution) rows.push(['الحل · Resolution',t.Resolution]);
  var html='<div style="font-family:Tahoma,Arial,sans-serif;max-width:640px;margin:auto;border:1px solid #e5e0ee;border-radius:12px;overflow:hidden">'
   +'<div style="background:'+color+';color:#fff;padding:14px 18px"><div style="font-size:18px;font-weight:bold" dir="rtl">'+ntEsc_(titleAr)+'</div><div style="font-size:13px;opacity:.9">'+ntEsc_(titleEn)+'</div></div>'
   +'<div style="padding:14px 18px" dir="rtl"><div style="font-size:16px;font-weight:bold;margin-bottom:8px">'+ntEsc_(t.Title)+'</div>'
   +(t.Description?'<div style="background:#faf8fd;border-radius:8px;padding:8px 10px;margin-bottom:10px;white-space:pre-wrap">'+ntEsc_(t.Description)+'</div>':'')
   +(extraAr?'<div style="background:#fff7ed;border:1px solid #fdba74;border-radius:8px;padding:8px 10px;margin-bottom:10px">'+extraAr+(extraEn?'<div dir="ltr" style="color:#555;font-size:12px;margin-top:4px">'+extraEn+'</div>':'')+'</div>':'')
   +'<table style="width:100%;border-collapse:collapse;font-size:13px">'+rows.map(function(r){ return '<tr><td style="padding:5px 8px;border-bottom:1px solid #eee;color:#666;white-space:nowrap">'+r[0]+'</td><td style="padding:5px 8px;border-bottom:1px solid #eee">'+ntEsc_(r[1])+'</td></tr>'; }).join('')+'</table>'
   +'<div style="text-align:center;margin:16px 0 6px"><a href="'+NOTIFY_APP_URL+'" style="background:#3b0f6b;color:#fff;text-decoration:none;padding:10px 22px;border-radius:8px;font-weight:bold">فتح مركز البلاغات · Open Tickets Center</a></div></div>'
   +'<div style="background:#f6f3fa;color:#777;font-size:11px;padding:8px 18px;text-align:center">Digital Rooms Platform · ITOC — ICTD, Sulaiman Al Rajhi University · رسالة آلية، لا ترد عليها</div></div>';
  try {
    MailApp.sendEmail({ to:to.join(','), subject:subject, htmlBody:html, name:NOTIFY_SENDER,
      body: titleEn+'\n'+t.TicketID+' — '+t.Title+'\n'+t.RoomName+'\n'+NOTIFY_APP_URL });
    logAccess_('system','Mail:'+subject.split(' ')[0]+':'+t.TicketID+' → '+to.join(','));
    return true;
  } catch(e){ try { logAccess_('system','MailFailed:'+t.TicketID+':'+String(e.message||e).slice(0,120)); } catch(x){} return false; }
}
function ntMark_(t,key){ var f=ntFlags_(t); f[key]=nowStr_(); t.Notified=JSON.stringify(f); }

/* ---------- events (called from Code.gs) ---------- */
function ntOnCreated_(t){
  if(ntMail_([t.Reporter].concat(NOTIFY.team), '['+t.TicketID+'] بلاغ جديد · New ticket — '+t.Title,
      'تم فتح بلاغ جديد', 'A new ticket has been opened', '#c2410c', t)) ntMark_(t,'created');
}
function ntOnFixed_(t){
  var s=ntSignersOf_(t);
  var list=s.pending.map(function(p){ return ntEsc_(p.role)+': '+ntEsc_(p.email); }).join('<br>');
  if(ntMail_(s.all, '['+t.TicketID+'] تم الإصلاح — مطلوب التوقيع · Fixed — signature required',
      'تم إصلاح البلاغ — مطلوب توقيع تقرير الخدمة', 'The ticket is fixed — please sign the Service Report', '#16a34a', t,
      'افتح البلاغ في مركز البلاغات ووقّع خانتك في تقرير الخدمة.<br><b>الخانات بانتظار التوقيع:</b><br>'+list,
      'Open the ticket in the Tickets Center and sign your slot of the Service Report.')) ntMark_(t,'fixed');
}

/* ---------- hourly job: reminders + escalation ---------- */
function ticketNotifyCron(){
  var lock=LockService.getScriptLock(); if(!lock.tryLock(30000)) return;
  try {
    readTickets_().forEach(function(t){
      var f=ntFlags_(t), changed=false, closed=tkClosed_(t.Status), age=ntHoursSince_(t.CreatedAt);
      if(!closed && age>=NOTIFY.remindHours && !f.remind24){
        if(ntMail_(NOTIFY.team, '['+t.TicketID+'] تذكير — بلاغ مفتوح منذ '+Math.floor(age)+' ساعة · Reminder — open ticket',
            'تذكير: البلاغ لم يُصلح بعد', 'Reminder: this ticket is still open', '#b45309', t,
            'مضى على فتح البلاغ <b>'+Math.floor(age)+' ساعة</b> ولم يُغلق بعد.', 'Open for '+Math.floor(age)+' hours and not fixed yet.')){ ntMark_(t,'remind24'); changed=true; }
      }
      if(!closed && age>=NOTIFY.escalateHours && !f.escalate48){
        var ok=ntMail_(NOTIFY.escalate, '['+t.TicketID+'] تصعيد — تجاوز البلاغ '+NOTIFY.escalateHours+' ساعة · Escalation',
            'تصعيد: تجاوز البلاغ '+NOTIFY.escalateHours+' ساعة دون إصلاح', 'Escalation: ticket open for more than '+NOTIFY.escalateHours+' hours', '#b91c1c', t,
            'مضى على فتح البلاغ <b>'+Math.floor(age)+' ساعة</b>، ويُرجى التوجيه.', 'Open for '+Math.floor(age)+' hours — your direction is requested.');
        if(ok){
          ntMail_(NOTIFY.escalateInfo, '['+t.TicketID+'] تم تصعيد البلاغ · Ticket escalated',
            'إشعار: تم تصعيد البلاغ', 'Notice: this ticket has been escalated', '#7f1d1d', t,
            'تم تصعيد البلاغ إلى: '+NOTIFY.escalate.join('، ')+' لتجاوزه '+NOTIFY.escalateHours+' ساعة دون إصلاح.',
            'Escalated to '+NOTIFY.escalate.join(', ')+' after '+NOTIFY.escalateHours+' hours without a fix.');
          ntMark_(t,'escalate48'); hist_(t,'system','تصعيد إلى '+NOTIFY.escalate.join('، '),''); changed=true;
        }
      }
      if(closed && !f.signRemind){
        var s=ntSignersOf_(t);
        if(s.pending.length && ntHoursSince_(t.ClosedAt)>=NOTIFY.signRemindHours){
          if(ntMail_(NOTIFY.team, '['+t.TicketID+'] تذكير بالتوقيع · Signature reminder',
              'تذكير: تقرير الخدمة لم تكتمل توقيعاته', 'Reminder: the Service Report is not fully signed', '#4338ca', t,
              '<b>بانتظار التوقيع:</b><br>'+s.pending.map(function(p){ return ntEsc_(p.role)+': '+ntEsc_(p.email); }).join('<br>'),
              'Signatures still pending.')){ ntMark_(t,'signRemind'); changed=true; }
        }
      }
      if(changed) writeTicket_(t);
    });
  } finally { lock.releaseLock(); }
}

/** Run ONCE from the Apps Script editor: grants the e-mail permission and creates the hourly trigger. */
function setupTicketNotifications(){
  ScriptApp.getProjectTriggers().forEach(function(tr){ if(tr.getHandlerFunction()==='ticketNotifyCron') ScriptApp.deleteTrigger(tr); });
  ScriptApp.newTrigger('ticketNotifyCron').timeBased().everyHours(1).create();
  MailApp.getRemainingDailyQuota();
  return 'OK — hourly trigger created; daily e-mail quota left: '+MailApp.getRemainingDailyQuota();
}

/** v7.4: manual reminder to NOTIFY.manualRemind from the ticket's «📧 تذكير» button; counts how many times it was sent. */
function remindTicketSvc(id){
  var email=currentUser_(); if(!email) return { ok:false, error:'unauthorized' };
  if(!can_(email,'edit')) return { ok:false, error:'forbidden' };
  var lock=LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var t=readTickets_().filter(function(x){ return x.TicketID===id; })[0]; if(!t) return { ok:false, error:'notfound' };
    var f=ntFlags_(t), n=(Number(f.manualCount)||0)+1, age=Math.floor(ntHoursSince_(t.CreatedAt));
    var ok=ntMail_(NOTIFY.manualRemind, '['+t.TicketID+'] تذكير رقم '+n+' · Reminder #'+n+' — '+t.Title,
      'تذكير رقم '+n+' بالبلاغ', 'Reminder #'+n+' about this ticket', '#9a3412', t,
      'أرسل <b>'+ntEsc_(email)+'</b> هذا التذكير. مضى على فتح البلاغ <b>'+age+' ساعة</b>'+(tkClosed_(t.Status)?'، وهو بحالة «تم الإصلاح» بانتظار التوقيع.':'، ولم يُصلح بعد.'),
      'Sent by '+ntEsc_(email)+' — open for '+age+' hours.');
    if(!ok) return { ok:false, error:'mail' };
    f.manualCount=n; f.manualLast=nowStr_(); f.manualBy=email; t.Notified=JSON.stringify(f);
    hist_(t,email,'تذكير بالبريد رقم '+n+' إلى '+NOTIFY.manualRemind.join('، '),''); t.UpdatedAt=nowStr_(); t.UpdatedBy=email; writeTicket_(t);
  } finally { lock.releaseLock(); }
  var res=listTicketsSvc(); res.reminded=id; return res;
}
