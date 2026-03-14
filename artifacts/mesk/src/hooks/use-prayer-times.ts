import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";

const MECCA_COORDS = { latitude: 21.4225, longitude: 39.8262 };

export interface PrayerTimings {
  Fajr: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
  [key: string]: string;
}

export interface HijriDate {
  date: string;
  day: string;
  month: { ar: string };
  year: string;
  designation: { abbreviated: string; expanded: string };
}

export function usePrayerTimes(coords: { latitude: number; longitude: number } | null) {
  const targetCoords = coords || MECCA_COORDS;
  const today = format(new Date(), "dd-MM-yyyy");

  return useQuery({
    queryKey: ["prayer-times", targetCoords.latitude, targetCoords.longitude, today],
    queryFn: async () => {
      const res = await fetch(
        `https://api.aladhan.com/v1/timings/${today}?latitude=${targetCoords.latitude}&longitude=${targetCoords.longitude}&method=2`
      );
      if (!res.ok) throw new Error("Failed to fetch prayer times");
      const json = await res.json();
      return {
        timings: json.data.timings as PrayerTimings,
        hijri: json.data.date.hijri as HijriDate,
      };
    },
    staleTime: 1000 * 60 * 60 * 12, // 12 hours
  });
}
