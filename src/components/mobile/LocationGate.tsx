"use client";

import { useEffect, useMemo, useState } from "react";
import { MapPin, Search, ArrowRight, ChevronLeft, Clock, Check, Video, Globe2, Sparkles } from "lucide-react";
import {
  usePlace,
  useIsClient,
  savePlace,
  placeFromLocation,
  placeFromCity,
  placeFromTz,
  CITIES,
  searchCities,
  PLACE_OPEN_EVENT,
  placeLabel,
  type CityOption,
} from "./place";

type Stage = "intro" | "ask" | "city" | "tz";

const STAR = "M12 2 L13.8 10.2 L22 12 L13.8 13.8 L12 22 L10.2 13.8 L2 12 L10.2 10.2 Z";
const INTRO_MS = 6000;

function allTimeZones(): string[] {
  try {
    const fn = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf;
    if (fn) return fn("timeZone");
  } catch {
    /* fall through */
  }
  return Array.from(new Set(CITIES.map((c) => c.tz)));
}

/**
 * First-visit flow on the mobile pages: a short intro about AstroShubham, then a screen
 * that must be answered — share location, pick a city, or pick a time zone — so session
 * times and prices are right. Shown again only when the visitor taps "Change".
 */
export default function LocationGate() {
  const isClient = useIsClient();
  const place = usePlace();
  const [reopened, setReopened] = useState(false);
  const [stage, setStage] = useState<Stage>("intro");
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState("");
  const [query, setQuery] = useState("");
  const [tzChoice, setTzChoice] = useState("");

  // Arriving from the home page's location chip (?where=1): go straight to the question.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("where") !== "1") return;
    const t = setTimeout(() => window.dispatchEvent(new Event(PLACE_OPEN_EVENT)), 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const open = () => {
      setReopened(true);
      setStage("ask");
      setLocError("");
    };
    window.addEventListener(PLACE_OPEN_EVENT, open);
    return () => window.removeEventListener(PLACE_OPEN_EVENT, open);
  }, []);

  // Auto-advance the intro after a few seconds.
  useEffect(() => {
    if (stage !== "intro" || !isClient || place) return;
    const t = setTimeout(() => setStage("ask"), INTRO_MS);
    return () => clearTimeout(t);
  }, [stage, isClient, place]);

  const visible = isClient && (!place || reopened);

  // Lock page scroll while the gate is open.
  useEffect(() => {
    if (!visible) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [visible]);

  const timeZones = useMemo(() => (stage === "tz" ? allTimeZones() : []), [stage]);
  const local = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CITIES.slice(0, 12);
    return CITIES.filter((c) => `${c.city} ${c.countryName}`.toLowerCase().includes(q));
  }, [query]);

  // Look the city up worldwide as well, shortly after typing stops.
  const [remote, setRemote] = useState<{ q: string; cities: CityOption[] }>({ q: "", cities: [] });
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      searchCities(q, ctrl.signal)
        .then((cities) => setRemote({ q, cities }))
        .catch(() => {});
    }, 250);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [query]);
  const searching = query.trim().length >= 2 && remote.q !== query.trim();

  const matches = useMemo(() => {
    if (!query.trim() || remote.q !== query.trim()) return local;
    const seen = new Set(local.map((c) => `${c.city.toLowerCase()}|${c.country}`));
    const extra = remote.cities.filter((c) => !seen.has(`${c.city.toLowerCase()}|${c.country}`));
    return [...local, ...extra].slice(0, 10);
  }, [local, remote, query]);

  if (!visible) return null;

  const done = () => {
    setReopened(false);
    // Came from the home page's location chip: take them back there.
    if (new URLSearchParams(window.location.search).get("where") === "1" && window.history.length > 1) window.history.back();
  };
  const pickCity = (c: CityOption) => {
    savePlace(placeFromCity(c));
    done();
  };
  const useLocation = async () => {
    setLocating(true);
    setLocError("");
    try {
      savePlace(await placeFromLocation());
      done();
    } catch (err) {
      const denied = (err as GeolocationPositionError)?.code === 1;
      setLocError(denied ? "Location access is turned off for this site. Choose your city instead." : "We couldn't get your location. Choose your city instead.");
      setStage("city");
    } finally {
      setLocating(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gate-title"
      className="m-root m-dusk"
      style={{ position: "fixed", inset: 0, zIndex: 90, overflowY: "auto", WebkitOverflowScrolling: "touch" }}
    >
      <div className="m-sun" aria-hidden="true" style={{ display: stage === "intro" || stage === "ask" ? "block" : "none", top: -70, right: -90, width: 220, height: 220, opacity: 0.6, background: "radial-gradient(circle at 40% 40%, #FFE2A8 0%, #FFB45E 36%, #E8713F 64%, rgba(200,80,50,0) 72%)" }} />
      <div className="m-orb" aria-hidden="true" style={{ bottom: 80, left: -80, width: 260, height: 260, background: "#FF5FA2", filter: "blur(60px)", opacity: 0.3 }} />

      <div className="m-content m-stack" style={{ minHeight: "100%", padding: "20px 20px calc(28px + env(safe-area-inset-bottom))", gap: 18 }}>
        {/* ---------- Intro (our own advert) ---------- */}
        {stage === "intro" && (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: "var(--m-serif)", fontSize: 22 }}>
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d={STAR} fill="#fff" /></svg>
                AstroShubham
              </span>
              <button type="button" onClick={() => setStage("ask")} style={{ minHeight: 44, padding: "0 4px", border: 0, background: "transparent", color: "#F1DDEB", fontSize: 14, fontWeight: 600 }}>
                Skip
              </button>
            </div>
            <div aria-hidden="true" style={{ height: 4, borderRadius: 2, background: "rgba(255,255,255,.2)", overflow: "hidden" }}>
              <div style={{ height: "100%", width: "100%", background: "#FFD58C", transformOrigin: "left", animation: `m-gate-progress ${INTRO_MS}ms linear forwards` }} />
            </div>

            <div className="m-stack" style={{ flex: 1, justifyContent: "center", gap: 22, padding: "24px 4px" }}>
              <span className="m-glass" style={{ alignSelf: "flex-start", padding: "8px 14px", borderRadius: 16, fontSize: 12, fontWeight: 800, letterSpacing: ".1em", textTransform: "uppercase" }}>
                Vedic &amp; Lal Kitab astrology
              </span>
              <h1 id="gate-title" className="m-h1" style={{ fontSize: 40 }}>
                Talk to <span className="m-accent">Shubham Chhabra</span>, wherever you are
              </h1>
              <p style={{ margin: 0, fontSize: 17, lineHeight: 1.6, color: "#F6E6F2" }}>
                One-to-one video consultations for marriage, career, health and family — trusted by families across Canada, the USA, the UK and India.
              </p>
              <div className="m-stack" style={{ gap: 10 }}>
                {[
                  [Video, "Private Google Meet session, 45–60 minutes"],
                  [Clock, "Times shown in your own time zone"],
                  [Sparkles, "Plain-words guidance, simple remedies at home"],
                ].map(([Icon, text]) => {
                  const I = Icon as typeof Video;
                  return (
                    <div key={text as string} className="m-glass" style={{ borderRadius: 20, padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, fontSize: 15, fontWeight: 600 }}>
                      <I size={20} color="#FFD58C" aria-hidden="true" />
                      {text as string}
                    </div>
                  );
                })}
              </div>
            </div>

            <button type="button" className="m-btn" onClick={() => setStage("ask")}>
              Continue <ArrowRight size={18} aria-hidden="true" />
            </button>
          </>
        )}

        {/* ---------- Ask: location or city ---------- */}
        {stage === "ask" && (
          <>
            <div style={{ height: 44 }} />
            <div className="m-stack" style={{ flex: 1, justifyContent: "center", gap: 18 }}>
              <span style={{ width: 64, height: 64, borderRadius: 32, background: "rgba(255,213,140,.16)", border: "1px solid rgba(255,213,140,.5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Globe2 size={30} color="#FFD58C" aria-hidden="true" />
              </span>
              <h1 id="gate-title" className="m-h1-sm">Where are you <span className="m-accent">joining from?</span></h1>
              <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: "#F6E6F2" }}>
                So we can show session times in your time zone and prices in your currency.
              </p>
              {locError && (
                <div role="alert" style={{ borderRadius: 16, padding: "12px 16px", background: "rgba(255,120,120,.16)", border: "1px solid rgba(255,160,160,.5)", fontSize: 14 }}>
                  {locError}
                </div>
              )}
            </div>
            <div className="m-stack" style={{ gap: 12 }}>
              <button type="button" className="m-btn" onClick={useLocation} disabled={locating}>
                {locating ? <span className="m-spinner" aria-label="Finding your location" /> : <MapPin size={18} aria-hidden="true" />}
                {locating ? "Finding your location…" : "Use my location"}
              </button>
              <button type="button" className="m-glass m-btn-ghost" onClick={() => setStage("city")}>
                <Search size={18} aria-hidden="true" /> Choose my city
              </button>
              {place && reopened && (
                <button type="button" onClick={done} className="m-btn-ghost" style={{ height: 48, fontSize: 15, color: "#F1DDEB", border: 0, background: "transparent" }}>
                  Keep {placeLabel(place)}
                </button>
              )}
              <p style={{ margin: "4px 8px 0", fontSize: 12, lineHeight: 1.55, color: "#DCC6D6", textAlign: "center" }}>
                Your location is only used to work out your time zone and currency. We don&apos;t save it.
              </p>
            </div>
          </>
        )}

        {/* ---------- City search ---------- */}
        {stage === "city" && (
          <>
            <header className="m-glass" style={{ height: 56, borderRadius: 28, padding: "0 16px 0 6px", display: "flex", alignItems: "center", gap: 8 }}>
              <button type="button" aria-label="Back" className="m-icon-btn" onClick={() => setStage("ask")}>
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <span id="gate-title" style={{ fontSize: 16, fontWeight: 800 }}>Choose your city</span>
            </header>
            {locError && <p className="m-error" role="alert" style={{ margin: "0 6px" }}>{locError}</p>}
            <div style={{ position: "relative" }}>
              <Search size={18} color="#C9AEC1" aria-hidden="true" style={{ position: "absolute", left: 16, top: 17 }} />
              <input
                className="m-input"
                autoFocus
                aria-label="Search for your city"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search city or country"
                style={{ paddingLeft: 44 }}
              />
            </div>
            <div className="m-glass m-stack" role="listbox" aria-label="Cities" style={{ borderRadius: 24, padding: 6 }}>
              {matches.map((c) => (
                <button
                  key={c.city + c.country}
                  type="button"
                  role="option"
                  aria-selected={false}
                  onClick={() => pickCity(c)}
                  style={{ minHeight: 54, padding: "8px 14px", border: 0, borderRadius: 16, background: "transparent", color: "#fff", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, textAlign: "left" }}
                >
                  <span className="m-stack" style={{ gap: 1 }}>
                    <span style={{ fontSize: 16, fontWeight: 700 }}>{c.city}</span>
                    <span style={{ fontSize: 12, color: "#DCC6D6" }}>{c.countryName}</span>
                  </span>
                  <ArrowRight size={16} color="#F1DDEB" aria-hidden="true" />
                </button>
              ))}
              {matches.length === 0 && (
                <p style={{ margin: 0, padding: "14px", fontSize: 14, color: "#EBD9E6" }}>
                  {searching ? "Searching…" : "No match. Choose your time zone below instead."}
                </p>
              )}
            </div>
            <button type="button" onClick={() => setStage("tz")} className="m-link-gold" style={{ alignSelf: "center", border: 0, background: "transparent" }}>
              City not listed? Choose your time zone →
            </button>
          </>
        )}

        {/* ---------- Time zone picker ---------- */}
        {stage === "tz" && (
          <>
            <header className="m-glass" style={{ height: 56, borderRadius: 28, padding: "0 16px 0 6px", display: "flex", alignItems: "center", gap: 8 }}>
              <button type="button" aria-label="Back" className="m-icon-btn" onClick={() => setStage("city")}>
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <span id="gate-title" style={{ fontSize: 16, fontWeight: 800 }}>Choose your time zone</span>
            </header>
            <div className="m-glass m-stack" style={{ borderRadius: 24, padding: 20, gap: 12 }}>
              <label htmlFor="gate-tz" className="m-label">Time zone</label>
              <select id="gate-tz" className="m-input" value={tzChoice} onChange={(e) => setTzChoice(e.target.value)}>
                <option value="" style={{ color: "#1E0F26" }}>Select…</option>
                {timeZones.map((z) => (
                  <option key={z} value={z} style={{ color: "#1E0F26" }}>{z.replace(/_/g, " ")}</option>
                ))}
              </select>
              <span style={{ fontSize: 12, lineHeight: 1.5, color: "#DCC6D6" }}>Prices show in ₹ for India, CA$ for Canada and US$ everywhere else.</span>
            </div>
            <button
              type="button"
              className="m-btn"
              disabled={!tzChoice}
              onClick={() => {
                savePlace(placeFromTz(tzChoice));
                done();
              }}
            >
              <Check size={18} aria-hidden="true" /> Use this time zone
            </button>
          </>
        )}
      </div>
    </div>
  );
}
