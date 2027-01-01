/* Real ratings from buyers. A place with data-ratings="longevity" (box) or data-stars="longevity" (one line) stays hidden until there are enough real ratings.
   Guides and Operator Pack: numbers and words come from the payment server, where only buyers can rate. Nothing is typed in here.
   Agency (HQ Studio): only real client ratings, each one after the client allowed it in writing. Empty list = everything stays hidden. Never type one in for show.
   {stars:5, words:"", name:"", role:"", company:"", date:"January 2027",
    deal:"", delivery:"", result:"",            the client's own words on these three, leave out what they didn't write
    study:{did:"", numbers:[["10","clips in 10 days"]], link:"#cases"}}   our short case study, only true numbers
   A rating without permission for the words counts with its stars only: {stars:4}. With a company its stars stand under that logo (about:"" says what they are for, note:"" is one small line under them). The average counts every rating, high or low. */
(function(){
var CLIENTS=[
/* newest rating first. Only grammar corrected */
{stars:5,company:"RubyBeam",about:"Runs ads through our page",note:"Star rating only. Campaign details stay private."},
{stars:5,words:"I was impressed by the speed at which the clips were edited and revised after a few small revision rounds. Everything was ready within 24 hours and posted at fixed times! We've collected 120K views across the 10 clips towards our 5-million-view campaign :)",name:"Chanelle",company:"Longevity Farms"},
{stars:4.5,words:"Fast and reliable delivery, and instantly understood the brand identity. Unfortunately, the metrics didn't meet our expectations, but this is normal for peptide content on Instagram. The design and the actual delivered work still deserve 5 stars.",name:"Scott Gould",company:"Certified Pep"}
];
/* a rating without a real number of stars never shows or counts */
CLIENTS=CLIENTS.map(function(q){return Object.assign({},q,{stars:+q.stars})}).filter(function(q){return q.stars>=1&&q.stars<=5});
function mean(){var v=CLIENTS.reduce(function(a,q){return a+q.stars},0)/CLIENTS.length;return v<5?Math.min(4.9,Math.round(v*10)/10):5}
var me=document.currentScript,PAY=me&&me.dataset.api||"https://pay.hqstudio.agency",got={};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function stars(n){var s=el("span","hqr-s","★★★★★");s.setAttribute("aria-hidden","true");s.style.backgroundImage="linear-gradient(90deg,#f0c662 "+n*20+"%,#5a5140 "+n*20+"%)";return s}
function css(){if(document.getElementById("hqrcss"))return;var s=el("style","",".hqr-s{display:inline-block;letter-spacing:2px;-webkit-background-clip:text;background-clip:text;color:transparent}.hqr-t{font-size:20px;font-weight:600;margin:0 0 16px}.hqr-t .hqr-s{font-size:26px;vertical-align:-2px;margin-right:10px}.hqr-q{margin:0 0 12px;padding:16px 18px;border:1px solid #8886;border-radius:14px;background:#ffffff0a;color:inherit}.hqr-q p{margin:6px 0 8px;font-size:17px;line-height:1.5;color:inherit}.hqr-q cite{font-style:normal;font-size:15px;opacity:.75}.hqr-n{font-size:14.5px;line-height:1.5;opacity:.7;margin:14px 0 0}.hqr-3{flex:1 0 100%;display:grid;grid-template-columns:repeat(3,1fr);gap:14px;text-align:left}.hqr-3 .hqr-q{margin:0}.hqr-3 p{display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden}.hqr-a.hqr-a{flex:1 0 100%;text-align:center;font-size:20px!important}@media(max-width:759px){.hqr-3{grid-template-columns:1fr}.hqr-3 p{-webkit-line-clamp:4;font-size:16px}}.hqr-1.hqr-1{display:grid;grid-template-columns:auto 1fr;gap:6px 26px;align-items:center;margin:0;padding:20px 26px;border-color:#54459a;text-align:left}.hqr-1 .hqr-s{font-size:26px}.hqr-1 p{grid-column:2;grid-row:1/3;margin:0;font-size:17.5px}.hqr-1 cite{font-weight:600;opacity:1}@media(max-width:759px){.hqr-1.hqr-1{display:block;padding:16px}.hqr-1 .hqr-s{font-size:22px}.hqr-1 p{margin:8px 0;font-size:16px}}.rap .hqr-s{font-size:19px;line-height:1.1}.rap small.hqr-o{max-width:24ch;font-size:12.5px}.hqr-w3 p{display:block}@media(max-width:759px){.hqr-a.hqr-a .hqr-s{display:table;margin:0 auto 4px}}.hqr-l{margin:12px auto 0;font-size:16px}.hqr-l a{color:inherit;text-underline-offset:4px}.hqr-l .hqr-s{font-size:19px;margin-right:8px;vertical-align:-1px}.hqr-f{position:relative;flex:none;width:98px;height:70px}.hqr-f i{position:absolute;left:50%;bottom:0;width:46px;height:62px;margin-left:-23px;border-radius:9px;background:#1d1838;border:1px solid #ffffff40;display:grid;place-items:center;font:400 24px/1 system-ui;color:#f0c662;transform-origin:50% 120%;box-shadow:0 6px 16px #0009;transition:transform .4s cubic-bezier(.2,1.4,.4,1)}.hqr-f i:nth-child(1){transform:rotate(-14deg) translateX(-12px)}.hqr-f i:nth-child(3){transform:rotate(14deg) translateX(12px)}.hqr-b:hover .hqr-f i:nth-child(1){transform:rotate(-22deg) translateX(-16px)}.hqr-b:hover .hqr-f i:nth-child(3){transform:rotate(22deg) translateX(16px)}.hqr-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:16px;align-items:start;max-width:1080px;margin:0 auto}.hqr-g .hqr-c:only-child{max-width:640px}.hqr-c{border:1px solid #54459a;border-radius:18px;background:#110f1e;padding:22px}.hqr-c>.hqr-s{font-size:24px}.hqr-v{margin-left:10px;color:#c8c4e0}.hqr-w{font-size:19px;line-height:1.5;margin:10px 0 0}.hqr-r{margin:14px 0 0;font-size:16px;line-height:1.5;color:#c8c4e0}.hqr-r b{display:block;color:#b9a0ff;font-size:15px}.hqr-by{margin:16px 0 0;font-weight:600}.hqr-c .hqr-n{margin:2px 0 0}.hqr-c details{margin-top:16px;padding:14px 0 0}.hqr-c a{display:inline-block;margin-top:14px;color:#b9a0ff}@media(prefers-reduced-motion:reduce){.hqr-f i{transition:none}}");s.id="hqrcss";document.head.appendChild(s)}
function quote(q){var b=el("blockquote","hqr-q");if(q.stars){b.appendChild(stars(q.stars));b.setAttribute("aria-label",q.stars+" of 5 stars")}b.appendChild(el("p","",q.words));b.appendChild(el("cite","",[q.name,q.company].filter(Boolean).join(", ")||"A buyer"));return b}
function load(p){return got[p]||(got[p]=fetch(PAY+"/ratings?p="+p).then(function(r){if(!r.ok)throw r.status;return r.json()}))}
/* agency: the average, and a button that opens every rating, like the pack of animations */
function agency(box,to){
  var n=CLIENTS.length,avg=mean();css();
  var many=n+(n>1?" client ratings":" client rating"),t=el("p","hqr-t");t.appendChild(stars(avg));t.appendChild(document.createTextNode(avg+" of 5, "+many+(n>1?"":" so far")));to.appendChild(t);
  /* the average on top, the three newest with words below it, a button only when there is more to read */
  var said=CLIENTS.filter(function(q){return q.words}),more=said.length>3||CLIENTS.some(function(q){return q.deal||q.delivery||q.result||q.study});
  if(n==1&&said.length)to.textContent="";else t.classList.add("hqr-a");
  if(said.length==1){var one=quote(said[0]);one.classList.add("hqr-1");to.appendChild(one)}
  else if(said.length){var three=el("div",more?"hqr-3":"hqr-3 hqr-w3");if(said.length==2)three.style.gridTemplateColumns="repeat(auto-fit,minmax(min(100%,340px),1fr))";said.slice(0,3).forEach(function(q){three.appendChild(quote(q))});to.appendChild(three)}
  /* stars without words stand under the logo of that brand */
  CLIENTS.forEach(function(q){if(q.words||!q.company)return;var i=document.querySelector('.rap img[alt="'+q.company+'"]');if(!i)return;var m=stars(q.stars);m.removeAttribute("aria-hidden");m.setAttribute("role","img");m.setAttribute("aria-label",q.company+" gave "+q.stars+" of 5 stars");i.after(m);if(q.note)i.parentNode.appendChild(el("small","hqr-o",q.note))});
  if(more){
  var b=el("button","stk hqr-b");b.type="button";b.setAttribute("aria-haspopup","dialog");var f=el("span","hqr-f");f.setAttribute("aria-hidden","true");for(var i=0;i<3;i++)f.appendChild(el("i","","★"));b.appendChild(f);
  var x=el("span");x.appendChild(el("b","",n>1?"See all "+n+" ratings":"See the rating"));x.appendChild(el("small","",CLIENTS.some(function(q){return q.deal||q.delivery||q.result})?"The deal, the delivery and the result, in their own words.":"Tap to open."));b.appendChild(x);var plus=el("em","","+");plus.setAttribute("aria-hidden","true");b.appendChild(plus);to.appendChild(b);}
  /* each brand's own words stand right under its work */
  CLIENTS.forEach(function(q){if(!q.words||!q.company)return;var k=Array.prototype.filter.call(document.querySelectorAll("[data-client]"),function(e){return e.dataset.client==q.company})[0];if(!k)return;var w=el("div","hqr-in");w.appendChild(quote(q));k.firstElementChild.appendChild(w)});
  /* many brands: the stars of a brand stand under its logo */
  document.querySelectorAll(".lg.many [data-b]").forEach(function(e){var v=CLIENTS.filter(function(q){return q.company==e.dataset.b});if(!v.length)return;var m=stars(v.reduce(function(a,q){return a+q.stars},0)/v.length);m.removeAttribute("aria-hidden");m.setAttribute("aria-label","rated by the client");e.querySelector("img").after(m)});
  var d;if(b)b.onclick=function(){if(!d){d=el("dialog","pkd");d.setAttribute("aria-label","Client ratings");var h=el("div","pch"),l=el("div"),c=el("button","","\u00d7");l.appendChild(el("h3","",avg+" of 5"));l.appendChild(el("p","",many+". Every rating counts in the average, high or low."));c.type="button";c.setAttribute("aria-label","Close the ratings");c.onclick=function(){d.close()};h.appendChild(l);h.appendChild(c);d.appendChild(h);var g=el("div","hqr-g");CLIENTS.forEach(function(q){g.appendChild(client(q))});d.appendChild(g);
      d.addEventListener("click",function(e){if(e.target==d||e.target==g)d.close();else if(e.target.closest("a[href^='#']"))d.close()});d.addEventListener("close",function(){document.documentElement.style.overflow="";document.dispatchEvent(new Event("plclose"))});document.body.appendChild(d)}
    d.showModal();d.scrollTop=0;document.documentElement.style.overflow="hidden";document.dispatchEvent(new Event("plopen"))};
  box.hidden=false}
function client(q){var c=el("article","hqr-c"),s=stars(q.stars);c.appendChild(s);c.appendChild(el("span","hqr-v",q.stars+" of 5"));
  if(q.words)c.appendChild(el("p","hqr-w",q.words));if(q.about)c.appendChild(el("p","hqr-r",q.about));
  [["The deal",q.deal],["The delivery",q.delivery],["The result",q.result]].forEach(function(r){if(!r[1])return;var p=el("p","hqr-r");p.appendChild(el("b","",r[0]));p.appendChild(document.createTextNode(r[1]));c.appendChild(p)});
  c.appendChild(el("p","hqr-by",[q.name,q.role,q.company].filter(Boolean).join(", ")||"A client"));if(q.date)c.appendChild(el("p","hqr-n",q.date));
  if(q.study){var k=el("details"),y=q.study;k.appendChild(el("summary","","The short case study"));if(y.did)k.appendChild(el("p","",y.did));if(y.numbers){var m=el("div","nums");y.numbers.forEach(function(z){var e=el("div");e.appendChild(el("b","",z[0]));e.appendChild(el("span","",z[1]));m.appendChild(e)});k.appendChild(m)}if(y.link){var a=el("a","","See the work");a.href=y.link;k.appendChild(a)}c.appendChild(k)}
  return c}
document.querySelectorAll("[data-ratings]").forEach(function(box){
  var p=box.dataset.ratings,to=box.querySelector("[data-list]")||box;
  if(p=="agency"){if(!CLIENTS.length)return;agency(box,to);return}
  load(p).then(function(r){
    if(!r.count)return;css();
    var t=el("p","hqr-t");t.appendChild(stars(r.average));t.appendChild(document.createTextNode(r.average+" of 5, "+r.count+(r.count==1?" rating":" ratings")));to.appendChild(t);
    r.said.slice(0,6).forEach(function(q){to.appendChild(quote(q))});
    to.appendChild(el("p","hqr-n","Only buyers can rate, with the link from their order. Every rating counts in the average. We read each comment first, then show the newest ones, good or bad, if the buyer allowed it. We leave one out only if it promises a medical result, insults someone or names private details."));
    box.hidden=false
  }).catch(function(){})
});
document.querySelectorAll("[data-stars]").forEach(function(line){
  if(line.dataset.stars=="agency"){var n=CLIENTS.length;if(!n)return;css();var v=mean(),k=el("a","",v+" of 5, "+n+" client rating"+(n>1?"s":""));k.href="#clients";line.classList.add("hqr-l");line.appendChild(stars(v));line.appendChild(k);line.hidden=false;return}
  load(line.dataset.stars).then(function(r){if(!r.count)return;css();line.classList.add("hqr-l");line.appendChild(stars(r.average));var a=el("a","",r.average+" of 5, "+r.count+(r.count==1?" rating":" ratings"));a.href="#ratings";line.appendChild(a);line.hidden=false}).catch(function(){})
});
})();
