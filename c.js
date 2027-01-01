/* The card form (pay.js) for pages with an Operator Pack button. The guide pages load it themselves. */
(function(){var me=document.currentScript;if(me&&document.querySelector("a[href*='/l/operator-pack']")){var s=document.createElement("script");s.src=me.src.replace(/c\.js.*$/,"pay.js?v=5");document.head.appendChild(s)}})();
/* Counts visits and button clicks. No cookies, no names.
   ACC = GoatCounter account name. Empty = everything is off.
   Visitors in Europe are asked first (the box at the bottom). Nothing is sent before they say yes, and No is as easy as Yes.
   Everyone can change the answer with "Cookie settings" next to the Privacy link. The answer stays on the device (hq_ok); Europe is asked again after 180 days.
   Anything new that counts or advertises (Meta pixel, Google) has to start inside yes(), never before.
   Your own device: open any page once with ?me=1 and it is not counted (?me=0 counts again). See the box: ?ask=1. */
(function(){
var ACC="hqstudio";
var mine=0;
try{var m=/[?&]me=([01])/.exec(location.search);if(m)m[1]=="1"?localStorage.setItem("hq_me","1"):localStorage.removeItem("hq_me");mine=localStorage.getItem("hq_me")}catch(e){}
if(!ACC||navigator.webdriver||window!==top||/^(localhost|127\.)/.test(location.hostname))return;
var q=new URLSearchParams(location.search),low=function(v){return(v||"").toLowerCase().replace(/[^a-z0-9 _.-]/g,"").slice(0,40)};
var page=location.pathname.replace(/^\/sites/,"").replace(/index\.html$/,"")||"/";
if(page=="/go/"&&q.get("d"))page="/go/"+low(q.get("d"))+"/"; /* old link form go/?d=detox */
var camp=low(q.get("utm_campaign")),med=low(q.get("utm_medium")),src=low(q.get("utm_source")||q.get("src")),from="";
var fmt=low(q.get("utm_content")),post=(q.get("utm_term")||"").replace(/[^A-Za-z0-9_-]/g,"").slice(0,20);if(!/^(carousel|clip|aireel|reel|story|bio|mail)$/.test(fmt))fmt="";
if(med=="operator_page"){camp=camp||low(q.get("from"));med=src=""} /* the page writes this into its own address for the email form */
var go=/^\/go\/([a-z0-9_-]+)/.exec(page);if(go){camp=camp||low(q.get("s"))||go[1];med=med||"dm";src=src||(/FBAN|FBAV|FB_IAB|FBIOS/i.test(navigator.userAgent)?"facebook":"instagram")}
if(camp||src)from=[src,med,camp,fmt,post].filter(Boolean).join("-").replace(/ /g,"-");
else if(document.referrer){try{var h=new URL(document.referrer);from=h.host==location.host?"our-page"+h.pathname.replace(/^\/sites/,""):h.host.replace(/^(www|l|lm|m)\./,"")}catch(e){}}
function send(p,t,ev){var u="https://"+ACC+".goatcounter.com/count?p="+encodeURIComponent(p)+"&t="+encodeURIComponent(t)+"&r="+encodeURIComponent(from)+(ev?"&e=true":"")+"&s="+screen.width+"&rnd="+Math.random().toString(36).slice(2,8);
if(!(navigator.sendBeacon&&navigator.sendBeacon(u)))(new Image).src=u}
/* --- The question --- */
var KEY="hq_ok",ok=0,sent=0;
function saved(){try{var s=JSON.parse(localStorage.getItem(KEY));return s&&(Date.now()-s.t<180*864e5||(s.a===0&&!europe()))?s.a:null}catch(e){return null}}
function keep(a){try{localStorage.setItem(KEY,JSON.stringify({a:a,t:Date.now()}));return 1}catch(e){return 0}}
/* Europe by the clock of the device, so no address is looked up. A clock that says nothing (UTC) is asked too. */
function europe(){var z="";try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}
return !z||/^(Europe|Arctic)\/|^Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe|Faeroe)$|^Asia\/(Nicosia|Famagusta)$|^Africa\/Ceuta$|^America\/(Martinique|Guadeloupe|Cayenne|Marigot|St_Barthelemy)$|^Indian\/(Reunion|Mayotte)$|^(Etc\/|UTC$|GMT|UCT$|Universal$|Zulu$|CET$|MET$|EET$|WET$|GB)/.test(z)}
function yes(){window.hqNo=0;if(mine)return;ok=1;window.hqCount=send;if(!sent){sent=1;(function go(){if(window.hqHold&&!window.hqLate)return setTimeout(go,200);if(ok)send(page,document.title)})()}}
function no(){ok=0;window.hqNo=1;window.hqCount=null}
var box;
function ask(byHand){
if(box)return;var last=document.activeElement,host=box=document.createElement("div"),r=host.attachShadow?host.attachShadow({mode:"open"}):host;host.id="hq-ask";
var priv=(document.querySelector("a[href*='/privacy/']")||{}).href||"/privacy/";
r.innerHTML='<style>:host{all:initial}*{box-sizing:border-box}.b{position:fixed;left:12px;right:12px;bottom:12px;z-index:90;max-width:430px;margin:auto;padding:14px 16px;border:1px solid #ffffff2e;border-radius:16px;background:#15161a;color:#f3f3f5;font:15px/1.45 Inter,InterTight,system-ui,sans-serif;box-shadow:0 18px 60px #000c;transition:bottom .2s}p{margin:0}b{display:block;font-size:16px;margin:0 0 2px}a{color:inherit;text-underline-offset:3px;display:inline-block;padding:3px 0}.g{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}button{min-height:44px;border:1px solid #ffffff73;border-radius:11px;background:#ffffff14;color:#fff;font:600 15px/1.2 Inter,InterTight,system-ui,sans-serif;cursor:pointer}button:hover{background:#ffffff29}:focus-visible{outline:3px solid #fff;outline-offset:2px}@media(min-width:760px){.b{left:20px;right:auto;bottom:20px;width:400px}}@media(prefers-reduced-motion:reduce){.b{transition:none}}@media print{.b{display:none}}</style>'+
'<div class="b" role="region" aria-label="Cookies and statistics" tabindex="-1"><p><b>May we count your visit?</b>Only to see which pages help. We set no advertising cookies. <a>Privacy</a></p><div class="g"><button type="button">No</button><button type="button">Yes</button></div></div>';
var b=r.querySelector(".b"),B=r.querySelectorAll("button"),timer;r.querySelector("a").href=priv;
function end(a){keep(a);a?yes():no();clearInterval(timer);removeEventListener("scroll",place);host.remove();box=null;if(byHand&&last&&last.focus)last.focus()}
B[0].onclick=function(){end(0)};B[1].onclick=function(){end(1)};
/* never on top of the buy bar at the bottom of a page */
function place(){var up=0;[].forEach.call(document.querySelectorAll(".bar,.dock"),function(e){var s=getComputedStyle(e),c=e.getBoundingClientRect();if(s.position=="fixed"&&s.display!="none"&&c.height&&c.top<innerHeight-4)up=Math.max(up,innerHeight-c.top)});b.style.bottom=up?up+10+"px":""}
document.body.appendChild(host);place();timer=setInterval(place,400);addEventListener("scroll",place,{passive:true});if(byHand)b.focus()}
function ready(f){document.readyState=="loading"?addEventListener("DOMContentLoaded",f):f()}
var old=saved(),eu=europe(),jump=/^\/go\/./.test(page);
if(old===1||(old===null&&!eu))yes();else if(old===0)window.hqNo=1; /* after a No the order does not say where the buyer came from */
/* the /go/ pages leave at once, so there is no box on them */
if(!jump)ready(function(){
[].filter.call(document.querySelectorAll("a[href*='/privacy/']"),function(a){return a.textContent.trim()=="Privacy"}).slice(-1).forEach(function(a){var s=document.createElement("a");s.href="#cookies";s.textContent="Cookie settings";s.setAttribute("style",a.getAttribute("style")||"");s.className=a.className;s.onclick=function(e){e.preventDefault();ask(1)};if(a.nextSibling&&a.nextSibling.nodeType==3&&/·/.test(a.nextSibling.data))a.after(" · ",s);else if(a.previousSibling&&a.previousSibling.nodeType==3&&/·/.test(a.previousSibling.data))a.after(" · ",s);else a.after(s)});
if((old===null&&eu&&!mine)||/[?&]ask=1/.test(location.search)){if(!window.hqHold||window.hqLate)ask();else setTimeout(function(){if(window.hqLate)ask()},1500)}});
function click(e){if(e.type=="auxclick"&&e.button!=1)return;var a=e.target.closest&&e.target.closest("a[href]");if(!a)return;var u;try{u=new URL(a.href)}catch(x){return}
var h=u.host,k=/gumroad\.com$/.test(h)?"buy":/buy\.stripe\.com$/.test(h)?"pay":/calendar\.google\.com$/.test(h)?"book":/beehiiv\.com$/.test(h)?"newsletter":/(salianta|trysemera)\.com$/.test(h)?"shop":u.protocol=="mailto:"?"email":"";
if(!window.hqNo&&h==location.host&&q.get("utm_source")&&!u.searchParams.has("utm_source")&&u.pathname!=location.pathname){ /* the source goes along to our next page */
["utm_source","utm_medium","utm_campaign","utm_content","utm_term"].forEach(function(n){if(q.get(n))u.searchParams.set(n,q.get(n))});a.href=u.href}
if(k=="pay"&&!window.hqNo){ /* Stripe payment link: the order shows where the buyer came from */
u.searchParams.set("client_reference_id",((from||"direct")+"_on_"+(page.replace(/^\/|\/$/g,"")||"home")).replace(/[^A-Za-z0-9_-]+/g,"-").slice(0,200));a.href=u.href}
if(!k||!ok)return;
if(k=="buy"&&/\/l\/(5TestsFreeGuide|longevity)$/.test(u.pathname))k="free";
var id=k=="buy"||k=="pay"||k=="free"?"/"+u.pathname.split("/").filter(Boolean)[/^\/l\//.test(u.pathname)?1:0]:"",t=(a.innerText||"").replace(/\s+/g," ").trim().slice(0,60);
send(k+id+" from "+page,k+": "+t,1)}
addEventListener("click",click,true);addEventListener("auxclick",click,true);
})();
