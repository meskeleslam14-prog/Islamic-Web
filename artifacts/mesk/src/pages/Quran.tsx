import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { useChapters } from "@/hooks/use-quran";
import { Search, CheckCircle2, Circle, BookMarked, Clock, X, ChevronLeft } from "lucide-react";
import { toArabicNumerals, cn } from "@/lib/utils";

const KHATM_KEY     = "mesk-khatm";
const LAST_READ_KEY = "mesk-last-read";
const BOOKMARKS_KEY = "mesk-bookmarks";

type Tab = "surahs" | "search" | "khatm";

interface SearchResult {
  verse_key: string;
  chapter_id: number;
  verse_number: number;
  text_uthmani: string;
  chapter_name?: string;
}

interface LastRead { chapterId: number; chapterName: string; verseIdx: number; }
interface Bookmark { chapterId: number; chapterName: string; verseIdx: number; text: string; }

export default function Quran() {
  const { data: chapters, isLoading } = useChapters();

  const [tab, setTab]         = useState<Tab>("surahs");
  const [search, setSearch]   = useState("");
  const [khatm, setKhatm]     = useState<Set<number>>(() => {
    try { return new Set(JSON.parse(localStorage.getItem(KHATM_KEY) || "[]")); }
    catch { return new Set(); }
  });
  const [lastRead, setLastRead] = useState<LastRead | null>(() => {
    try { return JSON.parse(localStorage.getItem(LAST_READ_KEY) || "null"); }
    catch { return null; }
  });
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(() => {
    try { return JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || "[]"); }
    catch { return []; }
  });

  // Verse search state
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching]         = useState(false);
  const [searchError, setSearchError]     = useState("");
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Toggle khatm for a surah
  const toggleKhatm = (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const updated = new Set(khatm);
    if (updated.has(id)) updated.delete(id);
    else updated.add(id);
    setKhatm(updated);
    localStorage.setItem(KHATM_KEY, JSON.stringify([...updated]));
  };

  // Search verse text via quran.com API
  useEffect(() => {
    if (tab !== "search" || !search.trim()) { setSearchResults([]); return; }
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(async () => {
      setSearching(true);
      setSearchError("");
      try {
        const res = await fetch(
          `https://api.quran.com/api/v4/search?q=${encodeURIComponent(search.trim())}&size=25&language=ar&page=1`
        );
        const data = await res.json();
        const results: SearchResult[] = (data.search?.results || []).map((r: any) => ({
          verse_key:    r.verse_key,
          chapter_id:   r.chapter_id,
          verse_number: r.verse_number,
          text_uthmani: r.text_uthmani,
          chapter_name: chapters?.find(c => c.id === r.chapter_id)?.name_arabic || "",
        }));
        setSearchResults(results);
      } catch {
        setSearchError("تعذّر البحث، تحقق من الاتصال وحاول مجدداً");
      } finally {
        setSearching(false);
      }
    }, 600);
    return () => { if (searchTimeout.current) clearTimeout(searchTimeout.current); };
  }, [search, tab, chapters]);

  // Filtered surah list (by surah name only)
  const nameSearch = tab === "surahs" ? search.trim() : "";
  const filtered = chapters?.filter(c =>
    !nameSearch || c.name_arabic.includes(nameSearch) || c.name_simple.toLowerCase().includes(nameSearch.toLowerCase())
  );

  const khatmCount = khatm.size;
  const khatmPct   = Math.round((khatmCount / 114) * 100);

  const removeBookmark = (i: number) => {
    const updated = bookmarks.filter((_, idx) => idx !== i);
    setBookmarks(updated);
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(updated));
  };

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: "'Cairo', sans-serif" }}>
      {/* ── Header ─────────────────────────────────── */}
      <div
        className="pt-10 pb-4 px-5 bg-cover bg-center border-b border-border relative"
        style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/quran-header.png)` }}
      >
        <div className="absolute inset-0 bg-background/80 backdrop-blur-[2px]" />
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-3 font-amiri text-primary">القرآن الكريم</h1>

          {/* Search bar */}
          <div className="relative mb-3">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <input
              type="text"
              placeholder={tab === "search" ? "ابحث في آيات القرآن..." : "ابحث عن سورة..."}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-card/90 border border-border/50 text-foreground placeholder:text-muted-foreground rounded-2xl py-2.5 pr-11 pl-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary backdrop-blur-sm"
            />
          </div>

          {/* Tabs */}
          <div className="flex gap-2">
            {([
              { id: "surahs", label: "السور" },
              { id: "search", label: "بحث الآيات" },
              { id: "khatm",  label: `الختمة ${toArabicNumerals(khatmCount)}/١١٤` },
            ] as { id: Tab; label: string }[]).map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-bold transition-all",
                  tab === t.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-card/80 text-muted-foreground border border-border/50"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Content ────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto">

        {/* Last Read Banner */}
        {lastRead && tab === "surahs" && (
          <div className="mx-4 mt-4 mb-1">
            <Link
              href={`/quran/${lastRead.chapterId}`}
              className="flex items-center gap-3 bg-primary/10 border border-primary/25 rounded-2xl px-4 py-3 group hover:border-primary/50 transition-all"
            >
              <Clock size={16} className="text-primary shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-primary font-bold">آخر قراءة</p>
                <p className="text-sm font-bold text-foreground truncate">
                  سورة {lastRead.chapterName}
                  {lastRead.verseIdx >= 0 ? ` — الآية ${toArabicNumerals(lastRead.verseIdx + 1)}` : ""}
                </p>
              </div>
              <ChevronLeft size={16} className="text-primary/60 group-hover:text-primary transition-colors" />
            </Link>
          </div>
        )}

        {/* Bookmarks */}
        {bookmarks.length > 0 && tab === "surahs" && (
          <div className="mx-4 mt-3 mb-1">
            <p className="text-xs font-bold text-muted-foreground mb-2 flex items-center gap-1.5">
              <BookMarked size={12} className="text-primary" /> الآيات المحفوظة
            </p>
            <div className="space-y-2">
              {bookmarks.map((bm, i) => (
                <div key={i} className="flex items-center gap-2 bg-card border border-border rounded-xl px-3 py-2">
                  <Link href={`/quran/${bm.chapterId}`} className="flex-1 min-w-0">
                    <p className="text-xs text-primary font-bold">{bm.chapterName} — آية {toArabicNumerals(bm.verseIdx + 1)}</p>
                    <p className="text-xs text-foreground/70 truncate mt-0.5" style={{ fontFamily: "'Amiri', serif" }}>
                      {bm.text}
                    </p>
                  </Link>
                  <button onClick={() => removeBookmark(i)} className="text-muted-foreground/40 hover:text-destructive transition-colors shrink-0">
                    <X size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Tab: Surahs ──────────────────────────── */}
        {tab === "surahs" && (
          <div className="p-4 space-y-2.5">
            {isLoading
              ? Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="h-16 rounded-2xl bg-card animate-pulse" />
                ))
              : filtered?.map(chapter => {
                  const done = khatm.has(chapter.id);
                  return (
                    <Link
                      key={chapter.id}
                      href={`/quran/${chapter.id}`}
                      className="flex items-center gap-3 p-4 rounded-2xl bg-card border border-border hover:border-primary/50 transition-all group block"
                    >
                      <button
                        onClick={e => toggleKhatm(chapter.id, e)}
                        className="shrink-0 transition-all"
                        title={done ? "إلغاء التحديد" : "تحديد كمقروءة"}
                      >
                        {done
                          ? <CheckCircle2 size={22} className="text-primary" />
                          : <Circle size={22} className="text-muted-foreground/30 group-hover:text-muted-foreground/60" />
                        }
                      </button>
                      <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-bold group-hover:bg-primary group-hover:text-primary-foreground transition-colors shrink-0">
                        {toArabicNumerals(chapter.id)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className={cn("font-bold text-base", done && "text-primary/80")}>{chapter.name_arabic}</h3>
                        <p className="text-xs text-muted-foreground">
                          {chapter.revelation_place === "makkah" ? "مكية" : "مدنية"} • {toArabicNumerals(chapter.verses_count)} آية
                        </p>
                      </div>
                    </Link>
                  );
                })}
          </div>
        )}

        {/* ── Tab: Verse Search ─────────────────────── */}
        {tab === "search" && (
          <div className="p-4">
            {!search.trim() && (
              <div className="text-center py-12 text-muted-foreground">
                <Search size={36} className="mx-auto mb-3 opacity-30" />
                <p className="text-sm">اكتب كلمة أو جزءاً من آية للبحث</p>
              </div>
            )}
            {searching && (
              <div className="text-center py-12">
                <div className="w-10 h-10 rounded-full border-2 border-primary/30 border-t-primary animate-spin mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">جاري البحث...</p>
              </div>
            )}
            {searchError && (
              <div className="text-center py-8 text-destructive text-sm">{searchError}</div>
            )}
            {!searching && searchResults.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground mb-2">
                  {toArabicNumerals(searchResults.length)} نتيجة لـ "{search}"
                </p>
                {searchResults.map(r => (
                  <Link
                    key={r.verse_key}
                    href={`/quran/${r.chapter_id}`}
                    className="block bg-card border border-border rounded-2xl p-4 hover:border-primary/40 transition-all"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
                        {r.chapter_name || `سورة ${toArabicNumerals(r.chapter_id)}`}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        الآية {toArabicNumerals(r.verse_number)}
                      </span>
                    </div>
                    <p
                      className="text-base leading-loose text-foreground/90 text-right"
                      style={{ fontFamily: "'Amiri', serif" }}
                      dangerouslySetInnerHTML={{ __html: r.text_uthmani }}
                    />
                  </Link>
                ))}
              </div>
            )}
            {!searching && search.trim() && searchResults.length === 0 && !searchError && (
              <div className="text-center py-10 text-muted-foreground text-sm">
                لا توجد نتائج لـ "{search}"
              </div>
            )}
          </div>
        )}

        {/* ── Tab: Khatm ───────────────────────────── */}
        {tab === "khatm" && (
          <div className="p-4">
            {/* Progress */}
            <div className="bg-card border border-border rounded-3xl p-5 mb-4">
              <div className="flex justify-between items-baseline mb-3">
                <p className="font-bold text-lg">تقدم الختمة</p>
                <p className="text-2xl font-bold text-primary">{toArabicNumerals(khatmPct)}٪</p>
              </div>
              <div className="h-3 bg-muted rounded-full overflow-hidden mb-2">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{ width: `${khatmPct}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground text-center">
                {toArabicNumerals(khatmCount)} من {toArabicNumerals(114)} سورة
              </p>
            </div>

            {/* Surah checkboxes grid */}
            <div className="grid grid-cols-2 gap-2">
              {chapters?.map(chapter => {
                const done = khatm.has(chapter.id);
                return (
                  <button
                    key={chapter.id}
                    onClick={e => toggleKhatm(chapter.id, e as any)}
                    className={cn(
                      "flex items-center gap-2 p-3 rounded-2xl border text-right transition-all",
                      done
                        ? "bg-primary/10 border-primary/30 text-primary"
                        : "bg-card border-border text-foreground hover:border-primary/30"
                    )}
                  >
                    {done
                      ? <CheckCircle2 size={18} className="text-primary shrink-0" />
                      : <Circle size={18} className="text-muted-foreground/30 shrink-0" />
                    }
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">{chapter.name_arabic}</p>
                      <p className="text-[10px] text-muted-foreground">{toArabicNumerals(chapter.id)}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
