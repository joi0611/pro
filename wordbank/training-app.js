    const ONBOARDING_STORAGE_KEY = "national_word_choice_onboarding_v1";

    const posList = [
      ["noun", "名词", "n."],
      ["verb", "动词", "v."],
      ["adj", "形容词", "adj."],
      ["adv", "副词", "adv."],
      ["pron", "代词", "pron."],
      ["num", "数词", "num."],
      ["prep", "介词", "prep."],
      ["conj", "连词", "conj."],
      ["det", "冠词/限定词", "det."],
      ["phrase", "固定短语", "phr."]
    ];

    const transformable = new Set(["noun", "verb", "adj"]);
    let words = [];
    let wordKey = {}, blanks = {}, blankClues = {}, clueFormulas = {};
    const questionBank = window.WORD_CHOICE_QUESTION_BANK || {};
    function wcStorageKey(key) { return window.WordChoiceAccess.storageKey("national_word_choice_v1:" + key); }
    function wcStamp() { localStorage.setItem(wcStorageKey("updated_at"), String(Date.now())); }

    const WORD_CHOICE_DONE_KEY = "word_choice_done_articles_v1";
    let wordChoiceDoneArticles = readWordChoiceCompletions();

    function readWordChoiceCompletions() {
      try { return JSON.parse(localStorage.getItem(wcStorageKey(WORD_CHOICE_DONE_KEY)) || "{}"); }
      catch (error) { return {}; }
    }

    function writeWordChoiceCompletions() {
      try { localStorage.setItem(wcStorageKey(WORD_CHOICE_DONE_KEY), JSON.stringify(wordChoiceDoneArticles)); wcStamp(); }
      catch (error) {}
    }

    function getArticleTitle(key) {
      const tab = document.querySelector('[data-question="' + key + '"]');
      return tab ? tab.textContent.trim() : (questionBank[key]?.title || key);
    }

    function getWordChoiceOfficialYear(data) {
      if (data?.sourceVerified !== true) return 0;
      const source = String(data?.source || "");
      if (!/.*中考.*真题|真题/.test(source)) return 0;
      const match = source.match(/20\d{2}/);
      return match ? Number(match[0]) : 0;
    }

    function getSortedWordChoiceEntries() {
      return Object.entries(questionBank)
        .map((entry, originalIndex) => ({ entry, originalIndex }))
        .sort((a, b) => {
          const aYear = getWordChoiceOfficialYear(a.entry[1]);
          const bYear = getWordChoiceOfficialYear(b.entry[1]);
          if (aYear || bYear) {
            if (!aYear) return 1;
            if (!bYear) return -1;
            if (aYear !== bYear) return bYear - aYear;
          }
          const aLatest = a.entry[1]?.importBatch === "20261019";
          const bLatest = b.entry[1]?.importBatch === "20261019";
          if (aLatest !== bLatest) return aLatest ? -1 : 1;
          const aOrder = Number(a.entry[1]?.initialOrder) || Number.MAX_SAFE_INTEGER;
          const bOrder = Number(b.entry[1]?.initialOrder) || Number.MAX_SAFE_INTEGER;
          if (aOrder !== bOrder) return aOrder - bOrder;
          return a.originalIndex - b.originalIndex;
        })
        .map(({ entry }) => entry);
    }

    let libraryGroupFilter = "全部";

    function getWordChoiceGroup(data) {
      if (["七年级", "八年级", "九年级"].includes(data?.group)) return data.group;
      return data?.group === "初阶" ? "初阶" : "中考练习篇目";
    }

    function renderLibrary() {
      const list = document.getElementById("lessonList");
      if (!list) return;
      const entries = getSortedWordChoiceEntries();
      const groups = { "中考真题": [], "中考练习篇目": [], "七年级": [], "八年级": [], "九年级": [], "初阶": [] };
      entries.forEach(entry => groups[getWordChoiceOfficialYear(entry[1]) ? "中考真题" : getWordChoiceGroup(entry[1])].push(entry));
      const tabs = document.getElementById("libraryGradeTabs");
      const availableGroups = Object.keys(groups).filter(name => groups[name].length);
      tabs.innerHTML = ["全部", ...availableGroups].map(name => '<button type="button" class="library-grade-tab' + (libraryGroupFilter === name ? ' is-selected' : '') + '" data-library-filter="' + name + '" aria-pressed="' + String(libraryGroupFilter === name) + '">' + name + ' <span>' + (name === "全部" ? entries.length : groups[name].length) + '</span></button>').join('');
      tabs.querySelectorAll('[data-library-filter]').forEach(button => button.addEventListener('click', () => { libraryGroupFilter = button.dataset.libraryFilter; renderLibrary(); }));
      const intro = document.querySelector('.app > header .sub');
      if (intro) intro.textContent = entries.length + ' 篇 · ' + entries.reduce((sum, [,data]) => sum + Object.keys(data.blanks || {}).length, 0) + ' 空 ｜ 判断词性 → 选词 → 填写词形';
      const doneCount = entries.filter(([key]) => Boolean(wordChoiceDoneArticles[key])).length;
      const percent = entries.length ? Math.round(doneCount / entries.length * 100) : 0;
      const progressCount = document.getElementById("libraryProgressCount");
      const progressPercent = document.getElementById("libraryProgressPercent");
      const progressBar = document.getElementById("libraryProgressBar");
      const progressMeter = progressBar?.parentElement;
      if (progressCount) progressCount.textContent = doneCount + " / " + entries.length + " 篇";
      if (progressPercent) progressPercent.textContent = percent + "%";
      if (progressBar) progressBar.style.width = percent + "%";
      if (progressMeter) progressMeter.setAttribute("aria-valuenow", String(percent));
      const renderCard = ([key, data], index) => {
        const rawTitle = getArticleTitle(key);
        const source = data.source || "名校优质真题";
        const officialYear = getWordChoiceOfficialYear(data);
        const title = officialYear ? (rawTitle.replace(/^20\d{2}\s*真题\s*[·.：:]?\s*/, "").trim() || "中考选词填空") : rawTitle;
        const serial = String(index + 1).padStart(2, "0");
        const badge = officialYear ? '<span class="official-exam-badge">' + officialYear + ' 中考真题</span>' : (data.updateLabel ? '<span class="latest-update-badge">' + data.updateLabel + "</span>" : data.importBatch === "20261019" ? '<span class="latest-update-badge">20261019 更新</span>' : '');
        const done = wordChoiceDoneArticles[key];
        const safeTitle = escapeHtml(title);
        const startLabel = done ? '重新训练' : '开始训练';
        return '<article class="word-home-card' + (officialYear ? ' official-exam-card' : '') + (done ? ' is-done' : '') + '"><span class="word-home-index">' + serial + '</span><div class="word-home-main"><div class="word-home-badges">' + badge + '</div><strong>' + safeTitle + '</strong><small>' + escapeHtml(source) + '</small></div><div class="word-home-actions">' + '<button class="word-home-start" type="button" data-start-article="' + key + '" aria-label="' + startLabel + '：' + safeTitle + '"><span class="word-home-action-label">' + startLabel + '</span><span class="word-home-action-arrow" aria-hidden="true">→</span></button></div></article>';
      };
      list.innerHTML = Object.keys(groups).filter(name => groups[name].length && (libraryGroupFilter === "全部" || libraryGroupFilter === name)).map(name =>
        '<section class="lesson-group" data-library-group="' + name + '"><div class="lesson-group-title"><h3>' + name + '</h3><span>' + groups[name].length + ' 篇</span></div>' + groups[name].map(renderCard).join("") + '</section>'
      ).join("") || '<section class="lesson-group"><div class="lesson-group-title"><h3>选词填空题库</h3><span>0 篇</span></div><div class="empty-question-bank"><strong>题库暂为空</strong><p>尚未添加题目，添加篇目后即可开始训练。</p></div></section>';
      list.querySelectorAll("[data-start-article]").forEach(button => {
        button.addEventListener("click", () => startArticle(button.dataset.startArticle));
      });
      list.querySelectorAll("[data-reading-article]").forEach(button => {
        button.addEventListener("click", () => openCompletedWordChoiceReading(button.dataset.readingArticle));
      });
    }

    async function startArticle(key) {
      await loadQuestion(key);
      document.body.classList.add("training-active");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function showLibrary() {
      closeInlinePosPanel();
      closePopovers();
      document.getElementById("transformModal").classList.remove("show");
      document.getElementById("wordFormInput").blur();
      closeWordChoiceReading(false);
      document.body.classList.remove("training-active");
      renderLibrary();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function buildPrintableWordChoicePassage(data) {
      const holder = document.createElement("div");
      holder.innerHTML = data.passageHtml || "";
      holder.querySelectorAll(".blank-wrap").forEach(wrap => {
        const blank = wrap.querySelector("[data-blank]");
        const number = blank?.dataset.blank || "";
        const replacement = document.createElement("span");
        replacement.className = "print-blank";
        replacement.textContent = `${number}. __________`;
        wrap.replaceWith(replacement);
      });
      holder.querySelectorAll("button").forEach(button => button.remove());
      holder.querySelectorAll(".clue").forEach(clue => clue.replaceWith(document.createTextNode(clue.textContent || "")));
      return holder.innerHTML;
    }

    function printCurrentWordChoiceArticle() {
      const data = questionBank[currentQuestionKey];
      if (!data) {
        alert("请先选择一篇选词填空文章，再点击打印。");
        return;
      }
      const title = data.title || getArticleTitle(currentQuestionKey) || "选词填空练习";
      const source = data.source || "名校优质真题";
      const wordBank = (data.words || []).map(item => escapeHtml(item.text)).join("　　");
      const passage = buildPrintableWordChoicePassage(data);
      const popup = window.open("", "_blank", "width=920,height=760");
      if (!popup) {
        alert("浏览器阻止了打印窗口，请允许弹出窗口后重试。");
        return;
      }
      popup.document.open();
      popup.document.write(`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${escapeHtml(title)} - 选词填空</title><style>
        @page{size:A4;margin:12mm 14mm}*{box-sizing:border-box}body{margin:0;color:#111;background:#fff;font-family:Arial,"Microsoft YaHei",sans-serif;font-size:13px;line-height:1.9}.paper{max-width:760px;margin:0 auto}.head{text-align:center;border-bottom:2px solid #111;padding-bottom:9px;margin-bottom:14px}.head h1{margin:0 0 4px;font-size:23px}.source{margin:0;color:#444;font-size:12px}.student{display:flex;justify-content:space-between;margin-top:12px;font-size:12px}.instruction{margin:0 0 9px}.word-bank{margin:0 0 14px;padding:9px 12px;border:1px solid #555;text-align:center;font-weight:700;line-height:1.7}.passage{text-align:justify}.print-blank{display:inline-block;min-width:115px;text-align:center;font-weight:800;white-space:nowrap}@media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}}
      </style><style>
/* Only the selected blank's context receives the amber clue treatment. */
body.module-word-choice #passage .clue:not(.active) {
  color: inherit !important; background: transparent !important;
  box-shadow: none !important; padding: 0; border: 0; font-weight: inherit;
}
body.module-word-choice #passage .clue.active {
  color: #624700 !important; background: #fff1b8 !important;
  box-shadow: none !important; padding: 0; border: 0; font-weight: 700;
}
</style>
</head><body><main class="paper"><header class="head"><h1>${escapeHtml(title)}</h1><p class="source">来源：${escapeHtml(source)}</p><div class="student"><span>姓名：____________</span><span>用时：____________</span><span>得分：____________</span></div></header><h2>选词填空</h2><p class="instruction">${escapeHtml(data.instruction || "从方框中选择恰当的词，并用其正确形式填空。每词限用一次。")}</p><section class="word-bank">${wordBank}</section><section class="passage">${passage}</section></main><script>window.addEventListener('load',()=>window.print());<\/script></body></html>`);
      popup.document.close();
    }

    let currentQuestionKey = null;
    const NOTEBOOK_STORAGE_KEY = "word_choice_notebook_20260902";
    const state = {
      selectedWord: null,
      selectedBlank: null,
      activeNeed: null,
      tags: {},
      conversions: {},
      unknown: new Set(),
      answers: {},
      corrected: new Set(),
      tagStatus: {},
      tagCloseTimer: null,
      draggingTag: null
    };

    function escapeHtml(value) {
      return String(value ?? "").replace(/[&<>\"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[char]));
    }
    function readNotebook() {
      try { return JSON.parse(localStorage.getItem(wcStorageKey(NOTEBOOK_STORAGE_KEY)) || "[]"); }
      catch (error) { return []; }
    }
    function writeNotebook(items) {
      try { localStorage.setItem(wcStorageKey(NOTEBOOK_STORAGE_KEY), JSON.stringify(items)); wcStamp(); } catch (error) {}
      updateNotebookCount();
    }
    function updateNotebookCount() {
      const count = document.getElementById("notebookCount");
      if (count) count.textContent = readNotebook().length;
    }
    const notebookRuleLabels = { bePresent: "be动词现在时", bePast: "be动词过去时", presentPassive: "现在时被动语态", toVerb: "还原同词族动词", toAny: "不定代词转换", toPerson: "表示人的名词", opposite: "词义转换", typed: "手动填写词形", keep: "保持原形", origin: "保持原级", safe: "保持原形", base: "动词原形", third: "第三人称单数", past: "一般过去时", ing: "现在分词/动名词", pp: "过去分词", plural: "名词复数", possessive: "所有格", pluralPossessive: "复数所有格", toAdj: "变形容词", toAdv: "变副词", toNoun: "变名词", toNounPlural: "变名词复数", sentence: "句首大写", compare: "比较级", super: "最高级", possAdj: "形容词性物主代词", obj: "宾格", subj: "主格", ordinal: "序数词", cardinal: "基数词", future: "一般将来时", toPrep: "转为介词", toPron: "转为不定代词", to: "不定式", presentPerfect: "现在完成时" };
    function notebookRuleLabel(rule) { return notebookRuleLabels[rule] || rule || "结合句子结构判断"; }
    function answerCandidates(target) {
      return [target, ...(target.acceptedAnswers || [])];
    }
    function matchesWordChoiceAnswer(target, ans) {
      return Boolean(ans && answerCandidates(target).some(candidate =>
        ans.need === candidate.needed && ans.word === candidate.correctWord &&
        ans.shown === candidate.answer && (ans.rule === "typed" || ans.rule === candidate.rule)));
    }
    function classifyError(target, ans) {
      if (!ans) return ["未作答", "没有完成选词、词性和变形操作。"];
      if (ans.need !== target.needed) return ["词性判断", `本空需要${labelFor(target.needed)}，你选择的是${labelFor(ans.need)}。先判断词性，再进行词形转换。`];
      if (!answerCandidates(target).some(candidate => ans.word === candidate.correctWord)) return ["选词错误", `本空需要${labelFor(target.needed)}，应先选“${target.correctWord}”，再决定词形。`];
      if (answerCandidates(target).some(candidate => ans.shown === candidate.answer) && !matchesWordChoiceAnswer(target, ans)) {
        return ["变形规则", `拼写正确，本空应选择“${notebookRuleLabel(target.rule)}”。`];
      }
      if (!answerCandidates(target).some(candidate => ans.shown === candidate.answer)) {
        if (target.rule === "sentence" || /^[A-Z]/.test(target.answer) && /^[a-z]/.test(ans.shown || "")) return ["句首大小写", "词形基本正确，但位于句首时首字母需要大写。"];
        if (target.rule === "third") return ["第三人称单数", `主语和时态要求动词第三人称单数，应使用“${target.answer}”。`];
        if (["plural", "pluralPossessive"].includes(target.rule)) return ["单复数/所有格", `数量或所有格结构要求使用“${target.answer}”。`];
        if (["past", "pp", "presentPerfect"].includes(target.rule)) return ["时态/语态", `根据上下文的时态或语态，应使用“${target.answer}”。`];
        if (["ing"].includes(target.rule)) return ["非谓语形式", "介词、固定结构或进行时要求使用现在分词/动名词。"];
        if (["compare", "super"].includes(target.rule)) return ["比较级/最高级", "比较结构要求使用对应的比较级或最高级。"];
        if (["toAdj", "toAdv", "toNoun", "toNounPlural", "toPrep", "toPron"].includes(target.rule)) return ["词性转换", `当前空格需要${labelFor(target.needed)}，应将“${target.correctWord}”转换为“${target.answer}”。`];
        return ["变形规则", `选词正确，但没有按照本空要求生成“${target.answer}”。`];
      }
      return ["综合语境", "答案与标准答案不同，建议重新检查上下文和固定搭配。"];
    }
    function getBlankSentence(questionKey, blankId) {
      const data = questionBank[questionKey];
      if (!data?.passageHtml) return "结合上下文完成本空。";
      const holder = document.createElement("div");
      holder.innerHTML = data.passageHtml;
      holder.querySelectorAll(".later-btn").forEach(button => button.remove());
      holder.querySelectorAll(".blank-wrap").forEach(wrap => {
        const button = wrap.querySelector("[data-blank]");
        wrap.textContent = button?.dataset.blank === String(blankId) ? `【空缺${blankId}】` : "____";
      });
      const text = holder.textContent.replace(/\s+/g, " ").trim();
      const marker = `【空缺${blankId}】`;
      const at = text.indexOf(marker);
      if (at < 0) return data.blankClues?.[blankId] || "结合上下文完成本空。";
      const before = text.slice(0, at);
      const start = Math.max(before.lastIndexOf("."), before.lastIndexOf("?"), before.lastIndexOf("!"), before.lastIndexOf("。"), before.lastIndexOf("？"), before.lastIndexOf("！")) + 1;
      const after = text.slice(at + marker.length);
      const endMatches = [...after.matchAll(/[.!?。！？]/g)];
      const end = endMatches.length ? at + marker.length + endMatches[0].index + 1 : Math.min(text.length, at + marker.length + 150);
      return text.slice(start, end).trim();
    }
    function saveWrongAnswers(records) {
      const old = readNotebook();
      const now = new Date().toISOString();
      records.filter(item => !item.ok).forEach(item => {
        const key = `${item.questionKey}:${item.blankId}`;
        const previous = old.find(entry => entry.key === key);
        const next = { ...item, key, wrongCount: (previous?.wrongCount || 0) + 1, updatedAt: now };
        const index = old.findIndex(entry => entry.key === key);
        if (index >= 0) old[index] = next; else old.unshift(next);
      });
      writeNotebook(old);
    }
    function getNotebookTarget(item) {
      const data = questionBank[item.questionKey] || {};
      const target = data.blanks?.[item.blankId] || {};
      return {
        needed: target.needed || item.needed || "",
        answer: target.answer || item.correct || "",
        rule: target.rule || item.selectedRule || "",
        explanation: target.path || item.explanation || "结合空格前后结构和上下文判断。",
        formula: data.clueFormulas?.[item.blankId] || item.formula || "结合本空需要的词性和上下文判断。",
        clue: data.blankClues?.[item.blankId] || ""
      };
    }
    function renderNotebook() {
      const list = document.getElementById("notebookList");
      const filter = document.getElementById("notebookFilter");
      if (!list || !filter) return;
      const all = readNotebook();
      const types = [...new Set(all.map(item => item.errorType))];
      const current = filter.value;
      filter.innerHTML = `<option value="all">全部错误（${all.length}）</option>` + types.map(type => `<option value="${escapeHtml(type)}">${escapeHtml(type)}</option>`).join("");
      filter.value = types.includes(current) ? current : "all";
      const visible = filter.value === "all" ? all : all.filter(item => item.errorType === filter.value);
      list.innerHTML = visible.length ? visible.map(item => {
        const target = getNotebookTarget(item);
        const sentence = getBlankSentence(item.questionKey, item.blankId) || item.sentence || target.clue || "结合上下文完成本空。";
        const sentenceHtml = escapeHtml(sentence).replace(`【空缺${escapeHtml(item.blankId)}】`, `<mark>【空缺${escapeHtml(item.blankId)}】</mark>`);
        const selectedWord = item.selectedWord || "未记录";
        const selectedRule = item.selectedRule ? notebookRuleLabel(item.selectedRule) : `标准规则：${notebookRuleLabel(target.rule)}`;
        const needed = target.needed ? labelFor(target.needed) : "未记录";
        const formula = target.formula;
        const explanation = target.explanation;
        const steps = `① 先判断：本空需要${needed}　② 再选词：${selectedWord === "未记录" ? "回想备选词" : selectedWord}　③ 最后变形：${selectedRule === "未记录" ? "根据句子结构决定" : selectedRule}`;
        return `<article class="notebook-item"><b>${escapeHtml(questionBank[item.questionKey] ? getArticleTitle(item.questionKey) : item.title)}</b><p>空缺 ${escapeHtml(item.blankId)} · 错误类型：${escapeHtml(item.errorType)} · 累计错误 ${item.wrongCount} 次</p><div class="review-sentence"><strong>题目原句：</strong>${sentenceHtml}</div><div class="review-steps">${escapeHtml(steps)}</div><p><strong>答案对照：</strong>你的填入 <strong>${escapeHtml(item.mine)}</strong>；标准答案 <strong>${escapeHtml(target.answer)}</strong></p><p><strong>解析要点：</strong>${escapeHtml(explanation)}</p><p class="clue-note"><strong>本空规则提示：</strong>${escapeHtml(formula)}</p><button class="mini-btn" type="button" data-review-question="${escapeHtml(item.questionKey)}" data-review-blank="${escapeHtml(item.blankId)}">再练一次</button></article>`;
      }).join("") : "<p class=\"clue-note\">暂无错题，完成练习并提交后会自动保存。</p>";
      updateNotebookCount();
    }
    function openNotebook() { renderNotebook(); document.getElementById("notebookModal").classList.add("show"); }

    const bank = document.getElementById("wordBank");
    const popover = document.getElementById("tagPopover");
    const bubble = document.getElementById("tagBubble");
    const posChoices = document.getElementById("posChoices");
    const convertBox = document.getElementById("convertBox");
    const convertChoices = document.getElementById("convertChoices");
    const posModal = document.getElementById("posModal");
    const transformModal = document.getElementById("transformModal");
    const toastEl = document.getElementById("toast");
    const tagFeedback = document.getElementById("tagFeedback");
    function resetStateForQuestion() {
      state.selectedWord = null;
      state.selectedBlank = null;
      state.activeNeed = null;
      state.tags = {};
      state.conversions = {};
      state.unknown = new Set();
      state.answers = {};
      state.corrected = new Set();
      state.tagStatus = {};
      closePopovers();
      closeInlinePosPanel();
      clearClues();
      document.getElementById("analysis").classList.remove("show");
      transformModal.classList.remove("show");
    }

    async function loadQuestion(key, options = {}) {
      closeWordChoiceReading(false);
      const data = questionBank[key];
      if (!data) { showToast("该篇目尚未添加。"); return; }
      currentQuestionKey = key;
      words = JSON.parse(JSON.stringify(data.words));
      wordKey = JSON.parse(JSON.stringify(data.wordKey));
      blanks = JSON.parse(JSON.stringify(data.blanks));
      blankClues = JSON.parse(JSON.stringify(data.blankClues));
      clueFormulas = JSON.parse(JSON.stringify(data.clueFormulas));
      document.getElementById("passage").innerHTML = data.passageHtml;
      document.getElementById("mobileArticleTitle").textContent = getArticleTitle(key);
      document.querySelector(".main-grid").scrollTop = 0;
      document.getElementById("articleSource").textContent = `来源：${data.source || "名校优质真题"}`;
      document.getElementById("articleInstruction").textContent = data.instruction || "从方框中选择恰当的词，并用其正确形式填空。每词限用一次。";
      resetStateForQuestion();
      renderWords();
      renderWordChoiceReadingStatus();
      document.querySelectorAll("[data-question]").forEach(btn => btn.classList.toggle("active", btn.dataset.question === key));
      if (!options.silent) showToast(`已切换文章：${data.source || key}`);
    }

    function labelFor(pos) {
      return (posList.find(item => item[0] === pos) || [pos, pos, pos])[2];
    }

    function showTagFeedback(kind, text) {
      tagFeedback.textContent = text;
      tagFeedback.className = `tag-feedback ${kind || ""}`;
    }

    function clearTagCloseTimer() {
      if (state.tagCloseTimer) {
        clearTimeout(state.tagCloseTimer);
        state.tagCloseTimer = null;
      }
    }

    function scheduleTagAutoClose() {
      clearTagCloseTimer();
      state.tagCloseTimer = setTimeout(() => {
        closePopovers();
      }, 2000);
    }

    function validateCurrentTag() {
      const wordText = state.selectedWord;
      if (!wordText) return;
      const key = wordKey[wordText];
      const chosen = state.tags[wordText];
      if (!chosen) {
        clearTagCloseTimer();
        state.tagStatus[wordText] = "";
        showTagFeedback("", "先选择这个词的基础词性。");
        renderWords();
        return;
      }
      if (!(key.baseTags || [key.tag]).includes(chosen)) {
        clearTagCloseTimer();
        state.tagStatus[wordText] = "bad";
        showTagFeedback("bad", `基础词性不对：${wordText} 的基础词性应为 ${labelFor(key.tag)}，请重新选择。`);
        renderWords();
        return;
      }
      const chosenConversions = [...(state.conversions[wordText] || [])].sort();
      const targetConversions = [...new Set([key.tag, ...key.conversions])].filter(pos => pos !== chosen).sort();
      const missing = targetConversions.filter(item => !chosenConversions.includes(item));
      const extra = chosenConversions.filter(item => !targetConversions.includes(item));
      if (missing.length || extra.length) {
        clearTagCloseTimer();
        state.tagStatus[wordText] = "bad";
        const parts = [];
        if (missing.length) parts.push(`还可预判转换为 ${missing.map(labelFor).join(" / ")}`);
        if (extra.length) parts.push(`${extra.map(labelFor).join(" / ")} 不是本词常用预判转换`);
        showTagFeedback("bad", `${wordText} 基础词性正确，但转换预判需调整：${parts.join("；")}。`);
        renderWords();
        return;
      }
      state.tagStatus[wordText] = "ok";
      showTagFeedback("ok", `${wordText} 标注正确：${[chosen, ...targetConversions].map(labelFor).join(" / ")}。`);
      renderWords();
      scheduleTagAutoClose();
    }

    function renderWords() {
      bank.innerHTML = "";
      words.forEach(word => {
        const basic = state.tags[word.text];
        const conversions = state.conversions[word.text] || [];
        const allTags = [basic, ...conversions].filter(Boolean);
        const canMatch = state.activeNeed && allTags.includes(state.activeNeed);
        const isUsed = Object.values(state.answers).some(ans => ans.word === word.text);
        const shouldDim = state.activeNeed && !canMatch;
        const isUntagged = !allTags.length;
        const el = document.createElement("button");
        const wasCorrected = state.corrected.has(word.text);
        const tagStatus = state.tagStatus[word.text];
        el.type = "button";
        el.className = "word" + (isUntagged && !state.activeNeed ? " untagged" : "") + (canMatch ? " match" : "") + (canMatch && !isUsed ? " available" : "") + (isUsed ? " used" : "") + (shouldDim ? " dim" : "") + (state.unknown.has(word.text) ? " unknown" : "") + (wasCorrected && !state.activeNeed ? " corrected" : "") + (tagStatus === "ok" && !state.activeNeed ? " tag-ok" : "") + (tagStatus === "bad" && !state.activeNeed ? " tag-bad" : "");
        el.dataset.word = word.text;
        el.innerHTML = `
          <span class="term">${word.text}</span>
          <span class="tags">${allTags.length ? allTags.map(t => `<span class="tag">${labelFor(t)}</span>`).join("") : "<span class='tag pending'>未标记</span>"}</span>
          <span class="unknown-btn" data-unknown="${word.text}" title="疑难词标记">?</span>
        `;
        bank.appendChild(el);
      });
      updateProgress();
    }

    function renderPosChoices() {
      posChoices.innerHTML = posList.map(([key, zh, abbr]) => `<button class="choice" data-pos="${key}" type="button">${zh}<br>${abbr}</button>`).join("");
      const selectedKey = wordKey[state.selectedWord];
      const configuredConversions = selectedKey ? [...new Set([selectedKey.tag, ...selectedKey.conversions])] : [];
      convertChoices.innerHTML = posList
        .filter(([key]) => configuredConversions.includes(key) && key !== state.tags[state.selectedWord])
        .map(([key, zh, abbr]) => `<label class="check-choice"><input type="checkbox" value="${key}">${zh} ${abbr}</label>`)
        .join("");
      document.getElementById("blankPosChoices").innerHTML = posList.map(([key, zh, abbr]) => `<button class="choice" data-blank-pos="${key}" type="button">${zh}<br>${abbr}</button>`).join("");
    }

    function openTagPopover(wordText, anchor) {
      clearTagCloseTimer();
      state.selectedWord = wordText;
      document.getElementById("tagTitle").textContent = `标记 ${wordText} 的词性`;
      posChoices.querySelectorAll(".choice").forEach(btn => btn.classList.toggle("selected", btn.dataset.pos === state.tags[wordText]));
      const showConvert = Boolean(wordKey[wordText]?.conversions.length);
      convertBox.classList.toggle("show", showConvert);
      convertChoices.querySelectorAll("input").forEach(input => {
        input.checked = (state.conversions[wordText] || []).includes(input.value);
      });
      validateCurrentTag();
      const rect = anchor.getBoundingClientRect();
      popover.classList.add("show");
      const bubbleWidth = Math.min(420, window.innerWidth - 24);
      const bubbleHeight = bubble.offsetHeight || 320;
      const left = Math.min(Math.max(12, rect.left), window.innerWidth - bubbleWidth - 12);
      const top = Math.min(Math.max(12, rect.bottom + 8), window.innerHeight - bubbleHeight - 12);
      bubble.style.left = left + "px";
      bubble.style.top = top + "px";
    }

    function keepBubbleInView() {
      const rect = bubble.getBoundingClientRect();
      const nextLeft = Math.min(Math.max(12, rect.left), window.innerWidth - rect.width - 12);
      const nextTop = Math.min(Math.max(12, rect.top), window.innerHeight - rect.height - 12);
      bubble.style.left = Math.max(12, nextLeft) + "px";
      bubble.style.top = Math.max(12, nextTop) + "px";
    }

    function closePopovers() {
      clearTagCloseTimer();
      popover.classList.remove("show");
      state.draggingTag = null;
      state.selectedWord = null;
    }

    function highlightClues(blankId) {
      document.querySelectorAll(".clue").forEach(item => {
        item.classList.toggle("active", (item.dataset.clueFor || "").split(/\s+/).includes(String(blankId)));
      });
      document.getElementById("blankClueText").textContent = blankClues[blankId] || "先看空格前后的关键词。";
    }

    function clearClues() {
      document.querySelectorAll(".clue").forEach(item => item.classList.remove("active"));
    }

    function fitThinkingPanel() {
      const panel = document.getElementById('inlinePosPanel');
      if (!panel || matchMedia('(max-width: 760px)').matches) return;
      panel.style.maxHeight = (window.innerHeight - 24) + 'px';
      panel.style.overflowY = 'auto';
      const rect = panel.getBoundingClientRect();
      if (rect.bottom > window.innerHeight - 12) panel.style.top = Math.max(12, window.innerHeight - rect.height - 12) + 'px';
    }

    function closeInlinePosPanel() {
      const panel = document.getElementById("inlinePosPanel");
      if (panel) panel.remove();
      document.body.classList.remove("mobile-pos-open");
    }

    function openBlankModal(blankId, anchor) {
      state.selectedBlank = blankId;
      highlightClues(blankId);
      closeInlinePosPanel();
      state.activeNeed = null;
      transformModal.classList.remove("show");
      const mobile = matchMedia("(max-width: 760px)").matches;
      const wrap = mobile ? document.querySelector(".toolbar") : anchor.closest(".blank-wrap");
      const panel = document.createElement("div");
      panel.className = "inline-pos-panel";
      panel.id = "inlinePosPanel";
      const thinkingHints = window.WordChoiceThinkingHints(blanks[blankId]);
      panel.innerHTML = `
        <p class="inline-pos-title">空缺 ${blankId}：这里缺什么词性？</p>
        <button class="mobile-pos-close" data-close-inline-pos type="button" aria-label="关闭词性判断">×</button>
        <div class="inline-pos-grid">
          ${posList.map(([key, zh, abbr]) => `<button class="choice" data-inline-blank-pos="${key}" type="button">${zh}<br>${abbr}</button>`).join("")}
        </div>
        <button class="formula-toggle" data-show-formula="${blankId}" type="button" aria-expanded="false">查看思考提示</button>
        <div class="formula-box" id="formulaBox">
          <p class="thinking-hint">${escapeHtml(thinkingHints[0])}</p>
        </div>
      `;
      wrap.appendChild(panel);
      if (mobile) {
        document.body.appendChild(panel);
        Object.assign(panel.style, { position: 'fixed', left: '12px', right: '12px', top: 'auto', bottom: '12px', width: 'auto', transform: 'none', zIndex: '200', maxHeight: Math.min(460, window.innerHeight * .55) + 'px', overflowY: 'auto', overscrollBehavior: 'contain', touchAction: 'pan-y' });
        document.querySelectorAll(".blank").forEach(btn => btn.classList.toggle("active", btn === anchor));
        window.syncMobileTrainingUI?.();
        anchor.scrollIntoView({ behavior: "instant", block: "start" });
        renderWords();
        return;
      }
      const anchorRect = anchor.getBoundingClientRect();
      const panelRect = panel.getBoundingClientRect();
      let left = anchorRect.left;
      let top = anchorRect.bottom + 8;
      if (left + panelRect.width > window.innerWidth - 8) left = window.innerWidth - panelRect.width - 8;
      if (top + panelRect.height > window.innerHeight - 8) top = anchorRect.top - panelRect.height - 8;
      if (top < 8) top = 8;
      panel.style.position = "fixed";
      panel.style.left = Math.max(8, left) + "px";
      panel.style.right = "auto";
      panel.style.top = top + "px";
      panel.style.transform = "none";
      document.querySelectorAll(".blank").forEach(btn => btn.classList.toggle("active", btn.dataset.blank === String(blankId)));
    }

    function showToast(text) {
      toastEl.textContent = text;
      toastEl.classList.add("show");
      clearTimeout(showToast.timer);
      showToast.timer = setTimeout(() => toastEl.classList.remove("show"), 2200);
    }

    function setNeed(pos) {
      state.activeNeed = pos;
      posModal.classList.remove("show");
      closeInlinePosPanel();
      renderWords();
      if (matchMedia("(max-width:760px)").matches) document.querySelector('#passage [data-blank="' + state.selectedBlank + '"]')?.scrollIntoView({behavior:"instant",block:"start"});
      showToast(`已锁定空缺 ${state.selectedBlank}：需要 ${labelFor(pos)}。可用词已高亮。`);
    }

    function applyStandardTags(options = {}) {
      state.corrected = new Set();
      words.forEach(word => {
        const key = wordKey[word.text];
        state.tags[word.text] = key.tag;
        state.conversions[word.text] = [...key.conversions];
        state.corrected.add(word.text);
        state.tagStatus[word.text] = "ok";
      });
      closePopovers();
      renderWords();
      if (!options.silent) showToast("已显示标准词性标签。");
    }

    function autoCorrectTags() {
      applyStandardTags();
    }

    function chooseWord(wordText) {
      if (!state.selectedBlank || !state.activeNeed) {
        showToast("先点击文章空缺，并判断这里缺什么词性。");
        return;
      }
      const tags = [state.tags[wordText], ...(state.conversions[wordText] || [])].filter(Boolean);
      if (!tags.includes(state.activeNeed)) {
        showToast("这个词没有被标记为当前空缺需要的词性。");
        return;
      }
      Object.entries(state.answers).forEach(([id, ans]) => {
        if (id !== String(state.selectedBlank) && ans.word === wordText) {
          delete state.answers[id];
          const oldBlank = document.querySelector(`[data-blank="${id}"]`);
          if (oldBlank) {
            oldBlank.textContent = `空缺 ${id}`;
            oldBlank.className = "blank";
          }
        }
      });
      state.answers[state.selectedBlank] = {
        word: wordText,
        need: state.activeNeed,
        basePos: state.tags[wordText] || state.activeNeed,
        rule: null,
        shown: wordText
      };
      const blank = document.querySelector(`[data-blank="${state.selectedBlank}"]`);
      blank.textContent = wordText;
      blank.classList.add("filled", "fly-in");
      blank.classList.remove("later", "wrong");
      renderWords();
      openTransform(wordText, state.activeNeed, state.tags[wordText] || state.activeNeed);
    }

    function rulesFor(pos, wordText, basePos = pos) {
      const word = words.find(item => item.text === wordText);
      const forms = word?.forms || {};
      const options = [];
      const seen = new Set();
      const has = key => Boolean(forms[key]);
      const value = key => forms[key];
      const add = (key, label, output, available = true) => {
        if (available && output && !seen.has(`${key}:${output}`)) {
          seen.add(`${key}:${output}`);
          options.push([key, label, output]);
        }
      };
      const finish = () => {
        (word?.extraRules || []).filter(item => item.pos === pos).forEach(item => add(item.rule, item.label, item.output));
        const outputs = new Set(options.map(item => item[2]));
        const addFamily = (key, label, output) => {
          if (output && !outputs.has(output)) {
            add(key, label, output, true);
            outputs.add(output);
          }
        };
        const family = [
          ["verb", "动词原形", value("verb")], ["third", "第三人称单数", value("third")],
          ["past", "过去式", value("past")], ["ing", "现在分词/动名词", value("ing")],
          ["pp", "过去分词", value("pp")], ["noun", "变名词", value("noun")],
          ["nounPlural", "变名词复数", value("nounPlural")], ["adj", "变形容词", value("adj")],
          ["adv", "变副词", value("adv")], ["compare", "比较级", value("compare")],
          ["super", "最高级", value("super")], ["opposite", "变反义词", value("opposite")]
        ];
        if (options.length < 3) family.forEach(([key, label, output]) => addFamily(key, label, output));
        if (options.length < 3 && pos === "num" && has("num")) {
          addFamily("plural", "单位词复数", value("nounPlural") || getForm(wordText, "nounPlural"));
        }
        if (options.length < 3 && basePos === "adj" && pos === "adj" && !has("adv")) {
          const adj = value("adj");
          const derived = adj && (adj.endsWith("y") ? `${adj.slice(0, -1)}ily` : adj.endsWith("le") ? `${adj.slice(0, -1)}y` : `${adj}ly`);
          addFamily("toAdv", "变副词", derived);
        }
        if (options.length < 3 && basePos === "adv" && pos === "adv" && has("adj")) {
          addFamily("toAdj", "变形容词", value("adj"));
        }
        return options;
      };
      const sentence = key => value("sentence") || (value(key) ? value(key).replace(/^./, char => char.toUpperCase()) : "");

      if (pos === "noun") {
        if (basePos === "noun") {
          add("keep", "保持原形", value("noun"), has("noun"));
          add("plural", "变复数 (+s/es)", value("nounPlural"), has("nounPlural") && value("nounPlural") !== value("noun"));
          add("possessive", "变所有格 ('s)", value("noun") + "'s", has("noun") && value("noun") !== value("nounPlural"));
          add("pluralPossessive", "变复数所有格 (s')", value("nounPlural") + "'", has("nounPlural"));
        } else {
          add("toNoun", "变名词", value("noun"), has("noun"));
          add("toNounPlural", "变名词复数", value("nounPlural"), has("nounPlural"));
        }
        add("sentence", "句首大写", sentence("noun"), has("noun") || has("sentence"));
        add("toAdj", "变形容词", wordText === "pride" ? "proud" : value("adj"), has("adj"));
        return finish();
      }
      if (pos === "verb") {
        if (has("verb")) {
          add("base", "原形", value("verb"), has("verb"));
          add("third", "第三人称单数", value("third") || getForm(wordText, "third"), has("third") || has("verb"));
          add("past", "过去式", value("past") || getForm(wordText, "past"), has("past") || has("verb"));
          add("ing", "现在分词/动名词", value("ing") || getForm(wordText, "ing"), has("ing") || has("verb"));
          add("pp", "过去分词", value("pp") || getForm(wordText, "pp"), has("pp") || has("verb"));
          add("presentPerfect", "现在完成时（have/has + done）", value("perfect") ? value("perfect") : (has("pp") ? `has ${value("pp")}` : ""), has("perfect") || has("pp"));
          add("future", "一般将来时（will + 动词原形）", value("future"), has("future"));
          add("to", "不定式（to + 动词原形）", `to ${value("verb")}`, has("verb"));
        }
        add("toAdj", "变形容词", value("adj"), has("adj"));
        add("toNoun", "变名词", value("noun"), has("noun"));
        add("toNounPlural", "变名词复数", value("nounPlural"), has("nounPlural"));
        return finish();
      }
      if (pos === "adj" || pos === "adv") {
        if (basePos === pos) add("origin", "保持原级", value(pos), has(pos));
        if (pos === "adj" && basePos !== "adj") add("toAdj", "变形容词", value("adj"), has("adj"));
        if (pos === "adv" && basePos === "adj") add("toAdv", "变副词", value("adv"), has("adv"));
        if (basePos === pos) {
          add("toAdv", "变副词", value("adv"), pos === "adj" && has("adv"));
          add("compare", "比较级", value("compare"), has("compare"));
          add("super", "最高级", value("super"), has("super"));
        }
        add("sentence", "句首大写", sentence(pos), has(pos) || has("sentence"));
        add("toNoun", "变名词", value("noun"), has("noun"));
        add("opposite", "变反义词", value("opposite"), has("opposite"));
        return finish();
      }
      if (pos === "pron") {
        if (word?.pronounType === "indefinite") {
          add("toPron", "转为不定代词（泛指其他人）", value("pron"), has("pron"));
          add("compare", "不定代词比较形式", value("compare"), has("compare"));
          return finish();
        }
        add("subj", "主格", value("pron"), has("pron"));
        add("obj", "宾格", value("obj"), has("obj"));
        add("possAdj", "形容词性物主代词", value("possAdj"), has("possAdj"));
        add("possNoun", "名词性物主代词", value("possNoun"), has("possNoun"));
        add("reflexive", "反身代词", value("reflexive"), has("reflexive"));
        add("sentence", "句首大写", sentence("pron"), has("pron") || has("sentence"));
        return finish();
      }
      if (pos === "num") {
        add("cardinal", "基数词", value("num"), has("num"));
        add("ordinal", "序数词", value("ordinal"), has("ordinal"));
        add("times", "次数词", value("times"), has("times"));
        add("plural", "单位词复数", value("nounPlural"), has("nounPlural"));
        return finish();
      }
      if (pos === "prep" && basePos !== "prep" && has("prep")) {
        add("toPrep", "转为介词（包括）", value("prep"));
        return finish();
      }
      add("safe", "保持原形", value(pos) || wordText, true);
      add("sentence", "句首大写", value("sentence") || (value(pos) || wordText).replace(/^./, char => char.toUpperCase()), Boolean(value(pos) || has("sentence") || wordText));
      return finish();
    }

    function getForm(wordText, key) {
      const word = words.find(item => item.text === wordText);
      if (!word) return wordText;
      if (word.forms[key]) return word.forms[key];
      const baseVerb = word.forms.verb || wordText;
      const baseNoun = word.forms.noun || wordText;
      if (key === "third") return baseVerb.endsWith("s") ? baseVerb + "es" : baseVerb + "s";
      if (key === "past" || key === "pp") return baseVerb.endsWith("e") ? baseVerb + "d" : baseVerb + "ed";
      if (key === "ing") return baseVerb.endsWith("e") ? baseVerb.slice(0, -1) + "ing" : baseVerb + "ing";
      if (key === "nounPlural") return baseNoun.endsWith("s") ? baseNoun + "es" : baseNoun + "s";
      return wordText;
    }

    function openTransform(wordText, pos, basePos = pos) {
      document.getElementById("transformTitle").textContent = wordText + "：填写最终词形";
      document.getElementById("transformHint").textContent = "结合原句判断该怎样变化，再自己写出答案；如果无需变形，也要填写原词。";
      document.getElementById("wordFormInput").value = "";
      document.getElementById("wordFormInput").removeAttribute("aria-invalid");
      document.getElementById("wordFormError").textContent = "";
      transformModal.classList.add("show");
      updateProgress();
      document.querySelector(".toolbar").scrollTop = 0;
      document.getElementById("wordFormInput").focus({ preventScroll: true });
    }

    function confirmTypedWordForm() {
      const field = document.getElementById("wordFormInput");
      if (matchMedia("(max-width:760px)").matches) field.blur();
      const output = field.value.trim().replace(/\s+/g, " ").replace(/’/g, "'");
      if (!output) {
        document.getElementById("wordFormError").textContent = "请先填写最终答案。";
        field.setAttribute("aria-invalid", "true");
        field.focus();
        return false;
      }
      if (!state.selectedBlank || !state.answers[state.selectedBlank]) return false;
      applyRule("typed", output);
      return true;
    }

    function applyRule(rule, output) {
      const id = state.selectedBlank;
      if (!id || !state.answers[id]) return;
      state.answers[id].rule = rule;
      state.answers[id].shown = output;
      const blank = document.querySelector(`[data-blank="${id}"]`);
      blank.textContent = output;
      blank.classList.add("filled");
      transformModal.classList.remove("show");
      updateProgress();
      showToast(`空缺 ${id} 已填入：${output}`);
    }

    function updateProgress() {
      const done = Object.values(state.answers).filter(ans => ans.rule).length;
      document.getElementById("progressText").textContent = `${done} / ${Object.keys(blanks).length}`;
      document.getElementById("modeText").textContent = state.activeNeed ? `正在筛选：${labelFor(state.activeNeed)}` : "先手动标词性，错了会即时提示";
      renderWordChoiceReadingStatus();
      const ids = Object.keys(blanks);
      const index = ids.indexOf(String(state.selectedBlank));
      const step = document.getElementById("inlinePosPanel") ? "判断词性"
        : transformModal.classList.contains("show") ? "填写词形"
        : state.answers[state.selectedBlank]?.rule ? "已填入"
        : state.activeNeed ? "选词" : "点击原文空格";
      document.getElementById("mobileChainStatus").textContent =
        (index < 0 ? "" : "第 " + ids[index] + " 空 · ") + step + " · " + done + "/" + ids.length;
      document.getElementById("mobilePrevBlank").disabled = index <= 0;
      document.getElementById("mobileNextBlank").disabled = index >= ids.length - 1;
      window.syncMobileTrainingUI?.();
    }

    function isWordChoiceArticleComplete() {
      const ids = Object.keys(blanks || {});
      return ids.length > 0 && ids.every(id => state.answers[id] && state.answers[id].rule);
    }

    function renderWordChoiceReadingStatus() {
      const host = document.getElementById("readingStatus");
      if (!host) return;
      const total = Object.keys(blanks || {}).length;
      const finished = Object.values(state.answers || {}).filter(answer => answer && answer.rule).length;
      const done = wordChoiceDoneArticles[currentQuestionKey];
      const title = done && isWordChoiceArticleComplete() ? '本篇已完成，可以查看全文精读' : '无需重新作答，可直接检查全文翻译';
      const note = done && isWordChoiceArticleComplete()
        ? '集中复习逐句翻译、重点词汇和固定短语。'
        : '当前已完成 ' + finished + '/' + total + ' 题；系统会自动代回标准答案，不影响当前作答。';
      host.innerHTML = '<section class="reading-complete-banner"><span aria-hidden="true">📖</span><div><strong>' + title + '</strong><p>' + note + '</p></div><button type="button" class="btn reading-entry-btn" data-open-current-reading>直接查看全文翻译</button></section>';
      host.querySelector("[data-open-current-reading]")?.addEventListener("click", () => openCompletedWordChoiceReading(currentQuestionKey));
    }

    function saveWordChoiceCompletion(correct, total) {
      if (!isWordChoiceArticleComplete()) return;
      wordChoiceDoneArticles[currentQuestionKey] = {
        completedAt: new Date().toISOString(),
        right: correct,
        total,
        answers: JSON.parse(JSON.stringify(state.answers))
      };
      writeWordChoiceCompletions();
      renderLibrary();
    }

    async function openCompletedWordChoiceReading(key) {
      const article = questionBank[key];
      const record = wordChoiceDoneArticles[key] || { total: Object.keys(article?.blanks || {}).length, preview: true };
      if (!article || !window.WordChoiceReading) return;
      const needsRestore = key !== currentQuestionKey;
      if (needsRestore) {
        await loadQuestion(key, { silent: true });
        state.answers = record.answers && typeof record.answers === "object" ? JSON.parse(JSON.stringify(record.answers)) : {};
        Object.entries(state.answers).forEach(([id, answer]) => {
          const blank = document.querySelector(`[data-blank="${id}"]`);
          if (!blank || !answer?.shown) return;
          blank.textContent = answer.shown;
          blank.classList.add("filled");
        });
        renderWords();
        updateProgress();
      }
      currentQuestionKey = key;
      document.body.classList.add("training-active", "reading-mode");
      const screen = document.getElementById("wordChoiceReadingScreen");
      screen.hidden = false;
      screen.innerHTML = window.WordChoiceReading.render(article, record, getArticleTitle(key));
      window.WordChoiceReading.bind({
        article,
        onBack: () => closeWordChoiceReading(true),
        onLibrary: showLibrary
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function closeWordChoiceReading(returnToTraining = true) {
      document.body.classList.remove("reading-mode");
      const screen = document.getElementById("wordChoiceReadingScreen");
      if (screen) { screen.hidden = true; screen.innerHTML = ""; }
      if (returnToTraining) document.body.classList.add("training-active");
    }

    function submit() {
      if (!currentQuestionKey || !Object.keys(blanks).length) { showToast("尚未添加题目。"); return; }
      const box = document.getElementById("analysis");
      const total = Object.keys(blanks).length;
      let correct = 0;
      const records = Object.entries(blanks).map(([id, target]) => {
        const ans = state.answers[id];
        const blank = document.querySelector(`[data-blank="${id}"]`);
        const ok = matchesWordChoiceAnswer(target, ans);
        if (ok) correct += 1;
        blank.classList.toggle("wrong", !ok);
        const [errorType, explanation] = ok ? ["", ""] : classifyError(target, ans);
        return { questionKey: currentQuestionKey, title: getArticleTitle(currentQuestionKey), blankId: id, sentence: getBlankSentence(currentQuestionKey, id), selectedWord: ans?.word || "未选择", selectedRule: ans?.rule || "未选择", needed: target.needed, mine: ans?.shown || "未作答", correct: target.answer, errorType, explanation, formula: clueFormulas[id] || "结合上下文和句子结构判断。", ok, targetPath: target.path };
      });
      saveWrongAnswers(records);
      saveWordChoiceCompletion(correct, total);
      const wrongRecords = records.filter(item => !item.ok);
      const counts = wrongRecords.reduce((map, item) => { map[item.errorType] = (map[item.errorType] || 0) + 1; return map; }, {});
      const stats = Object.entries(counts).sort((a, b) => b[1] - a[1]);
      box.innerHTML = `<h2>模块四：反馈与解析系统</h2>
        <div class="feedback-summary">
          <div class="feedback-card"><small>本次正确率</small><strong>${total ? Math.round(correct / total * 100) : 0}%</strong><span>${correct} / ${total}</span></div>
          <div class="feedback-card"><small>答对空数</small><strong>${correct}</strong><span>继续保持</span></div>
          <div class="feedback-card"><small>主要错误</small><strong>${wrongRecords.length}</strong><span>${wrongRecords.length ? "已加入错题本" : "全部正确"}</span></div>
        </div>
        <h3>主要错误原因</h3>
        <div class="error-stats">${stats.length ? stats.map(([type, count]) => `<span class="error-stat">${escapeHtml(type)}：${count}</span>`).join("") : "<span class=\"error-stat\">暂无错误</span>"}</div>
        <p>逐空反馈如下；词性转换、时态、单复数等问题会单独标注。</p>` +
        records.map(item => `<div class="analysis-row ${item.ok ? "correct" : "wrong"}"><b>空缺 ${escapeHtml(item.blankId)}</b>${item.ok ? "<span class=\"error-reason\" style=\"background:#dff3e5;color:#23713b\">正确</span>" : `<span class="error-reason">${escapeHtml(item.errorType)}</span>`}<br>你的答案：${escapeHtml(item.mine)}<br>正确答案：<strong>${escapeHtml(item.correct)}</strong>${item.ok ? "" : `<br>${escapeHtml(item.explanation)}`}<br>正确路径：${escapeHtml(item.targetPath)}${item.ok ? "" : `<div class="row-actions"><button class="mini-btn" type="button" data-review-question="${escapeHtml(item.questionKey)}" data-review-blank="${escapeHtml(item.blankId)}">加入错题本并回看</button></div>`}</div>`).join("");
      const importNotes = questionBank[currentQuestionKey]?.reviewNotes || [];
      if (importNotes.length) box.insertAdjacentHTML('beforeend', '<div class="article-review-notes"><strong>本篇资料说明</strong><ul>' + importNotes.map(note => '<li>' + escapeHtml(note) + '</li>').join('') + '</ul></div>');
      box.classList.add("show");
      closeInlinePosPanel();
      transformModal.classList.remove("show");
      updateProgress();
      box.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function resetAll() {
      state.selectedWord = null;
      state.selectedBlank = null;
      state.activeNeed = null;
      state.tags = {};
      state.conversions = {};
      state.unknown = new Set();
      state.answers = {};
      state.corrected = new Set();
      state.tagStatus = {};
      document.querySelectorAll(".blank").forEach(btn => {
        btn.textContent = `空缺 ${btn.dataset.blank}`;
        btn.className = "blank";
      });
      closeInlinePosPanel();
      clearClues();
      transformModal.classList.remove("show");
      document.getElementById("analysis").classList.remove("show");
      renderWords();
      renderWordChoiceReadingStatus();
      showToast("训练已重置。");
    }

    bank.addEventListener("click", event => {
      const unknownBtn = event.target.closest("[data-unknown]");
      if (unknownBtn) {
        event.stopPropagation();
        const word = unknownBtn.dataset.unknown;
        state.unknown.has(word) ? state.unknown.delete(word) : state.unknown.add(word);
        renderWords();
        return;
      }
      const wordEl = event.target.closest(".word");
      if (!wordEl) return;
      const word = wordEl.dataset.word;
      if (state.activeNeed && state.selectedBlank) chooseWord(word);
      else openTagPopover(word, wordEl);
    });

    posChoices.addEventListener("click", event => {
      const btn = event.target.closest("[data-pos]");
      if (!btn || !state.selectedWord) return;
      state.tags[state.selectedWord] = btn.dataset.pos;
      state.conversions[state.selectedWord] = (state.conversions[state.selectedWord] || []).filter(item => item !== btn.dataset.pos);
      if (!wordKey[state.selectedWord]?.conversions.length && !transformable.has(btn.dataset.pos)) state.conversions[state.selectedWord] = [];
      convertBox.classList.toggle("show", Boolean(wordKey[state.selectedWord]?.conversions.length));
      renderPosChoices();
      posChoices.querySelectorAll(".choice").forEach(item => item.classList.toggle("selected", item.dataset.pos === btn.dataset.pos));
      validateCurrentTag();
      requestAnimationFrame(keepBubbleInView);
    });

    convertChoices.addEventListener("change", () => {
      if (!state.selectedWord) return;
      state.conversions[state.selectedWord] = [...convertChoices.querySelectorAll("input:checked")].map(input => input.value);
      validateCurrentTag();
    });

    bubble.addEventListener("pointerdown", event => {
      if (matchMedia("(max-width:760px)").matches || event.target.closest("button, input, label, .close-pop")) return;
      clearTagCloseTimer();
      const rect = bubble.getBoundingClientRect();
      state.draggingTag = {
        pointerId: event.pointerId,
        offsetX: event.clientX - rect.left,
        offsetY: event.clientY - rect.top
      };
      bubble.setPointerCapture(event.pointerId);
    });

    bubble.addEventListener("pointermove", event => {
      const drag = state.draggingTag;
      if (!drag || drag.pointerId !== event.pointerId) return;
      const width = bubble.offsetWidth || 420;
      const height = bubble.offsetHeight || 320;
      const left = Math.min(Math.max(12, event.clientX - drag.offsetX), window.innerWidth - width - 12);
      const top = Math.min(Math.max(12, event.clientY - drag.offsetY), window.innerHeight - height - 12);
      bubble.style.left = left + "px";
      bubble.style.top = top + "px";
    });

    bubble.addEventListener("pointerup", event => {
      if (state.draggingTag && state.draggingTag.pointerId === event.pointerId) {
        state.draggingTag = null;
        bubble.releasePointerCapture(event.pointerId);
      }
    });

    bubble.addEventListener("pointercancel", event => {
      if (state.draggingTag && state.draggingTag.pointerId === event.pointerId) {
        state.draggingTag = null;
      }
    });

    document.addEventListener("click", event => {
      if (!event.target.closest("#passage, #inlinePosPanel")) return;
      const moreHint = event.target.closest('[data-more-thinking-hints]');
      if (moreHint) {
        const second = moreHint.parentElement.querySelector('[data-second-thinking-hint]');
        second.hidden = !second.hidden;
        moreHint.textContent = second.hidden ? '再给一点提示' : '收起补充提示';
        moreHint.setAttribute('aria-expanded', String(!second.hidden));
        fitThinkingPanel();
        if (!second.hidden) second.scrollIntoView({ block: 'nearest', behavior: 'instant' });
        return;
      }
      const formulaBtn = event.target.closest("[data-show-formula]");
      if (formulaBtn) {
        event.stopPropagation();
        const box = formulaBtn.parentElement.querySelector(".formula-box");
        box.classList.toggle("show");
        formulaBtn.textContent = box.classList.contains("show") ? "收起思考提示" : "查看思考提示";
        formulaBtn.setAttribute("aria-expanded", String(box.classList.contains("show")));
        fitThinkingPanel();
        return;
      }
      const inlinePos = event.target.closest("[data-inline-blank-pos]");
      if (inlinePos) {
        event.stopPropagation();
        setNeed(inlinePos.dataset.inlineBlankPos);
        return;
      }
      const blank = event.target.closest("[data-blank]");
      const later = event.target.closest("[data-later]");
      const hint = event.target.closest("[data-hint]");
      if (blank) openBlankModal(blank.dataset.blank, blank);
      if (later) {
        const btn = document.querySelector(`[data-blank="${later.dataset.later}"]`);
        btn.classList.toggle("later");
        showToast(`空缺 ${later.dataset.later} 已${btn.classList.contains("later") ? "暂缓" : "取消暂缓"}。`);
      }
      if (hint) showToast(hint.dataset.hint);
    });

    document.getElementById("blankPosChoices").addEventListener("click", event => {
      const btn = event.target.closest("[data-blank-pos]");
      if (btn) setNeed(btn.dataset.blankPos);
    });

    document.getElementById("wordFormEntry").addEventListener("submit", event => {
      event.preventDefault();
      confirmTypedWordForm();
    });
    document.getElementById("wordFormInput").addEventListener("input", event => {
      event.target.removeAttribute("aria-invalid");
      document.getElementById("wordFormError").textContent = "";
    });

    document.querySelectorAll("[data-close]").forEach(btn => {
      btn.addEventListener("click", () => { document.getElementById(btn.dataset.close).classList.remove("show"); if (btn.dataset.close === "transformModal") updateProgress(); else window.syncMobileTrainingUI?.(); });
    });

    popover.addEventListener("click", event => {
      if (event.target === popover) closePopovers();
    });
    document.getElementById("notebookBtn").addEventListener("click", openNotebook);
    document.getElementById("printCurrentArticleBtn").addEventListener("click", printCurrentWordChoiceArticle);
    document.getElementById("notebookFilter").addEventListener("change", renderNotebook);
    document.getElementById("clearNotebookBtn").addEventListener("click", () => {
      if (!readNotebook().length || !window.confirm("确定清空本设备上的全部错题吗？")) return;
      writeNotebook([]);
      renderNotebook();
      showToast("错题本已清空。");
    });
    document.addEventListener("click", async event => {
      const review = event.target.closest("[data-review-question]");
      if (!review) return;
      const key = review.dataset.reviewQuestion;
      const blankId = review.dataset.reviewBlank;
      document.getElementById("notebookModal").classList.remove("show");
      await loadQuestion(key, { silent: true });
      document.body.classList.add("training-active");
      const blank = document.querySelector(`[data-blank="${blankId}"]`);
      if (blank) {
        blank.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => openBlankModal(blankId, blank), 250);
      }
    });
    document.getElementById("clearFilterBtn").addEventListener("click", () => {
      state.activeNeed = null;
      state.selectedBlank = null;
      document.querySelectorAll(".blank").forEach(btn => btn.classList.remove("active"));
      closeInlinePosPanel();
      clearClues();
      renderWords();
    });
    document.getElementById("autoCorrectBtn").addEventListener("click", autoCorrectTags);
    document.getElementById("closeTagBtn").addEventListener("click", closePopovers);
    document.getElementById("submitBtn").addEventListener("click", submit);
    const mobileTrainingLayout = matchMedia("(max-width: 760px)");
    const trainingToolbar = document.querySelector(".toolbar");
    const ruleDialogHome = document.getElementById("notebookModal");
    function syncTrainingLayout() {
      if (mobileTrainingLayout.matches) document.body.append(transformModal);
      else ruleDialogHome.before(transformModal);

      if (document.getElementById("inlinePosPanel")) {
        document.querySelector("#passage .blank.active")?.click();
      }
    }
    mobileTrainingLayout.addEventListener("change", syncTrainingLayout);
    syncTrainingLayout();
    document.getElementById("mobileSubmitBtn").addEventListener("click", submit);
    document.getElementById("mobileLibraryBtn").addEventListener("click", showLibrary);
    document.getElementById("mobileNotebookBtn").addEventListener("click", openNotebook);
    function moveMobileBlank(offset) {
      const ids = Object.keys(blanks);
      const next = ids[ids.indexOf(String(state.selectedBlank)) + offset];
      if (next) document.getElementById("passage").querySelector('[data-blank="' + next + '"]')?.click();
    }
    document.getElementById("mobilePrevBlank").addEventListener("click", () => moveMobileBlank(-1));
    document.getElementById("mobileNextBlank").addEventListener("click", () => moveMobileBlank(1));
    document.getElementById("resetBtn").addEventListener("click", resetAll);
    document.querySelectorAll("[data-question]").forEach(btn => {
      btn.addEventListener("click", () => loadQuestion(btn.dataset.question));
    });
    document.getElementById("backToLibraryBtn")?.addEventListener("click", showLibrary);
    document.getElementById("openGuideBtn")?.addEventListener("click", () => document.getElementById("onboardingModal").classList.add("show"));
    document.getElementById("startGuideBtn")?.addEventListener("click", () => {
      try { localStorage.setItem(wcStorageKey(ONBOARDING_STORAGE_KEY), "true"); } catch (error) {}
      document.getElementById("onboardingModal").classList.remove("show");
      showToast("引导完成，请选择一篇文章开始训练。");
    });
    updateNotebookCount();

    renderPosChoices();
    renderLibrary();
    renderWords();
    const firstQuestionKey = Object.keys(questionBank)[0];
    if (firstQuestionKey) loadQuestion(firstQuestionKey, { silent: true }).catch(console.error);
