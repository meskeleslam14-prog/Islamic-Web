import { useState } from "react";
import { Link } from "wouter";
import { useChapters } from "@/hooks/use-quran";
import { Search } from "lucide-react";
import { toArabicNumerals } from "@/lib/utils";

export default function Quran() {
  const { data: chapters, isLoading } = useChapters();
  const [search, setSearch] = useState("");

  const filtered = chapters?.filter(c => 
    c.name_arabic.includes(search) || c.name_simple.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full">
      <div 
        className="pt-12 pb-6 px-6 bg-cover bg-center border-b border-border relative"
        style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/quran-header.png)` }}
      >
        <div className="absolute inset-0 bg-background/80 backdrop-blur-[2px]" />
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-4 font-amiri text-primary">القرآن الكريم</h1>
          <div className="relative">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
            <input 
              type="text" 
              placeholder="ابحث عن سورة..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-card/90 border border-border/50 text-foreground placeholder:text-muted-foreground rounded-2xl py-3 pr-12 pl-4 focus:outline-none focus:ring-2 focus:ring-primary backdrop-blur-sm"
            />
          </div>
        </div>
      </div>

      <div className="flex-1 p-4 space-y-3">
        {isLoading ? (
          Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="h-20 rounded-2xl bg-card animate-pulse" />
          ))
        ) : (
          filtered?.map((chapter) => (
            <Link 
              key={chapter.id} 
              href={`/quran/${chapter.id}`}
              className="flex items-center p-4 rounded-2xl bg-card border border-border hover:border-primary/50 transition-all hover:shadow-lg group block"
            >
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold ml-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                {toArabicNumerals(chapter.id)}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg">{chapter.name_arabic}</h3>
                <p className="text-xs text-muted-foreground">
                  {chapter.revelation_place === 'makkah' ? 'مكية' : 'مدنية'} • {toArabicNumerals(chapter.verses_count)} آية
                </p>
              </div>
              <div className="text-primary opacity-0 group-hover:opacity-100 transition-opacity transform -translate-x-2 group-hover:translate-x-0">
                ←
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
