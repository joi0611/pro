/* Contextual POS guidance only; word choice and inflection stay in the review. */
(function () {
  'use strict';
  const names = {noun:'名词',verb:'动词',adj:'形容词',adv:'副词',pron:'代词',num:'数词',prep:'介词',conj:'连词',det:'冠词或限定词',phrase:'短语'};
  function words(s) { return (s.match(/[A-Za-z]+(?:[’'-][A-Za-z]+)*/g)||[]); }
  function makeHint(t) {
    const parts=(t.path||'').split('→'), context=(parts[0]||'').trim(), explanation=(parts[1]||'').trim();
    const [left='',right='']=context.split('___');
    const l=words(left),r=words(right),last=(l.at(-1)||'').toLowerCase(),first=(r[0]||'').toLowerCase();
    const pos=names[t.needed]||'相应词性';
    // Do not quote the answer/root or any accepted spelling in a structural hint.
    const forbidden=[t.correctWord,t.answer,...(t.acceptedAnswers||[]).map(v=>v.answer)].filter(Boolean);
    const leaks=s=>forbidden.some(w=>new RegExp('(^|[^A-Za-z])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'([^A-Za-z]|$)','i').test(s));
    const quote=s=>'“'+s+'”';
    const before=l.slice(-3).join(' '),after=r.slice(0,3).join(' ');
    const near=(!leaks(before)&&before?quote(before)+'之后':'前半句之后')+(after&&!leaks(after)?'、'+quote(after)+'之前':'');
    const conclude=s=>s.replace(/[，。；\s]+$/,'')+'，所以这里需要'+pos+'。';
    const candidates=explanation.split(/[，；。]/).map(s=>s.trim()).filter(s=>s&&!leaks(s)&&!/(转为|转名词|转形容词|转副词|转动词|变为|变成|加 s|加 es|去 e|双写|大写|小写|原形|过去式|过去分词|现在分词|动名词|比较级|最高级|序数词|基数词|复数|单数|保持|用 |选|填|表示|说明|意为|提示|变 |作数量限定)/.test(s));
    const grammar={noun:/名词|宾语|主语|作定语|并列/,verb:/作谓语|谓语动词|缺谓语|祈使句/,adj:/形容词|作表语|作宾补|修饰/,adv:/副词|修饰/,pron:/代词|指代|缺主语|作主语|作宾语/,prep:/介词|引出/,conj:/从句|关系|连接/,det:/修饰|限定/,num:/数量|顺序/,phrase:/固定句式/};
    let evidence=candidates.find(s=>(grammar[t.needed]||/$^/).test(s));
    // A fragment about an unrelated word is not evidence for the blank's POS.
    if(evidence&&t.needed==='noun'&&/作定语/.test(evidence)&&!/名词|宾语|主语/.test(evidence))evidence=null;
    if(evidence&&t.needed==='pron'&&/从句/.test(evidence)&&!/代词|缺主语|作主语|作宾语/.test(evidence))evidence=null;
    if(evidence&&/给词|所给词|原词|已为|保持/.test(evidence))evidence=null;
    if(t.needed==='adj'&&/并列/.test(explanation))return conclude('空格与句中已有的形容词并列，共同说明同一个人或事物的特征');
    if(t.needed==='verb'&&t.rule==='pp'&&/定语/.test(explanation))return conclude('空格所在部分修饰前面的名词，要用动词表达该事物与动作的关系');
    if(t.needed==='noun'&&evidence==='名词作定语')return conclude('空格与后面的名词构成名词性搭配，在这里用名词说明后面事物的类别或用途');
    if(t.needed==='adv') {
      if(/地点疑问|询问.*哪里/.test(explanation))return conclude('空格在问句中询问地点，充当地点状语而不代替人或事物');
      if(/询问原因|原因疑问|Because 回答/.test(explanation))return conclude('这里询问动作的原因，空格作原因状语，不充当主语或宾语');
      if(/how to|怎样/.test(explanation))return conclude('空格与后面的不定式构成疑问结构，询问动作的方式');
      if(/years\s*$/.test(left.trim()))return conclude('空格紧接表示一段时间的名词短语，补充动作发生的时间');
      if(/^\s*,/.test(right)&&!left.trim())return conclude('空格位于句首，用逗号与后面分句隔开，对整个句子作补充说明');
      if(/程度副词|most popular|most famous/.test(explanation))return conclude('空格在形容词前，对该形容词表示的程度作限定，而不直接修饰名词');
      if(/\b(?:never|hardly|always|often|sometimes|ever)\b/i.test(t.answer))return conclude('空格不充当动作本身，而是对句中动作发生的频率或程度作限定');
      if(/blow|go away|in and out|way back/.test(explanation))return conclude('空格与句中已有的动词或方向成分搭配，补充动作的方向或结果');
      if(/being together/.test(explanation))return conclude('空格接在 being 后补充所处的状态，与后面的活动描述相衔接');
      if(/from then/.test(explanation))return conclude('空格属于前面时间表达的组成部分，整个短语作时间状语');
      if(/句末|句首|可能性推测|特别指出/.test(explanation))return conclude('空格不补主语或宾语，而是对整个分句或其中一部分作补充限定');
    }
    if(evidence){
      if(t.needed==='adj'&&!/修饰|表语|宾补/.test(evidence))evidence+='，在这里修饰名词或说明状态';
      if(t.needed==='adv'&&/修饰/.test(evidence)&&!/(方式|程度|状态|动作|整句)/.test(evidence))evidence+='，补充动作的方式或状态的程度';
      if(t.needed==='noun'&&/^(of|in|on|at|for|with|from|to) 后/.test(evidence))evidence+='，在这里补足介词后所涉及的事物';
      return conclude(evidence);
    }
    switch(t.needed) {
      case 'noun':
        if(/\b(?:a|an)\s+(?:big|good|great|small|large|new|nice|delicious|wonderful|special|deep|long|short|deeper)\s*$/i.test(left))return conclude('空格前是冠词加形容词，前面的形容词需要修饰一个名词中心词');
        if(/\b(?:my|your|his|her|our|their|its|the|a|an|school)\s*$/i.test(left))return conclude('前面的'+(!leaks(last)?quote(last):'限定或修饰成分')+'与空格一起构成名词短语，这里要补出短语的中心词');
        if(/并列/.test(explanation))return conclude('空格与前后列举的名词并列，词性应保持一致');
        if(t.rule==='possessive')return conclude('空格后的名词需要说明所属关系，这里要用表示拥有者的名词');
        if(/^(a|an|the|my|your|his|her|our|their|its|this|that|these|those|some|any|many|much|more|less|few|several|every|each)$/.test(last)||/后.*名词|修饰名词/.test(explanation))return conclude('结合'+near+'的结构，空格要补足名词短语的中心词');
        if(/主语/.test(explanation))return conclude('空格所在部分承担主语作用，在这里要补出所谈论的人、事物或概念');
        return conclude('结合'+near+'的搭配，空格要表示动作涉及的人、事物或概念');
      case 'verb':
        if(/^\s*There\s*$/i.test(left.trim()))return conclude('句子以 There 开头，后面是存在的人或事物，中间缺少表示存在的谓语');
        if(t.rule==='bePresent'||t.rule==='bePast')return conclude('空格需要补足句子的谓语，把主语与后面的身份、状态或动作联系起来');
        if(/^(can|could|may|might|must|should|would|will|shall)$/.test(last))return conclude('空格前的'+quote(last)+'是情态动词，后面缺少表示动作或状态的中心词');
        if(last==='to'&&/look forward|介词/.test(explanation))return conclude('这里的 to 属于介词搭配，空格后还带动作的对象，需要用动词表达这项活动');
        if(last==='to')return conclude('这里的 to 引出要做的动作，空格后承接动作的内容');
        if(/祈使句|小标题/.test(explanation))return conclude('这里是提出要求或建议的祈使句，开头要用表示动作的词');
        if(/并列/.test(explanation))return conclude('空格与句中已有的动作并列，要补出另一个动作');
        if(t.rule==='ing'&&/spend/.test(left))return conclude('前面已有表示花费时间的结构，空格要说明时间花在做什么事情上');
        if(t.rule==='ing'&&/^(by|without|in|for|after|before|on)$/.test(last))return conclude('空格前的'+quote(last)+'是介词，这里要接表示活动的成分，后面还承接动作内容');
        if(t.rule==='to')return conclude('空格补充前面结构所要求的动作，后面承接这个动作的内容');
        if(t.rule==='ing'&&!/进行时/.test(explanation))return conclude('结合'+near+'的搭配，这里要用动词表达正在谈论的活动');
        if(/被动/.test(explanation))return conclude(/定语|things ___/.test(explanation+' '+context)?'空格所在部分修饰前面的事物，说明它与所承受动作的关系':'主语承受句中所说的动作，谓语部分还缺表示这个动作的词');
        if(t.rule==='pp')return conclude('结合前面的结构，谓语部分还缺少表示具体动作的动词成分');
        if(/^(is|am|are|was|were|been|be)$/.test(last)||/进行时|完成时/.test(explanation))return conclude('前面已有助动成分，空格要补出句中正在发生或已经发生的动作');
        if(/There/i.test(left)&&/^\s*There\s*$/i.test(left.trim()))return conclude('句子以 There 开头，后面是存在的人或事物，中间缺少表示存在的谓语');
        return conclude('结合'+near+'的结构，句中缺少说明主语做什么或处于什么状态的谓语');
      case 'adj':
        if(/宾补|宾语补足语|make|made/.test(explanation))return conclude('空格补充说明前面宾语的状态或特征，在这里作宾语补足语');
        if(/表语|系动词|系表|^(is|am|are|was|were|be|been|become|becomes|became|feel|feels|felt|seem|seems|look|looks|looked|get|gets|got|very)$/.test(last))return conclude('空格在这里说明主语的状态或特征，作系动词后的表语');
        return conclude('空格在名词前，修饰'+(!leaks(after)&&after?quote(after):'后面的名词')+'、说明其特征');
      case 'adv':
        if(/not\s*$/.test(left)&&/but also/.test(right))return conclude('前后用并列结构连接两个动作，空格处起补充限定作用，不充当动作本身');
        if(/感叹/.test(explanation))return conclude('空格引导对后面形容词程度的感叹，修饰形容词而不是名词');
        if(/修饰/.test(explanation))return conclude('空格修饰句中的动作、状态或整个句子，补充方式、程度或评价');
        return conclude('句子的主要成分已经齐全，空格补充动作或状态的方式、程度、时间或方向');
      case 'prep':
        if(first==='from')return conclude('空格后还有 from 和地点名词，前面已有谓语，这里要补足表示位置关系的介词搭配');
        if(/举例|例如/.test(explanation))return conclude('后面列举的是名词性例子，这里用介词性成分引出例子而不是连接两个完整句子');
        if(/\d+:\d+/.test(right))return conclude('空格后是具体钟点，要用一个词把这个时间与前面的动作联系起来');
        if(/minutes|hours|days|years/.test(right)&&/持续/.test(explanation))return conclude('空格后是一段时间，要把这个时间段与前面的动作连接起来');
        return conclude('结合'+near+'的搭配，空格用来引出名词、代词或表示活动的成分，与前面的内容建立关系');
      case 'pron':
        if(/^of\s+the\s+time/.test(right.trim()))return conclude('空格后是 of the time，整个部分作宾语，空格用来指代时间中的一部分');
        if(/定语从句|先行词/.test(explanation))return conclude('空格引导定语从句，并在从句中代替前面的先行词充当成分');
        if(t.rule==='possAdj')return conclude('空格后的名词需要说明属于谁，这里要用代词作限定成分');
        if(/宾语从句/.test(explanation))return conclude('空格引导宾语从句，同时在从句内部充当所缺的成分');
        if(t.rule==='reflexive')return conclude('前面的介词后缺少指人的宾语，结合句意，这个人与句中已经提到的人相对应');
        if(t.rule==='subj'||/缺主语/.test(explanation))return conclude('空格后的句子缺少主语，这里要用一个词代指上文的人或事物');
        if(/疑问|询问/.test(explanation))return conclude('这是询问人、事物或所属关系的问句，空格要代替被询问的对象');
        return conclude('空格需要指代句中已提到的人、事物或其中的一部分，而不是重新说出具体名称');
      case 'num': return conclude(/顺序|第|ordinal/.test(explanation+' '+t.rule)?'结合前后对次序的说明，空格表示排列中的第几个':'结合'+near+'的结构，空格表示事物的数量而不是性质');
      case 'conj': {
        const relation=(explanation.match(/原因|条件|转折|并列|让步|时间|比较/)||[])[0];
        return conclude('空格连接前后两个分句或并列成分'+(relation?'，这里要表达它们之间的'+relation+'关系':'，要表达它们之间的逻辑关系'));
      }
      case 'det':
        if(/感叹/.test(explanation))return conclude('这里是对整个名词短语进行感叹，空格要引导后面的名词性结构');
        if(/固定|搭配/.test(explanation))return conclude('空格属于当前固定搭配中的限定成分，应按本句结构选择冠词或限定词');
        return conclude('空格所在位置对后面的名词短语作数量、范围或指称上的限定');
      case 'phrase':return conclude('这里要用一个完整的固定表达引出后面的活动，不能只填一个独立的词');
      default:return conclude('结合本句中空格承担的成分判断');
    }
  }
  window.WordChoiceThinkingHints=function(target){
    const t=target||{}, context=(t.path||'').split('→')[0].trim();
    const [left='',right='']=context.split('___');
    const forbidden=[t.correctWord,t.answer,...(t.acceptedAnswers||[]).map(v=>v.answer)].filter(Boolean);
    const localLeft=left.replace(/^.*[.!?。！？]["”’']*\s*["“‘']?/, '');
    let fragment=((localLeft.match(/\S+/g)||[]).slice(-5).join(' ')+' ___ '+(right.match(/\S+/g)||[]).slice(0,4).join(' ')).trim();
    for(const word of forbidden){
      const escaped=word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      fragment=fragment.replace(new RegExp('(^|[^A-Za-z])'+escaped+'(?=$|[^A-Za-z])','gi'),(_,prefix)=>prefix+'…');
    }
    let hint=makeHint(t);
    hint=hint.replace(/^结合“[^”]*”之后(?:、“[^”]*”之前)?的(?:结构|搭配)，/,'结合这处结构，');
    // Keep one sentence: the source fragment is part of the same explanation.
    hint='看“'+fragment+'”：'+hint;
    return [hint];
  };
}());
