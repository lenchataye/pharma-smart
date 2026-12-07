/**
 * PHARMA SMART - Google Apps Script contact form handler
 *
 * Deploy as: Web App
 *   Execute as:       Me
 *   Who has access:   Anyone
 *
 * All contact notifications are delivered to PHARMA_SMART_RECIPIENT below
 * (lenchataye@gmail.com). No credentials are stored in the frontend.
 *
 * How the frontend confirms delivery:
 *   The website posts the form into a hidden iframe. This script answers with
 *   a tiny HTML page that postMessages { source: 'pharma-smart-contact',
 *   status: 'success' | 'error', token } back to the website. The website only
 *   shows the success notification after receiving that confirmation.
 */

var PHARMA_SMART_RECIPIENT = 'lenchataye@gmail.com';
var PHARMA_SMART_SENDER_NAME = 'PHARMA SMART Website';
var PHARMA_SMART_WEBSITE = 'PHARMA SMART';

function doPost(e) {
  var p = extractParams_(e);
  try {
    var validationError = validate_(p);
    if (validationError) return resultPage_('error', validationError, p.token);

    var data = {
      name: clean_(p.name, 80),
      email: clean_(p.email, 120),
      phone: clean_(p.phone, 40) || 'Not provided',
      subject: clean_(p.subject, 120),
      message: clean_(p.message, 2000),
      page: clean_(p.page || '', 300),
      website: clean_(p.website || PHARMA_SMART_WEBSITE, 60),
      submittedAt: formatTimestamp_(new Date())
    };

    sendNotificationEmail_(data);
    return resultPage_('success', '', p.token);
  } catch (err) {
    Logger.log('PHARMA SMART CONTACT ERROR: ' + err);
    return resultPage_('error', 'We could not send your message right now. Please try again.', p.token);
  }
}

function doGet() {
  return json_({ status: 'ok', service: 'PHARMA SMART contact endpoint' });
}

/* ============================================================
   RESULT PAGE (hidden iframe -> postMessage to the website)
   ============================================================ */
function resultPage_(status, message, token) {
  var ok = status === 'success';
  var safeToken = String(token == null ? '' : token).replace(/[^A-Za-z0-9_.-]/g, '').slice(0, 80);
  var payload = JSON.stringify({
    source: 'pharma-smart-contact',
    status: ok ? 'success' : 'error',
    token: safeToken,
    message: message || ''
  }).replace(/</g, '\\u003c');

  var title = ok ? 'Message sent' : 'Message not sent';
  var text = ok
    ? 'Thank you. Your message has been sent to PHARMA SMART.'
    : (message || 'Something went wrong while sending your message.');

  return HtmlService.createHtmlOutput(
    '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>' + escapeHtml_(title) + '</title>' +
    '<style>' +
    'body{margin:0;padding:24px;min-height:100vh;display:flex;align-items:center;justify-content:center;' +
    'font-family:Arial,Helvetica,sans-serif;background:#F0FDFA;color:#134E4A;}' +
    '.card{max-width:460px;background:#fff;border:1px solid #CCFBF1;border-radius:16px;padding:32px;text-align:center;' +
    'box-shadow:0 10px 30px rgba(13,148,136,.12);}' +
    '.mark{width:54px;height:54px;line-height:54px;border-radius:50%;margin:0 auto 14px;font-size:26px;color:#fff;' +
    'background:' + (ok ? '#0D9488' : '#DC2626') + ';}' +
    'h1{font-size:20px;margin:0 0 8px;}p{font-size:14px;line-height:1.6;margin:0;color:#4B5563;}' +
    '</style></head><body>' +
    '<div class="card"><div class="mark">' + (ok ? '&#10003;' : '!') + '</div>' +
    '<h1>' + escapeHtml_(title) + '</h1><p>' + escapeHtml_(text) + '</p></div>' +
    '<script>(function(){var payload=' + payload + ';' +
    'function send(){try{window.top.postMessage(payload,"*")}catch(e){}' +
    'try{window.parent.postMessage(payload,"*")}catch(e2){}}' +
    'send();setTimeout(send,400);setTimeout(send,1400);})();<\/script>' +
    '</body></html>'
  );
}

/* ============================================================
   EMAIL NOTIFICATION
   ============================================================ */
function sendNotificationEmail_(data) {
  var mailSubject = 'New Contact Message | PHARMA SMART';
  MailApp.sendEmail({
    to: PHARMA_SMART_RECIPIENT,
    subject: mailSubject,
    replyTo: data.email,
    name: PHARMA_SMART_SENDER_NAME,
    body: buildPlainTextEmail_(data),
    htmlBody: buildHtmlEmail_(data)
  });
  Logger.log('PHARMA SMART contact email sent to ' + PHARMA_SMART_RECIPIENT);
}

function buildPlainTextEmail_(data) {
  return [
    'PHARMA SMART - New Contact Message',
    '',
    'You received a new message from the PHARMA SMART website contact form.',
    '',
    '--------------------------------------------',
    'Full Name:   ' + data.name,
    'Email:       ' + data.email,
    'Phone:       ' + data.phone,
    'Subject:     ' + data.subject,
    'Submitted:   ' + data.submittedAt,
    '--------------------------------------------',
    '',
    'MESSAGE',
    data.message,
    '',
    'Reply directly to this email to answer ' + data.name + '.',
    'Source: PHARMA SMART website contact form',
    data.page ? 'Page: ' + data.page : ''
  ].join('\n');
}

function buildHtmlEmail_(data) {
  var name = escapeHtml_(data.name);
  var email = escapeHtml_(data.email);
  var phone = escapeHtml_(data.phone);
  var subject = escapeHtml_(data.subject);
  var messageHtml = escapeHtml_(data.message).replace(/\r\n|\r|\n/g, '<br>');
  var submittedAt = escapeHtml_(data.submittedAt);
  var page = escapeHtml_(data.page || '');
  var mailtoLink = 'mailto:' + String(data.email).replace(/"/g, '%22').trim();

  var label = function (t) {
    return '<div style="font-size:11px;line-height:1.4;font-weight:700;color:#64748B;letter-spacing:.08em;text-transform:uppercase;margin:0 0 5px 0;">' + t + '</div>';
  };
  var value = function (t) {
    return '<div style="font-size:15px;line-height:1.55;color:#18352F;font-weight:600;margin:0;word-break:break-word;">' + t + '</div>';
  };

  return '<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">' +
  '<html xmlns="http://www.w3.org/1999/xhtml" lang="en"><head><meta charset="utf-8">' +
  '<meta http-equiv="Content-Type" content="text/html; charset=UTF-8">' +
  '<meta name="viewport" content="width=device-width, initial-scale=1.0">' +
  '<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">' +
  '<title>New Contact Message | PHARMA SMART</title>' +
  '<!--[if mso]><style type="text/css">body,table,td,a{font-family:Arial,Helvetica,sans-serif !important;}</style><![endif]-->' +
  '<style type="text/css">' +
  'body{margin:0 !important;padding:0 !important;width:100% !important;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;}' +
  'table{border-collapse:collapse;mso-table-lspace:0pt;mso-table-rspace:0pt;}' +
  'img{border:0;outline:none;text-decoration:none;-ms-interpolation-mode:bicubic;}' +
  'a{text-decoration:none;}' +
  '@media only screen and (max-width:620px){' +
  '.email-container{width:100% !important;}' +
  '.mobile-pad{padding-left:20px !important;padding-right:20px !important;}' +
  '.stack{display:block !important;width:100% !important;max-width:100% !important;padding-left:0 !important;padding-right:0 !important;}' +
  '.reply-btn{display:block !important;width:100% !important;box-sizing:border-box !important;text-align:center !important;}' +
  '}' +
  '</style></head>' +
  '<body style="margin:0;padding:0;background:#EEF6F2;font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,Helvetica,Arial,sans-serif;color:#1E293B;">' +
  '<div style="display:none;font-size:1px;color:#EEF6F2;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">New contact message from ' + name + ' on the PHARMA SMART website.</div>' +
  '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#EEF6F2;">' +
  '<tr><td align="center" style="padding:30px 14px 38px 14px;">' +
  '<table role="presentation" class="email-container" width="640" cellpadding="0" cellspacing="0" border="0" style="width:640px;max-width:640px;background:#FFFFFF;border-radius:16px;overflow:hidden;box-shadow:0 6px 26px rgba(13,77,66,.10);">' +

  /* Header */
  '<tr><td class="mobile-pad" style="background:#0B6B5D;padding:34px 40px 30px 40px;">' +
  '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center">' +
  '<div style="display:inline-block;width:54px;height:54px;line-height:54px;border-radius:14px;background:#119B83;border:1px solid #2DB39B;font-size:26px;font-weight:700;color:#FFFFFF;text-align:center;margin-bottom:16px;">+</div>' +
  '<div style="font-size:13px;letter-spacing:.22em;font-weight:700;color:#C8F5E8;margin:0 0 8px 0;">PHARMA SMART</div>' +
  '<h1 style="margin:0 0 8px 0;font-size:27px;line-height:1.25;font-weight:700;color:#FFFFFF;">New Contact Message</h1>' +
  '<p style="margin:0;font-size:14px;line-height:1.6;color:#D9F5EE;">You received a new message from the PHARMA SMART website.</p>' +
  '</td></tr></table></td></tr>' +

  /* Status banner */
  '<tr><td class="mobile-pad" style="padding:0 40px;">' +
  '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:-16px;">' +
  '<tr><td style="background:#0D9488;border-radius:10px;padding:14px 18px;border-left:4px solid #7CE8D0;">' +
  '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' +
  '<td style="font-size:14px;line-height:1.4;font-weight:700;color:#FFFFFF;">Contact form submission</td>' +
  '<td align="right" style="font-size:12px;line-height:1.4;color:#D9F5EE;white-space:nowrap;">&#128339; ' + submittedAt + '</td>' +
  '</tr></table></td></tr></table></td></tr>' +

  /* Sender information */
  '<tr><td class="mobile-pad" style="padding:26px 40px 6px 40px;">' +
  '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;">' +
  '<tr><td style="padding:20px 22px 6px 22px;">' +
  '<div style="font-size:12px;line-height:1.4;font-weight:700;color:#0B6B5D;letter-spacing:.08em;text-transform:uppercase;margin:0 0 16px 0;">Sender information</div>' +
  '</td></tr>' +
  '<tr><td style="padding:0 22px 18px 22px;">' +
  '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' +
  '<td class="stack" width="50%" valign="top" style="padding:0 10px 16px 0;">' + label('&#128100; Full Name') + value(name) + '</td>' +
  '<td class="stack" width="50%" valign="top" style="padding:0 0 16px 10px;">' + label('&#9993; Email Address') +
  '<div style="font-size:15px;line-height:1.55;font-weight:600;margin:0;word-break:break-word;"><a href="mailto:' + email + '" style="color:#0D9488;">' + email + '</a></div></td>' +
  '</tr><tr>' +
  '<td class="stack" width="50%" valign="top" style="padding:0 10px 0 0;">' + label('&#128222; Phone Number') + value(phone) + '</td>' +
  '<td class="stack" width="50%" valign="top" style="padding:0 0 0 10px;">' + label('&#128204; Subject') + value(subject) + '</td>' +
  '</tr></table></td></tr></table></td></tr>' +

  /* Message */
  '<tr><td class="mobile-pad" style="padding:20px 40px 6px 40px;">' +
  '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;box-shadow:0 2px 8px rgba(15,23,42,.04);">' +
  '<tr><td style="padding:20px 22px 4px 22px;">' +
  '<div style="font-size:12px;line-height:1.4;font-weight:700;color:#0B6B5D;letter-spacing:.08em;text-transform:uppercase;margin:0 0 12px 0;">&#128172; Message</div>' +
  '</td></tr>' +
  '<tr><td style="padding:0 22px 22px 22px;">' +
  '<div style="background:#F7FCFA;border:1px solid #DCEFEB;border-radius:10px;padding:16px 18px;font-size:15px;line-height:1.75;color:#18352F;word-break:break-word;">' + messageHtml + '</div>' +
  '</td></tr></table></td></tr>' +

  /* Submission details */
  '<tr><td class="mobile-pad" style="padding:20px 40px 6px 40px;">' +
  '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;">' +
  '<tr><td style="padding:20px 22px;">' +
  '<div style="font-size:12px;line-height:1.4;font-weight:700;color:#0B6B5D;letter-spacing:.08em;text-transform:uppercase;margin:0 0 14px 0;">Submission details</div>' +
  '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' +
  '<tr><td style="padding:0 0 10px 0;border-bottom:1px solid #E2E8F0;">' + label('&#128339; Submitted') +
  '<div style="font-size:14px;line-height:1.5;color:#1E293B;font-weight:500;">' + submittedAt + '</div></td></tr>' +
  '<tr><td style="padding:10px 0;border-bottom:1px solid #E2E8F0;">' + label('&#127757; Website') +
  '<div style="font-size:14px;line-height:1.5;color:#1E293B;font-weight:500;">PHARMA SMART - Intelligent Pharmacy Management Platform</div></td></tr>' +
  '<tr><td style="padding:10px 0;border-bottom:1px solid #E2E8F0;">' + label('&#9993; Reply-To') +
  '<div style="font-size:14px;line-height:1.5;font-weight:500;word-break:break-word;"><a href="mailto:' + email + '" style="color:#0D9488;">' + email + '</a></div></td></tr>' +
  '<tr><td style="padding:10px 0 0 0;">' + label('Source') +
  '<div style="font-size:14px;line-height:1.5;color:#1E293B;font-weight:500;">PHARMA SMART website contact form</div>' +
  (page ? '<div style="font-size:12px;line-height:1.5;color:#94A3B8;margin-top:4px;word-break:break-all;">' + page + '</div>' : '') +
  '</td></tr></table></td></tr></table></td></tr>' +

  /* Reply button */
  '<tr><td align="center" class="mobile-pad" style="padding:26px 40px 8px 40px;">' +
  '<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>' +
  '<td align="center" style="border-radius:10px;background:#0D9488;">' +
  '<a href="' + mailtoLink + '" class="reply-btn" style="display:inline-block;padding:13px 30px;font-size:15px;line-height:1.4;font-weight:700;color:#FFFFFF;border-radius:10px;border:1px solid #0D9488;">Reply to ' + name + '</a>' +
  '</td></tr></table></td></tr>' +

  /* Footer */
  '<tr><td class="mobile-pad" style="padding:16px 40px 34px 40px;">' +
  '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' +
  '<td align="center" style="border-top:1px solid #E2E8F0;padding-top:22px;">' +
  '<p style="margin:0 0 4px 0;font-size:14px;line-height:1.5;font-weight:700;color:#0B6B5D;">PHARMA SMART</p>' +
  '<p style="margin:0 0 8px 0;font-size:12px;line-height:1.5;color:#64748B;">Intelligent Pharmacy Management Platform</p>' +
  '<p style="margin:0;font-size:11px;line-height:1.5;color:#94A3B8;">This notification was generated automatically by the PHARMA SMART website contact form.</p>' +
  '<p style="margin:6px 0 0 0;font-size:11px;line-height:1.5;color:#94A3B8;">Reply directly to this email to answer the sender.</p>' +
  '</td></tr></table></td></tr>' +

  '</table></td></tr></table></body></html>';
}

/* ============================================================
   HELPERS
   ============================================================ */
function extractParams_(e) {
  var p = {};
  if (e && e.parameter) {
    Object.keys(e.parameter).forEach(function (k) { p[k] = e.parameter[k]; });
  }
  if (e && e.postData && e.postData.contents) {
    var type = (e.postData.type || '').toLowerCase();
    var bodyText = e.postData.contents;
    if (type.indexOf('application/json') > -1 || (bodyText && bodyText.trim().charAt(0) === '{')) {
      try {
        var body = JSON.parse(bodyText) || {};
        Object.keys(body).forEach(function (k) { p[k] = body[k]; });
      } catch (ignore) {}
    } else if (type.indexOf('application/x-www-form-urlencoded') > -1) {
      bodyText.split('&').forEach(function (pair) {
        if (!pair) return;
        var idx = pair.indexOf('=');
        var key = decodeURIComponent((idx > -1 ? pair.slice(0, idx) : pair).replace(/\+/g, ' '));
        var val = decodeURIComponent((idx > -1 ? pair.slice(idx + 1) : '').replace(/\+/g, ' '));
        if (key && !(key in p)) p[key] = val;
      });
    }
  }
  return p;
}

function validate_(p) {
  var name = clean_(p.name, 80);
  var email = clean_(p.email, 120);
  var subject = clean_(p.subject, 120);
  var message = clean_(p.message, 2000);
  var phone = clean_(p.phone, 40);
  var company = clean_(p.company, 120); // honeypot
  if (company) return 'Invalid submission.';
  if (name.length < 2) return 'Please enter your full name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return 'Please enter a valid email address.';
  if (phone && phone !== 'Not provided' && !/^[0-9+()\-\s]{7,30}$/.test(phone)) return 'Please enter a valid phone number.';
  if (subject.length < 3) return 'Please enter a subject.';
  if (message.length < 10) return 'Please write a message (at least 10 characters).';
  return '';
}

function formatTimestamp_(d) {
  try {
    return Utilities.formatDate(d, Session.getScriptTimeZone(), "EEEE, MMMM d, yyyy 'at' h:mm a z");
  } catch (err) {
    return d.toString();
  }
}

function clean_(v, max) {
  return String(v == null ? '' : v).replace(/\r/g, '').trim().slice(0, max);
}

function escapeHtml_(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
