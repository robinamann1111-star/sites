/* Real ratings from buyers. A place with data-ratings="longevity" (box) or data-stars="longevity" (one line) stays hidden until there are enough real ratings.
   Guides and Operator Pack: numbers and words come from the payment server, where only buyers can rate. Nothing is typed in here.
   Agency: real client quotes go into CLIENTS after the client said yes in writing: {words:"",name:"",company:""}. Empty = the box stays hidden. */
(function(){
var CLIENTS=[];
var me=document.currentScript,PAY=me&&me.dataset.api||"https://pay.hqstudio.agency",got={};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function stars(n){var s=el("span","hqr-s","★★★★★");s.setAttribute("aria-hidden","true");s.style.backgroundImage="linear-gradient(90deg,#f0c662 "+n*20+"%,#5a5140 "+n*20+"%)";return s}
function css(){if(document.getElementById("hqrcss"))return;var s=el("style","",".hqr-s{display:inline-block;letter-spacing:2px;-webkit-background-clip:text;background-clip:text;color:transparent}.hqr-t{font-size:20px;font-weight:600;margin:0 0 16px}.hqr-t .hqr-s{font-size:26px;vertical-align:-2px;margin-right:10px}.hqr-q{margin:0 0 12px;padding:16px 18px;border:1px solid #8886;border-radius:14px;background:#ffffff0a;color:inherit}.hqr-q p{margin:6px 0 8px;font-size:17px;line-height:1.5;color:inherit}.hqr-q cite{font-style:normal;font-size:15px;opacity:.75}.hqr-n{font-size:14.5px;line-height:1.5;opacity:.7;margin:14px 0 0}.hqr-l{margin:12px auto 0;font-size:16px}.hqr-l a{color:inherit;text-underline-offset:4px}.hqr-l .hqr-s{font-size:19px;margin-right:8px;vertical-align:-1px}");s.id="hqrcss";document.head.appendChild(s)}
function quote(q){var b=el("blockquote","hqr-q");if(q.stars){b.appendChild(stars(q.stars));b.setAttribute("aria-label",q.stars+" of 5 stars")}b.appendChild(el("p","",q.words));b.appendChild(el("cite","",[q.name,q.company].filter(Boolean).join(", ")||"A buyer"));return b}
function load(p){return got[p]||(got[p]=fetch(PAY+"/ratings?p="+p).then(function(r){if(!r.ok)throw r.status;return r.json()}))}
document.querySelectorAll("[data-ratings]").forEach(function(box){
  var p=box.dataset.ratings,to=box.querySelector("[data-list]")||box;
  if(p=="agency"){if(!CLIENTS.length)return;css();CLIENTS.forEach(function(q){to.appendChild(quote(q))});box.hidden=false;return}
  load(p).then(function(r){
    if(!r.count)return;css();
    var t=el("p","hqr-t");t.appendChild(stars(r.average));t.appendChild(document.createTextNode(r.average+" of 5, "+r.count+" ratings"));to.appendChild(t);
    r.said.slice(0,6).forEach(function(q){to.appendChild(quote(q))});
    to.appendChild(el("p","hqr-n","Only buyers can rate, with the link from their order. Every rating counts in the average. We read each comment first, then show the newest ones, good or bad, if the buyer allowed it. We leave one out only if it promises a medical result, insults someone or names private details."));
    box.hidden=false
  }).catch(function(){})
});
document.querySelectorAll("[data-stars]").forEach(function(line){
  load(line.dataset.stars).then(function(r){if(!r.count)return;css();line.classList.add("hqr-l");line.appendChild(stars(r.average));var a=el("a","",r.average+" of 5, "+r.count+" ratings");a.href="#ratings";line.appendChild(a);line.hidden=false}).catch(function(){})
});
})();
