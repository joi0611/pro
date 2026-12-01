
(()=>{
 const timeQuestion=q=>/how does the writer tell the story/i.test(q.stem);
 const oldGlobal=isGlobalQuestion,oldTerms=globalClueTerms,oldSentences=globalClueSentences,oldTip=globalStructureTip;
 isGlobalQuestion=q=>timeQuestion(q)||oldGlobal(q);
 globalClueTerms=q=>timeQuestion(q)?['In 1968','Years later','In 1980']:oldTerms(q);
 globalClueSentences=q=>timeQuestion(q)?currentPassage().paragraphs.slice(1).map(firstSentence):oldSentences(q);
 globalStructureTip=q=>timeQuestion(q)?'比较第二、三、四段的时间标记：1968 年 → 若干年后 → 1980 年，事件按先后顺序展开。':oldTip(q);
 const aside=document.querySelector('#practiceView > aside');
 const cards=[...aside.querySelectorAll(':scope > .card')].slice(1);
 const nav=document.createElement('nav');nav.className='reading-mobile-nav';nav.setAttribute('aria-label','训练步骤');
 ['1 划关键词','2 定位','3 对比作答','4 复盘'].forEach((name,i)=>{const b=document.createElement('button');b.textContent=name;b.type='button';b.onclick=()=>showStep(i);nav.append(b);cards[i].dataset.mobileStep=i});
 aside.insertBefore(nav,cards[0]);
 function showStep(i){cards.forEach((c,n)=>{c.classList.toggle('mobile-step-active',n===i);if(n===i)c.scrollTop=0});[...nav.children].forEach((b,n)=>{b.classList.toggle('active',n===i);b.setAttribute('aria-current',n===i?'step':'false')})}
 const oldRender=renderAll;renderAll=function(){oldRender();document.getElementById('practiceView').classList.remove('is-official-reading');showStep(0)};
 showStep(0);
})();
;(()=>{
 const old=renderStepCopy;
 renderStepCopy=function(q){old(q);if(/how does the writer tell the story/i.test(q.stem)){
 document.getElementById('step2Title').textContent='“扫”——扫描时间顺序';
 document.getElementById('step2Hint').textContent='这题问作者怎样讲故事。扫第二、三、四段的时间标记，比较事件发生的先后顺序。';
 document.getElementById('locateBtn').textContent='扫描时间线索';
 }};
 const oldArticle=renderArticle;
 renderArticle=function(){oldArticle();if(state.located&&matchMedia('(max-width:760px)').matches){const main=document.querySelector('#practiceView > main'),hit=document.querySelector('#article .sentence-hit, #article .clue');if(hit&&main){main.scrollTop+=hit.getBoundingClientRect().top-main.getBoundingClientRect().top-25}}};
})();
;(()=>{
 const oldEvidence=locatedEvidenceText,oldCompare=optionCompareInfo;
 const time=q=>/how does the writer tell the story/i.test(q.stem);
 locatedEvidenceText=q=>time(q)?'In 1968 → Years later → In 1980':oldEvidence(q);
 optionCompareInfo=function(q,opt,index){if(time(q)){return {label:['没有公司间对比','年份表示先后','匹配时间顺序','提问只作引入'][index],feedback:q.compare[index].replace(/^[A-D][：:]\s*/,'')}}return oldCompare(q,opt,index)};
})();
