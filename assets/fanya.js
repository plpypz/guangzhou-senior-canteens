(() => {
  const pet=document.createElement('aside'),control=document.createElement('button');
  pet.id='fanya';pet.setAttribute('aria-label','饭芽导览');
  pet.innerHTML='<img src="assets/fanya.png" alt="饭芽"><span class="words" hidden></span>';
  control.id='fanya-switch';control.type='button';control.textContent='饭芽休息';
  document.body.append(pet,control);
  const image=pet.querySelector('img'),words=pet.querySelector('.words');
  const frames=[...document.querySelectorAll('iframe')], summaries=[...document.querySelectorAll('main summary')];
  const chat=frames.find(f=>f.src.endsWith('/chat.html'));
  let chatPlaying=false;
  addEventListener('message',e=>{if(e.source===chat?.contentWindow && e.data?.type==='fanya:chat-playing'){chatPlaying=e.data.on===true;schedule()}});
  let sleeping=false,seq=0,current=null,last='',pending=false;
  const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
  let candidateKey=null,candidateSince=0,lastScroll=0;
  function paint(x,y,tip,key){
    last=key;pet.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';
    words.hidden=!tip;if(tip)words.textContent=tip;
  }
  function park(){paint(innerWidth-image.offsetWidth-10,control.getBoundingClientRect().top-image.offsetHeight-4,'','corner')}
  let shownKey=null;
  function point(r,tip,key){
    // Keep the guide at a stable reading position. Wait for the reader to settle.
    if(key!==candidateKey){candidateKey=key;candidateSince=performance.now()}
    if(performance.now()-lastScroll<650 || performance.now()-candidateSince<480){words.hidden=true;return}
    if(shownKey && shownKey!==key)return;
    const w=image.offsetWidth,h=image.offsetHeight;
    words.hidden=false;words.textContent=tip;
    const bw=words.offsetWidth,bh=words.offsetHeight,ceiling=document.querySelector('nav').getBoundingClientRect().bottom+6;
    const x=clamp(r.left+r.width*.5-w*.5,5,innerWidth-w-5);
    const room=Math.max(h,bh)+9;
    const y=r.top-ceiling>=room?r.top-room:r.bottom+8;
    if(y+room>control.getBoundingClientRect().top || y<ceiling){park();return}
    words.style.right='auto';words.style.bottom='auto';words.style.top='0';
    words.style.left=(x+w+bw+5<innerWidth?w+3:clamp(x-bw-3,5,innerWidth-bw-5)-x)+'px';
    if(shownKey!==key){pet.classList.remove('jump');void image.offsetWidth;pet.classList.add('jump')}
    shownKey=key;paint(x,y,tip,key);
  }
  function scan(){
    pending=false;if(sleeping)return;
    const top=document.querySelector('nav').getBoundingClientRect().bottom+5,bottom=innerHeight-10,middle=top+(bottom-top)*.49;
    image.style.visibility='';if(chatPlaying && chat){const r=chat.getBoundingClientRect();if(Math.min(bottom,r.bottom)-Math.max(top,r.top)>60){current=null;park();return}}
    let frame=null,largest=0;
    for(const f of frames){const r=f.getBoundingClientRect(),area=Math.min(r.bottom,bottom)-Math.max(r.top,top);if(area>largest){largest=area;frame=f}}
    if(frame?.getAttribute('src')==='figures/menu.html' && largest>100){current=null;park();image.style.visibility='hidden';return}image.style.visibility='';if(frame!==current){shownKey=null;candidateKey=null;park()}current=frame;seq++;
    if(frame && largest>90){const r=frame.getBoundingClientRect();frame.contentWindow.postMessage({type:'fanya:scan',seq,top:top-r.top,bottom:bottom-r.top,middle:middle-r.top},'*');return}
    current=null;
    const el=summaries.find(el=>{const r=el.getBoundingClientRect();return r.width&&r.top>top&&r.bottom<bottom});
    if(el)point(el.getBoundingClientRect(),'点小三角，查看「'+el.textContent.trim()+'」。',el);else park();
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(scan)}}
  addEventListener('message',e=>{
    const m=e.data;if(sleeping||!current||e.source!==current.contentWindow||m?.type!=='fanya:target'||m.seq!==seq)return;
    const a=m.target;if(!a){park();return}
    const r=current.getBoundingClientRect(),y=r.top+a.y;
    point({left:r.left+a.x,top:y,bottom:y+a.h,width:a.w},a.tip,current.src+a.tip);
  });
  addEventListener('message',e=>{if(current && e.source===current.contentWindow && e.data?.type==='fanya:acted'){shownKey=null;candidateKey=null;words.hidden=true;schedule()}});
  control.onclick=()=>{sleeping=!sleeping;pet.hidden=sleeping;control.textContent=sleeping?'唤醒饭芽':'饭芽休息';if(!sleeping)schedule()};
  addEventListener('scroll',()=>{lastScroll=performance.now();shownKey=null;candidateKey=null;park();schedule()},{passive:true});addEventListener('resize',schedule);
  setInterval(()=>{if(!document.hidden&&!sleeping)schedule()},240);park();schedule();
})();
