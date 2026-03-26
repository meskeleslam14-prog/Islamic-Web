import { useState, useEffect } from "react";
import { toArabicNumerals } from "@/lib/utils";
import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";

interface Name {
  num: number;
  ar: string;
  meaning: string;
}

const ASMA: Name[] = [
  { num: 1,  ar: "اللَّهُ",            meaning: "الاسم الجامع لجميع صفات الكمال" },
  { num: 2,  ar: "الرَّحْمَانُ",       meaning: "واسع الرحمة لجميع الخلق في الدنيا" },
  { num: 3,  ar: "الرَّحِيمُ",         meaning: "خاص الرحمة بالمؤمنين في الآخرة" },
  { num: 4,  ar: "الْمَلِكُ",          meaning: "مالك كل شيء والمتصرف فيه" },
  { num: 5,  ar: "الْقُدُّوسُ",        meaning: "المنزه عن كل نقص وعيب" },
  { num: 6,  ar: "السَّلَامُ",         meaning: "السالم من كل عيب، مصدر السلام" },
  { num: 7,  ar: "الْمُؤْمِنُ",        meaning: "الذي يؤمّن خلقه من الظلم" },
  { num: 8,  ar: "الْمُهَيْمِنُ",      meaning: "الرقيب الحافظ على كل شيء" },
  { num: 9,  ar: "الْعَزِيزُ",         meaning: "القوي الغالب الذي لا يُغلب" },
  { num: 10, ar: "الْجَبَّارُ",        meaning: "القاهر فوق عباده، المصلح لأمور خلقه" },
  { num: 11, ar: "الْمُتَكَبِّرُ",     meaning: "المتعظم عن كل سوء، ذو الكبرياء" },
  { num: 12, ar: "الْخَالِقُ",         meaning: "الموجد للأشياء من العدم" },
  { num: 13, ar: "الْبَارِئُ",         meaning: "المبدع للخلق بلا مثال سابق" },
  { num: 14, ar: "الْمُصَوِّرُ",       meaning: "الذي صور كل شيء في أحسن هيئة" },
  { num: 15, ar: "الْغَفَّارُ",        meaning: "كثير المغفرة والعفو عن الذنوب" },
  { num: 16, ar: "الْقَهَّارُ",        meaning: "الغالب على كل شيء بقدرته" },
  { num: 17, ar: "الْوَهَّابُ",        meaning: "كثير العطاء والمواهب بلا مقابل" },
  { num: 18, ar: "الرَّزَّاقُ",        meaning: "مصدر كل رزق لجميع المخلوقات" },
  { num: 19, ar: "الْفَتَّاحُ",        meaning: "فاتح أبواب الرحمة والخير والنصر" },
  { num: 20, ar: "الْعَلِيمُ",         meaning: "المحيط علمه بكل شيء ظاهر وخفي" },
  { num: 21, ar: "الْقَابِضُ",         meaning: "القابض للأرزاق والأنفس بحكمته" },
  { num: 22, ar: "الْبَاسِطُ",         meaning: "الباسط للرزق والرحمة على من يشاء" },
  { num: 23, ar: "الْخَافِضُ",         meaning: "الخافض لمن يشاء من الجبابرة" },
  { num: 24, ar: "الرَّافِعُ",         meaning: "الرافع للمؤمنين بالإيمان والعمل" },
  { num: 25, ar: "الْمُعِزُّ",         meaning: "المعزز لمن يشاء من عباده" },
  { num: 26, ar: "الْمُذِلُّ",         meaning: "المذل للجبابرة والطغاة" },
  { num: 27, ar: "السَّمِيعُ",         meaning: "يسمع كل قول ودعاء وسر" },
  { num: 28, ar: "الْبَصِيرُ",         meaning: "يرى كل شيء دقيق وجليل" },
  { num: 29, ar: "الْحَكَمُ",          meaning: "الحاكم العادل في قضائه" },
  { num: 30, ar: "الْعَدْلُ",          meaning: "البالغ في العدل، لا يجور على أحد" },
  { num: 31, ar: "اللَّطِيفُ",         meaning: "اللطيف بعباده في إيصال الخير لهم" },
  { num: 32, ar: "الْخَبِيرُ",         meaning: "العليم ببواطن الأمور وخفاياها" },
  { num: 33, ar: "الْحَلِيمُ",         meaning: "الصبور على عصيان عباده، لا يعجل" },
  { num: 34, ar: "الْعَظِيمُ",         meaning: "الجامع لصفات العظمة والكمال" },
  { num: 35, ar: "الْغَفُورُ",         meaning: "واسع المغفرة لعباده التائبين" },
  { num: 36, ar: "الشَّكُورُ",         meaning: "يشكر القليل ويثيب عليه الكثير" },
  { num: 37, ar: "الْعَلِيُّ",         meaning: "المرتفع فوق كل شيء بالقهر والشرف" },
  { num: 38, ar: "الْكَبِيرُ",         meaning: "الكبير في ذاته وصفاته وأفعاله" },
  { num: 39, ar: "الْحَفِيظُ",         meaning: "الحافظ لكل شيء من كل آفة" },
  { num: 40, ar: "الْمُقِيتُ",         meaning: "القائم على كل نفس بما تستحقه" },
  { num: 41, ar: "الْحَسِيبُ",         meaning: "الكافي لعباده ومحاسبهم على أعمالهم" },
  { num: 42, ar: "الْجَلِيلُ",         meaning: "الجليل العظيم في صفاته" },
  { num: 43, ar: "الْكَرِيمُ",         meaning: "كثير الخير والعطاء والإكرام" },
  { num: 44, ar: "الرَّقِيبُ",         meaning: "الشاهد المطلع على كل شيء" },
  { num: 45, ar: "الْمُجِيبُ",         meaning: "المستجيب لدعاء عباده دائمًا" },
  { num: 46, ar: "الْوَاسِعُ",         meaning: "واسع الرحمة والغفران والعلم" },
  { num: 47, ar: "الْحَكِيمُ",         meaning: "البالغ في الحكمة في أمره وخلقه" },
  { num: 48, ar: "الْوَدُودُ",         meaning: "المحب لعباده الصالحين، المحبوب منهم" },
  { num: 49, ar: "الْمَجِيدُ",         meaning: "ذو المجد التام والشرف العظيم" },
  { num: 50, ar: "الْبَاعِثُ",         meaning: "باعث الخلق للحساب يوم القيامة" },
  { num: 51, ar: "الشَّهِيدُ",         meaning: "الشاهد على كل شيء لا يغيب عنه" },
  { num: 52, ar: "الْحَقُّ",           meaning: "الثابت الوجود المتحقق في ذاته" },
  { num: 53, ar: "الْوَكِيلُ",         meaning: "القائم بأمور عباده والكافل بهم" },
  { num: 54, ar: "الْقَوِيُّ",         meaning: "الكامل في القوة لا يعجزه شيء" },
  { num: 55, ar: "الْمَتِينُ",         meaning: "الشديد في قوته لا تنقص قدرته" },
  { num: 56, ar: "الْوَلِيُّ",         meaning: "ناصر المؤمنين ومتولي أمورهم" },
  { num: 57, ar: "الْحَمِيدُ",         meaning: "المحمود في ذاته وصفاته وأفعاله" },
  { num: 58, ar: "الْمُحْصِي",         meaning: "المحصي لكل شيء بعلمه الشامل" },
  { num: 59, ar: "الْمُبْدِئُ",        meaning: "المبدئ للخلق ابتداءً بلا مثال" },
  { num: 60, ar: "الْمُعِيدُ",         meaning: "الذي يُعيد الخلق بعد فنائهم" },
  { num: 61, ar: "الْمُحْيِي",         meaning: "الذي يُحيي الموتى ويمنح الحياة" },
  { num: 62, ar: "الْمُمِيتُ",         meaning: "الذي يُميت الأحياء بإذنه" },
  { num: 63, ar: "الْحَيُّ",           meaning: "الحي الذي لا يموت ولا يزول" },
  { num: 64, ar: "الْقَيُّومُ",        meaning: "القائم بنفسه، المقيم لغيره" },
  { num: 65, ar: "الْوَاجِدُ",         meaning: "الواجد لما يشاء، لا يفتقر لشيء" },
  { num: 66, ar: "الْمَاجِدُ",         meaning: "الكريم الواسع الفضل والمجد" },
  { num: 67, ar: "الْوَاحِدُ",         meaning: "المنفرد بذاته وصفاته وأفعاله" },
  { num: 68, ar: "الْأَحَدُ",          meaning: "الفرد الذي لا شريك ولا نظير له" },
  { num: 69, ar: "الصَّمَدُ",          meaning: "المقصود في الحاجات، الغني بذاته" },
  { num: 70, ar: "الْقَادِرُ",         meaning: "القادر على كل شيء بلا حدود" },
  { num: 71, ar: "الْمُقْتَدِرُ",      meaning: "البالغ في القدرة التامة الشاملة" },
  { num: 72, ar: "الْمُقَدِّمُ",       meaning: "المقدم من يشاء بفضله" },
  { num: 73, ar: "الْمُؤَخِّرُ",       meaning: "المؤخر من يشاء بحكمته" },
  { num: 74, ar: "الْأَوَّلُ",         meaning: "الموجود قبل كل شيء بلا ابتداء" },
  { num: 75, ar: "الْآخِرُ",           meaning: "الباقي بعد فناء كل شيء" },
  { num: 76, ar: "الظَّاهِرُ",         meaning: "الظاهر بآياته ودلائله في كل شيء" },
  { num: 77, ar: "الْبَاطِنُ",         meaning: "المحتجب عن إدراك الأبصار والعقول" },
  { num: 78, ar: "الْوَالِي",          meaning: "المتولي لأمور الخلق ومدبر شؤونهم" },
  { num: 79, ar: "الْمُتَعَالِي",      meaning: "المتعالي عن صفات النقص والعجز" },
  { num: 80, ar: "الْبَرُّ",           meaning: "الواسع البر والعطف على عباده" },
  { num: 81, ar: "التَّوَّابُ",        meaning: "يقبل التوبة ويرجع بالرحمة دائمًا" },
  { num: 82, ar: "الْمُنْتَقِمُ",      meaning: "المنتقم من العصاة والمجرمين" },
  { num: 83, ar: "الْعَفُوُّ",         meaning: "كثير العفو والمحو لسيئات عباده" },
  { num: 84, ar: "الرَّؤُوفُ",         meaning: "بالغ الرأفة واللطف بعباده" },
  { num: 85, ar: "مَالِكُ الْمُلْكِ",  meaning: "المالك الحقيقي لجميع الملك" },
  { num: 86, ar: "ذُو الْجَلَالِ",     meaning: "صاحب العظمة والجلال والإكرام" },
  { num: 87, ar: "الْمُقْسِطُ",        meaning: "العادل في حكمه وقضائه" },
  { num: 88, ar: "الْجَامِعُ",         meaning: "الجامع للخلق ليوم الحساب" },
  { num: 89, ar: "الْغَنِيُّ",         meaning: "الغني بذاته عن كل ما سواه" },
  { num: 90, ar: "الْمُغْنِي",         meaning: "المغني لعباده من فضله وكرمه" },
  { num: 91, ar: "الْمَانِعُ",         meaning: "المانع ما يشاء حكمةً ورحمةً" },
  { num: 92, ar: "الضَّارُّ",          meaning: "بيده الضر والنفع معًا لحكمته" },
  { num: 93, ar: "النَّافِعُ",         meaning: "النافع لعباده بإذنه وقدرته" },
  { num: 94, ar: "النُّورُ",           meaning: "نور السموات والأرض، الهادي للنور" },
  { num: 95, ar: "الْهَادِي",          meaning: "الهادي للحق والطريق المستقيم" },
  { num: 96, ar: "الْبَدِيعُ",         meaning: "مبدع الخلق بلا مثال ولا نظير" },
  { num: 97, ar: "الْبَاقِي",          meaning: "الباقي الدائم الذي لا يفنى" },
  { num: 98, ar: "الْوَارِثُ",         meaning: "يرث الأرض ومن عليها بعد الفناء" },
  { num: 99, ar: "الصَّبُورُ",         meaning: "الصبور الذي لا يعجل بالعقوبة" },
];

const STORAGE_KEY = "mesk-asma-counters";

export default function Asma() {
  const [counters, setCounters] = useState<Record<number, number>>(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); }
    catch { return {}; }
  });
  const [search, setSearch] = useState("");
  const [tapped, setTapped] = useState<number | null>(null);

  const persist = (updated: Record<number, number>) => {
    setCounters(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const increment = (num: number) => {
    setTapped(num);
    setTimeout(() => setTapped(null), 300);
    persist({ ...counters, [num]: (counters[num] ?? 0) + 1 });
    if (navigator.vibrate) navigator.vibrate(10);
  };

  const reset = (num: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = { ...counters };
    delete updated[num];
    persist(updated);
  };

  const filtered = search.trim()
    ? ASMA.filter(n => n.ar.includes(search) || n.meaning.includes(search))
    : ASMA;

  const totalCount = Object.values(counters).reduce((a, b) => a + b, 0);

  return (
    <div className="flex flex-col min-h-full" style={{ fontFamily: "'Cairo', sans-serif" }}>
      {/* Header */}
      <div className="px-5 pt-5 pb-4 sticky top-0 z-10 bg-background/95 backdrop-blur-md border-b border-border/50">
        <div className="flex items-baseline justify-between mb-3">
          <h1 className="text-2xl font-bold text-primary" style={{ fontFamily: "'Amiri', serif" }}>
            أسماء الله الحسنى
          </h1>
          <span className="text-xs text-muted-foreground bg-card border border-border rounded-full px-3 py-1">
            {toArabicNumerals(totalCount)} مرة
          </span>
        </div>
        {/* Search */}
        <input
          type="text"
          placeholder="ابحث عن اسم..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-card border border-border rounded-2xl py-2.5 px-4 text-sm focus:outline-none focus:border-primary text-foreground placeholder:text-muted-foreground"
        />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 gap-3 p-4">
        {filtered.map(name => {
          const count = counters[name.num] ?? 0;
          const isActive = tapped === name.num;
          return (
            <motion.button
              key={name.num}
              onClick={() => increment(name.num)}
              animate={isActive ? { scale: [1, 0.94, 1] } : { scale: 1 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="relative flex flex-col items-center text-center rounded-3xl border overflow-hidden cursor-pointer select-none"
              style={{
                background: count > 0
                  ? "linear-gradient(135deg, rgba(74,222,128,0.1), rgba(74,222,128,0.04))"
                  : "hsl(0,0%,9%)",
                borderColor: count > 0 ? "rgba(74,222,128,0.3)" : "rgba(255,255,255,0.07)",
                padding: "1rem 0.75rem 0.85rem",
                boxShadow: count > 0
                  ? "0 0 20px rgba(74,222,128,0.08)"
                  : "none",
              }}
            >
              {/* Number badge */}
              <span
                className="absolute top-2.5 right-3 text-[10px] font-bold text-muted-foreground/50"
              >
                {toArabicNumerals(name.num)}
              </span>

              {/* Name */}
              <p
                className="text-2xl font-bold mt-3 mb-1.5 leading-snug text-foreground"
                style={{ fontFamily: "'Amiri', serif" }}
              >
                {name.ar}
              </p>

              {/* Meaning */}
              <p className="text-[10px] text-muted-foreground leading-relaxed px-1 line-clamp-2">
                {name.meaning}
              </p>

              {/* Counter row */}
              {count > 0 && (
                <div className="mt-2.5 flex items-center gap-2">
                  <span className="text-primary font-bold text-sm">
                    {toArabicNumerals(count)}×
                  </span>
                  <button
                    onClick={e => reset(name.num, e)}
                    className="text-muted-foreground/40 hover:text-destructive/70 transition-colors"
                  >
                    <RotateCcw size={11} />
                  </button>
                </div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
