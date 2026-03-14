import { useState, useEffect } from "react";
import { RotateCcw, Save, History, Plus } from "lucide-react";
import { toArabicNumerals, cn } from "@/lib/utils";
import { motion } from "framer-motion";

const PHRASES = [
  "سبحان الله",
  "الحمد لله",
  "الله أكبر",
  "لا إله إلا الله",
  "سبحان الله وبحمدهِ",
  "سبحان الله العظيم",
  "اللهم صل على محمد",
];

export default function Tasbeeh() {
  const [count, setCount] = useState(0);
  const [target, setTarget] = useState(33);
  const [phrase, setPhrase] = useState(PHRASES[0]);
  const [history, setHistory] = useState<{phrase: string, count: number, date: string}[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("mesk-tasbeeh-history");
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const saveHistory = (newHistory: any) => {
    setHistory(newHistory);
    localStorage.setItem("mesk-tasbeeh-history", JSON.stringify(newHistory));
  };

  const handleTap = () => {
    if (navigator.vibrate) {
      if (count + 1 === target) navigator.vibrate([100, 50, 100]); // Special vibration on target
      else navigator.vibrate(15);
    }
    setCount(c => c + 1);
  };

  const handleReset = () => {
    if (count > 0 && confirm("هل أنت متأكد من تصفير العداد؟")) {
      setCount(0);
    }
  };

  const handleSave = () => {
    if (count === 0) return;
    const item = {
      phrase,
      count,
      date: new Date().toLocaleDateString('ar-SA')
    };
    saveHistory([item, ...history].slice(0, 20)); // keep last 20
    setCount(0);
  };

  const progress = Math.min((count / target) * 100, 100);
  const circumference = 2 * Math.PI * 120;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  if (showHistory) {
    return (
      <div className="p-6 pt-12 min-h-full flex flex-col">
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold font-amiri text-primary">سجل التسبيح</h1>
          <button 
            onClick={() => setShowHistory(false)}
            className="px-4 py-2 bg-card rounded-full border border-border"
          >
            رجوع
          </button>
        </header>
        
        <div className="space-y-3 flex-1 overflow-y-auto">
          {history.length === 0 ? (
            <div className="text-center text-muted-foreground mt-20">لا يوجد سجل حالياً</div>
          ) : (
            history.map((h, i) => (
              <div key={i} className="bg-card p-4 rounded-2xl border border-border flex justify-between items-center">
                <div>
                  <div className="font-bold text-lg mb-1">{h.phrase}</div>
                  <div className="text-xs text-muted-foreground">{h.date}</div>
                </div>
                <div className="text-2xl font-bold text-primary">
                  {toArabicNumerals(h.count)}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full pt-12 px-6">
      {/* Header Actions */}
      <div className="flex justify-between items-center mb-8">
        <button 
          onClick={handleReset}
          className="p-3 bg-card border border-border rounded-full text-destructive hover:bg-destructive/10 transition-colors"
        >
          <RotateCcw size={20} />
        </button>

        <div className="relative flex-1 mx-4">
          <select 
            value={phrase}
            onChange={(e) => setPhrase(e.target.value)}
            className="w-full appearance-none bg-card border border-border text-center font-bold text-lg py-3 rounded-2xl focus:outline-none focus:border-primary"
            dir="rtl"
          >
            {PHRASES.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        <button 
          onClick={() => setShowHistory(true)}
          className="p-3 bg-card border border-border rounded-full text-accent hover:bg-accent/10 transition-colors"
        >
          <History size={20} />
        </button>
      </div>

      {/* Target Setting */}
      <div className="flex justify-center gap-2 mb-12">
        {[33, 100, 1000].map(t => (
          <button
            key={t}
            onClick={() => setTarget(t)}
            className={cn(
              "px-6 py-1.5 rounded-full text-sm font-bold transition-all",
              target === t 
                ? "bg-primary/20 text-primary border border-primary/50" 
                : "bg-card border border-border text-muted-foreground hover:text-foreground"
            )}
          >
            {toArabicNumerals(t)}
          </button>
        ))}
      </div>

      {/* Main Counter Area */}
      <div className="flex-1 flex flex-col items-center justify-center relative pb-20">
        <button 
          onClick={handleTap}
          className="relative group focus:outline-none w-full max-w-[300px] aspect-square flex items-center justify-center active:scale-95 transition-transform duration-100"
        >
          {/* Progress Ring */}
          <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none drop-shadow-2xl">
            <circle 
              cx="50%" cy="50%" r="120"
              className="stroke-card"
              strokeWidth="12"
              fill="none"
            />
            <motion.circle 
              cx="50%" cy="50%" r="120"
              className="stroke-primary"
              strokeWidth="12"
              fill="none"
              strokeLinecap="round"
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              style={{ strokeDasharray: circumference }}
            />
          </svg>

          {/* Center Content */}
          <div className="w-56 h-56 rounded-full bg-gradient-to-br from-card to-background border-4 border-border/50 shadow-2xl flex flex-col items-center justify-center z-10 group-active:from-primary/10 transition-colors">
            <span className="text-7xl font-bold text-foreground drop-shadow-lg tracking-tighter" dir="ltr">
              {toArabicNumerals(count)}
            </span>
            <span className="text-muted-foreground mt-2 text-sm">
              الهدف: {toArabicNumerals(target)}
            </span>
          </div>

          {/* Ripple effect on tap */}
          <motion.div
            key={count}
            initial={{ scale: 0.8, opacity: 0.5 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 rounded-full bg-primary/20 pointer-events-none"
          />
        </button>
      </div>

      {/* Save Button */}
      <div className="flex justify-center pb-4">
        <button 
          onClick={handleSave}
          disabled={count === 0}
          className="flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-2xl font-bold text-lg disabled:opacity-50 disabled:grayscale shadow-lg shadow-primary/25 hover:-translate-y-1 transition-all"
        >
          <Save size={20} />
          حفظ العداد
        </button>
      </div>
    </div>
  );
}
