import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  POS_OPTIONS,
  PREPOSITIONS,
  vocabDataTarget1900,
  type HistoryRecord,
  type PartKey,
  type PosType,
  type QuizQuestion,
} from './data/vocabData';

const HISTORY_STORAGE_KEY = 'target1900_test_history';

type ViewMode = 'setup' | 'test' | 'result';

function shuffleArray<T>(array: T[]): T[] {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function extractPreposition(word: string): string | null {
  const parts = word.trim().split(/\s+/);
  const preps = parts.filter((p) => PREPOSITIONS.has(p.toLowerCase()));
  return preps.length > 0 ? preps[preps.length - 1] : null;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function loadHistory(): HistoryRecord[] {
  try {
    const data = localStorage.getItem(HISTORY_STORAGE_KEY);
    return data ? (JSON.parse(data) as HistoryRecord[]) : [];
  } catch {
    return [];
  }
}

function speakText(text: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = 0.9;
  window.speechSynthesis.speak(utterance);
}

function getPartBgClass(part: PartKey): string {
  if (part === '1') return 'bg-[#2563eb]';
  if (part === '2') return 'bg-[#059669]';
  if (part === '3') return 'bg-[#d97706]';
  return 'bg-[#4f46e5]';
}

function getPartLabel(part: PartKey): string {
  return part === 'all' ? '全範囲' : `Part ${part}`;
}

export default function App() {
  // View state
  const [view, setView] = useState<ViewMode>('setup');

  // History state
  const [history, setHistory] = useState<HistoryRecord[]>(() => loadHistory());
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(true);
  const [confirmClearHistory, setConfirmClearHistory] = useState<boolean>(false);

  // Setup state
  const [currentPart, setCurrentPart] = useState<PartKey>('all');
  const [countEiwa, setCountEiwa] = useState<number>(10);
  const [countFill, setCountFill] = useState<number>(10);
  const [countIdiomMeaning, setCountIdiomMeaning] = useState<number>(0);
  const [countPrepFill, setCountPrepFill] = useState<number>(0);
  const [selectedPOS, setSelectedPOS] = useState<PosType[]>([...POS_OPTIONS]);
  const [setupError, setSetupError] = useState<string>('');

  // Test state
  const [currentQuestions, setCurrentQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [wrongQuestions, setWrongQuestions] = useState<QuizQuestion[]>([]);
  const [isRetryTest, setIsRetryTest] = useState<boolean>(false);
  const [isAnswerChecked, setIsAnswerChecked] = useState<boolean>(false);
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [inputError, setInputError] = useState<string>('');
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showSelfAnswer, setShowSelfAnswer] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; text: string } | null>(null);
  const [autoAudioEnabled, setAutoAudioEnabled] = useState<boolean>(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  const currentQuestion = currentQuestions[currentIndex] ?? null;

  // Derived history stats
  const historyStats = useMemo(() => {
    if (history.length === 0) {
      return {
        totalTests: '0 回',
        avgAccuracy: '0%',
        totalQuestions: '0 問',
        p1Accuracy: '--%',
        p2Accuracy: '--%',
        p3Accuracy: '--%',
      };
    }

    let totalScore = 0;
    let totalQuestions = 0;
    let p1Score = 0;
    let p1Total = 0;
    let p2Score = 0;
    let p2Total = 0;
    let p3Score = 0;
    let p3Total = 0;

    for (const rec of history) {
      totalScore += rec.score;
      totalQuestions += rec.total;
      if (rec.partKey === '1') {
        p1Score += rec.score;
        p1Total += rec.total;
      } else if (rec.partKey === '2') {
        p2Score += rec.score;
        p2Total += rec.total;
      } else if (rec.partKey === '3') {
        p3Score += rec.score;
        p3Total += rec.total;
      }
    }

    const avgAcc = totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0;
    return {
      totalTests: `${history.length} 回`,
      avgAccuracy: `${avgAcc}%`,
      totalQuestions: `${totalQuestions} 問`,
      p1Accuracy: p1Total > 0 ? `${Math.round((p1Score / p1Total) * 100)}%` : '--%',
      p2Accuracy: p2Total > 0 ? `${Math.round((p2Score / p2Total) * 100)}%` : '--%',
      p3Accuracy: p3Total > 0 ? `${Math.round((p3Score / p3Total) * 100)}%` : '--%',
    };
  }, [history]);

  const totalCount =
    (Number.isFinite(countEiwa) ? countEiwa : 0) +
    (Number.isFinite(countFill) ? countFill : 0) +
    (Number.isFinite(countIdiomMeaning) ? countIdiomMeaning : 0) +
    (Number.isFinite(countPrepFill) ? countPrepFill : 0);

  const saveHistoryRecord = useCallback(
    (finalScore: number, total: number, percent: number, retry: boolean, part: PartKey) => {
      try {
        const now = new Date();
        const dateStr = `${now.getMonth() + 1}/${now.getDate()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const nextRecord: HistoryRecord = {
          date: dateStr,
          part: getPartLabel(part),
          partKey: part,
          score: finalScore,
          total,
          percent,
          isRetry: retry,
        };
        setHistory((prev) => {
          const updated = [nextRecord, ...prev].slice(0, 50);
          localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
          return updated;
        });
      } catch (e) {
        console.error('Failed to save history', e);
      }
    },
    []
  );

  const handleClearHistory = () => {
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    setHistory([]);
    setConfirmClearHistory(false);
  };

  const handleTogglePOS = (pos: PosType) => {
    setSetupError('');
    setSelectedPOS((prev) =>
      prev.includes(pos) ? prev.filter((item) => item !== pos) : [...prev, pos]
    );
  };

  const setPreset = (eiwa: number, fill: number, idiomMeaning: number, prepFill: number) => {
    setSetupError('');
    setCountEiwa(eiwa);
    setCountFill(fill);
    setCountIdiomMeaning(idiomMeaning);
    setCountPrepFill(prepFill);
  };

  const playCurrentQuestionAudio = useCallback(() => {
    if (!currentQuestion) return;
    if (currentQuestion.testType === 'fill') {
      const fillText = currentQuestion.sentence
        ? currentQuestion.sentence.replace('_____', currentQuestion.word)
        : currentQuestion.word;
      speakText(fillText);
    } else {
      speakText(currentQuestion.word);
    }
  }, [currentQuestion]);

  const resetQuestionUI = () => {
    setIsAnswerChecked(false);
    setUserAnswer('');
    setInputError('');
    setShowHint(false);
    setShowSelfAnswer(false);
    setFeedback(null);
  };

  const startTest = () => {
    setSetupError('');
    const dataset =
      currentPart === 'all'
        ? vocabDataTarget1900
        : vocabDataTarget1900.filter((item) => item.part === Number(currentPart));

    const filtered = dataset.filter((item) => selectedPOS.includes(item.pos));
    if (filtered.length === 0) {
      setSetupError(
        '選択された品詞に一致する単語が見つかりませんでした。品詞のチェックボックスを確認してください。'
      );
      return;
    }

    const reqEiwa = Math.max(0, countEiwa || 0);
    const reqFill = Math.max(0, countFill || 0);
    const reqIdiomMeaning = Math.max(0, countIdiomMeaning || 0);
    const reqPrepFill = Math.max(0, countPrepFill || 0);

    if (reqEiwa + reqFill + reqIdiomMeaning + reqPrepFill <= 0) {
      setSetupError('少なくとも1つの出題形式で1問以上を指定してください。');
      return;
    }

    const selectedEiwa: QuizQuestion[] = shuffleArray(filtered)
      .slice(0, Math.min(reqEiwa, filtered.length))
      .map((item) => ({
        ...item,
        testType: 'eiwa',
        badgeTitle: '英和問題',
        targetAnswer: item.meaning,
      }));

    const selectedFill: QuizQuestion[] = shuffleArray(filtered)
      .slice(0, Math.min(reqFill, filtered.length))
      .map((item) => ({
        ...item,
        testType: 'fill',
        badgeTitle: '適語補充（スペル入力）',
        targetAnswer: item.word,
      }));

    const selectedIdiomMeaning: QuizQuestion[] = shuffleArray(filtered)
      .slice(0, Math.min(reqIdiomMeaning, filtered.length))
      .map((item) => ({
        ...item,
        testType: 'idiom-meaning',
        badgeTitle: '意味問題',
        targetAnswer: item.meaning,
      }));

    const selectedPrepFill: QuizQuestion[] = shuffleArray(filtered)
      .slice(0, Math.min(reqPrepFill, filtered.length))
      .map((item) => {
        const prep = extractPreposition(item.word) || item.word.split(' ').pop() || item.word;
        return {
          ...item,
          testType: 'prep-fill',
          badgeTitle: '前置詞・穴埋め',
          targetAnswer: prep,
        };
      });

    const questions = shuffleArray([
      ...selectedEiwa,
      ...selectedFill,
      ...selectedIdiomMeaning,
      ...selectedPrepFill,
    ]);

    if (questions.length === 0) {
      setSetupError('テスト問題を生成できませんでした。条件を再確認してください。');
      return;
    }

    setIsRetryTest(false);
    setCurrentQuestions(questions);
    setCurrentIndex(0);
    setScore(0);
    setWrongQuestions([]);
    resetQuestionUI();
    setView('test');
  };

  const finishTest = useCallback(
    (finalScore: number, total: number, retry: boolean) => {
      const percent = total > 0 ? Math.round((finalScore / total) * 100) : 0;
      saveHistoryRecord(finalScore, total, percent, retry, currentPart);
      setView('result');
    },
    [currentPart, saveHistoryRecord]
  );

  const nextQuestion = useCallback(
    (overrideScore?: number) => {
      const nextIdx = currentIndex + 1;
      if (nextIdx < currentQuestions.length) {
        setCurrentIndex(nextIdx);
        resetQuestionUI();
      } else {
        const finalScore = overrideScore !== undefined ? overrideScore : score;
        finishTest(finalScore, currentQuestions.length, isRetryTest);
      }
    },
    [currentIndex, currentQuestions.length, finishTest, isRetryTest, score]
  );

  const checkAnswer = () => {
    if (isAnswerChecked || !currentQuestion) return;
    const trimmed = userAnswer.trim();
    if (!trimmed) {
      setInputError('回答を入力してください。');
      return;
    }
    setInputError('');
    setIsAnswerChecked(true);

    const isCorrect = trimmed.toLowerCase() === currentQuestion.targetAnswer.toLowerCase();
    if (isCorrect) {
      setScore((prev) => prev + 1);
      setFeedback({
        isCorrect: true,
        text: `⭕ 正解！ (正解: ${currentQuestion.targetAnswer})`,
      });
    } else {
      setWrongQuestions((prev) => [...prev, currentQuestion]);
      setFeedback({
        isCorrect: false,
        text: `❌ 不正解... (あなたの回答: ${trimmed} / 正解: ${currentQuestion.targetAnswer})`,
      });
    }
  };

  const recordSelfResult = (isCorrect: boolean) => {
    if (isAnswerChecked || !currentQuestion) return;
    setIsAnswerChecked(true);
    let updatedScore = score;
    if (isCorrect) {
      updatedScore = score + 1;
      setScore(updatedScore);
    } else {
      setWrongQuestions((prev) => [...prev, currentQuestion]);
    }
    nextQuestion(updatedScore);
  };

  const retryWrongQuestions = () => {
    if (wrongQuestions.length === 0) return;
    setIsRetryTest(true);
    setCurrentQuestions(shuffleArray(wrongQuestions));
    setCurrentIndex(0);
    setScore(0);
    setWrongQuestions([]);
    resetQuestionUI();
    setView('test');
  };

  const resetToSetup = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setView('setup');
  };

  // Focus input & auto-audio on fill / prep-fill question change
  useEffect(() => {
    if (view !== 'test' || !currentQuestion) return;
    if (currentQuestion.testType === 'fill' || currentQuestion.testType === 'prep-fill') {
      inputRef.current?.focus();
      if (autoAudioEnabled) {
        const timer = window.setTimeout(() => {
          playCurrentQuestionAudio();
        }, 200);
        return () => window.clearTimeout(timer);
      }
    }
  }, [view, currentIndex, currentQuestion, autoAudioEnabled, playCurrentQuestionAudio]);

  // Keyboard shortcuts during test
  useEffect(() => {
    if (view !== 'test') return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const isHintKey =
        event.key === 'F2' ||
        ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'h') ||
        (event.altKey && event.key.toLowerCase() === 'h') ||
        (event.ctrlKey && event.code === 'Space');

      if (isHintKey) {
        event.preventDefault();
        setShowHint((prev) => !prev);
        return;
      }

      const isAudioKey =
        event.key === 'F3' ||
        ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's');

      if (isAudioKey) {
        event.preventDefault();
        playCurrentQuestionAudio();
        return;
      }

      if (isAnswerChecked && event.key === 'Enter') {
        event.preventDefault();
        nextQuestion();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [view, isAnswerChecked, nextQuestion, playCurrentQuestionAudio]);

  // Compute current question text / translation / hint
  const questionDisplay = useMemo(() => {
    if (!currentQuestion) {
      return { text: 'Loading...', translation: null as string | null, inputLabel: '', hint: '' };
    }

    const target = currentQuestion.targetAnswer.trim();
    const firstChar = target.charAt(0);
    const hint =
      currentQuestion.testType === 'fill' || currentQuestion.testType === 'prep-fill'
        ? `💡 ヒント: 頭文字は「 ${firstChar.toUpperCase()} 」 （全 ${target.length} 文字: ${firstChar}${'*'.repeat(Math.max(0, target.length - 1))}）`
        : `💡 ヒント: 品詞は【${currentQuestion.pos}】です。（単語: ${currentQuestion.word}）`;

    if (currentQuestion.testType === 'eiwa' || currentQuestion.testType === 'idiom-meaning') {
      return {
        text: `${currentQuestion.word} (${currentQuestion.pos})`,
        translation: null,
        inputLabel: '',
        hint,
      };
    }

    if (currentQuestion.testType === 'fill') {
      return {
        text: currentQuestion.sentence,
        translation: `【和訳】 ${currentQuestion.translation}`,
        inputLabel: '空欄（_____）に入る英単語のスペルを入力:',
        hint,
      };
    }

    // prep-fill
    const regex = new RegExp(`\\b${escapeRegExp(currentQuestion.targetAnswer)}\\b`, 'i');
    const wordWithBlank = currentQuestion.word.replace(regex, '_____');
    const translation =
      currentQuestion.sentence && currentQuestion.translation
        ? `【例文】 ${currentQuestion.sentence.replace(regex, '_____')}\n【和訳】 ${currentQuestion.translation}`
        : null;

    return {
      text: `${wordWithBlank}  (意味: ${currentQuestion.meaning})`,
      translation,
      inputLabel: '空欄（_____）に入る前置詞・単語のスペルを入力:',
      hint,
    };
  }, [currentQuestion]);

  const progressPercent =
    currentQuestions.length > 0 ? (currentIndex / currentQuestions.length) * 100 : 0;

  const resultPercent =
    currentQuestions.length > 0 ? Math.round((score / currentQuestions.length) * 100) : 0;

  const scoreComment = useMemo(() => {
    if (resultPercent === 100) {
      return '🎉 素晴らしい！満点達成です！ターゲット1900マスターへ着実に前進しています。';
    }
    if (resultPercent >= 80) {
      return '高得点達成！素晴らしいです。間違えた単語をしっかり復習しましょう。';
    }
    if (resultPercent >= 60) {
      return 'もう少しで高得点！間違えた単語を復習機能で反復練習しましょう。';
    }
    return '繰り返し練習すれば必ず身につきます。誤答復習テストで再挑戦しましょう！';
  }, [resultPercent]);

  const partBgClass = getPartBgClass(currentPart);
  const partLabel = getPartLabel(currentPart);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a] py-6 px-4 flex justify-center items-start">
      <div className="w-full max-w-[840px] bg-white rounded-2xl shadow-[0_10px_25px_-5px_rgba(0,0,0,0.05),0_8px_10px_-6px_rgba(0,0,0,0.01)] p-8 flex flex-col gap-6">
        {/* HEADER */}
        <header className="border-b-2 border-[#e2e8f0] pb-4">
          <h1 className="text-[1.6rem] font-bold text-[#0f172a] flex items-center gap-[10px] flex-wrap leading-tight">
            <span>📚 ターゲット1900 単語テスト自動生成アプリ</span>
            <span className="text-[0.75rem] bg-[#4f46e5] text-white px-2 py-[2px] rounded-xl font-semibold">
              v1.0
            </span>
          </h1>
          <p className="text-[0.9rem] text-[#64748b] mt-1.5 leading-[1.4]">
            『英単語ターゲット1900（6訂版）』完全対応。出題セクション（Part 1 / Part 2 / Part 3 /
            全範囲）を選択し、出題形式・問題数をカスタマイズして即座にテストを作成できます。
          </p>
        </header>

        {/* DASHBOARD / HISTORY SECTION */}
        <section className="bg-white border border-[#e2e8f0] rounded-xl p-5">
          <div
            className="flex justify-between items-center cursor-pointer select-none"
            onClick={() => setIsHistoryOpen((prev) => !prev)}
          >
            <div className="text-[1.1rem] font-bold text-[#0f172a] flex items-center gap-2">
              📈 学習履歴・正答率ダッシュボード
            </div>
            <button
              type="button"
              className="px-3 py-1.5 text-[0.8rem] rounded-md border border-[#e2e8f0] bg-[#f8fafc] hover:bg-[#e2e8f0] cursor-pointer font-semibold text-[#475569] transition-colors"
            >
              {isHistoryOpen ? '閉じる ▲' : '開く ▼'}
            </button>
          </div>

          {isHistoryOpen && (
            <div className="mt-3.5">
              <div className="grid grid-cols-[repeat(auto-fit,minmax(115px,1fr))] gap-2.5 mb-3.5">
                <div className="bg-[#f8fafc] p-2.5 rounded-lg border border-[#e2e8f0] text-center">
                  <div className="text-[1.2rem] font-extrabold text-[#4f46e5]">
                    {historyStats.totalTests}
                  </div>
                  <div className="text-[0.72rem] text-[#64748b] mt-0.5">総テスト実施回数</div>
                </div>
                <div className="bg-[#f8fafc] p-2.5 rounded-lg border border-[#e2e8f0] text-center">
                  <div className="text-[1.2rem] font-extrabold text-[#4f46e5]">
                    {historyStats.avgAccuracy}
                  </div>
                  <div className="text-[0.72rem] text-[#64748b] mt-0.5">平均正答率</div>
                </div>
                <div className="bg-[#f8fafc] p-2.5 rounded-lg border border-[#e2e8f0] text-center">
                  <div className="text-[1.2rem] font-extrabold text-[#4f46e5]">
                    {historyStats.totalQuestions}
                  </div>
                  <div className="text-[0.72rem] text-[#64748b] mt-0.5">累計解答問題数</div>
                </div>
                <div className="bg-[#f8fafc] p-2.5 rounded-lg border border-[#e2e8f0] text-center">
                  <div className="text-[1.2rem] font-extrabold text-[#4f46e5]">
                    {historyStats.p1Accuracy}
                  </div>
                  <div className="text-[0.72rem] text-[#64748b] mt-0.5">Part 1 正答率</div>
                </div>
                <div className="bg-[#f8fafc] p-2.5 rounded-lg border border-[#e2e8f0] text-center">
                  <div className="text-[1.2rem] font-extrabold text-[#4f46e5]">
                    {historyStats.p2Accuracy}
                  </div>
                  <div className="text-[0.72rem] text-[#64748b] mt-0.5">Part 2 正答率</div>
                </div>
                <div className="bg-[#f8fafc] p-2.5 rounded-lg border border-[#e2e8f0] text-center">
                  <div className="text-[1.2rem] font-extrabold text-[#4f46e5]">
                    {historyStats.p3Accuracy}
                  </div>
                  <div className="text-[0.72rem] text-[#64748b] mt-0.5">Part 3 正答率</div>
                </div>
              </div>

              <div className="flex justify-between items-center mt-2 gap-2 flex-wrap">
                <span className="text-[0.85rem] font-bold text-[#64748b]">
                  📋 直近のテスト履歴（最大50件）
                </span>
                {confirmClearHistory ? (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[0.78rem] text-[#dc2626] font-semibold">
                      すべて削除しますか？
                    </span>
                    <button
                      type="button"
                      onClick={handleClearHistory}
                      className="px-2.5 py-1 text-[0.78rem] rounded-md bg-[#dc2626] text-white font-semibold cursor-pointer hover:opacity-90"
                    >
                      削除する
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearHistory(false)}
                      className="px-2.5 py-1 text-[0.78rem] rounded-md border border-[#e2e8f0] bg-[#f8fafc] text-[#475569] font-semibold cursor-pointer hover:bg-[#e2e8f0]"
                    >
                      キャンセル
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClearHistory(true)}
                    disabled={history.length === 0}
                    className="px-3 py-1.5 text-[0.8rem] rounded-md border border-[#e2e8f0] bg-[#f8fafc] hover:bg-[#e2e8f0] cursor-pointer font-semibold text-[#dc2626] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    🗑️ 履歴をクリア
                  </button>
                )}
              </div>

              <div className="max-h-[200px] overflow-y-auto mt-2">
                <table className="w-full border-collapse text-[0.85rem]">
                  <thead>
                    <tr>
                      <th className="py-2 px-2.5 text-left border-b border-[#e2e8f0] bg-[#f8fafc] font-bold text-[#64748b]">
                        日時
                      </th>
                      <th className="py-2 px-2.5 text-left border-b border-[#e2e8f0] bg-[#f8fafc] font-bold text-[#64748b]">
                        Part / 範囲
                      </th>
                      <th className="py-2 px-2.5 text-left border-b border-[#e2e8f0] bg-[#f8fafc] font-bold text-[#64748b]">
                        種別
                      </th>
                      <th className="py-2 px-2.5 text-left border-b border-[#e2e8f0] bg-[#f8fafc] font-bold text-[#64748b]">
                        スコア
                      </th>
                      <th className="py-2 px-2.5 text-left border-b border-[#e2e8f0] bg-[#f8fafc] font-bold text-[#64748b]">
                        正答率
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center p-4 text-[#64748b]">
                          まだ学習履歴がありません。テストを完了するとここに自動記録されます。
                        </td>
                      </tr>
                    ) : (
                      history.slice(0, 15).map((rec, idx) => {
                        const badgeColors =
                          rec.percent < 60
                            ? 'bg-[#fee2e2] text-[#b91c1c]'
                            : rec.percent < 80
                              ? 'bg-[#fef3c7] text-[#b45309]'
                              : 'bg-[#dcfce7] text-[#15803d]';
                        return (
                          <tr key={`${rec.date}-${idx}`}>
                            <td className="p-2 border-b border-[#e2e8f0]">{rec.date}</td>
                            <td className="p-2 border-b border-[#e2e8f0]">
                              <span className="text-[0.75rem] px-2.5 py-1 rounded-xl bg-[#e0e7ff] text-[#3730a3] font-bold">
                                {rec.part}
                              </span>
                            </td>
                            <td className="p-2 border-b border-[#e2e8f0]">
                              <span className="text-[0.75rem] text-[#64748b]">
                                {rec.isRetry ? '復習' : '通常'}
                              </span>
                            </td>
                            <td className="p-2 border-b border-[#e2e8f0]">
                              <b>{rec.score}</b> / {rec.total}
                            </td>
                            <td className="p-2 border-b border-[#e2e8f0]">
                              <span
                                className={`px-2 py-[2px] rounded-[10px] font-bold text-[0.8rem] ${badgeColors}`}
                              >
                                {rec.percent}%
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>

        {/* SETUP SECTION */}
        {view === 'setup' && (
          <section className="bg-white border border-[#e2e8f0] rounded-xl p-5">
            <div className="text-[1.1rem] font-bold mb-3.5 text-[#0f172a] flex items-center gap-2">
              🎓 出題範囲（Part）の選択
            </div>

            <div className="grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-2.5 mb-2">
              <button
                type="button"
                onClick={() => {
                  setCurrentPart('all');
                  setSetupError('');
                }}
                className={`py-3 px-2.5 border-2 rounded-[10px] font-bold cursor-pointer transition-all flex flex-col items-center gap-1 text-center ${
                  currentPart === 'all'
                    ? 'border-[#4f46e5] text-[#4f46e5] bg-[#e0e7ff]'
                    : 'border-[#e2e8f0] text-[#64748b] bg-white hover:border-[#cbd5e1]'
                }`}
              >
                <span>🌟 全範囲</span>
                <span className="text-[0.75rem] font-medium opacity-85">No.1〜1900 全単語</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCurrentPart('1');
                  setSetupError('');
                }}
                className={`py-3 px-2.5 border-2 rounded-[10px] font-bold cursor-pointer transition-all flex flex-col items-center gap-1 text-center ${
                  currentPart === '1'
                    ? 'border-[#2563eb] text-[#2563eb] bg-[#eff6ff]'
                    : 'border-[#e2e8f0] text-[#64748b] bg-white hover:border-[#cbd5e1]'
                }`}
              >
                <span>📘 Part 1</span>
                <span className="text-[0.75rem] font-medium opacity-85">
                  常に打つ基本 800 (1〜800)
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCurrentPart('2');
                  setSetupError('');
                }}
                className={`py-3 px-2.5 border-2 rounded-[10px] font-bold cursor-pointer transition-all flex flex-col items-center gap-1 text-center ${
                  currentPart === '2'
                    ? 'border-[#059669] text-[#059669] bg-[#ecfdf5]'
                    : 'border-[#e2e8f0] text-[#64748b] bg-white hover:border-[#cbd5e1]'
                }`}
              >
                <span>📗 Part 2</span>
                <span className="text-[0.75rem] font-medium opacity-85">
                  実力差がつく重要 700 (801〜1500)
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCurrentPart('3');
                  setSetupError('');
                }}
                className={`py-3 px-2.5 border-2 rounded-[10px] font-bold cursor-pointer transition-all flex flex-col items-center gap-1 text-center ${
                  currentPart === '3'
                    ? 'border-[#d97706] text-[#d97706] bg-[#fffbeb]'
                    : 'border-[#e2e8f0] text-[#64748b] bg-white hover:border-[#cbd5e1]'
                }`}
              >
                <span>📙 Part 3</span>
                <span className="text-[0.75rem] font-medium opacity-85">
                  差がつく難関 400 (1501〜1900)
                </span>
              </button>
            </div>

            <div className="text-[1.1rem] font-bold mt-[18px] mb-3.5 text-[#0f172a] flex items-center gap-2">
              🎯 出題形式と問題数の指定
            </div>

            <div className="flex gap-2 flex-wrap mb-3 items-center">
              <span className="text-[0.85rem] font-semibold">クイックプリセット:</span>
              <button
                type="button"
                onClick={() => setPreset(10, 10, 0, 0)}
                className="px-3 py-1.5 text-[0.8rem] rounded-md border border-[#e2e8f0] bg-[#f8fafc] hover:bg-[#e2e8f0] cursor-pointer font-semibold text-[#475569] transition-colors"
              >
                標準20問 (英和10 / 穴埋10)
              </button>
              <button
                type="button"
                onClick={() => setPreset(5, 5, 5, 5)}
                className="px-3 py-1.5 text-[0.8rem] rounded-md border border-[#e2e8f0] bg-[#f8fafc] hover:bg-[#e2e8f0] cursor-pointer font-semibold text-[#475569] transition-colors"
              >
                バランス20問 (各5問)
              </button>
              <button
                type="button"
                onClick={() => setPreset(0, 20, 0, 0)}
                className="px-3 py-1.5 text-[0.8rem] rounded-md border border-[#e2e8f0] bg-[#f8fafc] hover:bg-[#e2e8f0] cursor-pointer font-semibold text-[#475569] transition-colors"
              >
                穴埋め特化20問
              </button>
            </div>

            <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4 mt-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="count-eiwa" className="text-[0.88rem] font-semibold text-[#0f172a]">
                  1. 英和問題（単語/熟語 ➔ 日本語意味）
                </label>
                <input
                  id="count-eiwa"
                  type="number"
                  min={0}
                  max={50}
                  value={countEiwa}
                  onChange={(e) => {
                    setSetupError('');
                    setCountEiwa(Math.max(0, parseInt(e.target.value, 10) || 0));
                  }}
                  className="py-2.5 px-3 border border-[#e2e8f0] rounded-lg text-[0.95rem] outline-none focus:border-[#4f46e5] transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="count-fill" className="text-[0.88rem] font-semibold text-[#0f172a]">
                  2. 適語補充問題（英文空欄スペル入力）
                </label>
                <input
                  id="count-fill"
                  type="number"
                  min={0}
                  max={50}
                  value={countFill}
                  onChange={(e) => {
                    setSetupError('');
                    setCountFill(Math.max(0, parseInt(e.target.value, 10) || 0));
                  }}
                  className="py-2.5 px-3 border border-[#e2e8f0] rounded-lg text-[0.95rem] outline-none focus:border-[#4f46e5] transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="count-idiom-meaning"
                  className="text-[0.88rem] font-semibold text-[#0f172a]"
                >
                  3. 単語・熟語の意味問題（意味の自己判定）
                </label>
                <input
                  id="count-idiom-meaning"
                  type="number"
                  min={0}
                  max={50}
                  value={countIdiomMeaning}
                  onChange={(e) => {
                    setSetupError('');
                    setCountIdiomMeaning(Math.max(0, parseInt(e.target.value, 10) || 0));
                  }}
                  className="py-2.5 px-3 border border-[#e2e8f0] rounded-lg text-[0.95rem] outline-none focus:border-[#4f46e5] transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="count-prep-fill"
                  className="text-[0.88rem] font-semibold text-[#0f172a]"
                >
                  4. 前置詞・穴埋め問題（前置詞スペル入力）
                </label>
                <input
                  id="count-prep-fill"
                  type="number"
                  min={0}
                  max={50}
                  value={countPrepFill}
                  onChange={(e) => {
                    setSetupError('');
                    setCountPrepFill(Math.max(0, parseInt(e.target.value, 10) || 0));
                  }}
                  className="py-2.5 px-3 border border-[#e2e8f0] rounded-lg text-[0.95rem] outline-none focus:border-[#4f46e5] transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 mt-3.5">
              <label className="text-[0.88rem] font-semibold text-[#0f172a]">対象品詞の指定:</label>
              <div className="flex flex-wrap gap-3 bg-[#f8fafc] py-2.5 px-3.5 rounded-lg border border-[#e2e8f0]">
                {POS_OPTIONS.map((pos) => (
                  <label
                    key={pos}
                    className="flex items-center gap-1 text-[0.85rem] cursor-pointer font-medium text-[#0f172a]"
                  >
                    <input
                      type="checkbox"
                      checked={selectedPOS.includes(pos)}
                      onChange={() => handleTogglePOS(pos)}
                    />
                    {pos}
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-3.5 py-2.5 px-3.5 bg-[#e0e7ff] rounded-lg font-bold text-[#3730a3] text-center text-[0.95rem]">
              ✨ 【{partLabel}】 合計出題数: {totalCount} 問
            </div>

            {setupError && (
              <div className="mt-3 p-3 rounded-lg bg-[#fee2e2] text-[#b91c1c] border-l-4 border-[#dc2626] text-[0.9rem] font-semibold">
                {setupError}
              </div>
            )}

            <button
              type="button"
              onClick={startTest}
              className={`mt-5 w-full ${partBgClass} text-white rounded-[10px] py-3.5 px-5 text-[1rem] font-bold cursor-pointer transition-all hover:opacity-92 active:scale-[0.99] text-center`}
            >
              🚀 テストを作成・開始する
            </button>
          </section>
        )}

        {/* TEST SECTION */}
        {view === 'test' && currentQuestion && (
          <section className="bg-white border border-[#e2e8f0] rounded-xl p-5">
            <div className="w-full h-2 bg-[#e2e8f0] rounded overflow-hidden mb-4">
              <div
                className={`h-full ${partBgClass} transition-[width] duration-300 ease-in-out`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="flex justify-between items-center mb-3 flex-wrap gap-2">
              <div className="flex items-center flex-wrap gap-1.5">
                <span className="text-[0.8rem] px-2.5 py-1 rounded-xl bg-[#e0e7ff] text-[#3730a3] font-bold">
                  {partLabel}
                </span>
                <span className="text-[0.8rem] px-2.5 py-1 rounded-xl bg-[#e0f2fe] text-[#0369a1] font-bold">
                  {currentQuestion.badgeTitle}
                </span>
                <span className="text-[0.9rem] font-semibold ml-1">
                  問題 {currentIndex + 1} / {currentQuestions.length}
                </span>
              </div>

              <div className="flex gap-1.5 flex-wrap items-center">
                <button
                  type="button"
                  onClick={playCurrentQuestionAudio}
                  title="ショートカット: F3 / Ctrl+S"
                  className="bg-[#4f46e5] text-white rounded-[10px] py-1.5 px-3 text-[0.85rem] font-bold cursor-pointer hover:opacity-92 transition-opacity"
                >
                  🔊 音声再生 <span className="text-[0.75rem] opacity-90 ml-0.5">(F3)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAutoAudioEnabled((prev) => !prev)}
                  className={`${
                    autoAudioEnabled ? 'bg-[#16a34a]' : 'bg-[#475569]'
                  } text-white rounded-lg py-1.5 px-2.5 text-[0.85rem] font-semibold cursor-pointer hover:opacity-92 transition-colors`}
                >
                  {autoAudioEnabled ? '🔊 自動読み上げ: ON' : '🔇 自動読み上げ: OFF'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowHint((prev) => !prev)}
                  title="ショートカット: F2 / Ctrl+H"
                  className="bg-[#d97706] text-white rounded-lg py-1.5 px-2.5 text-[0.85rem] font-semibold cursor-pointer hover:opacity-92 transition-opacity"
                >
                  💡 ヒント <span className="text-[0.75rem] opacity-95 ml-0.5">(F2)</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-4 mt-2.5">
              <div className="text-[1.4rem] font-extrabold text-[#0f172a] leading-[1.4] whitespace-pre-wrap">
                {questionDisplay.text}
              </div>

              {questionDisplay.translation && (
                <div className="text-[0.95rem] text-[#64748b] bg-[#f8fafc] py-2.5 px-3.5 rounded-lg border-l-4 border-[#4f46e5] leading-[1.4] whitespace-pre-line">
                  {questionDisplay.translation}
                </div>
              )}

              {showHint && (
                <div className="py-2.5 px-3.5 bg-[#fef3c7] rounded-lg text-[0.9rem] text-[#b45309] font-semibold">
                  {questionDisplay.hint}
                </div>
              )}

              <div>
                {currentQuestion.testType === 'fill' || currentQuestion.testType === 'prep-fill' ? (
                  <div>
                    <label
                      htmlFor="user-answer-input"
                      className="mb-1.5 block text-[0.88rem] font-semibold text-[#0f172a]"
                    >
                      {questionDisplay.inputLabel}
                    </label>
                    <div className="flex gap-2">
                      <input
                        ref={inputRef}
                        id="user-answer-input"
                        type="text"
                        value={userAnswer}
                        disabled={isAnswerChecked}
                        onChange={(e) => {
                          setUserAnswer(e.target.value);
                          if (inputError) setInputError('');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !isAnswerChecked) {
                            e.preventDefault();
                            e.stopPropagation();
                            checkAnswer();
                          }
                        }}
                        placeholder="回答を入力してEnterキー..."
                        className="flex-1 py-2.5 px-3 border border-[#e2e8f0] rounded-lg text-[0.95rem] outline-none focus:border-[#4f46e5] transition-colors disabled:bg-[#f1f5f9] disabled:text-[#64748b]"
                      />
                      <button
                        type="button"
                        disabled={isAnswerChecked}
                        onClick={checkAnswer}
                        className="bg-[#4f46e5] text-white rounded-[10px] py-2.5 px-5 text-[1rem] font-bold cursor-pointer hover:opacity-92 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        回答する
                      </button>
                    </div>
                    {inputError && (
                      <div className="mt-2 text-[0.85rem] text-[#dc2626] font-semibold">
                        {inputError}
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <div className="flex gap-2.5">
                      <button
                        type="button"
                        onClick={() => setShowSelfAnswer(true)}
                        className="flex-1 bg-[#475569] text-white rounded-lg py-2.5 px-4 text-[0.9rem] font-semibold cursor-pointer hover:opacity-92 transition-opacity"
                      >
                        👁️ 意味を確認する
                      </button>
                    </div>
                    {showSelfAnswer && (
                      <div className="mt-2.5 p-3.5 bg-[#f8fafc] rounded-lg">
                        <div className="font-bold text-[#4f46e5]">
                          正解（意味）: {currentQuestion.meaning}
                        </div>
                        <div className="mt-2.5 flex gap-2.5">
                          <button
                            type="button"
                            onClick={() => recordSelfResult(true)}
                            className="flex-1 bg-[#16a34a] text-white rounded-[10px] py-3.5 px-5 text-[1rem] font-bold cursor-pointer hover:opacity-92 active:scale-[0.99] transition-all"
                          >
                            ⭕ 正解した
                          </button>
                          <button
                            type="button"
                            onClick={() => recordSelfResult(false)}
                            className="flex-1 bg-[#dc2626] text-white rounded-[10px] py-3.5 px-5 text-[1rem] font-bold cursor-pointer hover:opacity-92 active:scale-[0.99] transition-all"
                          >
                            ❌ 間違えた
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {feedback && (
                  <div
                    className={`p-3 rounded-lg font-bold mt-2.5 border-l-4 ${
                      feedback.isCorrect
                        ? 'bg-[#dcfce7] text-[#15803d] border-[#16a34a]'
                        : 'bg-[#fee2e2] text-[#b91c1c] border-[#dc2626]'
                    }`}
                  >
                    {feedback.text}
                  </div>
                )}

                {isAnswerChecked && (
                  <button
                    type="button"
                    onClick={() => nextQuestion()}
                    className="mt-3 w-full bg-[#4f46e5] text-white rounded-[10px] py-3.5 px-5 text-[1rem] font-bold cursor-pointer hover:opacity-92 active:scale-[0.99] transition-all"
                  >
                    次の問題へ ➔
                  </button>
                )}
              </div>
            </div>
          </section>
        )}

        {/* RESULT SECTION */}
        {view === 'result' && (
          <section className="bg-white border border-[#e2e8f0] rounded-xl p-5">
            <div className="text-center mb-6">
              <h2 className="text-[1.8rem] font-bold text-[#0f172a]">🎉 テスト完了！</h2>
              <div className="text-[2.5rem] font-extrabold text-[#4f46e5] my-3">
                {score} / {currentQuestions.length} 問 （{resultPercent}%）
              </div>
              <p className="text-[#64748b] text-[1rem]">{scoreComment}</p>
            </div>

            <div className="flex gap-3 mb-6 flex-wrap">
              <button
                type="button"
                disabled={wrongQuestions.length === 0}
                onClick={retryWrongQuestions}
                className="flex-1 min-w-[220px] bg-[#d97706] text-white rounded-[10px] py-3.5 px-5 text-[1rem] font-bold cursor-pointer hover:opacity-92 active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {wrongQuestions.length === 0
                  ? '✨ 全問正解のため誤答復習はありません'
                  : `🔁 誤答単語だけ復習テスト (${wrongQuestions.length}問)`}
              </button>
              <button
                type="button"
                onClick={resetToSetup}
                className="flex-1 min-w-[220px] bg-[#475569] text-white rounded-lg py-2.5 px-4 text-[0.9rem] font-semibold cursor-pointer hover:opacity-92 transition-opacity"
              >
                ⚙️ 設定に戻って新しいテストを作る
              </button>
            </div>

            <div className="text-[1.1rem] font-bold mb-3.5 text-[#0f172a] flex items-center gap-2">
              📊 問題と正誤結果の振り返り
            </div>

            <div className="flex flex-col gap-2.5 max-h-[450px] overflow-y-auto pr-1">
              {currentQuestions.map((q, idx) => {
                const isWrong = wrongQuestions.some(
                  (w) => w.id === q.id && w.testType === q.testType
                );
                return (
                  <div
                    key={`${q.id}-${q.testType}-${idx}`}
                    className={`flex justify-between items-center py-3 px-4 rounded-lg border border-[#e2e8f0] gap-3 ${
                      isWrong
                        ? 'border-l-[5px] border-l-[#dc2626] bg-[#fef2f2]'
                        : 'border-l-[5px] border-l-[#16a34a] bg-white'
                    }`}
                  >
                    <div>
                      <span className="text-[0.8rem] px-1.5 py-[2px] rounded bg-[#e2e8f0] font-semibold">
                        No.{q.id}
                      </span>
                      <strong className="ml-1.5 text-[1.05rem]">{q.word}</strong>{' '}
                      <span className="text-[0.85rem] text-[#64748b]">({q.pos})</span>
                      <div className="text-[0.9rem] mt-1">
                        正解: <strong>{q.targetAnswer}</strong> | 意味: {q.meaning}
                      </div>
                    </div>
                    <div className="flex gap-2 items-center shrink-0">
                      <button
                        type="button"
                        onClick={() => speakText(q.word)}
                        className="px-3 py-1.5 text-[0.8rem] rounded-md border border-[#e2e8f0] bg-[#f8fafc] hover:bg-[#e2e8f0] cursor-pointer font-semibold text-[#475569] transition-colors"
                      >
                        🔊 発音
                      </button>
                      <span className="text-[1.4rem]">{isWrong ? '❌' : '⭕'}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
