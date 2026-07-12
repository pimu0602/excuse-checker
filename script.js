const excuseKeywords = [
  "忙しい",
  "時間がない",
  "疲れた",
  "眠い",
  "ネタがない",
  "自信がない",
  "難しい",
  "無理",
  "できない",
  "まだ早い",
  "準備不足",
  "ちゃんと",
  "完璧に",
  "あとで",
  "そのうち",
  "タイミングがない",
  "分からない",
  "怖い",
  "不安",
  "めんどくさい"
];

const actionKeywords = [
  "まずは",
  "やってみる",
  "やる",
  "試す",
  "確認する",
  "聞く",
  "書く",
  "投稿する",
  "調べる",
  "作る",
  "直す",
  "まとめる",
  "メモする",
  "連絡する",
  "相談する",
  "整理する"
];

const textarea = document.querySelector("#excuseText");
const checkButton = document.querySelector("#checkButton");
const resetButton = document.querySelector("#resetButton");
const message = document.querySelector("#message");
const excuseScore = document.querySelector("#excuseScore");
const actionScore = document.querySelector("#actionScore");
const diagnosisText = document.querySelector("#diagnosisText");
const totalCount = document.querySelector("#totalCount");
const factCount = document.querySelector("#factCount");
const excuseCount = document.querySelector("#excuseCount");
const actionCount = document.querySelector("#actionCount");
const resultCards = document.querySelector("#resultCards");

const labels = {
  fact: "事実",
  excuse: "言い訳",
  action: "次の行動"
};

function splitSentences(text) {
  return text
    .split(/[。.!！?？\n]+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

function includesAnyKeyword(sentence, keywords) {
  return keywords.some((keyword) => sentence.includes(keyword));
}

function classifySentence(sentence) {
  // 言い訳の語を含む文は言い訳を優先する。
  // 以前は行動語を優先していたため「今日は忙しくてできない」のような文が
  // 「次の行動」に誤分類されていた。
  if (includesAnyKeyword(sentence, excuseKeywords)) {
    return "excuse";
  }

  if (includesAnyKeyword(sentence, actionKeywords)) {
    return "action";
  }

  return "fact";
}

function getDiagnosis(excuseDensity, actionRate) {
  if (actionRate >= 50 && excuseDensity <= 30) {
    return "行動に落とし込めています。このまま進めましょう。";
  }

  if (excuseDensity >= 60) {
    return "言い訳が多めです。ひとつだけ次の行動に変えてみましょう。";
  }

  if (actionRate === 0 && excuseDensity > 0) {
    return "理由は見えています。まず一文だけ行動に変えましょう。";
  }

  if (excuseDensity < 30 && actionRate < 30) {
    return "状況整理はできています。次の一手を追加しましょう。";
  }

  return "現状と言い訳が混ざっています。小さな行動を増やしましょう。";
}

function setCounts(total, facts, excuses, actions) {
  totalCount.textContent = total;
  factCount.textContent = facts;
  excuseCount.textContent = excuses;
  actionCount.textContent = actions;
}

function setScores(excuseDensity, actionRate) {
  excuseScore.textContent = `${excuseDensity}%`;
  actionScore.textContent = `${actionRate}%`;
}

function createResultCard(item) {
  const card = document.createElement("article");
  card.className = `result-card ${item.type}`;

  const tag = document.createElement("span");
  tag.className = "tag";
  tag.textContent = labels[item.type];

  const text = document.createElement("p");
  text.textContent = item.text;

  card.append(tag, text);
  return card;
}

function renderResults(results) {
  resultCards.textContent = "";

  results.forEach((item) => {
    resultCards.appendChild(createResultCard(item));
  });
}

function showEmptyState() {
  resultCards.textContent = "";

  const emptyState = document.createElement("div");
  emptyState.className = "empty-state";
  emptyState.textContent = "分類結果はここに表示されます。";
  resultCards.appendChild(emptyState);
}

function resetResults() {
  message.textContent = "";
  setScores(0, 0);
  setCounts(0, 0, 0, 0);
  diagnosisText.textContent = "文章を入力すると診断結果が表示されます。";
  showEmptyState();
}

function showInputMessage() {
  resetResults();
  message.textContent = "文章を入力してください";
}

function checkText() {
  const input = textarea.value.trim();

  if (!input) {
    showInputMessage();
    return;
  }

  const sentences = splitSentences(input);

  if (sentences.length === 0) {
    showInputMessage();
    return;
  }

  message.textContent = "";

  const results = sentences.map((sentence) => ({
    text: sentence,
    type: classifySentence(sentence)
  }));

  const total = results.length;
  const facts = results.filter((item) => item.type === "fact").length;
  const excuses = results.filter((item) => item.type === "excuse").length;
  const actions = results.filter((item) => item.type === "action").length;
  const excuseDensity = Math.round((excuses / total) * 100);
  const actionRate = Math.round((actions / total) * 100);

  setScores(excuseDensity, actionRate);
  setCounts(total, facts, excuses, actions);
  diagnosisText.textContent = getDiagnosis(excuseDensity, actionRate);
  renderResults(results);
}

checkButton.addEventListener("click", checkText);

resetButton.addEventListener("click", () => {
  textarea.value = "";
  resetResults();
  textarea.focus();
});

textarea.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    checkText();
  }
});
