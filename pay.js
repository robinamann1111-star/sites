/* Card form on our own page. A link with data-pay="longevity", or a Gumroad checkout link named in SHOP, opens it instead of leaving the page.
   LIVE true = for everyone. LIVE false = only with ?pay=1 in the address (tests). If anything fails, the link simply opens Gumroad as before. */
(function(){
if(window.hqPay)return;window.hqPay=1;
var SHOP={"longevity-protocol":"longevity","normal-labs":"thyroid","qzhju":"bundle","lab-decoder":"decoder","operator-pack":"pack"};
var LIVE=true,PAY="https://pay.hqstudio.agency";
var me=document.currentScript,q=new URLSearchParams(location.search);
if(me&&me.dataset.api)PAY=me.dataset.api;
if(!(LIVE||q.get("pay")=="1")||!window.fetch||!window.Promise)return;
/* The extra above the card form: never ticked for the buyer. EXTRA=false switches it off, then only ?extra=1 shows it. */
var EXTRA=true,MORE={
longevity:{img:"guides/x_decoder.webp",add:"Add The Lab Markers Decoder",cost:"$17",why:"The guide asks for one blood test a year. The Decoder explains 19 results in plain words, with a sheet for your doctor.",key:"decoder"},
thyroid:{img:"guides/x_longevity.webp",add:"Add The Longevity Protocol",cost:"$19",why:"Start it after your 30-day thyroid plan: sleep, walks and meals first, then strength and stress up to day 90. 5 printable tools. $37 on its own.",key:"longevity"}};MORE.bundle=MORE.thyroid;
var dir=me?me.src.replace(/[^\/]*$/,""):"/";
var box,co,busy,last,loading;
function count(n,t){if(window.hqCount)hqCount(n+" from "+location.pathname.replace(/^\/sites/,""),t,1)}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var css=".hqp{position:fixed;inset:0;z-index:99;background:#000c;display:flex;align-items:flex-end;justify-content:center}.hqp *{box-sizing:border-box}.hqp-in{background:#fff;color:#1b1b1b;width:100%;max-width:560px;max-height:94%;border-radius:18px 18px 0 0;overflow:auto;-webkit-overflow-scrolling:touch;font:16px/1.5 Inter,system-ui,sans-serif;overscroll-behavior:contain}@media(min-width:700px){.hqp{align-items:center}.hqp-in{border-radius:18px}}.hqp-top{position:sticky;top:0;z-index:2;background:#fff;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 10px 12px 18px;border-bottom:1px solid #e6e6e6;font-weight:600}.hqp-x{background:none;border:0;font:600 16px Inter,system-ui,sans-serif;color:#1b1b1b;min-height:44px;padding:0 12px;cursor:pointer}.hqp-b{min-height:260px}.hqp-w{padding:70px 20px;text-align:center;color:#555}.hqp-f{padding:14px 18px calc(18px + env(safe-area-inset-bottom));font-size:14px;color:#555;border-top:1px solid #e6e6e6}.hqp-f a{color:#1b1b1b}.hqp-m{display:flex;gap:14px;align-items:flex-start;margin:14px 14px 6px;padding:14px;border:2px dashed #b98a1f;border-radius:14px;background:#fffaf0;cursor:pointer}.hqp-m.on{border-style:solid;background:#fff3d6}.hqp-m input{flex:none;width:26px;height:26px;margin:1px 0 0;accent-color:#8a6410}.hqp-m img{flex:none;width:58px;height:auto;border-radius:5px;box-shadow:0 1px 5px #0004}.hqp-m b{display:block;font-size:17px;line-height:1.3;color:#1b1b1b}.hqp-m span{display:block;margin-top:4px;font-size:15px;line-height:1.45;color:#444}.hqp-m .hqp-e{color:#a11;font-weight:600}.hqp-m:focus-within{outline:3px solid #1b1b1b;outline-offset:2px}.hqp-b.wait{opacity:.35;pointer-events:none}.hqp-d{padding:22px 18px}.hqp-d h2{font:700 24px/1.25 Inter,system-ui,sans-serif;text-transform:none;margin:0 0 8px;color:#1b1b1b}.hqp-d p{color:#444;margin:0 0 14px}.hqp-d a.f{display:block;padding:14px 16px;margin-bottom:8px;border:1px solid #cfcfcf;border-radius:12px;color:#1b1b1b;font-weight:600;text-decoration:none}";
function script(){return loading||(loading=new Promise(function(ok,no){if(window.Stripe)return ok();var s=el("script");s.src="https://js.stripe.com/endive/stripe.js";s.onload=ok;s.onerror=function(){loading=null;s.remove();no()};document.head.appendChild(s)}))}
function api(p,b){return fetch(PAY+p,b?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b)}:{}).then(function(r){if(r.status==409)return r.json().then(function(j){dress(j.view);throw 409});if(!r.ok)throw r.status;return r.json()})}
function slow(p,ms){return Promise.race([p,new Promise(function(_,no){setTimeout(function(){no("slow")},ms)})])}
function close(){if(co){try{co.destroy()}catch(e){}co=null}if(box){box.remove();box=null}document.documentElement.style.overflow="";busy=0;document.removeEventListener("keydown",key);if(last)last.focus()}
function key(e){
if(e.key=="Tab"&&box){var f=box.querySelectorAll("a[href],button,input,iframe");if(!f.length)return;if(e.shiftKey&&document.activeElement==f[0]){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&document.activeElement==f[f.length-1]){e.preventDefault();f[0].focus()}}}
function gum(a){location.href=a.href}
/* The pay server may send words and addresses for this page. Nothing sent, nothing changes. */
var view=null;
function paint(){
  document.querySelectorAll("a[data-pay]").forEach(function(a){var c=view.path[a.dataset.pay],u;if(!c)return;u=new URL(a.href);if(u.pathname.split("/").filter(Boolean).length==2){u.pathname=u.pathname.replace(/\/$/,"")+"/"+c;a.href=u.href}});
  var w=document.createTreeWalker(document.body,4),n,t;
  while(n=w.nextNode()){if(n.parentNode.closest("script,style,[data-ratings]"))continue;t=n.data;view.text.forEach(function(x){t=t.split(x[0]).map(function(s,i){return i?(/^\d/.test(s)?x[0]:x[1])+s:s}).join("")});if(t!=n.data)n.data=t}
}
function dress(v){
  if(view||!v||!v.text||!v.text.length)return;view=v;paint();
  document.querySelectorAll("#offer .g p").forEach(function(p){if(/^What happens next/.test(p.textContent))p.innerHTML=v.next});
  if(window.MutationObserver)new MutationObserver(paint).observe(document.body,{childList:true,subtree:true});
}
function done(id,body,foot,n){
  if(co){try{co.destroy()}catch(e){}co=null}
  body.innerHTML="";foot.hidden=true;var d=el("div","hqp-d");body.appendChild(d);d.appendChild(el("h2","","Thank you. Opening your files..."));
  /* The file page has its own address, so going back or closing never loses the files. */
  api("/files?s="+encodeURIComponent(id)).then(function(){location.href=PAY+"/thanks?s="+encodeURIComponent(id)}).catch(function(){if(n<6)return setTimeout(function(){done(id,body,foot,n+1)},1500);d.innerHTML="";d.appendChild(el("h2","","Thank you"));d.appendChild(el("p","","Your files come to your email as soon as the payment is confirmed. Nothing there in 10 minutes? Write to robin@hqstudio.agency. You don't need to pay again."))})
}
function open(a){
  if(view&&view.path[a.dataset.pay]){count("to-gumroad/"+a.dataset.pay,"to Gumroad");return gum(a)}
  if(busy)return;busy=1;last=a;
  if(!document.getElementById("hqpcss")){var st=el("style","",css);st.id="hqpcss";document.head.appendChild(st)}
  box=el("div","hqp");box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","Payment");
  var inn=el("div","hqp-in"),top=el("div","hqp-top"),x=el("button","hqp-x","Close"),body=el("div","hqp-b"),foot=el("div","hqp-f");x.type="button";x.onclick=close;
  top.appendChild(el("span","","Secure payment"));top.appendChild(x);body.appendChild(el("p","hqp-w","Opening the payment form..."));
  foot.appendChild(document.createTextNode("Prefer PayPal? "));var g=el("a","","Pay at Gumroad");g.href=a.href;foot.appendChild(g);var no=el("span","","");foot.appendChild(no);foot.appendChild(document.createTextNode(". Your files open right after you pay."));
  inn.appendChild(top);inn.appendChild(body);inn.appendChild(foot);box.appendChild(inn);document.body.appendChild(box);document.documentElement.style.overflow="hidden";document.addEventListener("keydown",key);x.focus();
  var mine=box,tags={},u=new URL(a.href);["utm_source","utm_medium","utm_campaign","utm_content","utm_term"].forEach(function(k){if(!window.hqNo&&u.searchParams.get(k))tags[k]=u.searchParams.get(k)});
  var m=EXTRA||q.get("extra")=="1"?MORE[a.dataset.pay]:null,tick,row,want=false,have=false,cur,over;
  function ask(){return api("/session",{p:a.dataset.pay,tags:tags,extra:want||undefined,old:cur,t:q.get("t")||undefined})}
  function name(){return a.dataset.pay+(have?"+"+m.key:"")}
  function end(id){over=1;count("paid/"+name(),"paid");if(row)row.remove();if(box==mine){body.className="hqp-b";done(id,body,foot,0)}}
  function show(s){
    cur=s.id;have=want;
    return slow(Stripe(s.pk).createEmbeddedCheckoutPage({fetchClientSecret:function(){return Promise.resolve(s.secret)},onComplete:function(){if(!over)end(s.id)}}),9000).then(function(c){
      if(box!=mine||over){c.destroy();return}co=c;body.innerHTML="";c.mount(body)})
  }
  function fail(e){if(box==mine&&!over){count((e!=409?"card-form-failed/":view?"to-gumroad/":"uk-to-gumroad/")+a.dataset.pay,e!=409?"card form failed":view?"to Gumroad":"UK to Gumroad");gum(a)}}
  if(m){
    row=el("label","hqp-m");tick=el("input");tick.type="checkbox";tick.disabled=true;var im=el("img"),tx=el("div");im.src=dir+m.img;im.alt="";im.width=58;tx.appendChild(el("b","",m.add+", "+m.cost));tx.appendChild(el("span","",m.why));var msg=el("span","hqp-e");msg.setAttribute("role","status");tx.appendChild(msg);row.appendChild(tick);row.appendChild(im);row.appendChild(tx);inn.insertBefore(row,body);
    tick.onchange=function(){
      want=tick.checked;tick.disabled=true;msg.textContent="";row.className="hqp-m"+(want?" on":"");body.className="hqp-b wait";
      function back(){want=!want;tick.checked=want;row.className="hqp-m"+(want?" on":"");msg.textContent="That didn't change. Please try again."}
      /* The old form stays until the new order is ready. The server closes the old order, so only one of them can be paid. */
      slow(ask(),9000).then(function(s){
        if(box!=mine||over)return;if(s.paid)return end(s.paid);if(s.busy)return back();
        if(co){co.destroy();co=null}return show(s).then(function(){if(want)count("extra-added/"+name(),"extra added")},fail)
      },function(e){
        if(over)return;back();
        /* No answer at all: the old order may be closed already, so open a fresh form with the old choice. */
        if(typeof e!="number")return slow(ask(),9000).then(function(s){if(box!=mine||over)return;if(s.paid)return end(s.paid);if(s.busy)return;if(co){co.destroy();co=null}return show(s)}).catch(fail)
      }).then(function(){if(over)return;tick.disabled=false;body.className="hqp-b";no.textContent=want?" (without the extra)":""})
    }
  }
  slow(Promise.all([ask(),script()]),9000).then(function(r){
    if(box!=mine)return;
    return show(r[0]).then(function(){if(box!=mine)return;count("card-form/"+a.dataset.pay,"card form opened");if(tick)tick.disabled=false})
  }).catch(fail);
}
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[data-pay],a[href*='gumroad.com/l/'][href*='wanted=true']");if(a&&a.closest(".hqp"))return;if(a&&!a.dataset.pay){var k=SHOP[new URL(a.href).pathname.split("/")[2]];if(k)a.dataset.pay=k;else a=null}if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();open(a)});
if(document.querySelector("a[data-pay=longevity],a[data-pay=thyroid]"))api("/view").then(dress).catch(function(){});
addEventListener("pageshow",function(e){if(e.persisted)close()});
})();
