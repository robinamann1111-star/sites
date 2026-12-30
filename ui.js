/* The same movement for every box on every page. Mouse: the box under the pointer. Phone: the box in the middle of the screen, and a press under the finger. With "reduce motion" only the colour changes. Look: ui.css */
(function(){
var D=document,BOX='.win,.card,.bt,.rap,#exd>summary,.tir,.ff,.steps>div,.pg,.hc,.stk,.bill,.quiz,.rq,.job,.it,.pc,.tr>.t,.buy,.desk,.step,.rk,.svc,.wel>li,#R .row,.hqr-c,.hqr-q,.box',
MED='.vid figure,.ia>button,.fx>a,.p5>a,.pgp>a,.v,.lf button',ROW='#faq details,.q details,.dc,tbody>tr',ALL=BOX+','+MED+','+ROW;
/* long texts (terms, privacy, legal notice): each point becomes one row; not a word changes */
var m=D.querySelector('main[data-doc]');if(m){var g=null,heads=m.querySelectorAll(':scope>h2,:scope>h3').length>2;[].slice.call(m.children).forEach(function(e){
  var head=/^H[23]$/.test(e.tagName),lone=e.tagName=='P'&&e.firstElementChild&&e.firstElementChild.tagName=='STRONG'&&e.firstChild==e.firstElementChild;
  if(e.matches('h1,.lead,.toc,.back,.box,script')){g=null;return}
  if(head||(!heads&&lone)){if(e.tagName=='H2'&&e.nextElementSibling&&e.nextElementSibling.tagName=='H3'){g=null;return}g=D.createElement('div');g.className='dc';e.before(g)}
  if(g)g.append(e)})}
function tag(){D.querySelectorAll(ALL).forEach(function(e){if(e.classList.contains('ui'))return;var a=getComputedStyle(e,'::after').content;e.classList.add('ui');if(a!='none'&&a!='normal')e.classList.add('us');if(e.matches(MED))e.classList.add('um');else if(e.matches(ROW))e.classList.add('uf');if(e.matches('details'))e.classList.add('qa')})}
tag();var w=0;new MutationObserver(function(){if(!w){w=1;requestAnimationFrame(function(){w=0;tag()})}}).observe(D.body,{childList:true,subtree:true});
var now=null,down=null,big=null,
/* .win is a frame with boxes inside: it stays lit with them and leans a little towards the pointer */
lean=function(e,x,y){var w=e?e.closest('.win'):null;if(w!==big){if(big){big.classList.remove('on');big.style.rotate=''}big=w}if(!w)return;w.classList.add('on');if(x==null)return;var r=w.getBoundingClientRect(),a=(x-r.left)/r.width-.5,b=(y-r.top)/r.height-.5;w.style.setProperty('--x',x-r.left+'px');w.style.setProperty('--y',y-r.top+'px');w.style.rotate=(-b).toFixed(3)+' '+a.toFixed(3)+' 0 '+(Math.hypot(a,b)*6).toFixed(2)+'deg'},spot=function(e,x,y){var r=e.getBoundingClientRect();e.style.setProperty('--x',x-r.left+'px');e.style.setProperty('--y',y-r.top+'px')},
set=function(e){if(e===now)return;if(now&&now!==big)now.classList.remove('on');now=e;if(e)e.classList.add('on')},hit=function(t){return t&&t.closest?t.closest('.ui'):null};
if(matchMedia('(hover:hover)').matches){D.addEventListener('pointermove',function(e){if(e.pointerType=='touch')return;var b=hit(e.target);set(b);lean(b,e.clientX,e.clientY);if(b)spot(b,e.clientX,e.clientY)},{passive:true});D.documentElement.addEventListener('pointerleave',function(){set(null);lean(null)})}
else{var busy=0,pick=function(){busy=0;var dl=D.querySelector('dialog[open]'),m=innerHeight*.46,b=null,d=1e9;(dl||D).querySelectorAll('.ui').forEach(function(e){if(e.matches('.win')||!dl&&e.closest('dialog'))return;var r=e.getBoundingClientRect();if(!r.height||r.bottom<60||r.top>innerHeight-60||r.right<40||r.left>innerWidth-40)return;var y=r.top<=m&&r.bottom>=m?0:Math.min(Math.abs(r.top-m),Math.abs(r.bottom-m)),x=Math.abs((r.left+r.right)/2-innerWidth/2)/50;if(y+x<d){d=y+x;b=e}});b=d<140?b:null;set(b);lean(b)},ask=function(){if(!busy){busy=1;requestAnimationFrame(pick)}};
  addEventListener('scroll',ask,{passive:true,capture:true});pick();
  D.addEventListener('pointerdown',function(e){down=hit(e.target);if(down){spot(down,e.clientX,e.clientY);set(down);down.classList.add('dn')}},{passive:true});['pointerup','pointercancel'].forEach(function(n){D.addEventListener(n,function(){if(down)down.classList.remove('dn');down=null},{passive:true})})}
/* bar on top: a glow glides to the link under the pointer and rests on the part of the page you are in */
var bar=D.querySelector('nav .l')||D.querySelector('.un span');if(bar){var L=[].slice.call(bar.querySelectorAll('a:not(.ub)')),nb=D.createElement('i'),cur=null,over=null;nb.className='nb';nb.setAttribute('aria-hidden','true');bar.prepend(nb);
  var put=function(a){nb.classList.toggle('on',!!a);if(!a||!a.offsetWidth)return;var first=!nb.style.width;if(first)nb.style.transition='none';nb.classList.toggle('at',a!==over);nb.style.width=a.offsetWidth+'px';nb.style.height=a.offsetHeight+'px';var t=a.offsetLeft+'px '+a.offsetTop+'px';nb.style.setProperty('--t',t);nb.style.translate=t;if(first){nb.offsetWidth;nb.style.transition=''}};
  L.forEach(function(a){a.addEventListener('pointerenter',function(e){if(e.pointerType!='touch'){over=a;put(a)}})});bar.addEventListener('pointerleave',function(){over=null;put(cur)});
  var S=L.map(function(a){var h=a.getAttribute('href');return h.charAt(0)=='#'?D.querySelector(h):null}),sb=0,where=function(){sb=0;var c=null,top=-1e9;S.forEach(function(x,i){if(!x)return;var r=x.getBoundingClientRect();if(r.top<innerHeight*.4&&r.bottom>innerHeight*.2&&r.top>top){top=r.top;c=L[i]}});if(c!==cur){if(cur)cur.removeAttribute('aria-current');cur=c;if(c)c.setAttribute('aria-current','true');if(!over)put(c)}};
  if(S.some(Boolean))addEventListener('scroll',function(){if(!sb){sb=1;requestAnimationFrame(where)}},{passive:true});addEventListener('resize',function(){put(over||cur)})}
})();
