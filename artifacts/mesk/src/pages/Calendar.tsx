import { usePrayerTimes } from "@/hooks/use-prayer-times";
import { toArabicNumerals } from "@/lib/utils";
import { Calendar as CalendarIcon, Moon, Star } from "lucide-react";

const ISLAMIC_EVENTS = [
  { name: "رمضان", date: "1 رمضان 1447", isHighlight: true },
  { name: "عيد الفطر", date: "1 شوال 1447", isHighlight: true },
  { name: "يوم عرفة", date: "9 ذو الحجة 1447", isHighlight: false },
  { name: "عيد الأضحى", date: "10 ذو الحجة 1447", isHighlight: true },
  { name: "رأس السنة الهجرية", date: "1 محرم 1448", isHighlight: false },
  { name: "عاشوراء", date: "10 محرم 1447", isHighlight: false },
  { name: "المولد النبوي", date: "12 ربيع الأول 1447", isHighlight: false },
];

export default function Calendar() {
  const { data } = usePrayerTimes(null); // Just to get today's Hijri date

  return (
    <div className="p-6 pt-12 flex flex-col h-full">
      <h1 className="text-3xl font-bold mb-8 font-amiri text-center text-primary">التقويم الهجري</h1>

      {/* Today's Date Card */}
      <div className="bg-gradient-to-br from-card to-background border border-border rounded-3xl p-8 mb-8 relative overflow-hidden shadow-xl">
        <div className="absolute -right-6 -top-6 text-primary/10">
          <Moon size={120} />
        </div>
        
        <div className="relative z-10 flex flex-col items-center text-center">
          <span className="text-muted-foreground text-sm mb-2 font-bold uppercase tracking-widest">
            اليوم
          </span>
          <div className="text-6xl font-bold font-amiri text-primary mb-2">
            {data?.hijri ? toArabicNumerals(data.hijri.day) : "..."}
          </div>
          <div className="text-2xl font-bold mb-1">
            {data?.hijri?.month.ar || "..."}
          </div>
          <div className="text-muted-foreground">
            {data?.hijri ? toArabicNumerals(data.hijri.year) : "..."} هـ
          </div>
        </div>
      </div>

      {/* Events List */}
      <div>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <CalendarIcon className="text-accent" size={24} />
          المناسبات الإسلامية
        </h2>
        
        <div className="space-y-3">
          {ISLAMIC_EVENTS.map((event, i) => (
            <div 
              key={i} 
              className={`p-5 rounded-2xl border flex items-center justify-between transition-transform hover:-translate-y-1 ${
                event.isHighlight 
                  ? "bg-primary/10 border-primary/30" 
                  : "bg-card border-border"
              }`}
            >
              <div className="flex items-center gap-3">
                {event.isHighlight && <Star className="text-accent fill-accent" size={18} />}
                <span className="font-bold text-lg">{event.name}</span>
              </div>
              <span className="text-sm font-sans text-muted-foreground" dir="ltr">
                {toArabicNumerals(event.date)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
