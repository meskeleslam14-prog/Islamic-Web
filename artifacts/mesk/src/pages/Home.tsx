import { useState, useEffect, useMemo } from "react";
import { useLocation as useGeoLocation } from "@/hooks/use-location";
import { usePrayerTimes } from "@/hooks/use-prayer-times";
import { Volume2, VolumeX, MapPin, MapPinOff, BookOpen } from "lucide-react";
import { cn, formatTimeArabic, toArabicNumerals } from "@/lib/utils";

// 30 famous Quran verses — one shown per day of month
const DAILY_VERSES = [
  { text: "وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا", ref: "الطلاق: ٢" },
  { text: "إِنَّ مَعَ الْعُسْرِ يُسْرًا", ref: "الشرح: ٦" },
  { text: "فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ", ref: "البقرة: ١٥٢" },
  { text: "وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ", ref: "البقرة: ١٨٦" },
  { text: "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ", ref: "آل عمران: ١٧٣" },
  { text: "وَلَا تَيْأَسُوا مِن رَّوْحِ اللَّهِ", ref: "يوسف: ٨٧" },
  { text: "إِنَّ اللَّهَ مَعَ الصَّابِرِينَ", ref: "البقرة: ١٥٣" },
  { text: "رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي", ref: "طه: ٢٥-٢٦" },
  { text: "وَاللَّهُ يُحِبُّ الصَّابِرِينَ", ref: "آل عمران: ١٤٦" },
  { text: "وَقُل رَّبِّ زِدْنِي عِلْمًا", ref: "طه: ١١٤" },
  { text: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا", ref: "الشرح: ٥" },
  { text: "وَمَا تَوْفِيقِي إِلَّا بِاللَّهِ عَلَيْهِ تَوَكَّلْتُ", ref: "هود: ٨٨" },
  { text: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً", ref: "البقرة: ٢٠١" },
  { text: "إِنَّ اللَّهَ لَا يُضِيعُ أَجْرَ الْمُحْسِنِينَ", ref: "التوبة: ١٢٠" },
  { text: "وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ", ref: "الطلاق: ٣" },
  { text: "يُرِيدُ اللَّهُ بِكُمُ الْيُسْرَ وَلَا يُرِيدُ بِكُمُ الْعُسْرَ", ref: "البقرة: ١٨٥" },
  { text: "وَاصْبِرْ فَإِنَّ اللَّهَ لَا يُضِيعُ أَجْرَ الْمُحْسِنِينَ", ref: "هود: ١١٥" },
  { text: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ", ref: "الرعد: ٢٨" },
  { text: "وَهُوَ مَعَكُمْ أَيْنَ مَا كُنتُمْ", ref: "الحديد: ٤" },
  { text: "إِنَّ اللَّهَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ", ref: "البقرة: ٢٠" },
  { text: "رَبِّ إِنِّي لِمَا أَنزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ", ref: "القصص: ٢٤" },
  { text: "وَاللَّهُ غَالِبٌ عَلَى أَمْرِهِ", ref: "يوسف: ٢١" },
  { text: "سَنَشُدُّ عَضُدَكَ بِأَخِيكَ", ref: "القصص: ٣٥" },
  { text: "وَعَسَى أَن تَكْرَهُوا شَيْئًا وَهُوَ خَيْرٌ لَّكُمْ", ref: "البقرة: ٢١٦" },
  { text: "إِنَّ اللَّهَ لَطِيفٌ بِعِبَادِهِ", ref: "الشورى: ١٩" },
  { text: "وَأَنَّ إِلَى رَبِّكَ الْمُنتَهَى", ref: "النجم: ٤٢" },
  { text: "إِنَّ الْأَرْضَ لِلَّهِ يُورِثُهَا مَن يَشَاءُ مِنْ عِبَادِهِ", ref: "الأعراف: ١٢٨" },
  { text: "وَلَا تَهِنُوا وَلَا تَحْزَنُوا وَأَنتُمُ الْأَعْلَوْنَ", ref: "آل عمران: ١٣٩" },
  { text: "إِنَّ اللَّهَ يُحِبُّ الْمُتَوَكِّلِينَ", ref: "آل عمران: ١٥٩" },
  { text: "وَكَانَ اللَّهُ بِكُلِّ شَيْءٍ عَلِيمًا", ref: "الأحزاب: ٤٠" },
];

const PRAYERS_LIST = [
  { id: "Fajr", label: "الفجر" },
  { id: "Dhuhr", label: "الظهر" },
  { id: "Asr", label: "العصر" },
  { id: "Maghrib", label: "المغرب" },
  { id: "Isha", label: "العشاء" },
];

export default function Home() {
  const { coords, error } = useGeoLocation();
  const { data, isLoading } = usePrayerTimes(coords);
  
  const [adhanEnabled, setAdhanEnabled] = useState(() => {
    return localStorage.getItem("mesk-adhan") !== "false";
  });

  const toggleAdhan = () => {
    const next = !adhanEnabled;
    setAdhanEnabled(next);
    localStorage.setItem("mesk-adhan", String(next));
  };

  const [now, setNow] = useState(new Date());
  
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const nextPrayer = useMemo(() => {
    if (!data?.timings) return null;
    
    for (const prayer of PRAYERS_LIST) {
      const timeStr = data.timings[prayer.id];
      if (!timeStr) continue;
      
      const [hours, minutes] = timeStr.split(':').map(Number);
      const prayerTime = new Date();
      prayerTime.setHours(hours, minutes, 0, 0);
      
      if (prayerTime > now) {
        return { ...prayer, time: prayerTime };
      }
    }
    
    // If all prayers passed, next is Fajr tomorrow
    const fajrTimeStr = data.timings.Fajr;
    const [hours, minutes] = fajrTimeStr.split(':').map(Number);
    const tomorrowFajr = new Date();
    tomorrowFajr.setDate(tomorrowFajr.getDate() + 1);
    tomorrowFajr.setHours(hours, minutes, 0, 0);
    return { ...PRAYERS_LIST[0], time: tomorrowFajr };
  }, [data, now]);

  const countdown = useMemo(() => {
    if (!nextPrayer) return "";
    const diff = nextPrayer.time.getTime() - now.getTime();
    if (diff <= 0) return "00:00:00";
    
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / 1000 / 60) % 60);
    const s = Math.floor((diff / 1000) % 60);
    
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }, [nextPrayer, now]);

  return (
    <div className="p-6 pt-12">
      {/* Header */}
      <header className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-1">
            {data?.hijri ? `${toArabicNumerals(data.hijri.day)} ${data.hijri.month.ar}` : "مسك"}
          </h1>
          <p className="text-muted-foreground text-sm flex items-center gap-1.5">
            {error ? <MapPinOff size={14} /> : <MapPin size={14} className="text-primary" />}
            {error ? "توقيت مكة المكرمة" : "التوقيت المحلي"}
          </p>
        </div>
        <button 
          onClick={toggleAdhan}
          className="p-3 rounded-full bg-card border border-border hover:bg-muted transition-colors text-primary"
        >
          {adhanEnabled ? <Volume2 size={24} /> : <VolumeX size={24} className="text-muted-foreground" />}
        </button>
      </header>

      {/* Next Prayer Hero */}
      <div className="bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 rounded-3xl p-8 mb-8 text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -mr-10 -mt-10" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-accent/10 rounded-full blur-3xl -ml-10 -mb-10" />
        
        <h2 className="text-lg text-primary font-semibold mb-2 relative z-10">الصلاة القادمة</h2>
        <div className="text-5xl font-amiri font-bold mb-4 relative z-10">
          {nextPrayer?.label || "..."}
        </div>
        <div className="text-4xl font-mono tracking-wider font-semibold text-glow relative z-10" dir="ltr">
          {toArabicNumerals(countdown)}
        </div>
      </div>

      {/* Prayers List */}
      <div className="space-y-3">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 rounded-2xl bg-card animate-pulse" />
          ))
        ) : (
          PRAYERS_LIST.map((prayer) => {
            const isNext = nextPrayer?.id === prayer.id;
            const timeStr = data?.timings[prayer.id] || "";
            return (
              <div 
                key={prayer.id}
                className={cn(
                  "flex items-center justify-between p-5 rounded-2xl transition-all duration-500",
                  isNext 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25 translate-x-[-4px]" 
                    : "bg-card border border-border"
                )}
              >
                <span className="text-lg font-bold">{prayer.label}</span>
                <span className="text-lg font-bold font-sans">
                  {formatTimeArabic(timeStr)}
                </span>
              </div>
            );
          })
        )}
      </div>

      {/* Daily Stats */}
      <DailyStats />

      {/* Daily Verse */}
      <DailyVerse />
    </div>
  );
}

function DailyStats() {
  const today = new Date().toLocaleDateString("ar-SA", { day: "numeric", month: "long" });

  // Today's tasbih count
  const tasbeehHistory: { phrase: string; count: number; date: string }[] = (() => {
    try { return JSON.parse(localStorage.getItem("mesk-tasbeeh-history") || "[]"); } catch { return []; }
  })();
  const todayTasbih = tasbeehHistory
    .filter(h => h.date === today)
    .reduce((sum, h) => sum + h.count, 0);

  // Khatm progress
  const khatmArr: number[] = (() => {
    try { return JSON.parse(localStorage.getItem("mesk-khatm") || "[]"); } catch { return []; }
  })();
  const khatmPct = Math.round((khatmArr.length / 114) * 100);

  // Asma counter total
  const asmaCounters: Record<string, number> = (() => {
    try { return JSON.parse(localStorage.getItem("mesk-asma-counters") || "{}"); } catch { return {}; }
  })();
  const asmaTotal = Object.values(asmaCounters).reduce((a, b) => a + b, 0);

  if (todayTasbih === 0 && khatmArr.length === 0 && asmaTotal === 0) return null;

  return (
    <div className="mt-5 mb-1">
      <p className="text-xs font-bold text-muted-foreground mb-2 flex items-center gap-1.5">
        <span className="text-primary">📊</span> إحصائياتك اليوم
      </p>
      <div className="grid grid-cols-3 gap-2">
        {todayTasbih > 0 && (
          <div className="bg-card border border-border rounded-2xl p-3 text-center">
            <p className="text-xl font-bold text-primary">{toArabicNumerals(todayTasbih)}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">تسبيح اليوم</p>
          </div>
        )}
        {khatmArr.length > 0 && (
          <div className="bg-card border border-border rounded-2xl p-3 text-center">
            <p className="text-xl font-bold text-primary">{toArabicNumerals(khatmPct)}٪</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">الختمة</p>
          </div>
        )}
        {asmaTotal > 0 && (
          <div className="bg-card border border-border rounded-2xl p-3 text-center">
            <p className="text-xl font-bold text-primary">{toArabicNumerals(asmaTotal)}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">ذكر الأسماء</p>
          </div>
        )}
      </div>
    </div>
  );
}

function DailyVerse() {
  const verse = DAILY_VERSES[new Date().getDate() % DAILY_VERSES.length];
  return (
    <div className="mt-6 mb-2 rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/8 to-transparent overflow-hidden relative">
      {/* Decorative glow */}
      <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-primary/10 blur-2xl pointer-events-none" />
      <div className="px-5 pt-4 pb-5 relative z-10">
        <div className="flex items-center gap-2 mb-3">
          <BookOpen size={14} className="text-primary shrink-0" />
          <span className="text-xs font-bold text-primary tracking-wide">آية اليوم</span>
        </div>
        <p
          className="text-xl leading-loose text-foreground text-center"
          style={{ fontFamily: "'Amiri', serif" }}
        >
          {verse.text}
        </p>
        <p className="text-xs text-muted-foreground text-center mt-3 font-bold">
          ﴿ {verse.ref} ﴾
        </p>
      </div>
    </div>
  );
}
