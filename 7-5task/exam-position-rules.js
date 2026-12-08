/* Position rules reviewed against the complete imported passages (244 exams).
 * Heading blanks are explicit: neither line breaks nor the word 小标题 in an
 * explanation prove that the blank itself is a heading.
 */
(function () {
  "use strict";
  const headingBlanks = {
    1:[3],2:[4],3:[5],8:[4],17:[1],19:[3],21:[4],25:[2],29:[3],30:[3],
    33:[4],34:[1],35:[5],37:[5],40:[5],43:[4],46:[3],47:[3],51:[2],54:[4],
    56:[4],69:[3],74:[5],76:[4],79:[2],81:[3],82:[3],83:[3],85:[3],91:[3,5],
    92:[5],93:[4],94:[4],102:[3],105:[5],107:[4],112:[5],115:[4],116:[4],
    117:[2,3,5],120:[3],122:[5],124:[4],125:[1,2,3,4,5],127:[4],129:[3],
    135:[5],137:[4],146:[3],149:[3],150:[5],151:[4],152:[4],153:[3],161:[3],
    162:[2],163:[4],168:[2],172:[4],175:[1],176:[4],179:[3],183:[4],186:[4],
    187:[2],197:[3],200:[4],203:[3],209:[4],213:[4],217:[4],223:[4],224:[4],
    226:[3],231:[4],235:[4]
  };
  // These titles and their explanation were combined into one imported string.
  // Split only the reviewed prefix; do not guess from imperative grammar.
  const inlineHeadings = {
    3:["◆ Learn to say thanks and sorry.","◆ Communicate with each other often.","◆ Share housework."],
    25:["Use proper equipment.","Follow traffic rules.","Stay focused (专注的)."],
    29:["Stop using plastic bags.","Say no to the straw (吸管).","Avoid plastic packaging (包装).","Recycle what you can."],
    33:["Find out your most valuable ability.","Know what makes you excited.","Get out of your comfort zone (舒适区)."],
    34:["Get out of the house.","Watch a comedy.","Smile."],
    46:["Stop using plastic bags.","Say no to the straw (吸管).","Avoid plastic packaging (包装).","Recycle what you can."],
    56:["Find out your most valuable ability.","Know what makes you excited.","Get out of your comfort zone (舒适区)."],
    83:["Set your goals.","Get creative.","Guard your time."],
    94:["Write it down.","Create a homework station.","Do it as early as possible.","Treat yourself."],
    150:["Join a sports team.","Set big but realistic (现实的) goals for yourself.","Be a good sport."],
    153:["Find a focus.","Create colorful contrasts (对比).","Try different angles."],
    157:["Look for the best person to give you advice.","Provide enough information clearly.","Be specific (具体的) when you ask questions."],
    162:["Do more exercise.","Keep our mind positive (乐观的) and active."],
    168:["Get to know your roommates.","Join clubs or organizations.","Talk to classmates.","Try out for a sport."],
    176:["◆ Stand up bravely.","◆ Try to deal with arguments between other kids.","◆ Make friends with lonely students."],
    179:["Make a homework plan.","Get to work.","Have a rest."],
    213:["Find out the cause of your shyness.","Place your attention on others.","Stop comparing yourself to others."],
    223:["Do best in school.","Draw your future.","Be proactive (积极主动)."],
    231:["Smile at others around you.","Help others.","Value your friendships with others."]
  };
  function isHeading(exam, number) { return (headingBlanks[exam.id] || []).includes(Number(number)); }
  function normalizePassage(exam) {
    const result = [];
    for (let paragraph of exam.passage) {
      paragraph = String(paragraph).trim();
      const title = (inlineHeadings[exam.id] || []).find(text => paragraph.startsWith(text));
      if (title && paragraph.length > title.length) {
        result.push(title);
        paragraph = paragraph.slice(title.length).trim();
      }
      const match = [...paragraph.matchAll(/\[\[(\d+)\]\]/g)].find(m => isHeading(exam, m[1]));
      if (match) {
        const before = paragraph.slice(0, match.index).trim();
        const suffix = paragraph.slice(match.index + match[0].length);
        const punctuation = suffix.match(/^[\s.。:：_”’"']*/)[0];
        const after = suffix.slice(punctuation.length).trim();
        if (/[\p{L}\p{N}]/u.test(before)) {
          result.push(before);
          result.push(match[0] + punctuation.trim());
        } else result.push(before + (before ? " " : "") + match[0] + punctuation.trim());
        if (after) result.push(after);
      } else result.push(paragraph);
    }
    return result;
  }
  window.SEVEN_CHOICE_POSITIONS = { isHeading, normalizePassage, headingBlanks, inlineHeadings };
})();
