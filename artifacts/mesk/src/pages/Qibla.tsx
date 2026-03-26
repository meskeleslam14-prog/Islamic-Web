import { useState, useEffect, useRef, useCallback } from "react";
import { MapPin, Compass, RefreshCw, AlertCircle } from "lucide-react";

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

const SIZE = 280;
const CX = SIZE / 2;
const CY = SIZE / 2;
const OUTER_R = 130;
const INNER_R = 105;
const TICK_OUTER = 128;

const CARDINALS = [
  { label: "ش", angle: 0   },
  { label: "شـ", angle: 90  },
  { label: "ج", angle: 180 },
  { label: "غ", angle: 270 },
];

export default function Qibla() {
  const [userLoc, setUserLoc]         = useState<{ lat: number; lng: number } | null>(null);
  const [cityName, setCityName]       = useState<string>("");
  const [qiblaAngle, setQiblaAngle]   = useState<number | null>(null);
  const [distance, setDistance]       = useState<number | null>(null);
  const [compassHeading, setHeading]  = useState<number>(0);
  const [hasCompass, setHasCompass]   = useState(false);
  const [permError, setPermError]     = useState<string>("");
  const [loading, setLoading]         = useState(false);   // start false — wait for user tap
  const [asked, setAsked]             = useState(false);   // true once user tapped "allow"
  const orientationRef = useRef<((e: DeviceOrientationEvent) => void) | null>(null);

  const fetchCity = async (lat: number, lng: number) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=ar`,
        { headers: { "User-Agent": "mesk-app/1.0" } }
      );
      const d = await res.json();
      setCityName(
        d.address?.city || d.address?.town || d.address?.village || d.address?.county || ""
      );
    } catch { /* silent */ }
  };

  const getLocation = useCallback(() => {
    setLoading(true);
    setPermError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setUserLoc({ lat, lng });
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
      { enableHighAccuracy: true, timeout: 12000 }
    );
  }, []);

  // Don't auto-request — wait for user to tap the allow button
  // useEffect(() => { getLocation(); }, [getLocation]);

  const handleAllow = () => {
    setAsked(true);
    getLocation();
  };

  useEffect(() => {
    const handler = (e: DeviceOrientationEvent) => {
      const heading =
        (e as any).webkitCompassHeading !== undefined
          ? (e as any).webkitCompassHeading
          : e.alpha !== null ? (360 - e.alpha!) % 360 : null;
      if (heading !== null) { setHasCompass(true); setHeading(heading); }
    };
    orientationRef.current = handler;
    const Evt = DeviceOrientationEvent as any;
    if (typeof Evt.requestPermission === "function") {
      Evt.requestPermission().then((r: string) => {
        if (r === "granted") window.addEventListener("deviceorientation", handler, true);
      }).catch(() => {});
    } else {
      window.addEventListener("deviceorientation", handler, true);
    }
    return () => {
      if (orientationRef.current)
        window.removeEventListener("deviceorientation", orientationRef.current, true);
    };
  }, []);

  const needleAngle =
    qiblaAngle !== null
      ? hasCompass
        ? (qiblaAngle - compassHeading + 360) % 360
        : qiblaAngle
      : 0;

  const ringRotation = hasCompass ? -compassHeading : 0;

  const GREEN = "rgba(74,222,128";
  const TICK_COUNT = 72;

  return (
    <div className="flex flex-col items-center px-5 pt-6 pb-4 gap-5" style={{ fontFamily: "'Cairo', sans-serif" }}>
      {/* Title */}
      <div className="text-center w-full">
        <h1 className="text-2xl font-bold text-foreground mb-0.5">اتجاه القبلة</h1>
        <p className="text-xs text-muted-foreground h-4">
          {loading ? "جاري تحديد موقعك..." : cityName ? `📍 ${cityName}` : userLoc ? "تم تحديد موقعك" : ""}
        </p>
      </div>

      {/* ── Permission CTA (initial state) ── */}
      {!asked && !loading && !permError && qiblaAngle === null && (
        <div className="flex flex-col items-center gap-5 py-4 w-full">
          {/* Big compass icon */}
          <div
            className="w-36 h-36 rounded-full flex items-center justify-center"
            style={{
              background: "radial-gradient(circle at 40% 35%, hsl(0,0%,14%), hsl(0,0%,7%))",
              border: "2px solid rgba(74,222,128,0.3)",
              boxShadow: "0 0 40px rgba(74,222,128,0.12)",
            }}
          >
            <span style={{ fontSize: 64 }}>🕋</span>
          </div>

          <div className="text-center px-4">
            <h2 className="text-lg font-bold mb-2">لتحديد اتجاه القبلة</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              نحتاج إذنك للوصول إلى موقعك الجغرافي لحساب اتجاه القبلة بدقة من مكانك
            </p>
          </div>

          <button
            onClick={handleAllow}
            className="flex items-center gap-2.5 px-8 py-3.5 bg-primary text-primary-foreground rounded-2xl text-base font-bold shadow-lg shadow-primary/25 hover:-translate-y-0.5 active:scale-95 transition-all"
          >
            <MapPin size={18} />
            السماح بتحديد الموقع
          </button>

          <p className="text-xs text-muted-foreground/50 text-center px-8">
            موقعك لن يُحفظ ولن يُشارك مع أي جهة
          </p>
        </div>
      )}

      {/* Error */}
      {permError && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-2xl p-5 text-center w-full">
          <AlertCircle size={28} className="text-destructive mx-auto mb-2" />
          <p className="text-sm text-foreground/80 mb-4">{permError}</p>
          <button
            onClick={handleAllow}
            className="flex items-center gap-2 mx-auto px-5 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-bold"
          >
            <RefreshCw size={15} /> إعادة المحاولة
          </button>
        </div>
      )}

      {/* Loading spinner */}
      {loading && !permError && (
        <div className="text-center py-10">
          <div className="w-16 h-16 rounded-full border-4 border-primary/30 border-t-primary animate-spin mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">جاري تحديد موقعك...</p>
        </div>
      )}

      {/* Compass */}
      {!loading && !permError && qiblaAngle !== null && (
        <>
          {/* Compass SVG */}
          <div
            className="relative flex items-center justify-center"
            style={{
              width: SIZE, height: SIZE,
              filter: hasCompass ? `drop-shadow(0 0 18px ${GREEN},0.35))` : "none",
            }}
          >
            <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
              {/* Outer glow ring */}
              <circle
                cx={CX} cy={CY} r={OUTER_R + 4}
                fill="none"
                stroke={`${GREEN},0.12)`}
                strokeWidth={10}
              />

              {/* Rotating compass ring (tick marks + cardinal labels) */}
              <g
                style={{
                  transform: `rotate(${ringRotation}deg)`,
                  transformOrigin: `${CX}px ${CY}px`,
                  transition: "transform 0.25s ease-out",
                }}
              >
                {/* Outer border ring */}
                <circle cx={CX} cy={CY} r={OUTER_R} fill="none" stroke={`${GREEN},0.25)`} strokeWidth={1.5} />

                {/* Tick marks */}
                {Array.from({ length: TICK_COUNT }).map((_, i) => {
                  const angle = (i * 5 * Math.PI) / 180;
                  const isMajor = i % 6 === 0;
                  const r1 = TICK_OUTER;
                  const r2 = isMajor ? TICK_OUTER - 10 : TICK_OUTER - 5;
                  return (
                    <line
                      key={i}
                      x1={CX + r1 * Math.sin(angle)} y1={CY - r1 * Math.cos(angle)}
                      x2={CX + r2 * Math.sin(angle)} y2={CY - r2 * Math.cos(angle)}
                      stroke={isMajor ? `${GREEN},0.7)` : "rgba(255,255,255,0.18)"}
                      strokeWidth={isMajor ? 2 : 1}
                      strokeLinecap="round"
                    />
                  );
                })}

                {/* Cardinal direction labels */}
                {CARDINALS.map(({ label, angle: a }) => {
                  const rad = toRad(a);
                  const r = OUTER_R - 20;
                  const x = CX + r * Math.sin(rad);
                  const y = CY - r * Math.cos(rad);
                  const isNorth = a === 0;
                  return (
                    <text
                      key={a}
                      x={x} y={y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={isNorth ? 15 : 11}
                      fontWeight="bold"
                      fill={isNorth ? `${GREEN},1)` : "rgba(255,255,255,0.5)"}
                      fontFamily="Cairo, sans-serif"
                    >
                      {label}
                    </text>
                  );
                })}
              </g>

              {/* Inner disc background */}
              <circle
                cx={CX} cy={CY} r={INNER_R}
                fill="url(#discGrad)"
                stroke={`${GREEN},0.18)`}
                strokeWidth={1}
              />

              <defs>
                <radialGradient id="discGrad" cx="40%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="hsl(0,0%,16%)" />
                  <stop offset="100%" stopColor="hsl(0,0%,7%)" />
                </radialGradient>
              </defs>

              {/* Cross-hair lines */}
              <line x1={CX} y1={CY - INNER_R + 8} x2={CX} y2={CY + INNER_R - 8}
                stroke="rgba(255,255,255,0.06)" strokeWidth={1} />
              <line x1={CX - INNER_R + 8} y1={CY} x2={CX + INNER_R - 8} y2={CY}
                stroke="rgba(255,255,255,0.06)" strokeWidth={1} />

              {/* Qibla needle — rotates to point at Kaaba */}
              <g
                style={{
                  transform: `rotate(${needleAngle}deg)`,
                  transformOrigin: `${CX}px ${CY}px`,
                  transition: "transform 0.45s cubic-bezier(0.34,1.56,0.64,1)",
                }}
              >
                {/* Green tip — points toward Qibla */}
                <polygon
                  points={`${CX},${CY - 82} ${CX - 9},${CY + 10} ${CX + 9},${CY + 10}`}
                  fill={`${GREEN},0.95)`}
                  stroke={`${GREEN},0.5)`}
                  strokeWidth={1}
                  strokeLinejoin="round"
                />
                {/* Green tip highlight */}
                <polygon
                  points={`${CX},${CY - 82} ${CX - 3},${CY - 40} ${CX + 3},${CY - 40}`}
                  fill="rgba(255,255,255,0.3)"
                />
                {/* Opposite (grey) */}
                <polygon
                  points={`${CX},${CY + 75} ${CX - 7},${CY + 10} ${CX + 7},${CY + 10}`}
                  fill="rgba(255,255,255,0.12)"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth={1}
                  strokeLinejoin="round"
                />
                {/* Kaaba icon at needle tip */}
                <text
                  x={CX} y={CY - 90}
                  textAnchor="middle"
                  fontSize={18}
                >🕋</text>
              </g>

              {/* Center bearing circle */}
              <circle cx={CX} cy={CY} r={14} fill="hsl(0,0%,20%)" stroke={`${GREEN},0.6)`} strokeWidth={2} />
              <circle cx={CX} cy={CY} r={5}  fill={`${GREEN},0.9)`} />
            </svg>
          </div>

          {/* Info cards */}
          <div className="flex gap-3 w-full max-w-xs">
            <div className="flex-1 bg-card border border-border rounded-2xl p-4 text-center">
              <Compass size={16} className="text-primary mx-auto mb-1.5" />
              <p className="text-2xl font-bold">{Math.round(qiblaAngle)}°</p>
              <p className="text-[10px] text-muted-foreground mt-1">اتجاه القبلة</p>
            </div>
            <div className="flex-1 bg-card border border-border rounded-2xl p-4 text-center">
              <MapPin size={16} className="text-primary mx-auto mb-1.5" />
              <p className="text-2xl font-bold">
                {distance !== null ? distance.toLocaleString("ar-SA") : "—"}
              </p>
              <p className="text-[10px] text-muted-foreground mt-1">كم للكعبة</p>
            </div>
          </div>

          {/* Status badge */}
          <div className={`rounded-xl px-4 py-2.5 text-center w-full max-w-xs border ${
            hasCompass
              ? "bg-primary/10 border-primary/30"
              : "bg-card/50 border-border/50"
          }`}>
            <p className={`text-xs font-bold ${hasCompass ? "text-primary" : "text-muted-foreground"}`}>
              {hasCompass
                ? "🧭 البوصلة نشطة — وجّه السهم الأخضر نحو القبلة"
                : "💡 وجّه جهازك نحو الشمال لاستخدام البوصلة التلقائية"}
            </p>
          </div>

          {/* Refresh */}
          <button
            onClick={getLocation}
            className="flex items-center gap-2 px-5 py-2.5 bg-card border border-border rounded-xl text-sm text-muted-foreground hover:text-foreground hover:border-primary/50 transition-all active:scale-95"
          >
            <RefreshCw size={14} />
            تحديث الموقع
          </button>
        </>
      )}
    </div>
  );
}
