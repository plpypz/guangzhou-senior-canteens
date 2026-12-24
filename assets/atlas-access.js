(() => {
 const nav=document.querySelector('nav');
 const resize=()=>document.documentElement.style.setProperty('--story-nav',nav.offsetHeight+'px');
 new ResizeObserver(resize).observe(nav);resize();
 const button=document.createElement('button');button.id='atlas-shortcut';button.textContent='街镇地图';button.setAttribute('aria-haspopup','dialog');button.title='打开原版街镇地图，筛选行政区或查饭堂';
 const dialog=document.createElement('dialog');dialog.id='atlas-popup';dialog.setAttribute('aria-labelledby','atlas-heading');
 dialog.innerHTML='<div class="atlas-bar"><strong id="atlas-heading">街镇地图与饭堂名录</strong><button type="button" autofocus>返回报道 ×</button></div>';
 document.body.append(button,dialog);
 button.hidden=true;
 const region=document.querySelector('#route-story');
 if(region)new IntersectionObserver(([entry])=>{button.hidden=!entry.isIntersecting},{rootMargin:'-64px 0px 0px 0px'}).observe(region);
 button.onclick=()=>{if(!dialog.querySelector('iframe')){const f=document.createElement('iframe');f.src='figures/atlas.html?explore';f.title='原版广州街镇老龄化与长者饭堂查询';dialog.append(f)}dialog.showModal()};
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>button.focus({preventScroll:true}));
})();
