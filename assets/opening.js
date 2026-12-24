(()=>{
const host=document.getElementById('story-title'),root=host.attachShadow({mode:'open'});
root.innerHTML="<style>\n*{box-sizing:border-box}:host{margin:0;color:#273f32;background:#f7efdd;font-family:\"Songti SC\",STSong,\"Noto Serif CJK SC\",SimSun,serif}\n#track{height:490vh}#stage{height:100vh;height:100svh;position:sticky;top:0;overflow:hidden;isolation:isolate;background:radial-gradient(ellipse at 40% 30%,#fffaf0,#f1e4ce)}\n#stage:before{content:\"\";position:absolute;inset:0;background:url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.72' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Cpath filter='url(%23n)' opacity='.18' d='M0 0H180V180H0z'/%3E%3C/svg%3E\")}\n#street,#entry,#inside{position:absolute;top:50%;left:50%;transform-origin:0 0;will-change:transform}\n#street{overflow:hidden}#street svg{display:block;width:100%;height:100%}\n#entry{perspective:1100px;perspective-origin:50% 48%}\n#inside{background:var(--room) center/100% 100%}\n#entry>div{position:absolute;top:0;height:100%;backface-visibility:hidden}\n#entry .frame{width:100%;background:var(--glass) center/100% 100%;clip-path:polygon(0 0,8.2% 0,8.2% 100%,91.8% 100%,91.8% 0,100% 0,100% 100%,0 100%);pointer-events:none}\n#entry .leaf{width:41.8%;background-image:var(--glass);background-size:239.235% 100%;transform-origin:left center;left:8.2%;background-position:14.09% center}\n#entry #right{left:50%;transform-origin:right center;background-position:85.91% center}\n.glass{position:absolute;inset:0;background:linear-gradient(114deg,#fff7df12 26%,#fffce639 31%,transparent 44%,#fff8ed10 67%,#fff7d657 70%,transparent 84%);pointer-events:none}\n#left .glass{clip-path:inset(0 7% 0 9%)}#right .glass{clip-path:inset(0 9% 0 7%)}\n#steam{position:absolute;left:40%;top:29%;width:7%;height:15%;filter:blur(2px)}\n#steam i{position:absolute;bottom:0;left:40%;border-radius:50%;width:22%;height:58%;background:linear-gradient(white,transparent);animation:steam 3.2s linear infinite;opacity:0}\n#steam i:nth-child(2){animation-delay:-1s;left:25%}#steam i:nth-child(3){animation-delay:-2s;left:56%}\n@keyframes steam{0%{opacity:0;transform:translateY(20%) scale(.45)}40%{opacity:.57}100%{opacity:0;transform:translate(33%,-82%) scale(1.45)}}\n#phrase{position:absolute;left:7%;top:11%;font-size:clamp(21px,2.25vw,44px);font-weight:600;line-height:1.65;letter-spacing:.08em;text-shadow:0 0 16px #fff8e7,0 0 6px #fff8e7;pointer-events:none}\n#phrase small{display:block;color:#924622;font:600 13px system-ui;letter-spacing:.25em;margin-bottom:12px}\nbutton{color:inherit;cursor:pointer;font:inherit;border:0;background:none;touch-action:manipulation;padding:10px 14px}\nbutton:focus-visible{outline:3px solid #b25228}\n#controls{position:absolute;top:max(18px,env(safe-area-inset-top));right:2.3%;background:#fffae9de;border-radius:30px;color:#354333;display:flex;font:14px system-ui;align-items:center;box-shadow:0 2px 12px #543b1a12}\n#controls span{width:1px;height:13px;background:#8d856b70}\n#prompt,#push{position:absolute;left:50%;transform:translateX(-50%);white-space:nowrap;background:#293e30e8;color:#fffbed;border-radius:40px;letter-spacing:.12em;font:500 16px system-ui;padding:12px 22px;box-shadow:0 4px 14px #38210633}\n#prompt{bottom:6%}#push{top:69%}\n#push:before{content:'';position:absolute;inset:-6px;border:1px solid #fff7df;border-radius:40px;animation:pulse 1.8s infinite}\n@keyframes pulse{to{opacity:0;transform:scale(1.12)}}\n#end{position:absolute;inset:0;display:flex;align-items:center;justify-content:flex-end;flex-direction:column;padding-bottom:7vh;background:linear-gradient(transparent 44%,#fff1d627 54%,#fff3dcdd 82%,#f7efdd 100%);text-align:center;pointer-events:none}\n#end b{font:600 clamp(13px,1.1vw,18px) system-ui;letter-spacing:.32em;color:#94431f}\nh1{font-size:clamp(36px,6.3vw,110px);margin:.08em 0;line-height:1.35;letter-spacing:.08em}\n#end p{font-size:clamp(16px,1.55vw,26px);margin:0;letter-spacing:.09em}\n#bar{position:absolute;bottom:0;height:3px;background:#9e502b;transform-origin:left;width:100%}\n@media(max-aspect-ratio:1/1){#phrase{top:12%;left:6%;background:radial-gradient(closest-side,#fff4dbed,transparent);padding:22px 12px}#end{padding-bottom:12vh}#controls{font-size:13px}#street{mask-image:linear-gradient(transparent,#000 8%,#000 91%,transparent)}}\n@media(prefers-reduced-motion:reduce){*{animation:none!important}}\n\n.pane{width:41.8%;left:8.2%;pointer-events:none;background:linear-gradient(115deg,#fff4cf44 28%,#fff8dc80 33%,#fffde033 47%,#fff9cc50 69%,#fffbee7a 72%,#fff5d640 81%);clip-path:inset(0 7% 0 9%)}\n#paneR{left:50%;clip-path:inset(0 9% 0 7%)}\n.pane:after{content:\"\";position:absolute;top:61.6%;height:8.3%;width:100%;background:#b5ae67bd;border-block:1px solid #80704345}\n#entry{cursor:pointer}\n@media(max-aspect-ratio:3/4){#end{padding-bottom:10vh;background:linear-gradient(transparent 50%,#f7efdd 72%)}#phrase{top:7%}}\n#phrase span{display:block;white-space:nowrap;will-change:opacity}#second{position:absolute;top:100%;transform:translateY(-100%)}\n@media(max-aspect-ratio:1/1){#second{margin-top:-22px}}\n#stage{visibility:hidden}#stage.ready{visibility:visible}\n#begin{pointer-events:auto;font-size:17px;letter-spacing:.12em}\n#track{height:490svh}#controls{z-index:3}\n@media(prefers-reduced-motion:reduce){#track{height:100svh}#controls,#bar{display:none}}\n</style></head><body>\n<main id=\"track\"><div id=\"stage\">\n<div id=\"inside\" role=\"img\" aria-label=\"老人围坐吃午饭，打饭阿姨在过道尽头盛菜\"><div id=\"steam\"><i></i><i></i><i></i></div></div>\n<div id=\"entry\"><div class=\"leaf\" id=\"left\"><div class=\"glass\"></div></div><div class=\"leaf\" id=\"right\"><div class=\"glass\"></div></div><div class=\"pane\" id=\"paneL\"></div><div class=\"pane\" id=\"paneR\"></div><div class=\"frame\"></div></div>\n<div id=\"street\">\n<canvas id=\"scene\" style=\"display:block;width:100%;height:100%\" role=\"img\" aria-label=\"街道、楼房、树木、饭堂和街坊依次出现在画面中\"></canvas></div>\n<div id=\"phrase\"><small>广州 · 午饭时分</small><span id=\"first\">街坊们出门了。</span><span id=\"second\">巷口，有一间长者饭堂。</span></div>\n<div id=\"end\"><h1>一碗饭的距离</h1><button id=\"begin\">开始阅读 ↓</button></div>\n<button id=\"prompt\">向下滚动，走近饭堂 ↓</button><button id=\"push\">推门进去</button>\n<div id=\"controls\"><button id=\"play\">暂停</button><span></span><button id=\"skip\">跳过片头</button></div><div id=\"bar\"></div>\n</div></main>\n";

const $=id=>root.getElementById(id),street=$('street'),door=$('entry'),inside=$('inside'),phrase=$('phrase'),play=$('play'),push=$('push'),hint=$('prompt'),skip=$('skip'),reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const scene=$('scene'),ctx=scene.getContext('2d'),outside=new Image(),middle=new Image(),room=new Image();
outside.src="assets/intro-outside.webp";middle.src="assets/intro-middle.webp";room.src="assets/intro-room.webp";
$('entry').style.setProperty('--glass','url("'+middle.src+'")');
inside.style.setProperty('--room','url("'+room.src+'")');
const outlines=['M-8 -8H808V460H-8Z', 'M-8 94L106 131V320L-8 357Z M-8 351L160 319H800V457H-8Z', 'M236 193L682 54L807 115V396L676 443L339 387L244 342Z', 'M140 341V243L189 204L241 230L250 331Z M130 333V195L155 193V336Z M80 401V358H173V401Z M257 332H338V373H257Z M455 354H679V434H450Z', 'M261 245L341 235V333L261 324Z M474 212L650 190V353L474 338Z M704 194L787 214V333L704 356Z', 'M350 233L459 221V382L350 368Z M316 233L445 213L466 218V232L336 247Z', 'M346 189L462 164V211L346 231Z', 'M200 411V332L220 311L260 324V410Z M465 406V335L557 330L562 424Z M684 415V340L722 295L767 301V417Z'];
const matte=document.createElement('canvas');matte.width=640;matte.height=360;
const m=matte.getContext('2d',{willReadFrequently:true});
m.scale(.8,.8);
const timing=[0,30,72,111,142,169,202,235];
outlines.forEach((shape,i)=>{m.fillStyle='rgb('+timing[i]+',0,0)';m.fill(new Path2D(shape))});
m.setTransform(1,0,0,1,0,0);m.filter='blur(7px)';m.drawImage(matte,0,0);m.filter='none';
const arrival=m.getImageData(0,0,640,360).data,veil=m.createImageData(640,360),alpha=new Uint8ClampedArray(256);
for(let i=0;i<arrival.length;i+=4){
 const x=(i/4)%640,y=Math.floor(i/2560);
 arrival[i]+=7*Math.sin(x*.043+y*.018)+6*Math.cos(y*.078-x*.03)+4*Math.sin(x*.14+y*.11)+7;
 veil.data[i]=249;veil.data[i+1]=241;veil.data[i+2]=227;
}
let last=-1;
function paintStreet(time,zoom,walk,dx,dy){
 if(!loaded||last===time||(time>=.305&&time<=.306&&last>=.305&&last<=.306))return;
 last=time;
 const W=scene.width,H=scene.height;
 const a=sw*zoom/w*W,b=sw*zoom*.5625/h*H;
 ctx.clearRect(0,0,W,H);
 ctx.drawImage(outside,W/2-a*(.5+.006*walk)+dx*W/w,H/2-b*(.5+.193*walk)+dy*H/h,a,b);
 if(time<.305){
  for(let n=0;n<256;n++){
   const start=n*.000705;
   alpha[n]=255*(1-.19*at(time,0,.123))*(1-at(time,start,start+.125));
  }
  for(let i=0;i<arrival.length;i+=4)veil.data[i+3]=alpha[arrival[i]];
  m.putImageData(veil,0,0);
  ctx.drawImage(matte,(W-a)/2,(H-b)/2,a,b);
 }
 if(b<1.48*H){
 const y=H/2-b*(.5+.193*walk)+dy*H/h;
 const edge=ctx.createLinearGradient(0,y,0,y+b);
 edge.addColorStop(0,'transparent');edge.addColorStop(.115,'black');edge.addColorStop(.885,'black');edge.addColorStop(1,'transparent');
 ctx.globalCompositeOperation='destination-in';ctx.fillStyle=edge;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over'
 }
}
const leaves=[$('left'),$('right')];
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*x*(10+x*(6*x-15)),at=(t,a,b)=>ease(clamp((t-a)/(b-a)));
let w,h,range,sw,dw,iw,raf,playing=false,t=0,loaded=false;
function place(el,width,zoom,x=.5,y=.5,dx=0,dy=0){
 el.style.transform='translate3d('+(-width*zoom*x+dx)+'px,'+(-width*zoom*.5625*y+dy)+'px,0) scale('+zoom+')'
}
function visible(el,alpha){el.style.opacity=alpha;el.style.visibility=alpha<.001?'hidden':'visible'}
function layout(){
 w=$('stage').clientWidth;h=$('stage').clientHeight;range=Math.max(1,host.offsetHeight-h);
 sw=Math.max(w,h*1.08);dw=Math.max(w,h*16/9);iw=dw;
 for(let [el,width] of [[street,sw],[door,dw],[inside,iw]]){el.style.width=width+'px';el.style.height=width*.5625+'px'}
 const ratio=Math.min(devicePixelRatio,1920/w,1250/h);
 scene.width=Math.round(w*ratio);scene.height=Math.round(h*ratio);last=-1;
 street.style.width=w+'px';street.style.height=h+'px';street.style.transform='translate(-50%,-50%)';
 door.style.perspective=dw*.85+'px';draw(reduced?1:scrollY/range)
}
function draw(value){
 t=clamp(value);let walk=at(t,.306,.631),open=at(t,.675,.824),enter=at(t,.763,.926);
 let shake=reduced?0:.72*(Math.sin(walk*Math.PI)*.95+Math.sin(enter*Math.PI)*.55);
 let phase=walk*10*Math.PI+enter*4*Math.PI,dx=shake*3*Math.sin(phase/2),dy=shake*4*Math.sin(phase);
 let close=at(t,.494,.59),zoom=Math.pow(dw/sw*6.85,walk);
 visible(street,1-close);
 visible(door,at(t,.46,.485)*(1-at(t,.82,.87)));
 visible(inside,at(t,.57,.61));
 if(t<.59)paintStreet(t,zoom,walk,dx,dy);
 const match=1-at(t,.485,.637);
 const feather=18*(1-at(t,.49,.597));
 door.style.maskImage=feather>.01?'linear-gradient(transparent,#000 '+feather+'%,#000 '+(100-feather)+'%,transparent),linear-gradient(90deg,transparent,#000 '+feather+'%,#000 '+(100-feather)+'%,transparent)':'none';
 door.style.maskComposite='intersect';
 let depth=(1+enter*.53)*(1-match+match*sw*zoom/(dw*6.85));
 let portrait=clamp((1.37-w/h)/.8),wide=portrait*at(t,.777,.959);
 inside.style.maskImage=wide>.001?'linear-gradient(transparent,black '+(wide*7)+'%,black '+(100-wide*9)+'%,transparent)':'none';
 place(door,dw,depth,.5,.5,dx,dy+match*sw*zoom*.5625*.193*(1-walk));
 place(inside,iw,(1+.15*enter)*(1-wide)+wide*Math.max(w*1.12,h*.76)/iw,.5+.012*enter,.5-.026*enter,dx*.55,dy*.55-wide*h*.087);
 for(let [i,el] of leaves.entries()){
 el.style.transform='rotateY('+((i?-1:1)*open*88)+'deg)';
 let k=at(t,.61,.682);
 el.style.scale='1 '+(1+open*.72);
 
 let pane=$(i?'paneR':'paneL');
 pane.style.opacity=k;
 pane.style.transform=el.style.transform;
 pane.style.scale=el.style.scale;
 pane.style.transformOrigin=el.style.transformOrigin;
 el.style.maskImage='linear-gradient(to right,black '+(i?7:9)+'%,rgba(0,0,0,'+(1-k)+') '+(i?7:9)+'% '+(i?91:93)+'%,black '+(i?91:93)+'%)';
 }
 visible(phrase,at(t,0,.062)*(1-at(t,.276,.35)));
 visible($('first'),1-at(t,.104,.151));
 visible($('second'),at(t,.146,.195));
 visible(hint,at(t,.25,.305)*(1-at(t,.314,.375)));
 visible(push,at(t,.57,.612)*(1-at(t,.675,.712)));
 visible($('end'),at(t,.88,.983));
 $('bar').style.transform='scaleX('+t+')';skip.hidden=t>.983;skip.previousElementSibling.hidden=skip.hidden;
 const label=t>.983?'重新观看':playing?'暂停':'继续播放';if(play.textContent!==label)play.textContent=label;
}
let smooth=0,lastTime=0;
function pauseFilm(){
 cancelAnimationFrame(raf);cancelAnimationFrame(smooth);smooth=0;
 playing=false;draw(t)
}
function go(target=1){
 pauseFilm();if(t>.983){seek(0);draw(0)}
 playing=true;lastTime=performance.now();draw(t);
 function tick(now){
  const dt=Math.max(0,Math.min(42,now-lastTime));lastTime=now;
  let next=Math.min(target,t+dt/20700);
  seek(Math.round(next*range));draw(next);
  if(next<target)raf=requestAnimationFrame(tick);else pauseFilm()
 }
 raf=requestAnimationFrame(tick)
}
function follow(now){
 smooth=0;if(playing)return;
 const dest=clamp(scrollY/range),dt=Math.min(50,Math.max(8,now-lastTime));lastTime=now;
 if(reduced||Math.abs(dest-t)<.00012){draw(dest);return}
 draw(t+(dest-t)*(1-Math.exp(-dt/105)));smooth=requestAnimationFrame(follow)
}
window.addEventListener('scroll',()=>{sync();if(!playing&&!smooth&&!reduced&&(t<1||scrollY<range)){lastTime=performance.now();smooth=requestAnimationFrame(follow)}},{passive:true});
for(let ev of ['wheel','touchstart','pointerdown'])window.addEventListener(ev,e=>{if(playing&&!e.composedPath()[0].closest?.('button'))pauseFilm()},{passive:true});
addEventListener('keydown',e=>{if(scrollY>=range||reduced||e.composedPath()[0].closest?.('button'))return;if(e.code==='Space'){e.preventDefault();playing?pauseFilm():go()}else if(playing&&['PageDown','PageUp','Home','End','ArrowUp','ArrowDown'].includes(e.key))pauseFilm()});
function endNow(){pauseFilm();seek(range);draw(1)}
function enter(){if(t>=.56&&t<.715){if(reduced)endNow();else{draw(Math.max(t,.666));go()}}}
door.onclick=enter;push.onclick=enter;hint.onclick=()=>go(.645);play.onclick=()=>playing?pauseFilm():go();
function startStory(){pauseFilm();draw(1);seek(host.offsetHeight);sync()}
$('begin').onclick=startStory;
skip.onclick=startStory;
window.addEventListener('hashchange',()=>{if(playing)pauseFilm()});
function sync(){document.documentElement.classList.toggle('in-film',scrollY<host.offsetHeight-innerHeight*.45)}
function seek(y){window.scrollTo({top:y,behavior:'instant'})}
addEventListener('resize',layout);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseFilm()});
Promise.all([outside,middle,room].map(im=>im.decode())).then(()=>{
 loaded=true;layout();$('stage').classList.add('ready');
 sync();if(scrollY<2&&!reduced&&!document.hidden&&!location.hash)go();
});

})();