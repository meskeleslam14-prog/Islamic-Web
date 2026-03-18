import { useState, useEffect, useMemo } from "react";
import { Search, Bookmark, BookmarkCheck, Copy, Share2, Plus, Minus, RotateCcw, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface Dua {
  id: number;
  category: string;
  arabic: string;
  translation: string;
  source?: string;
  repetitions: number;
}

const DUAS: Dua[] = [
  // Daily Duas
  {
    id: 1, category: "يومية",
    arabic: "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ",
    translation: "بسم الله الرحمن الرحيم",
    source: "القرآن الكريم",
    repetitions: 1,
  },
  {
    id: 2, category: "يومية",
    arabic: "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ",
    translation: "الحمد لله الذي أحيانا بعد ما أماتنا وإليه النشور",
    source: "رواه البخاري",
    repetitions: 1,
  },
  {
    id: 3, category: "يومية",
    arabic: "رَبِّ أَعِنِّي وَلاَ تُعِنْ عَلَيَّ، وَانْصُرْنِي وَلاَ تَنْصُرْ عَلَيَّ",
    translation: "ربي أعني ولا تُعن عليّ، وانصرني ولا تنصر عليّ",
    source: "رواه أبو داود",
    repetitions: 1,
  },
  {
    id: 4, category: "يومية",
    arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالآخِرَةِ",
    translation: "اللهم إني أسألك العفو والعافية في الدنيا والآخرة",
    source: "رواه ابن ماجه",
    repetitions: 1,
  },
  {
    id: 5, category: "يومية",
    arabic: "حَسْبِيَ اللَّهُ لاَ إِلَهَ إِلاَّ هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ",
    translation: "حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم",
    source: "سورة التوبة",
    repetitions: 7,
  },
  // Sleep Duas
  {
    id: 6, category: "النوم",
    arabic: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا",
    translation: "باسمك اللهم أموت وأحيا",
    source: "رواه البخاري",
    repetitions: 1,
  },
  {
    id: 7, category: "النوم",
    arabic: "اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ",
    translation: "اللهم قني عذابك يوم تبعث عبادك",
    source: "رواه أبو داود",
    repetitions: 3,
  },
  {
    id: 8, category: "النوم",
    arabic: "سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، أَشْهَدُ أَنْ لاَ إِلَهَ إِلاَّ أَنْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ",
    translation: "سبحانك اللهم وبحمدك، أشهد أن لا إله إلا أنت، أستغفرك وأتوب إليك",
    source: "رواه النسائي",
    repetitions: 1,
  },
  {
    id: 9, category: "النوم",
    arabic: "اللَّهُمَّ بِاسْمِكَ أَحْيَا وَأَمُوتُ",
    translation: "اللهم باسمك أحيا وأموت",
    source: "رواه البخاري",
    repetitions: 1,
  },
  // Travel Duas
  {
    id: 10, category: "السفر",
    arabic: "اللَّهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هَذَا الْبِرَّ وَالتَّقْوَى، وَمِنَ الْعَمَلِ مَا تَرْضَى",
    translation: "اللهم إنا نسألك في سفرنا هذا البر والتقوى، ومن العمل ما ترضى",
    source: "رواه مسلم",
    repetitions: 1,
  },
  {
    id: 11, category: "السفر",
    arabic: "سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ",
    translation: "سبحان الذي سخر لنا هذا وما كنا له مقرنين وإنا إلى ربنا لمنقلبون",
    source: "سورة الزخرف",
    repetitions: 1,
  },
  {
    id: 12, category: "السفر",
    arabic: "اللَّهُمَّ اطْوِ لَنَا الأَرْضَ وَهَوِّنْ عَلَيْنَا السَّفَرَ",
    translation: "اللهم اطوِ لنا الأرض وهوّن علينا السفر",
    source: "رواه الطبراني",
    repetitions: 1,
  },
  // After Prayer Duas
  {
    id: 13, category: "بعد الصلاة",
    arabic: "أَسْتَغْفِرُ اللَّهَ",
    translation: "أستغفر الله",
    source: "رواه مسلم",
    repetitions: 3,
  },
  {
    id: 14, category: "بعد الصلاة",
    arabic: "اللَّهُمَّ أَنْتَ السَّلاَمُ وَمِنْكَ السَّلاَمُ تَبَارَكْتَ يَا ذَا الْجَلاَلِ وَالإِكْرَامِ",
    translation: "اللهم أنت السلام ومنك السلام تباركت يا ذا الجلال والإكرام",
    source: "رواه مسلم",
    repetitions: 1,
  },
  {
    id: 15, category: "بعد الصلاة",
    arabic: "لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    translation: "لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير",
    source: "رواه البخاري",
    repetitions: 10,
  },
  {
    id: 16, category: "بعد الصلاة",
    arabic: "سُبْحَانَ اللَّهِ",
    translation: "سبحان الله",
    source: "رواه البخاري",
    repetitions: 33,
  },
  {
    id: 17, category: "بعد الصلاة",
    arabic: "الْحَمْدُ لِلَّهِ",
    translation: "الحمد لله",
    source: "رواه البخاري",
    repetitions: 33,
  },
  {
    id: 18, category: "بعد الصلاة",
    arabic: "اللَّهُ أَكْبَرُ",
    translation: "الله أكبر",
    source: "رواه البخاري",
    repetitions: 34,
  },
  // Morning Duas
  {
    id: 19, category: "الصباح",
    arabic: "اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ",
    translation: "اللهم بك أصبحنا وبك أمسينا وبك نحيا وبك نموت وإليك النشور",
    source: "رواه الترمذي",
    repetitions: 1,
  },
  {
    id: 20, category: "الصباح",
    arabic: "اللَّهُمَّ أَنْتَ رَبِّي لاَ إِلَهَ إِلاَّ أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ",
    translation: "اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت",
    source: "رواه البخاري",
    repetitions: 1,
  },
  {
    id: 21, category: "الصباح",
    arabic: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، وَلاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ",
    translation: "أصبحنا وأصبح الملك لله، والحمد لله، ولا إله إلا الله وحده لا شريك له",
    source: "رواه أبو داود",
    repetitions: 1,
  },
  // Evening Duas
  {
    id: 22, category: "المساء",
    arabic: "اللَّهُمَّ بِكَ أَمْسَيْنَا وَبِكَ أَصْبَحْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ",
    translation: "اللهم بك أمسينا وبك أصبحنا وبك نحيا وبك نموت وإليك المصير",
    source: "رواه الترمذي",
    repetitions: 1,
  },
  {
    id: 23, category: "المساء",
    arabic: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ",
    translation: "أمسينا وأمسى الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له",
    source: "رواه أبو داود",
    repetitions: 1,
  },
  {
    id: 24, category: "المساء",
    arabic: "اللَّهُمَّ مَا أَمْسَى بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لاَ شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ",
    translation: "اللهم ما أمسى بي من نعمة أو بأحد من خلقك فمنك وحدك لا شريك لك، فلك الحمد ولك الشكر",
    source: "رواه أبو داود",
    repetitions: 1,
  },
];

const CATEGORIES = ["الكل", "المفضلة", "يومية", "النوم", "السفر", "بعد الصلاة", "الصباح", "المساء"];

const CATEGORY_ICONS: Record<string, string> = {
  "الكل": "🌟",
  "المفضلة": "❤️",
  "يومية": "☀️",
  "النوم": "🌙",
  "السفر": "✈️",
  "بعد الصلاة": "🕌",
  "الصباح": "🌅",
  "المساء": "🌆",
};

export default function Dua() {
  const [activeCategory, setActiveCategory] = useState("الكل");
  const [searchQuery, setSearchQuery] = useState("");
  const [favorites, setFavorites] = useState<number[]>([]);
  const [counters, setCounters] = useState<Record<number, number>>({});
  const [copied, setCopied] = useState<number | null>(null);

  useEffect(() => {
    const storedFavorites = localStorage.getItem("mesk-dua-favorites");
    if (storedFavorites) setFavorites(JSON.parse(storedFavorites));

    const storedCounters = localStorage.getItem("mesk-dua-counters");
    if (storedCounters) setCounters(JSON.parse(storedCounters));
  }, []);

  const saveFavorites = (newFavorites: number[]) => {
    setFavorites(newFavorites);
    localStorage.setItem("mesk-dua-favorites", JSON.stringify(newFavorites));
  };

  const saveCounters = (newCounters: Record<number, number>) => {
    setCounters(newCounters);
    localStorage.setItem("mesk-dua-counters", JSON.stringify(newCounters));
  };

  const toggleFavorite = (id: number) => {
    const newFavorites = favorites.includes(id)
      ? favorites.filter((f) => f !== id)
      : [...favorites, id];
    saveFavorites(newFavorites);
  };

  const incrementCounter = (id: number) => {
    const newCounters = { ...counters, [id]: (counters[id] || 0) + 1 };
    saveCounters(newCounters);
  };

  const decrementCounter = (id: number) => {
    const current = counters[id] || 0;
    if (current <= 0) return;
    const newCounters = { ...counters, [id]: current - 1 };
    saveCounters(newCounters);
  };

  const resetCounter = (id: number) => {
    const newCounters = { ...counters, [id]: 0 };
    saveCounters(newCounters);
  };

  const handleCopy = async (dua: Dua) => {
    const text = `${dua.arabic}\n\n${dua.translation}\n\n— ${dua.source || ""}`;
    await navigator.clipboard.writeText(text);
    setCopied(dua.id);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleShare = async (dua: Dua) => {
    const text = `${dua.arabic}\n\n${dua.translation}\n\n— ${dua.source || ""}\n\nمن تطبيق مسك 🌿`;
    if (navigator.share) {
      await navigator.share({ text });
    } else {
      await navigator.clipboard.writeText(text);
      setCopied(dua.id);
      setTimeout(() => setCopied(null), 2000);
    }
  };

  const filteredDuas = useMemo(() => {
    let result = DUAS;
    if (activeCategory === "المفضلة") {
      result = result.filter((d) => favorites.includes(d.id));
    } else if (activeCategory !== "الكل") {
      result = result.filter((d) => d.category === activeCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(
        (d) =>
          d.arabic.toLowerCase().includes(q) ||
          d.translation.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q)
      );
    }
    return result;
  }, [activeCategory, searchQuery, favorites]);

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <div className="px-4 pt-6 pb-4 bg-gradient-to-b from-background to-transparent">
        <h1 className="text-2xl font-bold text-foreground text-center mb-1" style={{ fontFamily: "'Cairo', sans-serif" }}>
          الأدعية
        </h1>
        <p className="text-xs text-muted-foreground text-center mb-4">أدعية من السنة النبوية الشريفة</p>

        {/* Search Bar */}
        <div className="relative">
          <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="ابحث عن دعاء..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-card border border-border rounded-xl pr-10 pl-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            style={{ fontFamily: "'Cairo', sans-serif", direction: "rtl" }}
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="overflow-x-auto scrollbar-none px-4 pb-3">
        <div className="flex gap-2 w-max">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200",
                activeCategory === cat
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30"
                  : "bg-card text-muted-foreground border border-border hover:border-primary/50"
              )}
              style={{ fontFamily: "'Cairo', sans-serif" }}
            >
              <span>{CATEGORY_ICONS[cat]}</span>
              <span>{cat}</span>
              {cat === "المفضلة" && favorites.length > 0 && (
                <span className={cn(
                  "text-[10px] rounded-full px-1.5 py-0.5 min-w-[18px] text-center",
                  activeCategory === cat ? "bg-white/20" : "bg-primary/20 text-primary"
                )}>
                  {favorites.length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Duas List */}
      <div className="flex-1 px-4 pb-4 space-y-4">
        <AnimatePresence mode="popLayout">
          {filteredDuas.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16 text-muted-foreground"
            >
              <div className="text-4xl mb-3">🔍</div>
              <p className="text-sm" style={{ fontFamily: "'Cairo', sans-serif" }}>
                {activeCategory === "المفضلة" ? "لا توجد أدعية مفضلة بعد" : "لم يتم العثور على نتائج"}
              </p>
            </motion.div>
          ) : (
            filteredDuas.map((dua) => {
              const count = counters[dua.id] || 0;
              const isComplete = count >= dua.repetitions;
              const isFav = favorites.includes(dua.id);
              const wasCopied = copied === dua.id;

              return (
                <motion.div
                  key={dua.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: isComplete ? 0.75 : 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className={cn(
                    "bg-card border rounded-2xl overflow-hidden transition-all duration-300",
                    isComplete
                      ? "border-primary/60 shadow-[0_0_12px_rgba(74,222,128,0.15)]"
                      : "border-border"
                  )}
                >
                  {/* Category Tag + Bookmark */}
                  <div className="flex items-center justify-between px-4 pt-3 pb-2">
                    <span className="text-[11px] text-muted-foreground bg-muted/50 rounded-full px-2.5 py-1 flex items-center gap-1">
                      <span>{CATEGORY_ICONS[dua.category]}</span>
                      <span style={{ fontFamily: "'Cairo', sans-serif" }}>{dua.category}</span>
                    </span>
                    <div className="flex items-center gap-2">
                      {isComplete && (
                        <span className="text-primary text-xs font-bold flex items-center gap-1" style={{ fontFamily: "'Cairo', sans-serif" }}>
                          <Check size={13} /> مكتمل
                        </span>
                      )}
                      <button
                        onClick={() => toggleFavorite(dua.id)}
                        className={cn(
                          "p-1.5 rounded-full transition-all",
                          isFav ? "text-primary" : "text-muted-foreground hover:text-primary"
                        )}
                      >
                        {isFav ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
                      </button>
                    </div>
                  </div>

                  {/* Arabic Text */}
                  <div className="px-4 pb-3">
                    <p
                      className={cn(
                        "text-right leading-loose text-lg mb-3 transition-colors",
                        isComplete ? "text-primary" : "text-foreground"
                      )}
                      style={{ fontFamily: "'Amiri', serif", fontSize: "1.2rem", lineHeight: "2.2" }}
                    >
                      {dua.arabic}
                    </p>

                    {/* Translation */}
                    <p
                      className="text-muted-foreground text-xs text-right leading-relaxed mb-1"
                      style={{ fontFamily: "'Cairo', sans-serif" }}
                    >
                      {dua.translation}
                    </p>
                    {dua.source && (
                      <p className="text-primary/70 text-[11px] text-right" style={{ fontFamily: "'Cairo', sans-serif" }}>
                        📖 {dua.source}
                      </p>
                    )}
                  </div>

                  {/* Divider */}
                  <div className="border-t border-border/50 mx-4" />

                  {/* Actions Row */}
                  <div className="flex items-center justify-between px-4 py-2.5">
                    {/* Copy + Share */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleCopy(dua)}
                        className={cn(
                          "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all",
                          wasCopied
                            ? "bg-primary/20 text-primary"
                            : "bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted"
                        )}
                      >
                        {wasCopied ? <Check size={13} /> : <Copy size={13} />}
                        <span style={{ fontFamily: "'Cairo', sans-serif" }}>
                          {wasCopied ? "تم النسخ" : "نسخ"}
                        </span>
                      </button>
                      <button
                        onClick={() => handleShare(dua)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
                      >
                        <Share2 size={13} />
                        <span style={{ fontFamily: "'Cairo', sans-serif" }}>مشاركة</span>
                      </button>
                    </div>

                    {/* Counter */}
                    <div className="flex items-center gap-1.5 bg-muted/50 rounded-xl px-2 py-1">
                      <button
                        onClick={() => resetCounter(dua.id)}
                        className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <RotateCcw size={11} />
                      </button>
                      <button
                        onClick={() => decrementCounter(dua.id)}
                        className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <Minus size={13} />
                      </button>
                      <span
                        className={cn(
                          "text-sm font-bold min-w-[2ch] text-center tabular-nums transition-colors",
                          count >= dua.repetitions ? "text-primary" : "text-foreground"
                        )}
                      >
                        {count}
                      </span>
                      <span className="text-muted-foreground text-xs">/{dua.repetitions}</span>
                      <button
                        onClick={() => incrementCounter(dua.id)}
                        className={cn(
                          "p-1.5 rounded-lg transition-all",
                          isComplete
                            ? "text-primary bg-primary/10"
                            : "text-primary bg-primary/10 hover:bg-primary/20"
                        )}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {dua.repetitions > 1 && (
                    <div className="px-4 pb-3">
                      <div className="h-1 bg-muted rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-primary rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min((count / dua.repetitions) * 100, 100)}%` }}
                          transition={{ type: "spring", stiffness: 200, damping: 20 }}
                        />
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
