/* Card form on our own page. A link with data-pay="longevity", or a Gumroad checkout link named in SHOP, opens it instead of leaving the page.
   LIVE true = for everyone. LIVE false = only with ?pay=1 in the address (tests). If anything fails, the link simply opens Gumroad as before. */
(function(){
if(window.hqPay)return;window.hqPay=1;
var SHOP={"longevity-protocol":"longevity","normal-labs":"thyroid","qzhju":"bundle","lab-decoder":"decoder","operator-pack":"pack"};
var LIVE=true,PAY="https://pay.hqstudio.agency";
var me=document.currentScript,q=new URLSearchParams(location.search);
if(me&&me.dataset.api)PAY=me.dataset.api;
if(!(LIVE||q.get("pay")=="1")||!window.fetch||!window.Promise)return;
var box,co,busy,last,loading;
function count(n,t){if(window.hqCount)hqCount(n+" from "+location.pathname.replace(/^\/sites/,""),t,1)}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var css=".hqp{position:fixed;inset:0;z-index:99;background:#000c;display:flex;align-items:flex-end;justify-content:center}.hqp *{box-sizing:border-box}.hqp-in{background:#fff;color:#1b1b1b;width:100%;max-width:560px;max-height:94%;border-radius:18px 18px 0 0;overflow:auto;-webkit-overflow-scrolling:touch;font:16px/1.5 Inter,system-ui,sans-serif;overscroll-behavior:contain}@media(min-width:700px){.hqp{align-items:center}.hqp-in{border-radius:18px}}.hqp-top{position:sticky;top:0;z-index:2;background:#fff;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 10px 12px 18px;border-bottom:1px solid #e6e6e6;font-weight:600}.hqp-x{background:none;border:0;font:600 16px Inter,system-ui,sans-serif;color:#1b1b1b;min-height:44px;padding:0 12px;cursor:pointer}.hqp-b{min-height:260px}.hqp-w{padding:70px 20px;text-align:center;color:#555}.hqp-f{padding:14px 18px calc(18px + env(safe-area-inset-bottom));font-size:14px;color:#555;border-top:1px solid #e6e6e6}.hqp-f a{color:#1b1b1b}.hqp-d{padding:22px 18px}.hqp-d h2{font:700 24px/1.25 Inter,system-ui,sans-serif;text-transform:none;margin:0 0 8px;color:#1b1b1b}.hqp-d p{color:#444;margin:0 0 14px}.hqp-d a.f{display:block;padding:14px 16px;margin-bottom:8px;border:1px solid #cfcfcf;border-radius:12px;color:#1b1b1b;font-weight:600;text-decoration:none}";
function script(){return loading||(loading=new Promise(function(ok,no){if(window.Stripe)return ok();var s=el("script");s.src="https://js.stripe.com/endive/stripe.js";s.onload=ok;s.onerror=function(){loading=null;s.remove();no()};document.head.appendChild(s)}))}
function api(p,b){return fetch(PAY+p,b?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b)}:{}).then(function(r){if(!r.ok)throw r.status;return r.json()})}
function slow(p,ms){return Promise.race([p,new Promise(function(_,no){setTimeout(function(){no("slow")},ms)})])}
function close(){if(co){try{co.destroy()}catch(e){}co=null}if(box){box.remove();box=null}document.documentElement.style.overflow="";busy=0;document.removeEventListener("keydown",key);if(last)last.focus()}
function key(e){
if(e.key=="Tab"&&box){var f=box.querySelectorAll("a[href],button,iframe");if(!f.length)return;if(e.shiftKey&&document.activeElement==f[0]){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&document.activeElement==f[f.length-1]){e.preventDefault();f[0].focus()}}}
function gum(a){location.href=a.href}
function done(id,body,foot,n){
  if(co){try{co.destroy()}catch(e){}co=null}
  body.innerHTML="";foot.hidden=true;var d=el("div","hqp-d");body.appendChild(d);d.appendChild(el("h2","","Thank you. Opening your files..."));
  /* The file page has its own address, so going back or closing never loses the files. */
  api("/files?s="+encodeURIComponent(id)).then(function(){location.href=PAY+"/thanks?s="+encodeURIComponent(id)}).catch(function(){if(n<6)return setTimeout(function(){done(id,body,foot,n+1)},1500);d.innerHTML="";d.appendChild(el("h2","","Thank you"));d.appendChild(el("p","","Your files come to your email as soon as the payment is confirmed. Nothing there in 10 minutes? Write to robin@hqstudio.agency. You don't need to pay again."))})
}
function open(a){
  if(busy)return;busy=1;last=a;
  if(!document.getElementById("hqpcss")){var st=el("style","",css);st.id="hqpcss";document.head.appendChild(st)}
  box=el("div","hqp");box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","Payment");
  var inn=el("div","hqp-in"),top=el("div","hqp-top"),x=el("button","hqp-x","Close"),body=el("div","hqp-b"),foot=el("div","hqp-f");x.type="button";x.onclick=close;
  top.appendChild(el("span","","Secure payment"));top.appendChild(x);body.appendChild(el("p","hqp-w","Opening the payment form..."));
  foot.appendChild(document.createTextNode("Prefer PayPal? "));var g=el("a","","Pay at Gumroad");g.href=a.href;foot.appendChild(g);foot.appendChild(document.createTextNode(". Your files open right after you pay."));
  inn.appendChild(top);inn.appendChild(body);inn.appendChild(foot);box.appendChild(inn);document.body.appendChild(box);document.documentElement.style.overflow="hidden";document.addEventListener("keydown",key);x.focus();
  var mine=box,tags={},u=new URL(a.href);["utm_source","utm_medium","utm_campaign","utm_content","utm_term"].forEach(function(k){if(u.searchParams.get(k))tags[k]=u.searchParams.get(k)});
  slow(Promise.all([api("/session",{p:a.dataset.pay,tags:tags,t:q.get("t")||undefined}),script()]),9000).then(function(r){
    if(box!=mine)return;var s=r[0];
    return slow(Stripe(s.pk).createEmbeddedCheckoutPage({fetchClientSecret:function(){return Promise.resolve(s.secret)},onComplete:function(){count("paid/"+a.dataset.pay,"paid");if(box==mine)done(s.id,body,foot,0)}}),9000).then(function(c){
      if(box!=mine){c.destroy();return}co=c;body.innerHTML="";c.mount(body);count("card-form/"+a.dataset.pay,"card form opened")})
  }).catch(function(e){if(box==mine){count((e==409?"uk-to-gumroad/":"card-form-failed/")+a.dataset.pay,e==409?"UK to Gumroad":"card form failed");gum(a)}});
}
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[data-pay],a[href*='gumroad.com/l/'][href*='wanted=true']");if(a&&a.closest(".hqp"))return;if(a&&!a.dataset.pay){var k=SHOP[new URL(a.href).pathname.split("/")[2]];if(k)a.dataset.pay=k;else a=null}if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();open(a)});
addEventListener("pageshow",function(e){if(e.persisted)close()});
})();
