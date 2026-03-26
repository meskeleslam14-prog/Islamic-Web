import { useState, useEffect } from "react";
import { RotateCcw, Save, Trash2, Plus } from "lucide-react";
import { toArabicNumerals, cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const PHRASES = [
  "سبحان الله",
  "الحمد لله",
  "الله أكبر",
  "لا إله إلا الله",
  "سبحان الله وبحمدهِ",
  "سبحان الله العظيم",
  "اللهم صل على محمد",
];

interface HistoryItem { phrase: string; count: number; date: string; time: string; }

export default function Tasbeeh() {
  const [count, setCount]   = useState(0);
  const [target, setTarget] = useState(33);
  const [phrase, setPhrase] = useState(PHRASES[0]);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("mesk-tasbeeh-history");
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const persistHistory = (h: HistoryItem[]) => {
    setHistory(h);
    localStorage.setItem("mesk-tasbeeh-history", JSON.stringify(h));
  };

  const handleTap = () => {
    if (navigator.vibrate) {
      if (count + 1 === target) navigator.vibrate([80, 40, 80]);
      else navigator.vibrate(12);
    }
    setCount(c => c + 1);
  };

  const handleReset = () => {
    if (count > 0) setCount(0);
  };

  const handleSave = () => {
    if (count === 0) return;
    const now = new Date();
    const item: HistoryItem = {
      phrase,
      count,
      date: now.toLocaleDateString("ar-SA", { day: "numeric", month: "long" }),
      time: now.toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" }),
    };
    persistHistory([item, ...history].slice(0, 30));
    setCount(0);
  };

  const deleteItem = (idx: number) => {
    persistHistory(history.filter((_, i) => i !== idx));
  };

  const clearAll = () => {
    if (confirm("هل تريد حذف كل السجل؟")) persistHistory([]);
  };

  const progress = Math.min((count / target) * 100, 100);
  const circumference = 2 * Math.PI * 110;
  const dashOffset    = circumference - (progress / 100) * circumference;

  return (
    <div
      className="flex flex-col min-h-full"
      style={{ fontFamily: "'Cairo', sans-serif" }}
    >
      {/* ── Counter Section ──────────────────────────── */}
      <div className="px-5 pt-6 pb-4">
        {/* Phrase selector */}
        <div className="mb-4">
          <select
            value={phrase}
            onChange={e => setPhrase(e.target.value)}
            className="w-full appearance-none bg-card border border-border text-center font-bold text-lg py-3 rounded-2xl focus:outline-none focus:border-primary text-foreground"
            dir="rtl"
          >
            {PHRASES.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        {/* Target row */}
        <div className="flex justify-center gap-2 mb-5">
          {[33, 100, 1000].map(t => (
            <button
              key={t}
              onClick={() => setTarget(t)}
              className={cn(
                "px-5 py-1.5 rounded-full text-sm font-bold transition-all",
                target === t
                  ? "bg-primary/20 text-primary border border-primary/50"
                  : "bg-card border border-border text-muted-foreground hover:text-foreground"
              )}
            >
              {toArabicNumerals(t)}
            </button>
          ))}
        </div>

        {/* Circle counter */}
        <div className="flex items-center justify-center">
          <button
            onClick={handleTap}
            className="relative group focus:outline-none"
            style={{ width: 260, height: 260 }}
          >
            {/* Progress ring */}
            <svg
              width={260} height={260}
              className="absolute inset-0 -rotate-90 pointer-events-none"
            >
              <circle cx={130} cy={130} r={110} fill="none"
                className="stroke-card" strokeWidth={14} />
              <motion.circle
                cx={130} cy={130} r={110} fill="none"
                className="stroke-primary" strokeWidth={14} strokeLinecap="round"
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: dashOffset }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                style={{ strokeDasharray: circumference }}
              />
            </svg>

            {/* Ripple on tap */}
            <motion.div
              key={count}
              initial={{ scale: 0.85, opacity: 0.45 }}
              animate={{ scale: 1.4, opacity: 0 }}
              transition={{ duration: 0.55 }}
              className="absolute inset-0 rounded-full bg-primary/20 pointer-events-none"
            />

            {/* Inner disc */}
            <div className="absolute inset-0 flex flex-col items-center justify-center rounded-full group-active:scale-[0.97] transition-transform duration-75">
              <div
                className="w-52 h-52 rounded-full flex flex-col items-center justify-center gap-0"
                style={{
                  background: "radial-gradient(circle at 38% 32%, hsl(0,0%,14%), hsl(0,0%,6%))",
                  border: `2px solid ${count >= target ? "rgba(74,222,128,0.5)" : "rgba(74,222,128,0.15)"}`,
                  boxShadow: count >= target
                    ? "0 0 50px rgba(74,222,128,0.3), inset 0 2px 0 rgba(255,255,255,0.05)"
                    : "0 8px 32px rgba(0,0,0,0.5), inset 0 2px 0 rgba(255,255,255,0.05)",
                  transition: "box-shadow 0.3s, border-color 0.3s",
                }}
              >
                {/* Big count */}
                <motion.span
                  key={count}
                  initial={{ scale: 1.35, opacity: 0.5 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 18 }}
                  className={cn(
                    "font-bold tabular-nums leading-none",
                    count >= target ? "text-primary" : "text-foreground"
                  )}
                  style={{ fontSize: count >= 1000 ? "3.5rem" : "5rem" }}
                >
                  {toArabicNumerals(count)}
                </motion.span>

                {/* Goal label */}
                <span className="text-muted-foreground/60 leading-none mt-1.5" style={{ fontSize: "0.72rem" }}>
                  {count >= target
                    ? <span className="text-primary font-bold text-xs">اكتملت ✓</span>
                    : <>من {toArabicNumerals(target)}</>
                  }
                </span>
              </div>
            </div>
          </button>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 mt-5">
          <button
            onClick={handleReset}
            disabled={count === 0}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-card border border-border rounded-2xl text-sm font-bold text-muted-foreground hover:text-foreground hover:border-destructive/50 disabled:opacity-40 transition-all"
          >
            <RotateCcw size={16} />
            تصفير
          </button>
          <button
            onClick={handleSave}
            disabled={count === 0}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary text-primary-foreground rounded-2xl text-sm font-bold disabled:opacity-40 shadow-lg shadow-primary/20 hover:-translate-y-0.5 transition-all"
          >
            <Save size={16} />
            حفظ
          </button>
        </div>
      </div>

      {/* ── Saved History ─────────────────────────────── */}
      <div className="flex-1 px-5 pb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
            <span className="text-primary">📿</span>
            التسابيح المحفوظة
          </h2>
          {history.length > 0 && (
            <button
              onClick={clearAll}
              className="text-xs text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1"
            >
              <Trash2 size={12} />
              حذف الكل
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="bg-card/40 border border-border/50 rounded-2xl py-10 text-center">
            <span className="text-3xl block mb-2">📿</span>
            <p className="text-sm text-muted-foreground">
              لا يوجد تسابيح محفوظة بعد
            </p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              اضغط "حفظ" لتسجيل عدادك
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            <AnimatePresence initial={false}>
              {history.map((item, idx) => (
                <motion.div
                  key={idx}
                  layout
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 30, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                  className="bg-card border border-border rounded-2xl px-4 py-3 flex items-center justify-between gap-3"
                >
                  {/* Left — count */}
                  <div className="shrink-0 w-14 h-14 rounded-xl bg-primary/10 border border-primary/20 flex flex-col items-center justify-center">
                    <span className="text-xl font-bold text-primary leading-none">
                      {toArabicNumerals(item.count)}
                    </span>
                    <span className="text-[9px] text-primary/60 mt-0.5">مرة</span>
                  </div>

                  {/* Middle — info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-foreground truncate">{item.phrase}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1.5">
                      <span>{item.date}</span>
                      <span className="text-border">·</span>
                      <span>{item.time}</span>
                    </p>
                  </div>

                  {/* Right — restore + delete */}
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <button
                      onClick={() => { setPhrase(item.phrase); setCount(0); }}
                      className="p-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                      title="استخدم هذا الذكر"
                    >
                      <Plus size={13} />
                    </button>
                    <button
                      onClick={() => deleteItem(idx)}
                      className="p-1.5 rounded-lg bg-muted text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                      title="حذف"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
