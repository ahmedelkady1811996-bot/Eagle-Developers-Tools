/* NasrTech Privacy Policy Generator for Apps — 100% client-side.
   A multi-step form builds a structured privacy policy that ONLY includes
   clauses for the platforms, data types and third-party services the user
   actually selects. Exports HTML / TXT / Markdown; includes Google Play Data
   Safety and Apple privacy-label helpers. This is a template, not legal advice.
   Answers are processed in the browser and saved to this browser's localStorage
   so a refresh does not lose them; nothing is sent to a server.

   window.__PP_PRESET = "deletion" switches to the account-deletion page builder
   (/tools/app-data-deletion-policy-generator/): a four-step form with its own
   fields (d_*) and its own document, the page Google Play asks for as the
   "Delete account URL". */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------------- strings ---------------- */
  var STR = {
    ws_title: 'Build your privacy policy', ws_sub: 'Answer a few questions and your policy builds live. Only what you select is included.',
    step1: 'Basic Info', step2: 'Platform', step3: 'Data Collection', step4: 'Third-Party Services', step5: 'User Rights', step6: 'Generate',
    back: 'Back', next: 'Next', generate: 'Generate Policy',
    copy: 'Copy', dl_html: 'HTML', dl_txt: 'TXT', dl_md: 'Markdown', preview: 'Preview', print: 'Print / PDF', reset: 'Reset', edit: 'Edit answers',
    empty: 'Your privacy policy will appear here as you fill the form.',
    trust: 'Your answers are processed in your browser and are not stored on our servers.',
    disclaimer: 'This generator provides a general privacy policy template and does not constitute legal advice. You are responsible for reviewing and ensuring the policy matches your actual data practices.',
    copied: 'Policy copied', reset_done: 'Cleared',
    d_step1: 'Your app', d_step2: 'How to delete', d_step3: 'What is deleted', d_step4: 'Generate'
  };
  function t(k) { return STR[k] != null ? STR[k] : k; }
  function toast(msg, kind) {
    var el = $('#toast'); if (!el) return;
    el.textContent = msg; el.className = 'toast ' + (kind || '') + ' show';
    clearTimeout(toast._t); toast._t = setTimeout(function () { el.className = 'toast ' + (kind || ''); }, 2400);
  }

  /* ---------------- config ---------------- */
  var DATA_TYPES = [
    { k: 'name', l: 'Name', purpose: 'to identify you and personalize your experience', apple: 'contact' },
    { k: 'email', l: 'Email address', purpose: 'for account creation, sign-in, and communication', apple: 'contact' },
    { k: 'phone', l: 'Phone number', purpose: 'for account verification and support', apple: 'contact' },
    { k: 'deviceId', l: 'Device ID', purpose: 'for analytics, security, and fraud prevention', apple: 'identifiers' },
    { k: 'adId', l: 'Advertising ID', purpose: 'to serve and measure advertising', apple: 'identifiers' },
    { k: 'location', l: 'Location', purpose: 'to provide location-based features', apple: 'location' },
    { k: 'photos', l: 'Photos / Camera', purpose: 'to let you capture or upload images', apple: 'usercontent' },
    { k: 'files', l: 'Files / Documents', purpose: 'to let you upload and manage your files', apple: 'usercontent' },
    { k: 'payment', l: 'Payment information', purpose: 'to process purchases (handled by payment providers)', apple: 'financial' },
    { k: 'usage', l: 'App usage data', purpose: 'to understand and improve how the app is used', apple: 'usage' },
    { k: 'crash', l: 'Crash logs', purpose: 'to diagnose and fix crashes', apple: 'diagnostics' },
    { k: 'diagnostics', l: 'Diagnostics', purpose: 'to monitor performance and stability', apple: 'diagnostics' },
    { k: 'messages', l: 'Messages / User content', purpose: 'to provide the core features you use', apple: 'usercontent' },
    { k: 'account', l: 'Account information', purpose: 'to create and manage your account', apple: 'contact' }
  ];
  var SERVICES = [
    { k: 'firebase', n: 'Firebase', u: 'https://firebase.google.com/support/privacy' },
    { k: 'firebaseAnalytics', n: 'Firebase Analytics', u: 'https://firebase.google.com/support/privacy', analytics: 1 },
    { k: 'crashlytics', n: 'Firebase Crashlytics', u: 'https://firebase.google.com/support/privacy', analytics: 1 },
    { k: 'firebaseAuth', n: 'Firebase Authentication', u: 'https://firebase.google.com/support/privacy' },
    { k: 'googleAnalytics', n: 'Google Analytics', u: 'https://policies.google.com/privacy', analytics: 1 },
    { k: 'admob', n: 'Google AdMob', u: 'https://support.google.com/admob/answer/6128543', ads: 1 },
    { k: 'playServices', n: 'Google Play Services', u: 'https://policies.google.com/privacy' },
    { k: 'playBilling', n: 'Google Play Billing', u: 'https://policies.google.com/privacy', iap: 1 },
    { k: 'appleServices', n: 'Apple Services', u: 'https://www.apple.com/legal/privacy/' },
    { k: 'revenuecat', n: 'RevenueCat', u: 'https://www.revenuecat.com/privacy/', iap: 1 },
    { k: 'stripe', n: 'Stripe', u: 'https://stripe.com/privacy', iap: 1 },
    { k: 'paypal', n: 'PayPal', u: 'https://www.paypal.com/us/legalhub/privacy-full', iap: 1 },
    { k: 'onesignal', n: 'OneSignal', u: 'https://onesignal.com/privacy_policy' },
    { k: 'facebook', n: 'Facebook SDK (Meta)', u: 'https://www.facebook.com/about/privacy', ads: 1 },
    { k: 'supabase', n: 'Supabase', u: 'https://supabase.com/privacy' },
    { k: 'sentry', n: 'Sentry', u: 'https://sentry.io/privacy/', analytics: 1 },
    { k: 'customApi', n: 'Our own backend server', u: '' }
  ];

  /* ---------------- state ---------------- */
  var DEF = {
    appName: '', company: '', email: '', websiteUrl: '', country: '', effective: '', updated: '',
    platforms: { android: false, ios: false, website: false },
    android: { playLink: '', pkg: '', playServices: false, billing: false, admob: false, firebase: false },
    ios: { appStore: '', bundle: '', appleSignin: false, storekit: false, att: false },
    website: { cookies: false, forms: false, newsletter: false, analytics: false, ads: false },
    collectsData: true, dataTypes: {}, services: {},
    rights: { dataDeletion: false, accountDeletion: false, contactSupport: true, optOutAds: false, disablePerms: false, gdpr: false, ccpa: false, childrenNotAllowed: false, familyApp: false },
    shares: false, retention: 'as long as your account is active or as needed to provide the service'
  };
  var DEF_DEL = { inappPath: '', mEmail: true, mForm: false, formUrl: '', verify: false, days: '30',
    deleted: '', keepMode: '', kept: '', keptReason: 'to meet legal obligations such as tax and accounting rules', keptPeriod: '',
    backup: '', partial: false, partialWhat: '' };
  DEF.del = JSON.parse(JSON.stringify(DEF_DEL));
  var state = JSON.parse(JSON.stringify(DEF));
  // Account-deletion page builder: only when the page ships the d_* fields.
  var DEL = (String(window.__PP_PRESET || '').trim() === 'deletion') && !!document.getElementById('d_inappPath');
  var STORE_KEY = DEL ? 'pp_del_state' : 'pp_state';
  var step = 1, MAXSTEP = DEL ? 4 : 6;

  /* ---------------- helpers ---------------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function escAttr(s) { return esc(s).replace(/"/g, '&quot;'); }
  function appName() { return state.appName || 'the App'; }
  function company() { return state.company || 'we'; }
  function selectedTypes() { return DATA_TYPES.filter(function (d) { return state.dataTypes[d.k]; }); }
  function selectedServices() {
    var list = SERVICES.filter(function (s) { return state.services[s.k]; });
    // platform sub-toggles also imply services
    if (state.android.firebase && !state.services.firebase) list.push(SERVICES[0]);
    if (state.android.admob && !state.services.admob) list.push(SERVICES.find(function (x) { return x.k === 'admob'; }));
    if (state.android.playServices && !state.services.playServices) list.push(SERVICES.find(function (x) { return x.k === 'playServices'; }));
    if (state.android.billing && !state.services.playBilling) list.push(SERVICES.find(function (x) { return x.k === 'playBilling'; }));
    // dedupe
    var seen = {}, out = [];
    list.forEach(function (s) { if (s && !seen[s.k]) { seen[s.k] = 1; out.push(s); } });
    return out;
  }
  function hasAnalytics() { return selectedServices().some(function (s) { return s.analytics; }) || state.website.analytics; }
  // Only claim advertising / purchases when an actual SERVICE is used — never from a
  // data type alone (collecting an ad ID or payment info does not mean you show ads / sell IAPs).
  function hasAds() { return selectedServices().some(function (s) { return s.ads; }) || state.website.ads; }
  function hasIap() { return selectedServices().some(function (s) { return s.iap; }) || state.ios.storekit; }
  function hasPermissions() { return state.dataTypes.location || state.dataTypes.photos || state.dataTypes.files; }

  /* ---------------- policy builder ---------------- */
  function buildPolicy() {
    var S = [], a = esc(appName()), co = esc(company()), em = esc(state.email || 'the contact email below');
    var sel = selectedTypes(), svc = selectedServices();

    S.push({ title: 'Introduction', html:
      '<p>This Privacy Policy describes how ' + co + ' ("we", "us", or "our") collects, uses, and protects information in connection with ' + a +
      ' (the "Service"). By using the Service, you agree to the practices described in this policy.</p>' });

    // Information We Collect
    if (!state.collectsData || !sel.length) {
      S.push({ title: 'Information We Collect', html:
        '<p>We do not collect personal data through ' + a + '. The Service does not require you to provide personal information, and we do not knowingly gather information that identifies you.</p>' +
        (svc.length ? '<p>Some third-party services used by the Service may still collect limited technical information as described in the “Third-Party Services” section below.</p>' : '') });
    } else {
      var items = sel.map(function (d) { return '<li><strong>' + esc(d.l) + '</strong> — ' + esc(d.purpose) + '.</li>'; }).join('');
      S.push({ title: 'Information We Collect', html:
        '<p>We collect the following types of information to provide and improve the Service:</p><ul>' + items + '</ul>' });
      S.push({ title: 'How We Use Information', html:
        '<p>We use the information we collect to:</p><ul>' +
        '<li>provide, operate, and maintain the Service;</li>' +
        '<li>improve, personalize, and develop new features;</li>' +
        '<li>respond to your requests and provide support;</li>' +
        '<li>monitor usage, prevent fraud, and keep the Service secure;</li>' +
        '<li>comply with legal obligations.</li></ul>' });
    }

    // Third-party services
    if (svc.length) {
      var rows = svc.map(function (s) {
        var name = esc(s.n); return '<li>' + (s.u ? '<a href="' + s.u + '" target="_blank" rel="noopener">' + name + '</a>' : name) + '</li>';
      }).join('');
      S.push({ title: 'Data Sharing and Third-Party Services', html:
        '<p>The Service uses the following third-party services, which may collect and process information in accordance with their own privacy policies:</p><ul>' + rows + '</ul>' +
        '<p>' + (state.shares ? 'We may share limited data with these providers solely to operate the features above. ' : '') +
        'We do not sell your personal information.</p>' });
    } else {
      S.push({ title: 'Data Sharing', html:
        '<p>We do not share your personal information with third parties, except as required by law or to protect our rights. We do not sell your personal information.</p>' });
    }

    if (hasAnalytics()) {
      var anames = svc.filter(function (s) { return s.analytics; }).map(function (s) { return esc(s.n); });
      S.push({ title: 'Analytics', html:
        '<p>We use analytics services' + (anames.length ? ' (' + anames.join(', ') + ')' : '') +
        ' to understand how the Service is used. These tools may collect device and usage information, such as app interactions, device model, and approximate region, to help us improve the Service.</p>' });
    }
    if (hasAds()) {
      S.push({ title: 'Advertising', html:
        '<p>The Service displays advertising' + (state.android.admob || state.services.admob ? ' through Google AdMob' : '') +
        '. Advertising partners may use your advertising identifier to show and measure ads. You can reset or limit your advertising ID, and opt out of personalized ads, in your device settings ' +
        '(Android: Settings → Privacy → Ads; iOS: Settings → Privacy &amp; Security → Tracking).</p>' });
    }
    if (hasIap()) {
      var inames = svc.filter(function (s) { return s.iap; }).map(function (s) { return esc(s.n); });
      S.push({ title: 'In-App Purchases', html:
        '<p>The Service offers in-app purchases processed by ' + (inames.length ? inames.join(', ') : 'the platform’s billing system') +
        '. Payment details are handled by the payment provider and the app store; we do not store your full card details.</p>' });
    }
    if (hasPermissions()) {
      var perms = [];
      if (state.dataTypes.location) perms.push('<li><strong>Location</strong> — to provide location-based features.</li>');
      if (state.dataTypes.photos) perms.push('<li><strong>Camera / Photos</strong> — to let you take or upload images.</li>');
      if (state.dataTypes.files) perms.push('<li><strong>Files / Storage</strong> — to let you select and save files.</li>');
      S.push({ title: 'Permissions', html:
        '<p>The Service may request the following device permissions. You can grant or revoke them at any time in your device settings:</p><ul>' + perms.join('') + '</ul>' });
    }
    if (state.platforms.website && state.website.cookies) {
      S.push({ title: 'Cookies', html:
        '<p>Our website uses cookies and similar technologies to remember your preferences, keep you signed in, and measure traffic. You can control or delete cookies through your browser settings; disabling them may affect some features.</p>' });
    }

    // Children
    if (state.rights.familyApp || state.dataTypes.childrenData) {
      S.push({ title: "Children's Privacy", html:
        '<p>The Service is designed to be suitable for children and complies with applicable requirements such as COPPA and the Google Play Families policy. We limit the data collected from children and do not knowingly use it for behavioral advertising. If you believe a child has provided us with personal information, please contact us so we can remove it.</p>' });
    } else if (state.rights.childrenNotAllowed) {
      S.push({ title: "Children's Privacy", html:
        '<p>The Service is not directed to children under 13 (or the minimum age in your jurisdiction), and we do not knowingly collect personal information from them. If you believe a child has provided us with personal information, please contact us and we will delete it.</p>' });
    } else {
      S.push({ title: "Children's Privacy", html:
        '<p>We do not knowingly collect personal information from children under 13 (or the applicable minimum age). If you believe a child has provided us with personal information, please contact us and we will take steps to delete it.</p>' });
    }

    S.push({ title: 'Data Retention', html:
      '<p>We retain personal information ' + esc(state.retention) + ', after which it is deleted or anonymized. Some information may be retained longer where required by law.</p>' });

    // User rights
    var rights = [];
    rights.push('<li>access, correct, or request a copy of your personal information;</li>');
    if (state.rights.dataDeletion || state.rights.accountDeletion) rights.push('<li>request deletion of your data or account;</li>');
    if (state.rights.optOutAds) rights.push('<li>opt out of personalized advertising;</li>');
    if (state.rights.disablePerms) rights.push('<li>disable device permissions at any time in your settings;</li>');
    rights.push('<li>withdraw consent where processing is based on consent.</li>');
    var compliance = '';
    if (state.rights.gdpr) compliance += '<p>If you are in the European Economic Area or the UK, you have rights under the GDPR, including access, rectification, erasure, restriction, portability, and the right to lodge a complaint with a supervisory authority. Our legal bases for processing are consent, contract performance, and legitimate interests.</p>';
    if (state.rights.ccpa) compliance += '<p>If you are a California resident, you have rights under the CCPA/CPRA, including the right to know, delete, and opt out of the “sale” or “sharing” of personal information. We do not sell your personal information.</p>';
    S.push({ title: 'Your Rights', html: '<p>Depending on your location, you may have the right to:</p><ul>' + rights.join('') + '</ul>' + compliance });

    if (state.rights.dataDeletion || state.rights.accountDeletion) {
      S.push({ title: 'Account and Data Deletion', html:
        '<p>You can request deletion of your ' + (state.rights.accountDeletion ? 'account and associated data' : 'personal data') +
        ' at any time by emailing ' + em + '. We will process your request within a reasonable period, subject to any legal retention obligations.</p>' });
    }

    S.push({ title: 'Data Security', html:
      '<p>We use reasonable technical and organizational measures to protect your information, including encryption in transit where applicable. However, no method of transmission or storage is completely secure, and we cannot guarantee absolute security.</p>' });
    S.push({ title: 'International Data Transfers', html:
      '<p>Your information may be processed in countries other than your own, including where our service providers operate. Where required, we put in place appropriate safeguards for such transfers.</p>' });
    S.push({ title: 'Changes to This Privacy Policy', html:
      '<p>We may update this Privacy Policy from time to time. We will post the updated version with a new “Last updated” date, and significant changes may be communicated within the Service.</p>' });
    S.push({ title: 'Contact Us', html:
      '<p>If you have questions about this Privacy Policy or your data, contact us at ' + em + '.' +
      (state.company ? ' This Service is provided by ' + co + '.' : '') + '</p>' });

    return S;
  }

  /* ---------------- account-deletion page builder ---------------- */
  function listLines(v) { return String(v || '').split(/\n+/).map(function (s) { return s.replace(/^[-*\u2022]\s*/, '').trim(); }).filter(Boolean); }
  function ul(arr) { return '<ul>' + arr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
  function delChecks() {
    var d = state.del, web = (d.mEmail && state.email) || (d.mForm && d.formUrl);
    return [
      ['Names the app', !!state.appName],
      ['Names the developer as shown on the store listing', !!state.company],
      ['Shows the steps to request deletion', !!(d.inappPath || web)],
      ['Deletion can be requested without the app', !!web],
      ['Lists the data that is deleted', listLines(d.deleted).length > 0],
      ['States what is kept and for how long', d.keepMode === 'nothing' || (d.keepMode === 'some' && listLines(d.kept).length > 0 && !!d.keptPeriod)]
    ];
  }
  function buildDeletion() {
    var S = [], a = esc(appName()), d = state.del, em = esc(state.email);
    var web = [];
    S.push({ title: 'About this page', html:
      '<p>This page explains how to delete your ' + a + ' account and the data linked to it.' +
      (state.company ? ' ' + a + ' is published by ' + esc(state.company) + '.' : '') + '</p>' });

    if (d.inappPath) {
      S.push({ title: 'Delete your account in the app', html:
        '<ol><li>Open ' + a + ' and sign in to the account you want to delete.</li>' +
        '<li>Go to <strong>' + esc(d.inappPath.replace(/\s*(?:>|\u2192|\u203A)\s*/g, ' \u2192 ')) + '</strong>.</li>' +
        '<li>Confirm the deletion when the app asks.</li></ol>' });
    }
    if (d.mForm && d.formUrl) web.push('<li>Use the deletion request form: <a href="' + escAttr(d.formUrl) + '">' + esc(d.formUrl) + '</a>.</li>');
    if (d.mEmail && state.email) web.push('<li>Email <a href="mailto:' + escAttr(state.email) + '">' + em + '</a> with the subject \u201CDelete my account\u201D, from the email address linked to your account.</li>');
    S.push({ title: 'Request deletion without the app', html:
      (web.length ? '<p>You do not need to install or open the app to ask for deletion:</p><ul>' + web.join('') + '</ul>'
        : '<p>[Add at least one way to request deletion without the app: an email address or a web form.]</p>') +
      (d.verify ? '<p>To protect your account, we may ask you to confirm the request from the email address or phone number linked to it before we delete anything.</p>' : '') });

    var del = listLines(d.deleted);
    S.push({ title: 'What we delete', html:
      (del.length ? '<p>When your request is confirmed we delete:</p>' + ul(del)
        : '<p>[List the data that is deleted with the account, for example profile details and content created in the app.]</p>') +
      (parseInt(d.days, 10) > 0 ? '<p>Deletion is completed within ' + parseInt(d.days, 10) + ' days of a confirmed request.</p>' : '') });

    var kept = listLines(d.kept), keptHtml;
    if (d.keepMode === 'nothing') {
      keptHtml = '<p>After your account is deleted we do not keep any of your personal data.</p>';
    } else if (d.keepMode === 'some') {
      keptHtml = (kept.length ? '<p>We keep the following after your account is deleted, ' + esc(d.keptReason) + ':</p>' + ul(kept)
          : '<p>[List the data you keep after the account is deleted.]</p>') +
        (d.keptPeriod ? '<p>This data is kept for ' + esc(d.keptPeriod) + ' and then deleted or anonymised.</p>'
          : '<p>[State how long the kept data is retained.]</p>');
    } else {
      keptHtml = '<p>[State what data you keep after deletion, if any, and for how long. Google Play requires this.]</p>';
    }
    if (parseInt(d.backup, 10) > 0) keptHtml += '<p>Copies held in our backups are overwritten within ' + parseInt(d.backup, 10) + ' days.</p>';
    S.push({ title: 'What we keep, and for how long', html: keptHtml });

    if (d.partial) {
      S.push({ title: 'Delete some data without deleting your account', html:
        '<p>You can also ask us to delete ' + (d.partialWhat ? esc(d.partialWhat) : 'specific data') +
        ' and keep your account. Use the same request method as above and tell us which data to remove.</p>' });
    }
    S.push({ title: 'Contact', html:
      '<p>Questions about deleting your account or data' + (state.email ? ': <a href="mailto:' + escAttr(state.email) + '">' + em + '</a>.' : '? Contact the developer.') + '</p>' });
    return S;
  }
  function buildDoc() { return DEL ? buildDeletion() : buildPolicy(); }
  function docTitle() { return DEL ? ('Delete your ' + appName() + ' account and data') : ('Privacy Policy for ' + appName()); }
  function fileSuffix() { return DEL ? '-delete-account' : '-privacy-policy'; }

  function policyHeadingHtml() {
    if (DEL) return '<h1>' + esc(docTitle()) + '</h1><div class="meta">Last updated: ' + esc(state.updated || todayISO()) + '</div>';
    var a = esc(appName());
    var meta = [];
    if (state.effective) meta.push('Effective date: ' + esc(state.effective));
    meta.push('Last updated: ' + esc(state.updated || todayISO()));
    return '<h1>Privacy Policy for ' + a + '</h1><div class="meta">' + meta.join(' &middot; ') + '</div>';
  }
  function todayISO() { var n = new Date(); return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0'); }

  /* ---------------- render preview ---------------- */
  function renderPreview() {
    readForm();
    var hasContent = state.appName || state.email || selectedTypes().length || selectedServices().length ||
      (DEL && (state.del.inappPath || state.del.deleted || state.del.kept));
    var doc = $('#ppDoc'), empty = $('#ppEmpty');
    if (!hasContent) { empty.style.display = ''; doc.style.display = 'none'; setExports(false); renderBadges(); return; }
    empty.style.display = 'none'; doc.style.display = '';
    var S = buildDoc();
    // the exported file keeps its <h1>; the on-page preview must not add a second one to this page
    doc.innerHTML = policyHeadingHtml().replace('<h1>', '<div class="pp-h1">').replace('</h1>', '</div>') + S.map(function (s) { return '<h2>' + esc(s.title) + '</h2>' + s.html; }).join('');
    setExports(true); renderBadges();
    autosave();
  }
  function setExports(on) { ['#ex_copy', '#ex_html', '#ex_txt', '#ex_md', '#ex_preview', '#ex_print'].forEach(function (s) { var b = $(s); if (b) b.disabled = !on; }); }
  function renderBadges() {
    var b = [];
    if (DEL) { var box0 = $('#ppBadges'); if (box0) box0.innerHTML = ''; return; }
    if (state.platforms.android) b.push('Android');
    if (state.platforms.ios) b.push('iOS');
    if (state.platforms.website) b.push('Website');
    if (state.android.firebase || state.services.firebase) b.push('Firebase');
    if (state.android.admob || state.services.admob) b.push('AdMob');
    if (state.android.playServices || state.services.playServices) b.push('Google Play');
    if (state.ios.appStore || state.platforms.ios) b.push('App Store');
    var box = $('#ppBadges'); if (!box) return;
    box.innerHTML = b.map(function (x) { return '<span class="pp-badge on">' + esc(x) + '</span>'; }).join('') || '';
  }

  /* ---------------- store helpers ---------------- */
  function renderHelpers() {
    if (DEL) {
      var rowsHtml = delChecks().map(function (c) { return row(c[0], c[1] ? 'Yes' : 'Missing'); }).join('');
      $('#playHelper').innerHTML = '<div class="pp-helper-head"><span class="tag">Google Play</span> Deletion page checklist</div><div class="pp-helper-body"><table>' + rowsHtml +
        '</table><div class="pp-note">Host the exported page at a public URL that opens without signing in, then paste the URL as the “Delete account URL” in the Data safety form (Play Console → App content → Data safety).</div></div>';
      var ah = $('#appleHelper'); if (ah) ah.style.display = 'none';
      $('#helpers').style.display = '';
      return;
    }
    var sel = selectedTypes();
    // Google Play Data Safety
    var collected = sel.map(function (d) { return d.l; });
    var play =
      '<table>' +
      row('Data collected', collected.length ? collected.join(', ') : 'None') +
      row('Data shared with third parties', selectedServices().length || state.shares ? 'Yes — with the third-party services listed in the policy' : 'No') +
      row('Data encrypted in transit', 'Yes (confirm your app uses HTTPS/TLS)') +
      row('Users can request data deletion', (state.rights.dataDeletion || state.rights.accountDeletion) ? 'Yes' : 'No — consider offering this') +
      row('Collection optional or required', 'Review per data type in Play Console') +
      '</table>' +
      '<div class="pp-note">Use this as a starting point for the Play Console “Data safety” form. Confirm each line against your app’s actual behavior before submitting.</div>';
    $('#playHelper').innerHTML = '<div class="pp-helper-head"><span class="tag">Google Play</span> Data Safety helper</div><div class="pp-helper-body">' + play + '</div>';

    // Apple privacy labels
    var buckets = { contact: [], identifiers: [], location: [], usercontent: [], usage: [], diagnostics: [], financial: [], purchases: [] };
    sel.forEach(function (d) { if (buckets[d.apple]) buckets[d.apple].push(d.l); });
    var tracking = (state.android.admob || state.services.admob || state.services.facebook || state.ios.att || !!state.dataTypes.adId) ? 'Yes — you likely use App Tracking Transparency' : 'No';
    var apple =
      '<table>' +
      row('Contact info', buckets.contact.join(', ') || '—') +
      row('Identifiers', buckets.identifiers.join(', ') || '—') +
      row('Location', buckets.location.join(', ') || '—') +
      row('User content', buckets.usercontent.join(', ') || '—') +
      row('Usage data', buckets.usage.join(', ') || '—') +
      row('Diagnostics', buckets.diagnostics.join(', ') || '—') +
      row('Financial info', buckets.financial.join(', ') || '—') +
      row('Purchases', buckets.purchases.join(', ') || '—') +
      row('Used to track you', tracking) +
      '</table>' +
      '<div class="pp-note">Map these to App Store Connect → App Privacy. Decide per type whether data is “Linked to you” or “Not linked to you,” and review before submitting.</div>';
    $('#appleHelper').innerHTML = '<div class="pp-helper-head"><span class="tag">App Store</span> Privacy labels helper</div><div class="pp-helper-body">' + apple + '</div>';
    $('#helpers').style.display = '';
  }
  function row(k, v) { return '<tr><td>' + esc(k) + '</td><td>' + esc(v) + '</td></tr>'; }

  /* ---------------- exports ---------------- */
  function fullHtmlDoc() {
    var S = buildDoc();
    var body = policyHeadingHtml().replace('<h1>', '<h1 style="font-size:1.6rem;margin:0 0 .3rem">').replace('class="meta"', 'style="color:#667;font-size:.85rem;margin-bottom:1.4rem"') +
      S.map(function (s) { return '<h2 style="font-size:1.15rem;margin:1.4rem 0 .4rem">' + esc(s.title) + '</h2>' + s.html; }).join('');
    return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>' + esc(docTitle()) +
      '</title>\n</head>\n<body style="max-width:760px;margin:40px auto;padding:0 20px;font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;line-height:1.65;color:#222">\n' + body + '\n</body>\n</html>\n';
  }
  function plainText() {
    var S = buildDoc(), out = [docTitle().toUpperCase(), ''];
    if (state.effective && !DEL) out.push('Effective date: ' + state.effective);
    out.push('Last updated: ' + (state.updated || todayISO()), '');
    S.forEach(function (s) { out.push(s.title.toUpperCase(), '', htmlToText(s.html), ''); });
    return out.join('\n').replace(/\n{3,}/g, '\n\n');
  }
  function markdown() {
    var S = buildDoc(), out = ['# ' + docTitle(), ''];
    if (state.effective && !DEL) out.push('_Effective date: ' + state.effective + '_  ');
    out.push('_Last updated: ' + (state.updated || todayISO()) + '_', '');
    S.forEach(function (s) { out.push('## ' + s.title, '', htmlToMd(s.html), ''); });
    return out.join('\n').replace(/\n{3,}/g, '\n\n');
  }
  function htmlToText(h) {
    return h.replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/g, '$2 ($1)')
      .replace(/<li>/g, '- ').replace(/<\/li>/g, '\n').replace(/<\/p>/g, '\n').replace(/<\/[uo]l>/g, '\n')
      .replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&middot;/g, '·').replace(/&quot;/g, '"').trim();
  }
  function htmlToMd(h) {
    return h.replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/g, '[$2]($1)')
      .replace(/<strong>(.*?)<\/strong>/g, '**$1**').replace(/<li>/g, '- ').replace(/<\/li>/g, '\n')
      .replace(/<\/p>/g, '\n\n').replace(/<\/[uo]l>/g, '\n').replace(/<ul>|<ol>|<p>/g, '').replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').trim();
  }
  function dlText(text, name, mime) { var b = new Blob([text], { type: mime }); var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
  function slugName() { return (state.appName || 'app').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'app'; }
  function openPreviewWindow(doPrint) {
    var w = window.open('', '_blank'); if (!w) { toast('Allow pop-ups to preview', 'err'); return; }
    w.document.write(fullHtmlDoc()); w.document.close();
    if (doPrint) setTimeout(function () { w.focus(); w.print(); }, 350);
  }

  /* ---------------- form <-> state ---------------- */
  function readForm() {
    state.appName = val('f_appName'); state.company = val('f_company'); state.email = val('f_email');
    state.websiteUrl = val('f_websiteUrl'); state.country = val('f_country'); state.effective = val('f_effective'); state.updated = val('f_updated');
    state.platforms.android = chk('p_android'); state.platforms.ios = chk('p_ios'); state.platforms.website = chk('p_website');
    state.android = { playLink: val('a_playLink'), pkg: val('a_package'), playServices: chk('a_playServices'), billing: chk('a_billing'), admob: chk('a_admob'), firebase: chk('a_firebase') };
    state.ios = { appStore: val('i_appStore'), bundle: val('i_bundle'), appleSignin: chk('i_appleSignin'), storekit: chk('i_storekit'), att: chk('i_att') };
    state.website = { cookies: chk('w_cookies'), forms: chk('w_forms'), newsletter: chk('w_newsletter'), analytics: chk('w_analytics'), ads: chk('w_ads') };
    state.collectsData = chk('f_collectsData');
    DATA_TYPES.forEach(function (d) { state.dataTypes[d.k] = chk('dt_' + d.k); });
    SERVICES.forEach(function (s) { state.services[s.k] = chk('svc_' + s.k); });
    ['dataDeletion', 'accountDeletion', 'contactSupport', 'optOutAds', 'disablePerms', 'gdpr', 'ccpa', 'childrenNotAllowed', 'familyApp'].forEach(function (r) { state.rights[r] = chk('r_' + r); });
    state.shares = chk('f_shares');
    var ret = $('#f_retention'); if (ret) state.retention = ret.value;
    if (DEL) {
      var km = $('#d_keepMode'), kr = $('#d_keptReason');
      state.del = {
        inappPath: val('d_inappPath'), mEmail: chk('d_mEmail'), mForm: chk('d_mForm'), formUrl: val('d_formUrl'),
        verify: chk('d_verify'), days: val('d_days'), deleted: raw('d_deleted'),
        keepMode: km ? km.value : '', kept: raw('d_kept'), keptReason: kr ? kr.value : DEF_DEL.keptReason, keptPeriod: val('d_keptPeriod'),
        backup: val('d_backup'), partial: chk('d_partial'), partialWhat: val('d_partialWhat')
      };
    }
  }
  function raw(id) { var el = $('#' + id); return el ? el.value : ''; }
  function val(id) { var e = $('#' + id); return e ? e.value.trim() : ''; }
  function chk(id) { var e = $('#' + id); return e ? !!e.checked : false; }

  /* ---------------- step navigation ---------------- */
  function renderSteps() {
    var labels = DEL ? [t('d_step1'), t('d_step2'), t('d_step3'), t('d_step4')]
      : [t('step1'), t('step2'), t('step3'), t('step4'), t('step5'), t('step6')];
    $('#ppSteps').innerHTML = labels.map(function (l, i) {
      var n = i + 1, cls = 'pp-stepdot' + (n < step ? ' done' : '');
      return '<button class="' + cls + '" type="button" data-step="' + n + '" aria-current="' + (n === step) + '"><span class="n">' + n + '</span><span class="lbl">' + esc(l) + '</span></button>';
    }).join('');
    $$('.pp-step').forEach(function (el) { el.classList.toggle('active', parseInt(el.getAttribute('data-stepn'), 10) === step); });
    $('#ppBack').style.visibility = step === 1 ? 'hidden' : 'visible';
    $('#ppNext').style.display = step === MAXSTEP ? 'none' : '';
    $('#generateBtn').style.display = step === MAXSTEP ? '' : 'none';
  }
  function goto(n) { step = Math.max(1, Math.min(MAXSTEP, n)); renderSteps(); window.scrollTo({ top: $('#ppForm').offsetTop - 80, behavior: 'smooth' }); }
  function validateStep1() {
    var ok = true;
    var an = $('#f_appName'), em = $('#f_email');
    if (!an.value.trim()) { an.classList.add('invalid'); $('#e_appName').textContent = 'Required'; ok = false; } else { an.classList.remove('invalid'); $('#e_appName').textContent = ''; }
    if (em.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em.value.trim())) { em.classList.add('invalid'); $('#e_email').textContent = 'Enter a valid email'; ok = false; } else { em.classList.remove('invalid'); $('#e_email').textContent = ''; }
    return ok;
  }

  /* ---------------- autosave ---------------- */
  function autosave() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {} }
  function restore() {
    try {
      var saved = localStorage.getItem(STORE_KEY); if (!saved) return;
      var s = JSON.parse(saved); Object.keys(DEF).forEach(function (k) { if (s[k] != null) state[k] = s[k]; });
      // write back to form
      setVal('f_appName', state.appName); setVal('f_company', state.company); setVal('f_email', state.email);
      setVal('f_websiteUrl', state.websiteUrl); setVal('f_country', state.country); setVal('f_effective', state.effective); setVal('f_updated', state.updated);
      setChk('p_android', state.platforms.android); setChk('p_ios', state.platforms.ios); setChk('p_website', state.platforms.website);
      setChk('a_playServices', state.android.playServices); setChk('a_billing', state.android.billing); setChk('a_admob', state.android.admob); setChk('a_firebase', state.android.firebase);
      setVal('a_playLink', state.android.playLink); setVal('a_package', state.android.pkg);
      setChk('i_appleSignin', state.ios.appleSignin); setChk('i_storekit', state.ios.storekit); setChk('i_att', state.ios.att); setVal('i_appStore', state.ios.appStore); setVal('i_bundle', state.ios.bundle);
      ['cookies', 'forms', 'newsletter', 'analytics', 'ads'].forEach(function (k) { setChk('w_' + k, state.website[k]); });
      setChk('f_collectsData', state.collectsData);
      DATA_TYPES.forEach(function (d) { setChk('dt_' + d.k, state.dataTypes[d.k]); });
      SERVICES.forEach(function (s) { setChk('svc_' + s.k, state.services[s.k]); });
      Object.keys(state.rights).forEach(function (r) { setChk('r_' + r, state.rights[r]); });
      setChk('f_shares', state.shares); if ($('#f_retention')) $('#f_retention').value = state.retention;
      if (DEL && state.del) {
        var d = state.del;
        setVal('d_inappPath', d.inappPath); setChk('d_mEmail', d.mEmail); setChk('d_mForm', d.mForm); setVal('d_formUrl', d.formUrl);
        setChk('d_verify', d.verify); setVal('d_days', d.days); setVal('d_deleted', d.deleted); setVal('d_kept', d.kept);
        setVal('d_keptPeriod', d.keptPeriod); setVal('d_backup', d.backup); setChk('d_partial', d.partial); setVal('d_partialWhat', d.partialWhat);
        if ($('#d_keepMode')) $('#d_keepMode').value = d.keepMode || '';
        if ($('#d_keptReason') && d.keptReason) $('#d_keptReason').value = d.keptReason;
      }
    } catch (e) {}
  }
  function setVal(id, v) { var e = $('#' + id); if (e) e.value = v || ''; }
  function setChk(id, v) { var e = $('#' + id); if (e) e.checked = !!v; }

  /* ---------------- build checklists ---------------- */
  function buildLists() {
    if (!$('#dataTypes') || !$('#services')) return;
    $('#dataTypes').innerHTML = DATA_TYPES.map(function (d) {
      return '<label class="dtlabel"><input type="checkbox" id="dt_' + d.k + '"><span>' + esc(d.l) + '</span></label>';
    }).join('');
    $('#services').innerHTML = SERVICES.map(function (s) {
      return '<label class="dtlabel"><input type="checkbox" id="svc_' + s.k + '"><span>' + esc(s.n) +
        (s.u ? '<span class="pp-svc-link"> · privacy</span>' : '') + '</span></label>';
    }).join('');
  }

  /* ---------------- preset (subpages) ---------------- */
  function applyPreset(p) {
    if (p === 'android') { setChk('p_android', true); }
    else if (p === 'ios') { setChk('p_ios', true); }
    else if (p === 'website') { setChk('p_website', true); setChk('w_cookies', true); setChk('w_analytics', true); }
    else if (p === 'firebase') { setChk('p_android', true); setChk('a_firebase', true); setChk('svc_firebase', true); setChk('svc_firebaseAnalytics', true); setChk('svc_crashlytics', true); }
    else if (p === 'admob') { setChk('p_android', true); setChk('a_admob', true); setChk('svc_admob', true); setChk('dt_adId', true); setChk('r_optOutAds', true); }
    else if (p === 'google-play') { setChk('p_android', true); setChk('a_playServices', true); setChk('svc_playServices', true); setChk('r_dataDeletion', true); }
    else if (p === 'app-store') { setChk('p_ios', true); setChk('i_att', true); }
    else if (p === 'no-data') { setChk('f_collectsData', false); }
    else if (p === 'deletion') { setChk('r_dataDeletion', true); setChk('r_accountDeletion', true); setChk('r_contactSupport', true); }
  }

  /* ---------------- boot ---------------- */
  function boot() {
    buildLists();
    // default dates
    setVal('f_effective', todayISO()); setVal('f_updated', todayISO());
    restore();
    var pre = (window.__PP_PRESET || '').trim();
    if (pre && !DEL) applyPreset(pre);
    // wire form: any input updates preview
    $('#ppForm').addEventListener('input', function (e) {
      // collectsData toggles data-types visibility
      if (e.target.id === 'f_collectsData' && $('#dataTypesWrap')) $('#dataTypesWrap').style.display = e.target.checked ? '' : 'none';
      togglePlatformBlocks();
      renderPreview();
    });
    $('#ppForm').addEventListener('change', function () { togglePlatformBlocks(); syncDelFields(); renderPreview(); });
    // step nav
    $('#ppSteps').addEventListener('click', function (e) { var b = e.target.closest('[data-step]'); if (b) goto(parseInt(b.getAttribute('data-step'), 10)); });
    $('#ppNext').addEventListener('click', function () { if (step === 1 && !validateStep1()) return; goto(step + 1); });
    $('#ppBack').addEventListener('click', function () { goto(step - 1); });
    $('#generateBtn').addEventListener('click', function () { readForm(); renderPreview(); renderHelpers(); window.scrollTo({ top: $('#ppPreviewWrap').offsetTop - 70, behavior: 'smooth' }); });
    // exports
    $('#ex_copy').addEventListener('click', function () { (navigator.clipboard ? navigator.clipboard.writeText(plainText()) : Promise.reject()).then(function () { toast(t('copied'), 'ok'); }, function () {}); });
    $('#ex_html').addEventListener('click', function () { dlText(fullHtmlDoc(), slugName() + fileSuffix() + '.html', 'text/html'); });
    $('#ex_txt').addEventListener('click', function () { dlText(plainText(), slugName() + fileSuffix() + '.txt', 'text/plain'); });
    $('#ex_md').addEventListener('click', function () { dlText(markdown(), slugName() + fileSuffix() + '.md', 'text/markdown'); });
    $('#ex_preview').addEventListener('click', function () { openPreviewWindow(false); });
    $('#ex_print').addEventListener('click', function () { openPreviewWindow(true); });
    $('#ex_edit').addEventListener('click', function () { goto(1); });
    $('#ex_reset').addEventListener('click', function () {
      if (!confirm('Clear all answers?')) return;
      try { localStorage.removeItem(STORE_KEY); } catch (e) {}
      $$('#ppForm input, #ppForm textarea').forEach(function (i) { if (i.type === 'checkbox') i.checked = (i.id === 'f_collectsData' || i.id === 'r_contactSupport' || i.id === 'd_mEmail'); else i.value = ''; });
      $$('#ppForm select').forEach(function (sl) { sl.selectedIndex = 0; });
      if (DEL) setVal('d_days', '30');
      state = JSON.parse(JSON.stringify(DEF));
      setVal('f_effective', todayISO()); setVal('f_updated', todayISO());
      if ($('#dataTypesWrap')) $('#dataTypesWrap').style.display = ''; $('#helpers').style.display = 'none';
      togglePlatformBlocks(); renderPreview(); goto(1); toast(t('reset_done'));
    });

    togglePlatformBlocks();
    syncDelFields();
    renderSteps();
    renderPreview();
  }
  // deletion page: show the dependent fields only when they apply
  function syncDelFields() {
    if (!DEL) return;
    var f = $('#blk_formUrl'); if (f) f.classList.toggle('collapsed', !chk('d_mForm'));
    var km = $('#d_keepMode'), k = $('#blk_kept'); if (k && km) k.classList.toggle('collapsed', km.value !== 'some');
    var p = $('#blk_partial'); if (p) p.classList.toggle('collapsed', !chk('d_partial'));
  }
  function togglePlatformBlocks() {
    ['android', 'ios', 'website'].forEach(function (k) {
      var blk = $('#blk_' + k); if (blk) blk.classList.toggle('collapsed', !chk('p_' + k));
    });
    $$('.pp-platcard').forEach(function (c) { var inp = c.querySelector('input'); c.classList.toggle('on', inp && inp.checked); });
    $$('.pp-check label').forEach(function (l) { var inp = l.querySelector('input'); l.classList.toggle('on', inp && inp.checked); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
