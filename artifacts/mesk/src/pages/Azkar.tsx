import { useState } from "react";
import { toArabicNumerals, cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const MORNING_AZKAR = [
  { id: 1, text: "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ", target: 1 },
  { id: 2, text: "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ", target: 1 },
  { id: 3, text: "اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ", target: 1 },
  { id: 4, text: "اللَّهُمَّ أَنْتَ رَبِّي لاَ إِلَهَ إِلاَّ أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ", target: 1 },
  { id: 5, text: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالإِسْلاَمِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا", target: 3 },
  { id: 6, text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", target: 100 },
  { id: 7, text: "لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ", target: 10 },
  { id: 8, text: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ", target: 10 },
  { id: 9, text: "حَسْبِيَ اللَّهُ لاَ إِلَهَ إِلاَّ هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ", target: 7 },
  { id: 10, text: "أَصْبَحْنَا عَلَى فِطْرَةِ الإِسْلاَمِ وَعَلَى كَلِمَةِ الإِخْلاَصِ", target: 1 },
];

const EVENING_AZKAR = [
  { id: 11, text: "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ", target: 1 },
  { id: 12, text: "اللَّهُمَّ بِكَ أَمْسَيْنَا وَبِكَ أَصْبَحْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ", target: 1 },
  { id: 13, text: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ", target: 1 },
  { id: 14, text: "اللَّهُمَّ إِنِّي أَمْسَيْتُ أُشْهِدُكَ", target: 4 },
  { id: 15, text: "اللَّهُمَّ مَا أَمْسَى بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ", target: 1 },
  { id: 16, text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", target: 100 },
  { id: 17, text: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ", target: 3 },
  { id: 18, text: "بِسْمِ اللَّهِ الَّذِي لاَ يَضُرُّ مَعَ اسْمِهِ شَيْءٌ", target: 3 },
  { id: 19, text: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ", target: 1 },
  { id: 20, text: "حَسْبِيَ اللَّهُ لاَ إِلَهَ إِلاَّ هُوَ", target: 7 },
];

export default function Azkar() {
  const [tab, setTab] = useState<"morning" | "evening">("morning");
  const [counts, setCounts] = useState<Record<number, number>>({});

  const azkarList = tab === "morning" ? MORNING_AZKAR : EVENING_AZKAR;

  const handleIncrement = (id: number, target: number) => {
    setCounts(prev => {
      const current = prev[id] || 0;
      if (current >= target) return prev;
      
      if (navigator.vibrate) navigator.vibrate(10);
      return { ...prev, [id]: current + 1 };
    });
  };

  const progress = azkarList.reduce((acc, zikr) => {
    const c = counts[zikr.id] || 0;
    return acc + (c / zikr.target) * 100;
  }, 0) / azkarList.length;

  return (
    <div className="flex flex-col h-full pt-8 p-4">
      <h1 className="text-3xl font-bold mb-6 font-amiri text-center text-primary">الأذكار</h1>

      {/* Tabs */}
      <div className="flex bg-card rounded-2xl p-1 mb-6 border border-border/50">
        <button
          onClick={() => setTab("morning")}
          className={cn(
            "flex-1 py-3 text-center rounded-xl font-bold transition-all",
            tab === "morning" ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground hover:text-foreground"
          )}
        >
          أذكار الصباح
        </button>
        <button
          onClick={() => setTab("evening")}
          className={cn(
            "flex-1 py-3 text-center rounded-xl font-bold transition-all",
            tab === "evening" ? "bg-accent text-accent-foreground shadow-md" : "text-muted-foreground hover:text-foreground"
          )}
        >
          أذكار المساء
        </button>
      </div>

      {/* Progress */}
      <div className="mb-6 px-2">
        <div className="flex justify-between text-sm mb-2 text-muted-foreground">
          <span>التقدم</span>
          <span>{toArabicNumerals(Math.round(progress))}%</span>
        </div>
        <div className="h-3 bg-card rounded-full overflow-hidden border border-border/50">
          <div 
            className="h-full bg-primary transition-all duration-500 ease-out rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* List */}
      <div className="space-y-4 pb-8">
        <AnimatePresence mode="popLayout">
          {azkarList.map((zikr) => {
            const count = counts[zikr.id] || 0;
            const isDone = count >= zikr.target;

            return (
              <motion.div
                key={zikr.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: isDone ? 0.6 : 1, scale: 1 }}
                className={cn(
                  "bg-card rounded-3xl p-6 border transition-all duration-500",
                  isDone ? "border-primary/50 shadow-none bg-primary/5" : "border-border shadow-lg"
                )}
                onClick={() => handleIncrement(zikr.id, zikr.target)}
              >
                <p className="font-amiri text-2xl leading-relaxed text-center mb-6 min-h-[80px] flex items-center justify-center">
                  {zikr.text}
                </p>
                
                <div className="flex justify-between items-center">
                  <div className="text-sm text-muted-foreground font-bold">
                    التكرار: {toArabicNumerals(zikr.target)}
                  </div>
                  
                  <button 
                    className={cn(
                      "w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold shadow-xl transition-all active:scale-90",
                      isDone 
                        ? "bg-primary text-primary-foreground" 
                        : "bg-background border-2 border-primary/30 text-primary hover:border-primary"
                    )}
                  >
                    {isDone ? <Check size={32} /> : toArabicNumerals(count)}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
