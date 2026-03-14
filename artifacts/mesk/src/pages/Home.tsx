import { useState, useEffect, useMemo } from "react";
import { useLocation as useGeoLocation } from "@/hooks/use-location";
import { usePrayerTimes } from "@/hooks/use-prayer-times";
import { Volume2, VolumeX, MapPin, MapPinOff } from "lucide-react";
import { cn, formatTimeArabic, toArabicNumerals } from "@/lib/utils";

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
    </div>
  );
}
