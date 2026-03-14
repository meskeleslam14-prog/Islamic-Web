import { useState, useRef, useEffect } from "react";
import { useRoute, Link } from "wouter";
import { useVerses, useChapters } from "@/hooks/use-quran";
import { Play, Pause, ArrowRight, Settings2 } from "lucide-react";
import { toArabicNumerals, cn } from "@/lib/utils";

const RECITERS = [
  { id: "Alafasy_128kbps", name: "مشاري العفاسي" },
  { id: "Abdurrahmaan_As-Sudais_192kbps", name: "عبد الرحمن السديس" },
  { id: "MaherAlMuaiqly128kbps", name: "ماهر المعيقلي" },
  { id: "Saad_Al-Ghamdi_128kbps", name: "سعد الغامدي" }
];

export default function Surah() {
  const [, params] = useRoute("/quran/:id");
  const chapterId = Number(params?.id);
  
  const { data: chapters } = useChapters();
  const chapter = chapters?.find(c => c.id === chapterId);
  const { data: verses, isLoading } = useVerses(chapterId);

  const [currentVerseIdx, setCurrentVerseIdx] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [reciter, setReciter] = useState(() => localStorage.getItem("mesk-reciter") || RECITERS[0].id);
  const [showSettings, setShowSettings] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleReciterChange = (id: string) => {
    setReciter(id);
    localStorage.setItem("mesk-reciter", id);
    if (isPlaying) {
      setTimeout(() => audioRef.current?.play(), 100);
    }
  };

  const playVerse = (idx: number) => {
    setCurrentVerseIdx(idx);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    if (currentVerseIdx === null && verses && verses.length > 0) {
      playVerse(0);
      return;
    }
    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    } else {
      audioRef.current?.play();
      setIsPlaying(true);
    }
  };

  const getAudioUrl = (chapId: number, verseNum: number) => {
    const cStr = String(chapId).padStart(3, '0');
    const vStr = String(verseNum).padStart(3, '0');
    return `https://everyayah.com/data/${reciter}/${cStr}${vStr}.mp3`;
  };

  useEffect(() => {
    if (audioRef.current && isPlaying && currentVerseIdx !== null && verses) {
      const verseIdInChapter = currentVerseIdx + 1;
      audioRef.current.src = getAudioUrl(chapterId, verseIdInChapter);
      audioRef.current.play().catch(console.error);
    }
  }, [currentVerseIdx, reciter]);

  const handleEnded = () => {
    if (verses && currentVerseIdx !== null && currentVerseIdx < verses.length - 1) {
      setCurrentVerseIdx(currentVerseIdx + 1);
    } else {
      setIsPlaying(false);
      setCurrentVerseIdx(null);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-background/90 backdrop-blur-md border-b border-border p-4 flex items-center justify-between">
        <Link href="/quran" className="p-2 rounded-full hover:bg-card text-foreground transition-colors">
          <ArrowRight size={24} />
        </Link>
        <h1 className="text-xl font-bold font-amiri text-primary">سورة {chapter?.name_arabic || "..."}</h1>
        <button onClick={() => setShowSettings(!showSettings)} className="p-2 rounded-full hover:bg-card text-foreground transition-colors">
          <Settings2 size={24} />
        </button>
      </header>

      {/* Settings Panel */}
      {showSettings && (
        <div className="bg-card border-b border-border p-4 space-y-4 animate-in slide-in-from-top-2">
          <div>
            <label className="text-sm text-muted-foreground block mb-2">اختر القارئ</label>
            <div className="grid gap-2">
              {RECITERS.map(r => (
                <button
                  key={r.id}
                  onClick={() => handleReciterChange(r.id)}
                  className={cn(
                    "px-4 py-2 rounded-xl text-right transition-all",
                    reciter === r.id ? "bg-primary text-primary-foreground font-bold" : "bg-background border border-border hover:border-primary/50"
                  )}
                >
                  {r.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Verses */}
      <div className="flex-1 overflow-y-auto p-4 pb-32 space-y-6">
        {/* Bismillah for all except Tawbah */}
        {chapterId !== 1 && chapterId !== 9 && (
          <div className="text-center font-amiri text-2xl py-6 text-accent">
            بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
          </div>
        )}

        {isLoading ? (
          <div className="space-y-4 text-center opacity-50">جاري التحميل...</div>
        ) : (
          verses?.map((verse, idx) => (
            <div 
              key={verse.id}
              onClick={() => playVerse(idx)}
              className={cn(
                "p-5 rounded-2xl cursor-pointer transition-all duration-300",
                currentVerseIdx === idx 
                  ? "bg-primary/10 border border-primary/30 shadow-[0_0_15px_rgba(74,222,128,0.1)]" 
                  : "hover:bg-card border border-transparent"
              )}
            >
              <p className="font-amiri text-2xl leading-[2.5] text-justify text-foreground" dir="rtl">
                {verse.text_uthmani}
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-primary/30 text-primary text-sm mx-2 font-sans relative top-1">
                  {toArabicNumerals(idx + 1)}
                </span>
              </p>
            </div>
          ))
        )}
      </div>

      {/* Audio Player Bar */}
      <div className="fixed bottom-20 left-0 right-0 w-full max-w-md mx-auto p-4">
        <div className="bg-card/90 backdrop-blur-xl border border-border rounded-3xl p-4 shadow-2xl flex items-center justify-between">
          <audio ref={audioRef} onEnded={handleEnded} />
          
          <div className="flex flex-col">
            <span className="text-sm font-bold">
              {chapter?.name_arabic || ""} 
              {currentVerseIdx !== null ? ` - آية ${toArabicNumerals(currentVerseIdx + 1)}` : ""}
            </span>
            <span className="text-xs text-muted-foreground">
              {RECITERS.find(r => r.id === reciter)?.name}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={togglePlay}
              className="w-14 h-14 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-transform"
            >
              {isPlaying ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
