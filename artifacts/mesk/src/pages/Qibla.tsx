import { useState, useEffect, useRef, useCallback } from "react";
import { MapPin, Compass, RefreshCw, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const KAABA = { lat: 21.4225, lng: 39.8262 };

function toRad(deg: number) { return (deg * Math.PI) / 180; }
function toDeg(rad: number) { return (rad * 180) / Math.PI; }

function calcQibla(lat: number, lng: number): number {
  const φ1 = toRad(lat);
  const φ2 = toRad(KAABA.lat);
  const Δλ = toRad(KAABA.lng - lng);
  const x = Math.sin(Δλ) * Math.cos(φ2);
  const y = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  const bearing = toDeg(Math.atan2(x, y));
  return (bearing + 360) % 360;
}

function calcDistance(lat: number, lng: number): number {
  const R = 6371;
  const dLat = toRad(KAABA.lat - lat);
  const dLng = toRad(KAABA.lng - lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat)) * Math.cos(toRad(KAABA.lat)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function Qibla() {
  const [location, setLocation]       = useState<{ lat: number; lng: number } | null>(null);
  const [cityName, setCityName]        = useState<string>("");
  const [qiblaAngle, setQiblaAngle]    = useState<number | null>(null);
  const [distance, setDistance]        = useState<number | null>(null);
  const [compassHeading, setCompassHeading] = useState<number>(0);
  const [hasCompass, setHasCompass]    = useState(false);
  const [permError, setPermError]      = useState<string>("");
  const [loading, setLoading]          = useState(true);

  const orientationRef = useRef<((e: DeviceOrientationEvent) => void) | null>(null);

  /* ── Get reverse geocode city ──────────────────────── */
  const fetchCity = async (lat: number, lng: number) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=ar`,
        { headers: { "User-Agent": "mesk-app/1.0" } }
      );
      const data = await res.json();
      const city =
        data.address?.city ||
        data.address?.town ||
        data.address?.village ||
        data.address?.county ||
        "";
      setCityName(city);
    } catch { /* silent */ }
  };

  /* ── Get geolocation ───────────────────────────────── */
  const getLocation = useCallback(() => {
    setLoading(true);
    setPermError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setLocation({ lat, lng });
        setQiblaAngle(calcQibla(lat, lng));
        setDistance(Math.round(calcDistance(lat, lng)));
        fetchCity(lat, lng);
        setLoading(false);
      },
      (err) => {
        setPermError(
          err.code === 1
            ? "يرجى السماح بالوصول إلى الموقع لتحديد اتجاه القبلة"
            : "تعذّر تحديد موقعك، حاول مجدداً"
        );
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  useEffect(() => { getLocation(); }, [getLocation]);

  /* ── Device Compass ────────────────────────────────── */
  useEffect(() => {
    const handler = (e: DeviceOrientationEvent) => {
      // iOS: webkitCompassHeading; Android: 360 - alpha
      const heading =
        (e as any).webkitCompassHeading !== undefined
          ? (e as any).webkitCompassHeading
          : e.alpha !== null
          ? (360 - e.alpha) % 360
          : null;
      if (heading !== null) {
        setHasCompass(true);
        setCompassHeading(heading);
      }
    };
    orientationRef.current = handler;

    const DevOriEvt = DeviceOrientationEvent as any;
    if (typeof DevOriEvt.requestPermission === "function") {
      DevOriEvt.requestPermission()
        .then((res: string) => {
          if (res === "granted") window.addEventListener("deviceorientation", handler, true);
        })
        .catch(() => {});
    } else {
      window.addEventListener("deviceorientation", handler, true);
    }

    return () => {
      if (orientationRef.current)
        window.removeEventListener("deviceorientation", orientationRef.current, true);
    };
  }, []);

  /* ── needle rotation ───────────────────────────────── */
  // needleAngle = qibla bearing relative to current device heading
  const needleAngle =
    qiblaAngle !== null
      ? hasCompass
        ? (qiblaAngle - compassHeading + 360) % 360
        : qiblaAngle
      : 0;

  /* ── cardinal label ────────────────────────────────── */
  const cardinal = (deg: number) => {
    const dirs = ["شمال","شمال شرق","شرق","جنوب شرق","جنوب","جنوب غرب","غرب","شمال غرب"];
    return dirs[Math.round(deg / 45) % 8];
  };

  return (
    <div className="min-h-full flex flex-col" style={{ fontFamily: "'Cairo', sans-serif" }}>
      {/* Header */}
      <div className="px-5 pt-8 pb-2 text-center">
        <h1 className="text-2xl font-bold text-foreground mb-1">اتجاه القبلة</h1>
        <p className="text-xs text-muted-foreground">
          {cityName ? `موقعك: ${cityName}` : "جاري تحديد موقعك..."}
        </p>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-8 gap-8">

        {/* Error state */}
        {permError && (
          <div className="bg-destructive/10 border border-destructive/30 rounded-2xl p-5 text-center w-full">
            <AlertCircle size={28} className="text-destructive mx-auto mb-2" />
            <p className="text-sm text-foreground/80 mb-4">{permError}</p>
            <button
              onClick={getLocation}
              className="flex items-center gap-2 mx-auto px-5 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-bold"
            >
              <RefreshCw size={15} /> إعادة المحاولة
            </button>
          </div>
        )}

        {/* Loading */}
        {loading && !permError && (
          <div className="text-center">
            <div className="w-20 h-20 rounded-full border-4 border-primary/30 border-t-primary animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground text-sm">جاري تحديد موقعك...</p>
          </div>
        )}

        {/* Compass */}
        {!loading && !permError && qiblaAngle !== null && (
          <>
            {/* Compass Rose */}
            <div className="relative flex items-center justify-center">
              {/* Outer decorative ring */}
              <div
                className="absolute rounded-full"
                style={{
                  width: 300, height: 300,
                  background: "conic-gradient(from 0deg, rgba(74,222,128,0.05), rgba(74,222,128,0.12), rgba(74,222,128,0.05))",
                  border: "2px solid rgba(74,222,128,0.25)",
                  boxShadow: "0 0 40px rgba(74,222,128,0.08), inset 0 0 40px rgba(0,0,0,0.4)",
                }}
              />

              {/* Cardinal direction labels */}
              {[
                { label: "ش", angle: 0,   r: 130 },
                { label: "ش", angle: 45,  r: 130 },
                { label: "ش", angle: 90,  r: 130 },
                { label: "ج", angle: 180, r: 130 },
                { label: "غ", angle: 270, r: 130 },
              ].map(({ label, angle, r }, i) => {
                const a = toRad(angle - (hasCompass ? compassHeading : 0));
                const x = r * Math.sin(a);
                const y = -r * Math.cos(a);
                return (
                  <span
                    key={i}
                    className="absolute text-xs font-bold text-muted-foreground/50 pointer-events-none"
                    style={{ transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))` }}
                  >
                    {["ش","","ش","","ج","","غ",""][i * 1] || label}
                  </span>
                );
              })}

              {/* Compass ring with tick marks */}
              <svg
                width={300} height={300}
                className="absolute"
                style={{
                  transform: hasCompass ? `rotate(${-compassHeading}deg)` : "none",
                  transition: "transform 0.3s ease-out",
                }}
              >
                {/* Tick marks */}
                {Array.from({ length: 72 }).map((_, i) => {
                  const angle = (i * 5 * Math.PI) / 180;
                  const isMajor = i % 6 === 0;
                  const r1 = 140;
                  const r2 = isMajor ? 128 : 133;
                  return (
                    <line
                      key={i}
                      x1={150 + r1 * Math.sin(angle)}
                      y1={150 - r1 * Math.cos(angle)}
                      x2={150 + r2 * Math.sin(angle)}
                      y2={150 - r2 * Math.cos(angle)}
                      stroke={isMajor ? "rgba(74,222,128,0.5)" : "rgba(255,255,255,0.12)"}
                      strokeWidth={isMajor ? 2 : 1}
                    />
                  );
                })}
                {/* N marker */}
                <text
                  x={150} y={20}
                  textAnchor="middle"
                  fontSize={14}
                  fontWeight="bold"
                  fill="rgba(74,222,128,0.9)"
                  fontFamily="Cairo, sans-serif"
                >
                  ش
                </text>
              </svg>

              {/* Center disc */}
              <div
                className="relative flex items-center justify-center rounded-full z-10"
                style={{
                  width: 240, height: 240,
                  background: "radial-gradient(circle at 40% 35%, hsl(0,0%,14%), hsl(0,0%,7%))",
                  border: "1.5px solid rgba(74,222,128,0.2)",
                  boxShadow: "0 8px 32px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.05)",
                }}
              >
                {/* Qibla Needle */}
                <svg
                  width={240} height={240}
                  className="absolute inset-0"
                  style={{
                    transform: `rotate(${needleAngle}deg)`,
                    transition: "transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
                  }}
                >
                  {/* North needle (red/grey) */}
                  <polygon
                    points="120,30 113,120 127,120"
                    fill="rgba(255,100,100,0.5)"
                    stroke="rgba(255,100,100,0.3)"
                    strokeWidth={1}
                  />
                  {/* Qibla needle (green) — points UP = Qibla direction */}
                  <polygon
                    points="120,30 114,120 126,120"
                    fill="rgba(74,222,128,0.9)"
                    stroke="rgba(74,222,128,0.5)"
                    strokeWidth={1}
                  />
                  {/* South needle */}
                  <polygon
                    points="120,210 114,120 126,120"
                    fill="rgba(255,255,255,0.15)"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth={1}
                  />
                  {/* Center circle */}
                  <circle cx={120} cy={120} r={10} fill="hsl(0,0%,18%)" stroke="rgba(74,222,128,0.5)" strokeWidth={2} />
                  <circle cx={120} cy={120} r={3}  fill="rgba(74,222,128,0.9)" />
                </svg>

                {/* Kaaba icon in center */}
                <div className="z-10 pointer-events-none flex flex-col items-center">
                  <span className="text-3xl select-none leading-none">🕋</span>
                </div>
              </div>
            </div>

            {/* Info Cards */}
            <div className="flex gap-3 w-full max-w-xs">
              <div className="flex-1 bg-card border border-border rounded-2xl p-4 text-center">
                <Compass size={18} className="text-primary mx-auto mb-1.5" />
                <p className="text-2xl font-bold text-foreground">{Math.round(qiblaAngle)}°</p>
                <p className="text-xs text-muted-foreground mt-0.5">{cardinal(qiblaAngle)}</p>
                <p className="text-[10px] text-muted-foreground/60 mt-1">اتجاه القبلة</p>
              </div>
              <div className="flex-1 bg-card border border-border rounded-2xl p-4 text-center">
                <MapPin size={18} className="text-primary mx-auto mb-1.5" />
                <p className="text-2xl font-bold text-foreground">
                  {distance !== null ? distance.toLocaleString("ar-SA") : "—"}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">كم</p>
                <p className="text-[10px] text-muted-foreground/60 mt-1">المسافة للكعبة</p>
              </div>
            </div>

            {/* Hint */}
            {!hasCompass && (
              <div className="bg-card/50 border border-border/50 rounded-xl px-4 py-3 text-center max-w-xs">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  💡 وجّه جهازك نحو الشمال لاستخدام البوصلة التلقائية، أو استخدم الزاوية أعلاه للتحديد اليدوي
                </p>
              </div>
            )}
            {hasCompass && (
              <div className="bg-primary/10 border border-primary/30 rounded-xl px-4 py-2.5 text-center">
                <p className="text-xs text-primary font-bold">
                  🧭 البوصلة نشطة — وجّه السهم الأخضر نحو القبلة
                </p>
              </div>
            )}

            {/* Recalculate button */}
            <button
              onClick={getLocation}
              className="flex items-center gap-2 px-5 py-2.5 bg-card border border-border rounded-xl text-sm text-muted-foreground hover:text-foreground hover:border-primary/50 transition-all"
            >
              <RefreshCw size={14} />
              تحديث الموقع
            </button>
          </>
        )}
      </div>
    </div>
  );
}
