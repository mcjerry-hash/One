import { FormEvent, useMemo, useState } from "react";
import { ArrowRight, ChevronDown, CircleHelp, Moon, RotateCcw, Send, Sparkles, Stars, WandSparkles } from "lucide-react";

type Phase = "welcome" | "question" | "reading" | "followup";
type Category = "work" | "love" | "money" | "other";
type Card = { name: string; meaning: string; focus: string; accent: string; symbol: string; position: string };
type Reading = { label: string; prompt: string; cards: Card[]; conclusion: string; action: string; timeWindow: string; followupCard: Card };

const categoryLabels: Record<Category, string> = { work: "工作", love: "感情", money: "財運", other: "其他" };
const categoryPrompts: Record<Category, string> = {
  work: "我今年內有冇機會升職？",
  love: "我哋嘅關係仲有冇機會改善？",
  money: "我應唔應該接受呢個新機會？",
  other: "我而家最應該先處理邊件事？",
};

const readings: Record<Category, Reading> = {
  work: {
    label: "工作發展", prompt: "你今年內有冇機會升職？", cards: [
      { position: "過去", name: "The Star", meaning: "曾經見到希望，但機會未落實。", focus: "過去一段時間你其實已經累積到成績，只係公司未正式講清楚下一步。你一直等人主動確認。", accent: "#9db5ff", symbol: "✦" },
      { position: "現在", name: "Eight of Pentacles", meaning: "靠持續累積，換來實際回報。", focus: "你而家手上有籌碼，但要用成果同市場價值講，唔係淨係等人發現你做得多。", accent: "#e8b970", symbol: "◈" },
      { position: "未來", name: "Queen of Swords", meaning: "清楚講出條件，事情先會有答案。", focus: "未來四至八星期內，主動約一次正式傾談，直接問職級、時間表同加薪標準。", accent: "#d5a6ff", symbol: "♕" },
    ], conclusion: "你有機會喺今年內獲得更好嘅位置，但關鍵係你要先開口定出條件。", action: "整理三項可以量化的成果，約上司作一次正式傾談。", timeWindow: "未來四至八星期", followupCard: { position: "補充牌", name: "Page of Swords", meaning: "先問清楚消息，再決定下一步。", focus: "補牌提醒你：先問清楚評核標準同時間表，再決定要唔要等。", accent: "#a6d8e6", symbol: "✧" },
  },
  love: {
    label: "感情關係", prompt: "我哋嘅關係仲有冇機會改善？", cards: [
      { position: "過去", name: "Two of Cups", meaning: "曾經有真實互相靠近的時刻。", focus: "你哋過去唔係冇感情，而係曾經有一段相處係互相回應。問題係之後未有處理好失望同期待。", accent: "#ef9dbb", symbol: "♡" },
      { position: "現在", name: "The Moon", meaning: "有感覺，但資訊未講清楚。", focus: "而家最影響你哋的唔係冇心，而係有人怕講真話之後令關係更差。猜測越多，誤會越深。", accent: "#bba5ff", symbol: "☾" },
      { position: "未來", name: "The Lovers", meaning: "要面對選擇，關係先有新方向。", focus: "未來一個月內可以改善，但前提係雙方要講清楚想唔想繼續，以及願意改邊一件具體事情。", accent: "#f3c07e", symbol: "♢" },
    ], conclusion: "你哋仲有改善空間，但唔會靠等對方自己明白；要有一次坦白而具體的對話。", action: "約一個冇人打擾的時間，只講一件最想改善的事，唔好一次過翻舊帳。", timeWindow: "未來一個月", followupCard: { position: "補充牌", name: "Knight of Cups", meaning: "先用真心表達，再等對方回應。", focus: "補牌顯示，對方未必冇感覺，但佢需要聽到你真正在意的是關係本身，而唔係單純追問答案。", accent: "#f0a7c6", symbol: "♡" },
  },
  money: {
    label: "財運與選擇", prompt: "我應唔應該接受呢個新機會？", cards: [
      { position: "過去", name: "Four of Pentacles", meaning: "之前比較重視守住已有的安全感。", focus: "過去你對錢的決定偏向保守，因為你唔想承受一次失誤帶來的壓力。這個取向保護到你，但亦令你錯過部分流動性。", accent: "#e5c17e", symbol: "▣" },
      { position: "現在", name: "Six of Pentacles", meaning: "機會有來有往，條件要平衡。", focus: "而家個機會可以考慮，但你要先睇清楚投入、回報同最壞情況。唔好只聽對方講收益。", accent: "#a7d7b7", symbol: "✧" },
      { position: "未來", name: "Ace of Pentacles", meaning: "有實際開始的可能，但要由細做起。", focus: "未來兩至三個月有機會建立一個新收入來源，適合先用細額、短期、輸得起的方式試行。", accent: "#e5bc68", symbol: "◇" },
    ], conclusion: "呢個機會值得了解，但唔適合一次過押重注；先試小規模，睇到實際現金流先加碼。", action: "列出投入上限、回本時間同退出條件，三樣都清楚先決定。", timeWindow: "未來兩至三個月", followupCard: { position: "補充牌", name: "Justice", meaning: "所有條件都要寫清楚。", focus: "補牌提醒你，真正風險在合約、分成或責任未寫清楚。任何口頭承諾都要變成可以核對的條款。", accent: "#c9b8ef", symbol: "⚖" },
  },
  other: {
    label: "人生方向", prompt: "我而家最應該先處理邊件事？", cards: [
      { position: "過去", name: "The Hermit", meaning: "你已經獨自諗咗一段時間。", focus: "你唔係冇答案，而係太耐冇將答案講出口。過去你用獨處保護自己，亦因此拖慢咗行動。", accent: "#b9a6dd", symbol: "◐" },
      { position: "現在", name: "The Chariot", meaning: "需要集中力量，先行一個方向。", focus: "而家最重要唔係再比較十個選項，而係揀一個可以喺七日內開始的方向，先攞到真實回應。", accent: "#a5c9ec", symbol: "✦" },
      { position: "未來", name: "The Sun", meaning: "行動後會得到更清楚的回饋。", focus: "未來四星期，只要你肯做一次公開或明確的選擇，事情會比目前容易判斷，唔需要再靠估。", accent: "#f2c66e", symbol: "☼" },
    ], conclusion: "你而家最需要的唔係更多提示，而係先完成一個細小但不可逆的行動。", action: "今日揀一件七日內做得到的事，寫低開始時間並通知一個相關的人。", timeWindow: "未來四星期", followupCard: { position: "補充牌", name: "The Magician", meaning: "手上已有足夠工具開始。", focus: "補牌顯示，你缺的不是資源，而是一個清楚的第一步。先用現有的能力試一次，唔好等完美時機。", accent: "#d6a3f0", symbol: "✧" },
  },
};

function inferCategory(text: string): Category {
  if (/愛情|感情|關係|曖昧|拍拖|伴侶|前度|復合|對方/.test(text)) return "love";
  if (/錢|財|收入|投資|生意|買|賣|機會|回報|欠/.test(text)) return "money";
  if (/工作|升職|加人工|上司|同事|轉工|職場|公司|事業/.test(text)) return "work";
  return "other";
}

function getFollowupReply(category: Category, followUp: string, reading: Reading) {
  const text = followUp.trim();
  if (/幾時|何時|時間|時機|幾耐|幾月|幾日/.test(text)) {
    return `關於「${text}」，補牌建議你把握${reading.timeWindow}。唔係叫你即刻衝，而係先完成一個可以得到明確回應的動作，再按結果調整。`;
  }
  if (/點|如何|應該|點樣|方法|做咩/.test(text)) {
    return `關於「${text}」，最有效的做法係：${reading.action} 補牌顯示，先做呢一步，你會得到比繼續估答案更有用的資訊。`;
  }
  if (/對方|佢|另一半|伴侶/.test(text) && category === "love") {
    return `關於對方，補牌顯示佢未必冇感覺，但未準備好單靠猜測去承擔關係。你要先講清楚自己的需要，再觀察佢有冇實際回應。`;
  }
  return `我用補牌再睇一次「${text}」：${reading.followupCard.focus} 所以今次唔建議你只等答案，先做一個可以驗證對方或現實反應的小行動。`;
}

const dialogue = [
  "我收到你個問題喇。先唔好急住搵答案，等我睇清楚件事點樣發展。",
  "三張牌會分別講過去、現在同未來。由左至右逐張揭，先睇清楚件事點樣走到今日。",
  "呢張牌講緊你而家最需要面對的核心。慢慢睇，唔使急住一次過解讀晒。",
];

export default function Home() {
  const [phase, setPhase] = useState<Phase>("welcome");
  const [question, setQuestion] = useState("");
  const [category, setCategory] = useState<Category>("work");
  const [revealed, setRevealed] = useState<number[]>([]);
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [followUp, setFollowUp] = useState("");
  const [followUpSent, setFollowUpSent] = useState(false);

  const reading = readings[category];
  const visibleDialogue = useMemo(() => {
    if (phase === "welcome") return "夜深喇。坐低先，等我同你睇一睇呢件事。";
    if (phase === "question") return "你想問邊一件事？揀一類，或者直接寫低問題，我會按內容幫你對應。";
    if (phase === "reading") return dialogue[Math.min(dialogueIndex, dialogue.length - 1)];
    if (followUpSent) return `我睇到你追問的重點喇。${reading.followupCard.focus}`;
    return `第一輪牌已經講咗${reading.label}的大方向。你可以繼續追問時間、對象或者下一步。`;
  }, [phase, dialogueIndex, followUpSent, reading]);

  const startQuestion = () => setPhase("question");
  const chooseCategory = (next: Category) => { setCategory(next); if (!question.trim()) setQuestion(categoryPrompts[next]); };
  const submitQuestion = (event?: FormEvent) => {
    event?.preventDefault();
    if (!question.trim()) return;
    const detected = inferCategory(question);
    if (detected !== "other" || category === "other") setCategory(detected);
    setPhase("reading");
    setDialogueIndex(1);
  };
  const revealCard = (index: number) => {
    if (revealed.includes(index)) return;
    setRevealed((prev) => [...prev, index]);
    setDialogueIndex(Math.min(2, revealed.length + 1));
  };
  const sendFollowup = (event?: FormEvent) => {
    event?.preventDefault();
    if (!followUp.trim()) return;
    setFollowUpSent(true);
  };
  const reset = () => { setPhase("welcome"); setQuestion(""); setCategory("work"); setRevealed([]); setDialogueIndex(0); setFollowUp(""); setFollowUpSent(false); };

  return (
    <main className="hall-shell">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <div className="starfield" aria-hidden="true">{Array.from({ length: 42 }).map((_, i) => <i key={i} style={{ "--i": i } as React.CSSProperties} />)}</div>
      <header className="topbar">
        <div className="brand"><span className="brand-mark"><Stars size={17} /></span><span>ASTRA HALL</span><small>虛擬占星館</small></div>
        <div className="top-actions"><span className="live-dot" /> <span>房間 07 · 只保留喺本次對話</span><button className="icon-button" onClick={reset} aria-label="重新開始"><RotateCcw size={16} /></button></div>
      </header>

      <section className="scene-grid">
        <div className="seer-column">
          <div className="portrait-frame"><div className="halo" /><div className="portrait-fallback" aria-hidden="true"><span>✦</span><strong>瑟芙拉</strong></div><img src="/manus-storage/public/async-images/OqXyN2H5ekzOD678fA4md2/image-1.webp" alt="神秘女性占卜師" onError={(event) => { event.currentTarget.style.display = "none"; }} /><div className="portrait-glow" /></div>
          <div className="seer-name"><span>THE SEER</span><strong>瑟芙拉</strong><em>「我睇到嘅，會直接同你講。」</em></div>
        </div>

        <div className="conversation-column">
          <div className="eyebrow"><Moon size={14} /> MIDNIGHT SESSION <span>·</span> 免費體驗</div>
          <div className="headline-wrap"><h1>歡迎入場，<br /><span>今晚想問咩？</span></h1><p>唔使交姓名，唔會留下紀錄。你只需要帶住一條真心想知道嘅問題入嚟。</p></div>
          <div className="speech-stack">
            <div className="speech-bubble seer-bubble"><span className="bubble-label">瑟芙拉 · 占卜師</span>{visibleDialogue}<b className="typing-cursor">▌</b></div>
            {phase !== "welcome" && question && <div className="speech-bubble user-bubble"><span className="bubble-label">你 · {categoryLabels[category]}</span>{question}</div>}
          </div>

          {phase === "welcome" && <button className="primary-cta" onClick={startQuestion}>坐低開始 <ArrowRight size={17} /></button>}
          {phase === "question" && <form className="question-box" onSubmit={submitQuestion}><label>先揀你想問的範疇</label><div className="category-pills">{(Object.keys(categoryLabels) as Category[]).map((item) => <button type="button" key={item} className={category === item ? "selected" : ""} onClick={() => chooseCategory(item)}>{categoryLabels[item]}</button>)}</div><label htmlFor="question">再寫低一件具體的事</label><textarea id="question" autoFocus value={question} onChange={(e) => setQuestion(e.target.value)} placeholder={categoryPrompts[category]} maxLength={120} /><div className="question-foot"><span>{question.length}/120 · 已選：{categoryLabels[category]}</span><button className="primary-cta compact" type="submit" disabled={!question.trim()}>交俾我睇 <ArrowRight size={16} /></button></div><div className="suggestions"><button type="button" onClick={() => { chooseCategory("work"); setQuestion(categoryPrompts.work); }}>工作 · 升職</button><button type="button" onClick={() => { chooseCategory("love"); setQuestion(categoryPrompts.love); }}>感情 · 關係</button><button type="button" onClick={() => { chooseCategory("money"); setQuestion(categoryPrompts.money); }}>財運 · 選擇</button></div></form>}
        </div>

        <aside className="crystal-column"><div className="crystal-ball"><div className="crystal-core" /><div className="crystal-shine" /></div><div className="candle candle-left"><span /></div><div className="candle candle-right"><span /></div><div className="table-rune">✦　✧　☾　✧　✦</div></aside>
      </section>

      {(phase === "reading" || phase === "followup") && <section className="reading-panel"><div className="reading-head"><div><span className="section-kicker"><WandSparkles size={14} /> {reading.label} · THE SPREAD</span><h2>三張牌：過去 · 現在 · 未來</h2></div><div className="progress-pill">{revealed.length}/3 已揭曉 <ChevronDown size={15} /></div></div><div className="cards-row">{reading.cards.map((card, index) => { const isRevealed = revealed.includes(index); return <button key={card.name} className={`tarot-card ${isRevealed ? "is-revealed" : ""}`} onClick={() => revealCard(index)} aria-label={isRevealed ? `${card.position}：${card.name}` : `揭開${card.position}牌`}><div className="card-inner"><div className="card-back"><span>✦</span><small>{card.position}<br />ASTRA HALL</small><span>☾</span></div><div className="card-front" style={{ "--accent": card.accent } as React.CSSProperties}><div className="card-position">{card.position}</div><div className="card-symbol">{card.symbol}</div><strong>{card.name}</strong><small>{card.meaning}</small></div></div><span className="card-index">0{index + 1}</span></button> })}</div>{revealed.length > 0 && <div className="interpretation-grid">{reading.cards.filter((_, i) => revealed.includes(i)).map((card) => <article className="interpretation" key={card.name}><span className="interpretation-number">{card.position}</span><div><h3>{card.name}</h3><p>{card.focus}</p></div></article>)}</div>}{revealed.length === 3 && <div className="reading-footer"><div><span className="section-kicker">瑟芙拉嘅結論 · {reading.timeWindow}</span><p>{reading.conclusion}<strong>{reading.action}</strong></p></div><button className="secondary-cta" onClick={() => setPhase("followup")}>我想再問一條 <CircleHelp size={16} /></button></div>}</section>}

      {phase === "followup" && <section className="followup-panel"><div className="followup-icon"><Sparkles size={20} /></div><div className="followup-copy"><span className="section-kicker">補充牌 · DEEP DIVE</span>{!followUpSent ? <><h2>問得再細啲，我會按呢一輪牌再抽一張</h2><p>可以問時間、對方想法，或者下一步點做。今次問題：{categoryLabels[category]}</p><form className="followup-input" onSubmit={sendFollowup}><input autoFocus value={followUp} onChange={(e) => setFollowUp(e.target.value)} placeholder="例如：幾時開口最好？" /><button type="submit" disabled={!followUp.trim()} aria-label="送出追問"><Send size={16} /></button></form></> : <div className="followup-result"><div className="supplement-card" style={{ "--accent": reading.followupCard.accent } as React.CSSProperties}><span>{reading.followupCard.position}</span><b>{reading.followupCard.symbol}</b><strong>{reading.followupCard.name}</strong></div><div><h2>「{followUp}」</h2><p>{getFollowupReply(category, followUp, reading)}</p><button className="text-button" onClick={() => { setFollowUp(""); setFollowUpSent(false); }}>再問一條 <ArrowRight size={14} /></button></div></div>}</div></section>}
      <footer><span>你嘅選擇只會留喺呢個畫面</span><span>Tarot 係一面鏡，最後決定權一直喺你手上。</span></footer>
    </main>
  );
}
