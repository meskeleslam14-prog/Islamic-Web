import { useState, useRef, useEffect } from "react";
import { useRoute, Link } from "wouter";
import { useVerses, useChapters } from "@/hooks/use-quran";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  ArrowRight,
  Settings2,
  ChevronUp,
  Bookmark,
  BookmarkCheck,
} from "lucide-react";
import { toArabicNumerals, cn } from "@/lib/utils";
const getRevelationPlace = (id: number): string => {
  const medinanSurahs = [
    2, 3, 4, 5, 8, 9, 13, 22, 24, 33, 47, 48, 49, 55, 57, 58, 59, 60, 61, 62,
    63, 64, 65, 66, 76, 98, 99, 110,
  ];
  return medinanSurahs.includes(id) ? "madinah" : "makkah";
};
const LAST_READ_KEY = "mesk-last-read";
const BOOKMARKS_KEY = "mesk-bookmarks";

interface Bookmark {
  chapterId: number;
  chapterName: string;
  verseIdx: number;
  text: string;
}

const RECITERS = [
  { id: "Alafasy_128kbps", name: "مشاري راشد العفاسي" },
  { id: "Abdurrahmaan_As-Sudais_192kbps", name: "عبد الرحمن السديس" },
  { id: "MaherAlMuaiqly128kbps", name: "ماهر المعيقلي" },
  { id: "Saad_Al-Ghamdi_128kbps", name: "سعد الغامدي" },
  { id: "Abdul_Basit_Murattal_128kbps", name: "عبد الباسط عبد الصمد" },
  { id: "Husary_128kbps", name: "محمود خليل الحصري" },
  { id: "Minshawy_Murattal_128kbps", name: "محمد صديق المنشاوي" },
  { id: "AhmedAlAjami_128kbps", name: "أحمد الأعجمي" },
  { id: "Nasser_Alqatami_128kbps", name: "ناصر القطامي" },
  { id: "Ibrahim_Akhdar_128kbps", name: "إبراهيم الأخضر" },
  { id: "Mohammad_al_Tablaway_128kbps", name: "محمد الطبلاوي" },
  { id: "Khalid_Hussain_128kbps", name: "خالد القحطاني" },
];

export default function Surah() {
  const [, params] = useRoute("/quran/:id");
  const chapterId = Number(params?.id);

  const { data: chapters } = useChapters();
  const chapter = chapters?.find((c) => c.id === chapterId);
  const { data: verses, isLoading } = useVerses(chapterId);

  const [currentVerseIdx, setCurrentVerseIdx] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [reciter, setReciter] = useState(
    () => localStorage.getItem("mesk-reciter") || RECITERS[0].id,
  );
  const [showSettings, setShowSettings] = useState(false);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || "[]");
    } catch {
      return [];
    }
  });

  const bookmarkedIdx = new Set(
    bookmarks.filter((b) => b.chapterId === chapterId).map((b) => b.verseIdx),
  );

  const saveLastRead = (verseIdx: number) => {
    if (!chapter) return;
    localStorage.setItem(
      LAST_READ_KEY,
      JSON.stringify({
        chapterId,
        chapterName: chapter.name_arabic,
        verseIdx,
      }),
    );
  };

  const toggleBookmark = () => {
    if (currentVerseIdx === null || !verses || !chapter) return;
    const verse = verses[currentVerseIdx];
    if (!verse) return;
    const existing = bookmarks.findIndex(
      (b) => b.chapterId === chapterId && b.verseIdx === currentVerseIdx,
    );
    let updated: Bookmark[];
    if (existing >= 0) {
      updated = bookmarks.filter((_, i) => i !== existing);
    } else {
      updated = [
        {
          chapterId,
          chapterName: chapter.name_arabic,
          verseIdx: currentVerseIdx,
          text: verse.text_uthmani.slice(0, 80),
        },
        ...bookmarks,
      ];
    }
    setBookmarks(updated);
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(updated));
    if (navigator.vibrate) navigator.vibrate(15);
  };

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const verseRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const contentRef = useRef<HTMLDivElement>(null);

  /* ── helpers ──────────────────────────────────────── */
  const getAudioUrl = (chapId: number, verseNum: number) =>
    `https://everyayah.com/data/${reciter}/${String(chapId).padStart(3, "0")}${String(verseNum).padStart(3, "0")}.mp3`;

  const handleReciterChange = (id: string) => {
    setReciter(id);
    localStorage.setItem("mesk-reciter", id);
    setShowSettings(false);
    if (isPlaying && currentVerseIdx !== null) {
      setTimeout(() => audioRef.current?.play(), 100);
    }
  };

  const playVerse = (idx: number) => {
    setCurrentVerseIdx(idx);
    setIsPlaying(true);
    saveLastRead(idx);
  };

  const togglePlay = () => {
    if (currentVerseIdx === null && verses?.length) {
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

  const prevVerse = () => {
    if (currentVerseIdx !== null && currentVerseIdx > 0)
      playVerse(currentVerseIdx - 1);
  };

  const nextVerse = () => {
    if (
      verses &&
      currentVerseIdx !== null &&
      currentVerseIdx < verses.length - 1
    )
      playVerse(currentVerseIdx + 1);
  };

  const handleEnded = () => {
    if (
      verses &&
      currentVerseIdx !== null &&
      currentVerseIdx < verses.length - 1
    ) {
      setCurrentVerseIdx((prev) => (prev !== null ? prev + 1 : null));
    } else {
      setIsPlaying(false);
      setCurrentVerseIdx(null);
    }
  };

  /* ── load audio when verse / reciter changes ─────── */
  useEffect(() => {
    if (audioRef.current && currentVerseIdx !== null && verses) {
      audioRef.current.src = getAudioUrl(chapterId, currentVerseIdx + 1);
      if (isPlaying) audioRef.current.play().catch(console.error);
    }
  }, [currentVerseIdx, reciter]);

  /* ── scroll active verse into view ───────────────── */
  useEffect(() => {
    if (currentVerseIdx !== null) {
      verseRefs.current[currentVerseIdx]?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [currentVerseIdx]);

  return (
    <div
      className="flex flex-col h-full"
      style={{ fontFamily: "'Amiri', serif" }}
    >
      {/* ── Top Header ────────────────────────────────── */}
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur-md border-b border-border px-4 py-3 flex items-center justify-between">
        <Link
          href="/quran"
          className="p-2 rounded-full hover:bg-card text-foreground transition-colors"
        >
          <ArrowRight size={22} />
        </Link>

        <h1
          className="text-xl font-bold text-primary tracking-wide"
          style={{ fontFamily: "'Amiri', serif" }}
        >
          سورة {chapter?.name_arabic ?? "..."}
        </h1>

        <button
          onClick={() => setShowSettings((s) => !s)}
          className="p-2 rounded-full hover:bg-card text-foreground transition-colors"
        >
          {showSettings ? <ChevronUp size={22} /> : <Settings2 size={22} />}
        </button>
      </header>

      {/* ── Reciter Settings Panel ────────────────────── */}
      {showSettings && (
        <div className="bg-card border-b border-border px-4 py-3 space-y-2 animate-in slide-in-from-top-2 z-10">
          <p
            className="text-xs text-muted-foreground mb-1"
            style={{ fontFamily: "'Cairo', sans-serif" }}
          >
            اختر القارئ
          </p>
          <div className="flex flex-col gap-2">
            {RECITERS.map((r) => (
              <button
                key={r.id}
                onClick={() => handleReciterChange(r.id)}
                style={{ fontFamily: "'Cairo', sans-serif" }}
                className={cn(
                  "px-4 py-2.5 rounded-xl text-right text-sm transition-all",
                  reciter === r.id
                    ? "bg-primary text-primary-foreground font-bold shadow-md"
                    : "bg-background border border-border hover:border-primary/50 text-foreground",
                )}
              >
                {r.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Mushaf Content ────────────────────────────── */}
      <div ref={contentRef} className="flex-1 overflow-y-auto pb-36 px-3 pt-4">
        {/* Ornamental page frame */}
        <div
          className="relative mx-auto rounded-2xl overflow-hidden"
          style={{
            border: "3px solid",
            borderColor: "rgba(74,222,128,0.35)",
            boxShadow:
              "0 0 0 1px rgba(74,222,128,0.12), inset 0 0 40px rgba(0,0,0,0.4)",
            background:
              "linear-gradient(160deg, hsl(0,0%,7%) 0%, hsl(0,0%,5%) 100%)",
          }}
        >
          {/* Inner decorative border line */}
          <div
            className="absolute inset-2 rounded-xl pointer-events-none"
            style={{ border: "1px solid rgba(74,222,128,0.18)" }}
          />

          {/* Corner ornaments */}
          {[
            "top-1 right-1",
            "top-1 left-1",
            "bottom-1 right-1",
            "bottom-1 left-1",
          ].map((pos, i) => (
            <div
              key={i}
              className={`absolute ${pos} w-8 h-8 pointer-events-none`}
              style={{
                backgroundImage:
                  "radial-gradient(circle at center, rgba(74,222,128,0.5) 1px, transparent 1px)",
                backgroundSize: "4px 4px",
                opacity: 0.4,
              }}
            />
          ))}

          <div className="px-4 pt-6 pb-6">
            {/* Surah Name Banner */}
            <div
              className="text-center mb-5 py-3 relative"
              style={{
                borderBottom: "1px solid rgba(74,222,128,0.3)",
                borderTop: "1px solid rgba(74,222,128,0.3)",
              }}
            >
              <div className="flex items-center justify-center gap-2">
                <span className="text-primary/40 text-xl select-none">﴾</span>
                <span
                  className="text-2xl font-bold text-primary tracking-widest"
                  style={{ fontFamily: "'Amiri', serif" }}
                >
                  سُورَةُ {chapter?.name_arabic ?? ""}
                </span>
                <span className="text-primary/40 text-xl select-none">﴿</span>
              </div>
              {chapter && (
                <p
                  className="text-xs text-muted-foreground mt-1"
                  style={{ fontFamily: "'Cairo', sans-serif" }}
                >
                  {chapter && (
                    <p
                      className="text-xs text-muted-foreground mt-1"
                      style={{ fontFamily: "'Cairo', sans-serif" }}
                    >
                      <p
                        className="text-xs text-muted-foreground mt-1"
                        style={{ fontFamily: "'Cairo', sans-serif" }}
                      >
                        {getRevelationPlace(chapterId) === "makkah"
                          ? "مكية"
                          : "مدنية"}{" "}
                        — {toArabicNumerals(chapter?.verses_count || 0)} آية
                      </p>
                    </p>
                  )}
                  ;
                </p>
              )}
            </div>

            {/* Bismillah */}
            {chapterId !== 1 && chapterId !== 9 && (
              <div
                className="text-center text-2xl mb-5 pb-4 text-foreground/90 leading-relaxed"
                style={{
                  fontFamily: "'Amiri', serif",
                  borderBottom: "1px dotted rgba(74,222,128,0.2)",
                }}
              >
                بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
              </div>
            )}

            {/* Loading */}
            {isLoading && (
              <div
                className="text-center text-muted-foreground py-12 text-lg animate-pulse"
                style={{ fontFamily: "'Cairo', sans-serif" }}
              >
                جاري التحميل...
              </div>
            )}

            {/* Continuous Mushaf Text */}
            {!isLoading && verses && (
              <p
                dir="rtl"
                className="text-right leading-[2.6] text-foreground/95"
                style={{
                  fontFamily: "'Amiri', serif",
                  fontSize: "1.35rem",
                  textAlign: "justify",
                  wordSpacing: "0.05em",
                }}
              >
                {verses.map((verse, idx) => (
                  <span key={verse.id}>
                    {/* Verse text */}
                    <span
                      ref={(el) => {
                        verseRefs.current[idx] = el;
                      }}
                      onClick={() => playVerse(idx)}
                      className={cn(
                        "cursor-pointer transition-colors duration-300 rounded-sm px-0.5",
                        currentVerseIdx === idx
                          ? "text-primary bg-primary/10"
                          : "hover:text-primary/80",
                      )}
                    >
                      {verse.text_uthmani}
                    </span>
                    {/* Verse number medallion — inline, exactly like Mushaf */}{" "}
                    <span
                      onClick={() => playVerse(idx)}
                      className={cn(
                        "inline-flex items-center justify-center cursor-pointer",
                        "font-bold transition-all duration-300 align-middle mx-0.5",
                        currentVerseIdx === idx
                          ? "text-primary"
                          : "text-primary/70",
                      )}
                      style={{
                        fontFamily: "'Amiri', serif",
                        fontSize: "1.1rem",
                        width: "1.8em",
                        height: "1.8em",
                        borderRadius: "50%",
                        border: `1px solid ${currentVerseIdx === idx ? "rgba(74,222,128,0.7)" : "rgba(74,222,128,0.3)"}`,
                        display: "inline-flex",
                        lineHeight: 1,
                        background:
                          currentVerseIdx === idx
                            ? "rgba(74,222,128,0.12)"
                            : "transparent",
                        boxShadow:
                          currentVerseIdx === idx
                            ? "0 0 8px rgba(74,222,128,0.3)"
                            : "none",
                        verticalAlign: "middle",
                        position: "relative",
                        top: "-0.05em",
                      }}
                    >
                      {toArabicNumerals(idx + 1)}
                    </span>{" "}
                  </span>
                ))}
              </p>
            )}
          </div>
        </div>

        {/* Bottom padding so last verse isn't hidden behind player */}
        <div className="h-4" />
      </div>

      {/* ── Audio Player ──────────────────────────────── */}
      <div className="fixed bottom-[4.5rem] inset-x-0 z-40 flex justify-center px-3">
        <div
          className="w-full max-w-md bg-card/95 backdrop-blur-xl border border-border rounded-2xl px-4 py-3 shadow-2xl flex items-center justify-between gap-3"
          style={{ fontFamily: "'Cairo', sans-serif" }}
        >
          <audio ref={audioRef} onEnded={handleEnded} />

          {/* Bookmark button */}
          <button
            onClick={toggleBookmark}
            disabled={currentVerseIdx === null}
            className={cn(
              "p-2 rounded-full transition-all shrink-0 disabled:opacity-30",
              currentVerseIdx !== null && bookmarkedIdx.has(currentVerseIdx)
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground",
            )}
            title="حفظ الآية"
          >
            {currentVerseIdx !== null && bookmarkedIdx.has(currentVerseIdx) ? (
              <BookmarkCheck size={18} />
            ) : (
              <Bookmark size={18} />
            )}
          </button>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold truncate text-foreground">
              {chapter?.name_arabic ?? ""}
              {currentVerseIdx !== null
                ? ` ∙ الآية ${toArabicNumerals(currentVerseIdx + 1)}`
                : " ∙ اضغط للتشغيل"}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {RECITERS.find((r) => r.id === reciter)?.name}
            </p>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={prevVerse}
              disabled={currentVerseIdx === null || currentVerseIdx === 0}
              className="p-2 rounded-full hover:bg-muted disabled:opacity-30 transition-all text-foreground"
            >
              <SkipForward size={18} />
            </button>

            <button
              onClick={togglePlay}
              className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-transform"
            >
              {isPlaying ? (
                <Pause size={20} />
              ) : (
                <Play size={20} className="mr-[-2px]" />
              )}
            </button>

            <button
              onClick={nextVerse}
              disabled={
                !verses ||
                currentVerseIdx === null ||
                currentVerseIdx >= (verses?.length ?? 0) - 1
              }
              className="p-2 rounded-full hover:bg-muted disabled:opacity-30 transition-all text-foreground"
            >
              <SkipBack size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
