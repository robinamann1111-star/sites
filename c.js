/* The card form (pay.js) for pages with an Operator Pack button. The guide pages load it themselves. */
(function(){var me=document.currentScript;if(me&&document.querySelector("a[href*='/l/operator-pack']")){var s=document.createElement("script");s.src=me.src.replace(/c\.js.*$/,"pay.js?v=4");document.head.appendChild(s)}})();
/* Counts visits and button clicks. No cookies, no names, nothing is stored on the visitor's device.
   ACC = GoatCounter account name. Empty = everything is off.
   Your own device: open any page once with ?me=1 and it is not counted (?me=0 counts again). */
(function(){
var ACC="hqstudio";
try{var m=/[?&]me=([01])/.exec(location.search);if(m)m[1]=="1"?localStorage.setItem("hq_me","1"):localStorage.removeItem("hq_me");if(localStorage.getItem("hq_me"))return}catch(e){}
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
window.hqCount=send;
(function go(){if(window.hqHold&&!window.hqLate)return setTimeout(go,200);send(page,document.title)})();
function click(e){if(e.type=="auxclick"&&e.button!=1)return;var a=e.target.closest&&e.target.closest("a[href]");if(!a)return;var u;try{u=new URL(a.href)}catch(x){return}
var h=u.host,k=/gumroad\.com$/.test(h)?"buy":/buy\.stripe\.com$/.test(h)?"pay":/calendar\.google\.com$/.test(h)?"book":/beehiiv\.com$/.test(h)?"newsletter":/(salianta|trysemera)\.com$/.test(h)?"shop":u.protocol=="mailto:"?"email":"";
if(h==location.host&&q.get("utm_source")&&!u.searchParams.has("utm_source")&&u.pathname!=location.pathname){ /* the source goes along to our next page */
["utm_source","utm_medium","utm_campaign","utm_content","utm_term"].forEach(function(n){if(q.get(n))u.searchParams.set(n,q.get(n))});a.href=u.href}
if(k=="pay"){ /* Stripe payment link: the order shows where the buyer came from */
u.searchParams.set("client_reference_id",((from||"direct")+"_on_"+(page.replace(/^\/|\/$/g,"")||"home")).replace(/[^A-Za-z0-9_-]+/g,"-").slice(0,200));a.href=u.href}
if(!k)return;
if(k=="buy"&&/\/l\/(5TestsFreeGuide|longevity)$/.test(u.pathname))k="free";
var id=k=="buy"||k=="pay"||k=="free"?"/"+u.pathname.split("/").filter(Boolean)[/^\/l\//.test(u.pathname)?1:0]:"",t=(a.innerText||"").replace(/\s+/g," ").trim().slice(0,60);
send(k+id+" from "+page,k+": "+t,1)}
addEventListener("click",click,true);addEventListener("auxclick",click,true);
})();
