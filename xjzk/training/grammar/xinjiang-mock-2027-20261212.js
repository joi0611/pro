(function(){
const qs=[
vq(74,'(wound)',['wounded'],['wound','wounded','wounding','to wound'],'有','谓语','语态','was seriously','提示词wound在此作动词“使受伤”。主语He Jiaolong是动作承受者，was已给出，填过去分词wounded，构成was seriously wounded；也可从受伤状态理解其形容词用法。'),
nq(75,['a'],['a','an','the','/'],'冠词','不定冠词','deep love for','have a deep love for...表示对……有深厚的爱；deep以辅音音素开头，用a。'),
vq(76,'(spread)',['spreading'],['spread','spreading','spreads','to spread'],'有','非谓语','doing','working hard and','已有谓语spent；spend time doing结构，and把working和spreading并列，故用动名词。'),
vq(77,'(share)',['shared'],['share','shared','sharing','shares'],'没有','谓语','时态','She','空所在主句缺谓语，叙述过去的经历，结合had、spent、made，使用一般过去时shared。'),
vq(78,'(admire)',['admired'],['admire','admired','admiring','to admire'],'有','非谓语','done','made her','提示词admire是动词；已有谓语made，空格作宾补，her是被钦佩的对象，故用过去分词admired。不可把make sb. do的主动宾补直接套入此处。'),
nq(79,['but'],['but','and','so','because'],'连词','固定搭配','not fame','not...but...表示不是……而是……，前后构成对照，填but。'),
vq(80,'(attract)',['attracted'],['attract','attracted','attracting','attracts'],'有','谓语','时态','So far','So far是现在完成时线索；have已给出，填过去分词attracted，合起来构成have attracted。'),
q(81,'(product)',['products'],['product','products','production','productive'],'名词','可数名词变复数','buy local','空格作buy的宾语，泛指当地的多种产品；product是可数名词，无单数限定，填products。'),
q(82,'(full)',['fully'],['full','fully','fuller','fullest'],'形容词与副词','形容词变副词','cared for','full本身是形容词；空格修饰动词短语cared for，用副词fully表示全心全意地。'),
vq(83,'(serve)',['to serve'],['serve','serves','serving','to serve'],'有','非谓语','to do','It is selfless','已有谓语is；It is+形容词+of sb.+to do sth.中It是形式主语，to serve引出真正主语。两词答案完整填写。'),
q(84,'(she)',['Her'],['She','Her','Hers','Herself'],'代词','形容词性物主代词','story','修饰名词story，用形容词性物主代词her；处于句首，应写Her。')
];
qs[0].verbFlow.structure='被动语态';
qs[0].verbFlow.actionRelation='被动';
qs[0].verbFlow.skeleton={subject:'He Jiaolong',predicate:'was',blank:'wound'};
qs[3].verbFlow.structure='一般过去时';
qs[3].verbFlow.tenseCue='叙述过去经历：had / spent / made → 一般过去时';
qs[4].verbFlow.forms=['done'];
qs[6].verbFlow.structure='现在完成时';
qs[6].verbFlow.tenseCue='So far / have → 现在完成时';
// Predicate completeness review: 74 / 80 / 83.
const setHighlights=(question,subject,predicate,blank,route)=>{
  question.verbFlow.skeleton={subject,predicate,blank};
  question.verbFlow.highlights.changedVerb=[{text:predicate,type:'predicate'}];
  question.verbFlow.highlights.route=[{text:predicate,type:'predicate'},{text:'____',type:'blank'}];
  question.verbFlow.changedVerbPrompt='第三步：本分句是否已给出谓语动词或助动词？';
};
setHighlights(qs[0],'He Jiaolong','was','wound','谓语');
qs[0].verbFlow.voiceCue='主语He Jiaolong是受伤者；was已给出，需补上过去分词，组成被动谓语。';
qs[0].verbFlow.changedVerbHint='注意：助动词也算已给出的动词；有助动词，不代表谓语已经完整。';
qs[0].verbFlow.changedVerbExplanation='应选“有”：句中已经给出was。was在本题被动语态路径中作助动词，还需要过去分词才能补全谓语。';
qs[0].verbFlow.routeExplanation='应选“谓语”：空格补全was + 过去分词这一被动谓语；不能因为已有was就改走非谓语。';
qs[0].explain='wound在此按动词“使受伤”分析，He Jiaolong是动作承受者。was已给出，本题只需判断被动语态，再用过去分词wounded补全谓语。was wounded整体是被动谓语；本步不重新考查时态。原解析也可从“受伤的”状态理解wounded作表语。';
setHighlights(qs[6],'her videos','have','attract','谓语');
qs[6].verbFlow.changedVerbHint='先看have：助动词也算已给出的动词，下一步再判断谓语是否完整。';
qs[6].verbFlow.changedVerbExplanation='应选“有”：have是已给出的助动词，不能漏看。have后还缺过去分词，整组谓语尚未补全。';
qs[6].verbFlow.routeExplanation='应选“谓语”：空格与have共同组成谓语。So far提示现在完成时，需用have + 过去分词，不是另加一个非谓语。';
qs[6].explain='So far提示现在完成时；主语是her videos，have是已给出的助动词，空格仍属于谓语的一部分。填过去分词attracted，与have共同组成现在完成时谓语have attracted。不能把“已有助动词”误判成“已有完整谓语”。';
setHighlights(qs[9],'It','is','serve','非谓语');
qs[9].verbFlow.changedVerbHint='先找本分句的is，再判断空格是否还需要补全这个谓语。';
qs[9].verbFlow.changedVerbExplanation='应选“有”：It is selfless中已经给出系动词is，不能只在动作动词中找谓语。';
qs[9].verbFlow.routeExplanation='应选“非谓语”：It is selfless的系表结构已成立，空格不与is构成进行时或被动。to serve作真正主语，It作形式主语。';
qs[9].explain='本分句已有is selfless这一系表结构。It是形式主语，真正主语由不定式to serve the people whole-heartedly承担。因此serve走非谓语路线，选to do，最后填to serve。这里的to serve不是与is组成被动或进行时谓语。';
addExamArticle('xinjiang-mock-2027-20261212-grammar', {...{
  "title": "贺娇龙与新疆文旅助农",
  "practiceTitle": "贺娇龙与新疆文旅助农",
  "source": "2027年新疆中考英语一模模拟卷",
  "group": "中考练习篇目",
  "importBatch": "20261212",
  "updateLabel": "20261212 更新",
  "startNo": 74,
  "paragraphs": [
    "He Jiaolong, known as the “Horseback County Magistrate (马背上的县长)”, was a popular cultural tourism promoter (文化旅游推广者) from Xinjiang. At the beginning of 2026, a piece of sudden news about her shocked the whole nation—He Jiaolong was seriously [[74]] (wound) in a riding accident. Finally, this great woman left us forever.",
    "He Jiaolong had [[75]] deep love for her homeland. She spent most of her life working hard and [[76]] (spread) Xinjiang’s special culture and beautiful scenery. She [[77]] (share) videos online of her riding horses across snowfields and grasslands in traditional clothing. Her smile and true love for Xinjiang made her [[78]] (admire), and she soon became a popular internet star.",
    "Her goal was not fame (名望), [[79]] to help local people. Having worked in towns for 18 years, she knew local farmers had no way to sell their fruits or nuts. So far, her videos have [[80]] (attract) many people to visit the place and buy local [[81]] (product) online, which brought real benefits to many families.",
    "People admire He Jiaolong because she [[82]] (full) cared for the people and the land she served. It is selfless (无私的) of her [[83]] (serve) the people whole-heartedly. She has taught us to use our talents for the greater good, to face challenges bravely and to love our home deeply. [[84]] (she) story will live on in people’s hearts."
  ],
  "readingTranslations": [
    "贺娇龙被称为“马背上的县长”，是新疆一位广受欢迎的文化旅游推广者。",
    "2026年初，关于她的一则突发消息震惊全国：贺娇龙在一次骑马事故中受了重伤。",
    "最终，这位了不起的女性永远离开了我们。",
    "贺娇龙深爱着家乡。",
    "她一生大部分时间都在努力工作，传播新疆的特色文化和美丽风景。",
    "她在网上分享身穿传统服饰、策马穿越雪原与草原的视频。",
    "她的笑容和对新疆的真爱使她受到钦佩，她很快成为一位受欢迎的网络红人。",
    "她的目标不是出名，而是帮助当地人。",
    "在乡镇工作了18年，她知道当地农民苦于没有销售水果或坚果的渠道。",
    "到目前为止，她的视频已吸引许多人前来游览并在网上购买当地产品，为许多家庭带来了切实收益。",
    "人们钦佩贺娇龙，因为她全心全意关爱她所服务的人民与土地。",
    "她全心全意为人民服务，体现了她的无私。",
    "她教会我们用自己的才华为更多人谋福祉，勇敢面对挑战，深爱自己的家乡。",
    "她的故事将永远留在人们心中。"
  ]
},questions:qs});
})();
renderExam();
