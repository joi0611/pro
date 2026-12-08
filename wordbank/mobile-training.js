(function(){
 const mobile=matchMedia('(max-width:760px)');
 const toolbar=document.querySelector('.toolbar'), title=document.querySelector('.mobile-article-title');
 const dock=document.querySelector('.mobile-chain-nav');document.body.append(dock);
 const note=document.createElement('p');note.id='mobileTrainingNote';toolbar.append(note);
 const start=document.createElement('button');start.id='mobileStartAnswerBtn';start.type='button';start.textContent='词性已标好，开始做题';start.hidden=true;toolbar.append(start);
 start.addEventListener('click',()=>{const id=Object.keys(blanks)[0];document.querySelector('#passage [data-blank="'+id+'"]').click()});
 function viewport(){const v=window.visualViewport;document.documentElement.style.setProperty('--mobile-viewport-height',(v?.height||innerHeight)+'px');document.documentElement.style.setProperty('--keyboard-inset',Math.max(0,innerHeight-(v?.height||innerHeight)-(v?.offsetTop||0))+'px')}
 window.syncMobileTrainingUI=function(){
  const active=mobile.matches&&document.body.classList.contains('training-active');
  const pos=active&&!!document.getElementById('inlinePosPanel');
  const typing=active&&document.getElementById('transformModal').classList.contains('show');
  document.body.classList.toggle('mobile-pos-open',pos);document.body.classList.toggle('mobile-typing',typing);
  if(!active)return;
  const tagged=words.filter(w=>state.tagStatus[w.text]==='ok').length,ready=tagged===words.length;
  start.hidden=!ready||!!state.selectedBlank;
  note.textContent=typing?'③ 结合原句，填写最终词形':pos?'② 看原句，判断空格需要什么词性':state.activeNeed?'② 选择高亮的备选词，再填写词形':ready?'词性已就绪，点击原文空格开始判断':'① 点击备选词标记词性 · 已完成 '+tagged+'/'+words.length;
  if(!state.selectedBlank)document.getElementById('mobileChainStatus').textContent='标记词性 '+tagged+'/'+words.length+'\n已填 '+Object.values(state.answers).filter(a=>a.rule).length+'/'+Object.keys(blanks).length;
  const next=document.getElementById('mobileNextBlank');next.textContent=state.selectedBlank?'下一空':'开始';if(!state.selectedBlank)next.disabled=!ready;
  document.documentElement.style.setProperty('--training-top',(title.getBoundingClientRect().height+toolbar.getBoundingClientRect().height)+'px');
 };
 document.addEventListener('click',e=>{if(e.target.closest('[data-close-inline-pos]')){closeInlinePosPanel();updateProgress()}});
 const observer=new ResizeObserver(()=>window.syncMobileTrainingUI());observer.observe(toolbar);observer.observe(title);
 new MutationObserver(()=>window.syncMobileTrainingUI()).observe(document.body,{attributes:true,attributeFilter:['class']});
 window.visualViewport?.addEventListener('resize',viewport);window.visualViewport?.addEventListener('scroll',viewport);
 window.addEventListener('resize',()=>{viewport();window.syncMobileTrainingUI()});viewport();window.syncMobileTrainingUI();
}());
