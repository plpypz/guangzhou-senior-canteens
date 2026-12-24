(() => {
  if (parent === window) return;
  const name = location.pathname.split('/').pop().replace('.html','');
  const rules = {
    walk:[['[data-walk-minutes="10"]','点「10 分钟内」，比较三条街的步行范围。'],['summary','点小三角，查看详细路网。']],
    atlas:[['#district','选一个区，地图会切换范围。'],['[data-age="65"]','点这里切换年龄口径。'],['#mealTab','切换到饭堂名录，查看具体点位。'],['#urbanView','点这里放大中心城区。'],['summary','展开名录，选一个街镇或饭堂。'],['.listitem','点一个名称，在地图上定位。']],
    matrix:[['#district','选一个区，查看该区的开放记录。'],['[data-view="streets"]','切换到街镇对比。'],['#street','选一个街镇，查看名录。'],['#tone','选择你关心的开放条件。'],['.cell, [data-record]','点一格，查看这条记录。']],
    service:[['#district','点区名，选择要查询的行政区。'],['[data-metric="cross"]','点这里，比较跨社区开放情况。'],['summary','点小三角，展开对比或说明。'],['[data-key]','点街镇名称，查看当地情况。'],['[data-record]','点一条记录，查看饭堂资料。']],
    platform:[['[data-act="addwx"]','点「加微信」，继续收表。'],['[data-act="regdone"]','点这里，去查询长者饭堂。'],['[data-act="regsubmit"]','点这里，完成模拟注册。'],['.institution','点一家饭堂的名称，查看详情。'],['[data-act="call"]','点「拨打」，听听送餐怎么办。'],['#mealApply','点这里，试着申请助餐配餐。'],['[data-nav="list"]','点这里，进入机构查询。'],['[data-act="row-apply"]','点「申请」，试办这项服务。'],['#acc','点账号栏，查看模拟登录流程。']],
    chat:[['#printBtn','表格收到了，点「打印」继续。']],
    form:[['#startBtn','点这里，从第一格开始看。'],['td[data-field]','点表格里的这一格，查看填写说明。'],['[data-fork="yes"]','选送餐或自己走，比较两种情况。'],['#submitBtn','点提交，查看模拟回执。']],
    voices:[['#v-stance','按评价类型筛选人物。'],['.v-region','点地区，筛选这一组声音。'],['.v-person','点一个人物，读一读原话。'],['summary','点小三角展开说明。']],
    menu:[['.days button:not([aria-pressed="true"])','点另一天，看看当天有什么菜。'],['.choices button:not([aria-pressed="true"])','点另一份套餐，比一比菜品和价格。'],['summary','点小三角，翻看这份餐单资料。']],
    'meal-cost':[['#slider','拖动每日供餐量，看每份饭分摊多少钱。'],['#qty','可以直接输入每天做多少份。'],['#fixed input,#variable input','改一项开支，看看每份成本。'],['summary','点小三角，查看算式或资料。']],
    cases:[['#practice-region','选地区，看看有哪些饭堂案例。'],['[data-tag]','点一个做法，筛选案例。'],['[data-article]','点这个案例，查看报道。'],['#rt-zoom','点这里，放大这张圆桌。'],['summary','点小三角，展开案例或资料。']],
    policy:[['a.source','点出处，核对这项政策的原文。']]
  };
  const choices = rules[name] || [];
  let selectedInstitution=false, feedback=null;
  let quietUntil=0;
  document.addEventListener('fanya:narration',()=>{quietUntil=performance.now()+1100});
  function remember(e){
    parent.postMessage({type:'fanya:acted'},'*');
    const el=e.target;
    if(name==='platform' && el.closest('.institution, tr[data-row]')) selectedInstitution=true;
    if(name==='menu' && el.closest('.days button,.choices button'))
      feedback={el:el.closest('button'),text:document.querySelector('#status')?.textContent,until:Date.now()+2800};
    if(name==='meal-cost' && el.id==='slider')
      feedback={el,text:'当前测算：每份约 '+document.querySelector('#price').textContent+' 元。',until:Date.now()+2400};
  }
  document.addEventListener('click',remember);
  document.addEventListener('input',remember);
  function candidate(el,tip,priority,view){
    const r=el.getBoundingClientRect();
    const left=Math.max(0,r.left),right=Math.min(innerWidth,r.right);
    const y=r.top+r.height/2,x=(left+right)/2;
    if(!r.width||!r.height||right<=left||y<view.top+6||y>view.bottom-6||el.disabled)return;
    if(!el.contains(document.elementFromPoint(x,y)))return;
    return {x:left,y:r.top,w:right-left,h:r.height,tip,
      score:Math.abs(y-view.middle)+priority};
  }
  addEventListener('message',e=>{
    const view=e.data;
    if(e.source!==parent || view?.type!=='fanya:scan')return;
    let best=null;
    const call=document.querySelector('#callOverlay');
    const quiet=(name==='platform' && call && !call.hidden && !call.querySelector('[data-act="addwx"]')) ||
      (name==='chat' && (!document.querySelector('#printBtn') || document.querySelector('#printMask.on'))) ||
      (name==='form' && document.querySelector('#receiptWrap.on')) ||
      (performance.now()<quietUntil);
    if(!quiet){
      for(const [selector,tip] of choices){
        for(const el of document.querySelectorAll(selector)){
          const priority=name==='platform' && selectedInstitution && selector==='[data-act="call"]'?-2000:0;
          const entry=candidate(el,tip,priority,view);
          if(entry&&(!best||entry.score<best.score))best=entry;
        }
      }
      if(feedback && Date.now()<feedback.until)best=candidate(feedback.el,feedback.text,-3000,view)||best;
    }
    parent.postMessage({type:'fanya:target',seq:view.seq,target:best},'*');
  });
})();
