import { useQuery } from "@tanstack/react-query";

export interface Chapter {
  id: number;
  name_arabic: string;
  name_simple: string;
  verses_count: number;
  revelation_place: "makkah" | "madinah";
}

export interface Verse {
  id: number;
  verse_key: string;
  text_uthmani: string;
}

export function useChapters() {
  return useQuery({
    queryKey: ["quran-chapters"],
    queryFn: async () => {
      const res = await fetch("https://api.quran.com/api/v4/chapters?language=ar");
      if (!res.ok) throw new Error("Failed to fetch chapters");
      const json = await res.json();
      return json.chapters as Chapter[];
    },
    staleTime: Infinity, // Seldom changes
  });
}

export function useVerses(chapterId: number) {
  return useQuery({
    queryKey: ["quran-verses", chapterId],
    queryFn: async () => {
      const res = await fetch(
        `https://api.quran.com/api/v4/verses/by_chapter/${chapterId}?language=ar&words=false&fields=text_uthmani&per_page=300`
      );
      if (!res.ok) throw new Error("Failed to fetch verses");
      const json = await res.json();
      return json.verses as Verse[];
    },
    enabled: !!chapterId,
    staleTime: Infinity, // Cache for offline-like feel after first load
  });
}
