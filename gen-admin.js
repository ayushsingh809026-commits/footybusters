// gen-admin.js — FootyBusters hidden admin page generator.
// Writes fb-cms-3847.html (noindex, not linked anywhere public) with the
// current post titles embedded from BUILTIN_POSTS in index.html.
// Run after publishing new posts so the per-article views table has titles:
//   node gen-admin.js
// Viewer counting needs the one-time SQL in FB-ADMIN-SQL.md (fb_pageviews
// table + owner-read policies). Until it is run the admin shows an honest
// banner instead of fake zeros, and the pageview beacon on public pages
// silently no-ops.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = __dirname;
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

function mustMatch(re, what) {
  const m = html.match(re);
  if (!m) throw new Error('gen-admin: could not find ' + what + ' in index.html');
  return m[1];
}
const SB_URL = 'https://yvcmaswrstjsxhveevir.supabase.co';
const SB_KEY = mustMatch(/createClient\('https:\/\/yvcmaswrstjsxhveevir\.supabase\.co','([^']+)'/, 'supabase anon key');
const OWNER_UID = 'e26992b5-80dd-4d35-bf1e-02cb37f38ee6';

const start = html.indexOf('const BUILTIN_POSTS=');
const end = html.indexOf(';\nconst FIXTURES=', start);
if (start < 0 || end < 0) throw new Error('BUILTIN_POSTS markers not found');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(html.slice(start, end).replace('const BUILTIN_POSTS=', 'BUILTIN_POSTS='), ctx);
const POST_TITLES = {};
for (const p of ctx.BUILTIN_POSTS) POST_TITLES[p.id] = p.title;

const out = `<!doctype html>
<html lang="en" data-theme="dark"><head>
<script>/* Clickjacking protection: GitHub Pages cannot send X-Frame-Options/CSP frame-ancestors, so bust out of any frame. */(function(){if(window.top!==window.self){document.documentElement.style.display='none';try{window.top.location.href=window.self.location.href;}catch(e){}document.addEventListener('DOMContentLoaded',function(){document.body.innerHTML='<p style="font-family:system-ui,sans-serif;padding:2rem">This admin page cannot be embedded in another site. <a href="'+window.self.location.href+'" target="_top">Open it directly</a>.</p>';document.documentElement.style.display='';});}})();</script>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<meta name="color-scheme" content="dark">
<title>FootyBusters Admin</title>
<meta name="description" content="FootyBusters admin — owner only. Not linked from the public site.">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800;900&family=Barlow+Condensed:wght@500;600;700;800&display=swap" rel="stylesheet">
<style>
:root{--bg:#07090c;--card:#11151c;--card2:#161c26;--ink:#f4f6f8;--mut:#9aa6b2;--line:#232b36;--lime:#c9f73a;--limeink:#101604;--red:#ff3b47;--gold:#f5c542}
*{box-sizing:border-box}html,body{margin:0;padding:0}
body{background:var(--bg);color:var(--ink);font-family:Archivo,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:var(--lime);text-decoration:none}a:hover{text-decoration:underline}
.wrap{max-width:1100px;margin:0 auto;padding:20px 16px 60px}
header.top{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:6px 0 18px;border-bottom:1px solid var(--line);margin-bottom:22px}
.logo{display:flex;align-items:center;gap:10px;color:var(--ink)}
.mark{background:var(--lime);color:var(--limeink);font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:20px;padding:4px 9px;border-radius:8px;letter-spacing:.5px}
.logo b{font-size:19px}.logo b span{color:var(--lime)}
.logo small{display:block;color:var(--mut);font-size:11px;letter-spacing:.14em;text-transform:uppercase}
.top .sp{flex:1}
.btn{background:var(--lime);color:var(--limeink);border:0;border-radius:10px;padding:10px 16px;font:700 14px Archivo,sans-serif;cursor:pointer}
.btn:disabled{opacity:.55;cursor:default}
.btn.ghost{background:transparent;color:var(--ink);border:1px solid var(--line)}
.btn.small{padding:6px 11px;font-size:13px;border-radius:8px}
.btn.danger{background:transparent;color:var(--red);border:1px solid rgba(255,59,71,.45)}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:20px;margin-bottom:18px}
.card h2{margin:0 0 4px;font-family:'Barlow Condensed',sans-serif;font-size:26px;letter-spacing:.04em;text-transform:uppercase}
.card .sub{color:var(--mut);font-size:13px;margin:0 0 16px}
.hero{display:grid;grid-template-columns:1.2fr 2fr;gap:18px;margin-bottom:18px}
.livebox{background:linear-gradient(140deg,#141c10,#11151c 60%);border:1px solid #2c3a1c;border-radius:16px;padding:22px;display:flex;flex-direction:column;justify-content:center}
.livebox .lbl{color:var(--mut);font-size:12px;letter-spacing:.16em;text-transform:uppercase;display:flex;align-items:center;gap:8px}
.dot{width:10px;height:10px;border-radius:50%;background:var(--red);flex:none;animation:pulse 1.6s ease-out infinite}
@keyframes pulse{0%{box-shadow:0 0 0 0 rgba(255,59,71,.55)}70%{box-shadow:0 0 0 10px rgba(255,59,71,0)}100%{box-shadow:0 0 0 0 rgba(255,59,71,0)}}
@media (prefers-reduced-motion:reduce){.dot{animation:none}}
.livenum{font-family:'Barlow Condensed',sans-serif;font-size:96px;line-height:1;font-weight:800;color:var(--lime);margin:6px 0 2px}
.livebox .hint{color:var(--mut);font-size:13px}
.stats{display:grid;grid-template-columns:repeat(2,1fr);gap:18px}
.stat{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px}
.stat .n{font-family:'Barlow Condensed',sans-serif;font-size:44px;font-weight:800;line-height:1}
.stat .l{color:var(--mut);font-size:12px;letter-spacing:.13em;text-transform:uppercase;margin-top:6px}
.banner{display:none;background:#2a2110;border:1px solid #6b5518;color:#f3d98b;border-radius:14px;padding:16px 18px;margin-bottom:18px;font-size:14px;line-height:1.55}
.banner.show{display:block}
.banner b{color:var(--gold)}
.chart{display:flex;align-items:flex-end;gap:10px;height:170px;padding-top:8px}
.col{flex:1;display:flex;flex-direction:column;align-items:center;gap:7px;height:100%;justify-content:flex-end;min-width:0}
.col .cnt{font-weight:800;font-size:14px}
.col .barwrap{width:100%;max-width:64px;height:110px;display:flex;align-items:flex-end;background:var(--card2);border-radius:8px;overflow:hidden}
.col .bar{width:100%;background:linear-gradient(180deg,var(--lime),#7fa81f);border-radius:8px 8px 0 0;min-height:3px}
.col .day{color:var(--mut);font-size:12px;text-transform:uppercase;letter-spacing:.08em}
.tblwrap{overflow-x:auto;-webkit-overflow-scrolling:touch}
table{width:100%;border-collapse:collapse;font-size:14px;min-width:420px}
th{color:var(--mut);text-align:left;font-size:11px;letter-spacing:.13em;text-transform:uppercase;padding:8px 10px;border-bottom:1px solid var(--line)}
td{padding:10px;border-bottom:1px solid var(--line);vertical-align:top}
td.num,th.num{text-align:right;font-variant-numeric:tabular-nums;font-weight:800}
tr:last-child td{border-bottom:0}
.comment{display:flex;gap:12px;padding:13px 0;border-bottom:1px solid var(--line);align-items:flex-start}
.comment:last-child{border-bottom:0}
.comment .body{flex:1;min-width:0}
.comment .who{font-weight:800;font-size:14px}
.comment .meta{color:var(--mut);font-size:12px;margin:2px 0 5px}
.comment .txt{font-size:14px;line-height:1.5;overflow-wrap:anywhere}
.empty{color:var(--mut);font-size:14px;padding:8px 0}
.note{color:var(--mut);font-size:13px;line-height:1.6}
.links{display:flex;flex-wrap:wrap;gap:10px}
.links a{border:1px solid var(--line);border-radius:10px;padding:10px 14px;color:var(--ink);font-weight:700;font-size:14px;background:var(--card2)}
.links a:hover{border-color:var(--lime);text-decoration:none}
.login{max-width:420px;margin:8vh auto 0}
.login .card{padding:28px}
.field{margin-bottom:14px}
.field label{display:block;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--mut);margin-bottom:7px;font-weight:700}
.field input{width:100%;background:var(--card2);border:1px solid var(--line);border-radius:10px;color:var(--ink);padding:13px 14px;font:500 16px Archivo,sans-serif}
.field input:focus{outline:2px solid var(--lime);outline-offset:1px}
.msg{font-size:14px;min-height:20px;margin:12px 0 0;color:var(--mut)}
.msg.err{color:var(--red)}
.hidden{display:none!important}
.subrow{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid var(--line);font-size:14px;flex-wrap:wrap}
.subrow:last-child{border-bottom:0}
.subrow .when{color:var(--mut);font-size:12px}
@media (max-width:760px){.hero{grid-template-columns:1fr}.livenum{font-size:76px}.stats{grid-template-columns:repeat(2,1fr);gap:12px}.stat .n{font-size:36px}.card{padding:16px}.chart{gap:6px}}
</style></head><body>
<div class="wrap">
<header class="top">
  <span class="logo"><span class="mark">FB</span><span><b>Footy<span>Busters</span></b><small>Admin · owner only</small></span></span>
  <span class="sp"></span>
  <span id="whoami" class="note"></span>
  <button class="btn ghost small hidden" id="refreshBtn" type="button">Refresh</button>
  <button class="btn ghost small hidden" id="changePwBtn" type="button">Change password</button>
  <button class="btn ghost small hidden" id="signOutBtn" type="button">Sign out</button>
</header>

<section class="login" id="loginBox">
  <div class="card">
    <h2>Owner sign in</h2>
    <p class="sub">Same account as the AnimeBusters admin. Only the owner account can open this dashboard.</p>
    <form id="loginForm">
      <div class="field"><label for="email">Email</label><input id="email" type="email" autocomplete="username" required></div>
      <div class="field"><label for="password">Password</label><input id="password" type="password" autocomplete="current-password" required></div>
      <button class="btn" id="loginBtn" type="submit" style="width:100%">Sign in</button>
      <p style="text-align:center;margin:14px 0 0"><button class="btn ghost small" id="forgotBtn" type="button">Forgot password?</button></p>
      <p class="msg" id="loginMsg" role="status"></p>
    </form>
  </div>
</section>

<section class="login hidden" id="resetBox">
  <div class="card">
    <h2 id="resetTitle">Set a new password</h2>
    <p class="sub">This changes the password for FootyBusters admin, AnimeBusters admin and your comments account — it is one account.</p>
    <form id="resetForm">
      <div class="field"><label for="newPassword">New password (at least 8 characters)</label><input id="newPassword" type="password" autocomplete="new-password" minlength="8" required></div>
      <div class="field"><label for="confirmPassword">Type it again</label><input id="confirmPassword" type="password" autocomplete="new-password" minlength="8" required></div>
      <button class="btn" id="resetBtn" type="submit" style="width:100%">Save new password</button>
      <p style="text-align:center;margin:14px 0 0"><button class="btn ghost small" id="resetCancel" type="button">Cancel</button></p>
      <p class="msg" id="resetMsg" role="status"></p>
    </form>
  </div>
</section>

<main id="dash" class="hidden">
  <div class="banner" id="sqlBanner"><b>Viewer counting has not started yet.</b>
  The <b>fb_pageviews</b> table does not exist, so total / today / per-article views cannot be counted.
  Run the one-time SQL in <b>FB-ADMIN-SQL.md</b> in the Supabase SQL Editor — counting starts from that moment
  (views before it cannot be recovered). Live viewers, comments and likes below already work.</div>

  <div class="hero">
    <div class="livebox">
      <div class="lbl"><span class="dot"></span> Live viewers now</div>
      <div class="livenum" id="liveNum">–</div>
      <div class="hint">People on the site right now. This admin page does not count itself.</div>
    </div>
    <div class="stats">
      <div class="stat"><div class="n" id="statTotal">–</div><div class="l">Total page views</div></div>
      <div class="stat"><div class="n" id="statToday">–</div><div class="l">Views today (IST)</div></div>
      <div class="stat"><div class="n" id="statUniqToday">–</div><div class="l">Unique visitors today</div></div>
      <div class="stat"><div class="n" id="statUniqAll">–</div><div class="l">Unique visitors all-time*</div></div>
    </div>
  </div>

  <section class="card">
    <h2>Last 7 days</h2>
    <p class="sub">Page views per day, Asia/Kolkata dates.</p>
    <div class="chart" id="chart"></div>
  </section>

  <section class="card">
    <h2>Views per article</h2>
    <p class="sub" id="articleSub">All-time views counted by the site beacon.</p>
    <div class="tblwrap"><table>
      <thead><tr><th>#</th><th>Article</th><th class="num">Views</th></tr></thead>
      <tbody id="articleRows"></tbody>
    </table></div>
  </section>

  <section class="card">
    <h2>Top pages</h2>
    <p class="sub">Most viewed paths across the whole site.</p>
    <div class="tblwrap"><table>
      <thead><tr><th>Path</th><th class="num">Views</th></tr></thead>
      <tbody id="topRows"></tbody>
    </table></div>
  </section>

  <section class="card">
    <h2>Likes</h2>
    <p class="sub" id="likesSub">Total likes across all articles.</p>
    <div id="likesList"></div>
  </section>

  <section class="card">
    <h2>Latest comments</h2>
    <p class="sub">Newest 50 across the site. Delete removes a comment permanently.</p>
    <div id="commentsList"><p class="empty">Loading…</p></div>
  </section>

  <section class="card">
    <h2>Newsletter subscribers</h2>
    <p class="sub" id="subsSub">The 90th Minute sign-ups.</p>
    <p style="margin:0 0 14px"><button class="btn small" id="copySubs" type="button">Copy all emails</button>
    <span class="note" id="copyMsg"></span></p>
    <div id="subsList"><p class="empty">Loading…</p></div>
  </section>

  <section class="card">
    <h2>Quick links</h2>
    <p class="sub">Traffic truth lives in Google Analytics; this page is the quick daily glance.</p>
    <div class="links">
      <a href="./" target="_blank" rel="noopener">FootyBusters site</a>
      <a href="https://analytics.google.com/analytics/web/#/a309892542p571476537/realtime/overview" target="_blank" rel="noopener">Google Analytics</a>
      <a href="https://search.google.com/search-console?resource_id=https%3A%2F%2Ffootybusters.dpdns.org%2F" target="_blank" rel="noopener">Search Console</a>
      <a href="https://github.com/ayushsingh809026-commits/footybusters" target="_blank" rel="noopener">GitHub repo</a>
      <a href="https://supabase.com/dashboard/project/yvcmaswrstjsxhveevir" target="_blank" rel="noopener">Supabase</a>
    </div>
    <p class="note" style="margin-top:16px">How counting works: every public page sends one view per session per page
    (refreshing or reopening in the same tab session does not double-count; a new session counts again, so
    totals include repeat visits). Your own visits with the owner flag (<b>?me=1</b>) and obvious bots are excluded.
    Unique visitors are approximate — one random id stored per browser. *All-time uniques and per-article totals are
    computed from the latest 20,000 counted views, so they stay exact until the site passes that. Google Analytics
    remains the source of truth for human traffic.</p>
  </section>
</main>
</div>

<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js"></script>
<script>
'use strict';
var OWNER_UID='${OWNER_UID}';
var POST_TITLES=${JSON.stringify(POST_TITLES)};
/*AGG-START*/
function isOwnerUser(u){return !!(u&&u.id&&String(u.id)===OWNER_UID);}
function countLive(state){
  var n=0;
  Object.keys(state||{}).forEach(function(k){
    var metas=state[k]||[];
    if(metas.some(function(m){return !m||m.role!=='admin-observer';}))n++;
  });
  return n;
}
function istKey(iso){
  var parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(iso));
  var y='',m='',d='';
  parts.forEach(function(p){if(p.type==='year')y=p.value;if(p.type==='month')m=p.value;if(p.type==='day')d=p.value;});
  return y+'-'+m+'-'+d;
}
function istMidnightISO(nowMs){
  var key=istKey(new Date(nowMs).toISOString());
  var p=key.split('-');
  return new Date(Date.UTC(+p[0],+p[1]-1,+p[2])-(5*60+30)*60000).toISOString();
}
function aggregateViews(rows,nowMs){
  var todayKey=istKey(new Date(nowMs).toISOString());
  var dayKeys=[],labels=[];
  for(var i=6;i>=0;i--){
    var t=new Date(nowMs-i*86400000);
    dayKeys.push(istKey(t.toISOString()));
    labels.push(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',weekday:'short'}).format(t));
  }
  var perDay={},perPost={},perPath={},uniqToday={},uniqAll={};
  var todayViews=0;
  (rows||[]).forEach(function(r){
    var k=istKey(r.created_at);
    perDay[k]=(perDay[k]||0)+1;
    if(r.post_id!=null)perPost[r.post_id]=(perPost[r.post_id]||0)+1;
    if(r.path)perPath[r.path]=(perPath[r.path]||0)+1;
    if(r.visitor_id){
      uniqAll[r.visitor_id]=1;
      if(k===todayKey)uniqToday[r.visitor_id]=1;
    }
    if(k===todayKey)todayViews++;
  });
  var topPaths=Object.keys(perPath).map(function(p){return{path:p,views:perPath[p]};})
    .sort(function(a,b){return b.views-a.views;}).slice(0,10);
  return{
    fetched:(rows||[]).length,
    todayKey:todayKey,
    todayViews:todayViews,
    uniqToday:Object.keys(uniqToday).length,
    uniqAll:Object.keys(uniqAll).length,
    perPost:perPost,
    topPaths:topPaths,
    last7:dayKeys.map(function(k,idx){return{key:k,label:labels[idx],views:perDay[k]||0};})
  };
}
/*AGG-END*/

var sb=window.supabase.createClient('${SB_URL}','${SB_KEY}',{auth:{storageKey:'fb-admin-auth'}});
function $(id){return document.getElementById(id);}
function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
function fmt(n){return n==null?'–':Number(n).toLocaleString('en-IN');}
function fmtWhen(iso){
  return new Date(iso).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit',hour12:true,timeZone:'Asia/Kolkata'})+' IST';
}
function titleFor(id){return POST_TITLES[id]||('Article '+id);}

var presenceStarted=false;
function startPresence(){
  if(presenceStarted)return;presenceStarted=true;
  var ch=sb.channel('footybusters-presence',{config:{presence:{key:'admin-'+Math.random().toString(36).slice(2)}}});
  function render(){$('liveNum').textContent=fmt(countLive(ch.presenceState()));}
  ch.on('presence',{event:'sync'},render).on('presence',{event:'join'},render).on('presence',{event:'leave'},render)
    .subscribe(function(st){if(st==='SUBSCRIBED'){ch.track({role:'admin-observer',online_at:new Date().toISOString()});render();}});
}

function tableMissing(err){
  if(!err)return false;
  var s=((err.code||'')+' '+(err.message||'')).toLowerCase();
  return s.indexOf('42p01')>=0||s.indexOf('pgrst205')>=0||s.indexOf('fb_pageviews')>=0&&s.indexOf('exist')>=0||s.indexOf('schema cache')>=0;
}

function renderChart(last7){
  var box=$('chart');box.textContent='';
  var max=Math.max.apply(null,last7.map(function(d){return d.views;}).concat([1]));
  last7.forEach(function(d){
    var col=el('div','col');
    col.appendChild(el('div','cnt',fmt(d.views)));
    var wrap=el('div','barwrap');var bar=el('div','bar');
    bar.style.height=Math.max(3,Math.round(d.views/max*100))+'%';
    wrap.appendChild(bar);col.appendChild(wrap);
    col.appendChild(el('div','day',d.label));
    col.title=d.key+': '+d.views+' views';
    box.appendChild(col);
  });
}
function renderArticles(perPost){
  var tb=$('articleRows');tb.textContent='';
  Object.keys(POST_TITLES).map(Number)
    .sort(function(a,b){return ((perPost[b]||0)-(perPost[a]||0))||(b-a);})
    .forEach(function(id){
      var tr=document.createElement('tr');
      tr.appendChild(el('td',null,String(id)));
      var td=document.createElement('td');
      var a=el('a',null,titleFor(id));a.href='article/'+id+'/';a.target='_blank';a.rel='noopener';
      td.appendChild(a);tr.appendChild(td);
      tr.appendChild(el('td','num',fmt(perPost[id]||0)));
      tb.appendChild(tr);
    });
}
function renderTop(topPaths){
  var tb=$('topRows');tb.textContent='';
  if(!topPaths.length){
    var tr=document.createElement('tr');var td=el('td','empty','No views counted yet.');
    td.colSpan=2;tr.appendChild(td);tb.appendChild(tr);return;
  }
  topPaths.forEach(function(r){
    var tr=document.createElement('tr');
    tr.appendChild(el('td',null,r.path));
    tr.appendChild(el('td','num',fmt(r.views)));
    tb.appendChild(tr);
  });
}

function loadViews(){
  return sb.from('fb_pageviews').select('id',{count:'exact',head:true}).then(function(totalRes){
    if(totalRes.error){
      if(tableMissing(totalRes.error))$('sqlBanner').classList.add('show');
      ['statTotal','statToday','statUniqToday','statUniqAll'].forEach(function(id){$(id).textContent='–';});
      renderChart(aggregateViews([],Date.now()).last7);
      renderArticles({});renderTop([]);
      return;
    }
    $('sqlBanner').classList.remove('show');
    $('statTotal').textContent=fmt(totalRes.count||0);
    var todayQ=sb.from('fb_pageviews').select('id',{count:'exact',head:true})
      .gte('created_at',istMidnightISO(Date.now()));
    var rowsQ=sb.from('fb_pageviews').select('path,post_id,visitor_id,created_at')
      .order('created_at',{ascending:false}).limit(20000);
    return Promise.all([todayQ,rowsQ]).then(function(res){
      var agg=aggregateViews(res[1].data||[],Date.now());
      $('statToday').textContent=fmt(res[0].error?agg.todayViews:(res[0].count||0));
      $('statUniqToday').textContent=fmt(agg.uniqToday);
      $('statUniqAll').textContent=fmt(agg.uniqAll);
      if(agg.fetched>=20000){
        $('articleSub').textContent='All-time views from the latest 20,000 counted views (site total above stays exact).';
      }
      renderChart(agg.last7);
      renderArticles(agg.perPost);
      renderTop(agg.topPaths);
    });
  }).catch(function(){});
}

function loadLikes(){
  return sb.from('fb_likes').select('post_id').limit(20000).then(function(r){
    var box=$('likesList');box.textContent='';
    if(r.error){box.appendChild(el('p','empty','Likes could not load right now.'));return;}
    var per={},total=0;
    (r.data||[]).forEach(function(x){per[x.post_id]=(per[x.post_id]||0)+1;total++;});
    $('likesSub').textContent=fmt(total)+(total===1?' like':' likes')+' across all articles.';
    var ids=Object.keys(per).map(Number).sort(function(a,b){return per[b]-per[a];});
    if(!ids.length){box.appendChild(el('p','empty','No likes yet.'));return;}
    ids.forEach(function(id){
      var row=el('div','subrow');
      var a=el('a',null,titleFor(id));a.href='article/'+id+'/';a.target='_blank';a.rel='noopener';
      row.appendChild(a);
      row.appendChild(el('b',null,fmt(per[id])+(per[id]===1?' like':' likes')));
      box.appendChild(row);
    });
  }).catch(function(){});
}

function loadComments(){
  return sb.from('fb_comments').select('id,post_id,display_name,body,created_at')
    .order('created_at',{ascending:false}).limit(50).then(function(r){
    var box=$('commentsList');box.textContent='';
    if(r.error){box.appendChild(el('p','empty','Comments could not load right now.'));return;}
    if(!r.data||!r.data.length){box.appendChild(el('p','empty','No comments yet.'));return;}
    r.data.forEach(function(c){
      var row=el('div','comment');
      var body=el('div','body');
      body.appendChild(el('div','who',c.display_name||'Reader'));
      var meta=el('div','meta');
      meta.appendChild(document.createTextNode(fmtWhen(c.created_at)+' · on '));
      var a=el('a',null,titleFor(c.post_id));a.href='article/'+c.post_id+'/';a.target='_blank';a.rel='noopener';
      meta.appendChild(a);
      body.appendChild(meta);
      body.appendChild(el('div','txt',c.body||''));
      row.appendChild(body);
      var del=el('button','btn danger small','Delete');del.type='button';
      del.addEventListener('click',function(){
        if(!window.confirm('Delete this comment permanently?'))return;
        del.disabled=true;del.textContent='Deleting…';
        sb.from('fb_comments').delete().eq('id',c.id).then(function(res){
          if(res.error){del.disabled=false;del.textContent='Delete';window.alert('Could not delete: '+res.error.message);}
          else row.remove();
        });
      });
      row.appendChild(del);
      box.appendChild(row);
    });
  }).catch(function(){});
}

var subEmails=[];
function loadSubs(){
  return sb.from('fb_subscribers').select('email,created_at,source')
    .order('created_at',{ascending:false}).limit(1000).then(function(r){
    var box=$('subsList');box.textContent='';subEmails=[];
    if(r.error){
      $('subsSub').textContent='Subscriber list is locked until the one-time SQL runs.';
      box.appendChild(el('p','empty','Run FB-ADMIN-SQL.md in the Supabase SQL Editor to unlock the owner-only subscriber list. Sign-ups themselves already work.'));
      return;
    }
    var rows=r.data||[];
    subEmails=rows.map(function(x){return x.email;});
    $('subsSub').textContent=fmt(rows.length)+(rows.length===1?' subscriber':' subscribers')+' on The 90th Minute.';
    if(!rows.length){box.appendChild(el('p','empty','No subscribers yet.'));return;}
    rows.forEach(function(s){
      var row=el('div','subrow');
      row.appendChild(el('span',null,s.email));
      row.appendChild(el('span','when','joined '+fmtWhen(s.created_at)));
      box.appendChild(row);
    });
  }).catch(function(){});
}
$('copySubs').addEventListener('click',function(){
  var msg=$('copyMsg');
  if(!subEmails.length){msg.textContent='No emails to copy yet.';return;}
  var text=subEmails.join(', ');
  function done(ok){msg.textContent=ok?('Copied '+subEmails.length+' email(s).'):'Copy failed — select the list manually.';}
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(function(){done(true);},function(){done(false);});
  }else{
    var ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';
    document.body.appendChild(ta);ta.select();
    var ok=false;try{ok=document.execCommand('copy');}catch(e){}
    ta.remove();done(ok);
  }
});

function loadAll(){loadViews();loadLikes();loadComments();loadSubs();}
$('refreshBtn').addEventListener('click',loadAll);
setInterval(function(){
  if(!$('dash').classList.contains('hidden')&&!document.hidden)loadViews();
},60000);

var recoveryMode=/type=recovery/.test(location.hash||'');
function showReset(title){
  $('loginBox').classList.add('hidden');
  $('dash').classList.add('hidden');
  $('resetBox').classList.remove('hidden');
  if(title)$('resetTitle').textContent=title;
  $('resetMsg').textContent='';$('resetMsg').className='msg';
  setTimeout(function(){$('newPassword').focus();},50);
}
function showDash(user){
  if(recoveryMode){showReset('Set a new password');return;}
  $('loginBox').classList.add('hidden');
  $('resetBox').classList.add('hidden');
  $('dash').classList.remove('hidden');
  $('refreshBtn').classList.remove('hidden');
  $('changePwBtn').classList.remove('hidden');
  $('signOutBtn').classList.remove('hidden');
  $('whoami').textContent=user.email||'';
  startPresence();
  loadAll();
}
function showLogin(msg,isErr){
  if(recoveryMode){showReset('Set a new password');return;}
  $('dash').classList.add('hidden');
  $('resetBox').classList.add('hidden');
  $('loginBox').classList.remove('hidden');
  $('refreshBtn').classList.add('hidden');
  $('changePwBtn').classList.add('hidden');
  $('signOutBtn').classList.add('hidden');
  $('whoami').textContent='';
  var m=$('loginMsg');m.textContent=msg||'';m.className='msg'+(isErr?' err':'');
}
function handleUser(user){
  if(!user){showLogin('');return;}
  if(!isOwnerUser(user)){
    sb.auth.signOut();
    showLogin('This account is not authorised for FootyBusters admin. Sign in with the owner account.',true);
    return;
  }
  showDash(user);
}
$('loginForm').addEventListener('submit',function(ev){
  ev.preventDefault();
  var btn=$('loginBtn');btn.disabled=true;
  showLogin('Signing in…');
  sb.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value})
    .then(function(r){
      btn.disabled=false;
      if(r.error){showLogin('Sign-in failed: '+r.error.message,true);return;}
      handleUser(r.data.user);
    })
    .catch(function(){btn.disabled=false;showLogin('Sign-in failed. Check your connection and try again.',true);});
});
$('signOutBtn').addEventListener('click',function(){
  sb.auth.signOut().then(function(){showLogin('Signed out.');});
});
$('forgotBtn').addEventListener('click',function(){
  var email=$('email').value.trim();
  if(!email){showLogin('Type your email above first, then tap Forgot password.',true);$('email').focus();return;}
  var btn=$('forgotBtn');btn.disabled=true;
  showLogin('Sending reset email…');
  sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname})
    .then(function(r){
      btn.disabled=false;
      if(r.error){showLogin('Could not send reset email: '+r.error.message,true);return;}
      showLogin('Reset email sent to '+email+'. Open the link in it to set a new password. It can take a few minutes; check spam. Only 2 such emails per hour, so do not tap again yet.');
    })
    .catch(function(){btn.disabled=false;showLogin('Could not send reset email. Check your connection and try again.',true);});
});
$('changePwBtn').addEventListener('click',function(){showReset('Change password');});
$('resetCancel').addEventListener('click',function(){
  recoveryMode=false;
  if(location.hash)history.replaceState(null,'',location.pathname+location.search);
  sb.auth.getSession().then(function(r){
    var u=r.data&&r.data.session?r.data.session.user:null;
    if(u&&isOwnerUser(u))showDash(u);else showLogin('');
  });
});
$('resetForm').addEventListener('submit',function(ev){
  ev.preventDefault();
  var p1=$('newPassword').value,p2=$('confirmPassword').value,m=$('resetMsg');
  function fail(t){m.textContent=t;m.className='msg err';}
  if(p1.length<8){fail('Password must be at least 8 characters.');return;}
  if(p1!==p2){fail('Both passwords do not match. Type them again.');return;}
  var btn=$('resetBtn');btn.disabled=true;m.textContent='Saving…';m.className='msg';
  sb.auth.updateUser({password:p1}).then(function(r){
    btn.disabled=false;
    if(r.error){fail('Could not save: '+r.error.message);return;}
    recoveryMode=false;
    if(location.hash)history.replaceState(null,'',location.pathname+location.search);
    $('newPassword').value='';$('confirmPassword').value='';
    var u=r.data&&r.data.user;
    if(u&&isOwnerUser(u)){showDash(u);alert('Password changed. Use the new password next time you sign in.');}
    else showLogin('Password changed. Sign in with your new password.');
  }).catch(function(){btn.disabled=false;fail('Could not save. Check your connection and try again.');});
});
sb.auth.getSession().then(function(r){
  handleUser(r.data&&r.data.session?r.data.session.user:null);
});
sb.auth.onAuthStateChange(function(_ev,session){
  if(_ev==='PASSWORD_RECOVERY'){recoveryMode=true;showReset('Set a new password');return;}
  if(session&&session.user&&isOwnerUser(session.user)&&$('dash').classList.contains('hidden'))showDash(session.user);
  if(!session&&!$('dash').classList.contains('hidden'))showLogin('');
});
</script>
</body></html>
`;

fs.writeFileSync(path.join(ROOT, 'fb-cms-3847.html'), out);
console.log('gen-admin: wrote fb-cms-3847.html with ' + Object.keys(POST_TITLES).length + ' post titles');
