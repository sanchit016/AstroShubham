"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Check, Lock, RefreshCw, ShieldCheck, Calendar, ArrowRight, Clock, MessageCircle, Plus } from "lucide-react";
import {
  PACKAGES,
  getPackage,
  formatPrice,
  formatDiscountedPrice,
  getDiscountedPrice,
  type CouponQuote,
  type PackageDefinition,
} from "@/lib/pricing";
import { useCurrency, useIndiaPricing } from "@/lib/useCurrency";
import type { CurrencyCode } from "@/lib/pricing";
import { openPlacePicker } from "../place";
import { trackEvent } from "@/lib/analytics";
import { sessionId } from "@/components/ScrollTracker";
import {
  useSlots,
  useVisitorTimeZone,
  INDIA_TZ,
  isIndiaTz,
  tzPlace,
  fmtTime,
  fmtDayShort,
  fmtDayLong,
  dayKey,
  monthLabel,
  weekdayShort,
  dayOfMonth,
  type Slot,
} from "../slots";
import { whatsappLink, CONTACT_EMAIL, MOBILE_HOME, mPath } from "../contact";
import { useCheckout, type BookingDetails } from "./useCheckout";

const CANADA_TZ = /^America\/(Toronto|Vancouver|Montreal|Edmonton|Winnipeg|Halifax|Regina|St_Johns)$/;

type Step = 0 | 1 | 2 | 3 | 4; // session, time, details, payment, confirmed

const PACKAGE_COPY: Record<string, { title: string; desc: string }> = {
  general: { title: "General consultation", desc: "Career, health, family, money — ask anything." },
  marriage: { title: "Kundli & marriage matching", desc: "Both kundlis compared — Gun Milan, Manglik check and simple remedies." },
};

const COUNTRY_CODES = [
  { code: "+1", label: "US/CA +1" },
  { code: "+44", label: "UK +44" },
  { code: "+61", label: "AU +61" },
  { code: "+64", label: "NZ +64" },
  { code: "+91", label: "IN +91" },
  { code: "+971", label: "AE +971" },
  { code: "+65", label: "SG +65" },
  { code: "+49", label: "DE +49" },
];

function defaultDialCode(tz: string) {
  if (isIndiaTz(tz)) return "+91";
  if (tz.startsWith("Europe/London")) return "+44";
  if (tz.startsWith("Australia/")) return "+61";
  if (tz.startsWith("Pacific/Auckland")) return "+64";
  if (tz === "Asia/Dubai") return "+971";
  if (tz === "Asia/Singapore") return "+65";
  if (tz.startsWith("Europe/Berlin")) return "+49";
  return "+1";
}

function gcalLink(slot: Slot, title: string) {
  const f = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${title} with Shubham Chhabra`,
    dates: `${f(slot.startTime)}/${f(slot.endTime)}`,
    details: "Your Google Meet link is in your confirmation email.",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/* ---------- small building blocks ---------- */

function TopBar({ step, onBack }: { step: Step; onBack: () => void }) {
  return (
    <header className="m-glass" style={{ height: 60, borderRadius: 30, padding: "0 16px 0 8px", display: "flex", alignItems: "center", gap: 10 }}>
      <button type="button" onClick={onBack} aria-label="Go back" className="m-icon-btn">
        <ChevronLeft size={20} strokeWidth={2.4} aria-hidden="true" />
      </button>
      <span style={{ flex: 1, fontSize: 16, fontWeight: 800 }}>{step === 4 ? "Booked" : "Book a session"}</span>
      {step < 4 && <span style={{ fontSize: 13, fontWeight: 700, color: "#FFE9C7" }}>Step {step + 1} of 4</span>}
    </header>
  );
}

function Title({ children, sub }: { children: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="m-stack" style={{ padding: "8px 6px 0", gap: 8 }}>
      <h1 className="m-h1-sm">{children}</h1>
      {sub && <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, fontWeight: 500, color: "#FFF1EA" }}>{sub}</p>}
    </div>
  );
}

function ErrorNote({ children }: { children: React.ReactNode }) {
  return (
    <div role="alert" style={{ borderRadius: 16, padding: "12px 16px", background: "rgba(255,120,120,.16)", border: "1px solid rgba(255,160,160,.5)", fontSize: 14, lineHeight: 1.5 }}>
      {children}
    </div>
  );
}

const BOOKING_FAQS = [
  {
    q: "What happens after I pay?",
    a: "You get a confirmation email straight away with your Google Meet link and a calendar invite. At your booked time, join from your phone or laptop.",
  },
  {
    q: "Are these times in my time zone?",
    a: "Yes. Every slot is shown in your own local time, so there's no converting from Indian time.",
  },
  {
    q: "Why do you need my birth date, time and place?",
    a: "Your kundli is calculated from them. The exact time and place decide your ascendant and house positions, which is what makes the reading personal to you.",
  },
  {
    q: "What if I don't know my exact birth time?",
    a: "That's fine. Tick “I don't know my exact birth time” and give an approximate time if you have one. Shubham ji will work with what's available.",
  },
  {
    q: "Can my family join the call, or can I book for someone else?",
    a: "Yes to both. Share the Meet link with anyone who should be there, as parents often join for kundli matching. You can also book for a son, daughter, parent or prospective match using their birth details.",
  },
  {
    q: "Can I reschedule or cancel?",
    a: `Reschedule free up to 24 hours before your session, or cancel 24+ hours before for a full refund. Just reply to your confirmation email or write to ${CONTACT_EMAIL}.`,
  },
  {
    q: "Is my payment safe?",
    a: "Payments go through PayPal (USD/CAD) or Razorpay (India). Your card details are entered with them, never stored on our site.",
  },
];

function logBookingEvent(path: string) {
  try {
    const sid = sessionId();
    const body = JSON.stringify({ sessionId: sid, path, event: "click", seconds: 0, fromAd: sessionStorage.getItem("astro_from_ad") === "1", referrer: "" });
    navigator.sendBeacon?.("/api/engagement", body);
  } catch {}
}

function BookingFAQ({ step }: { step: number }) {
  return (
    <section className="m-stack" style={{ gap: 10 }} aria-labelledby="book-faq-h">
      <h2 id="book-faq-h" style={{ margin: "4px 4px 2px", fontSize: 18, fontWeight: 800 }}>Common questions</h2>
      {BOOKING_FAQS.map((f, i) => (
        <details
          key={f.q}
          className="m-glass m-faq"
          style={{ borderRadius: 20 }}
          onToggle={(e) => {
            if (!(e.currentTarget as HTMLDetailsElement).open) return;
            trackEvent("faq_open", { question: f.q, step: step + 1 });
            logBookingEvent(`/book/faq-${i + 1}`);
          }}
        >
          <summary style={{ minHeight: 54, padding: "12px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, fontSize: 14, fontWeight: 700, lineHeight: 1.4 }}>
            {f.q}
            <Plus className="m-faq-plus" size={16} strokeWidth={2.4} aria-hidden="true" />
          </summary>
          <p style={{ margin: 0, padding: "0 16px 16px", fontSize: 14, lineHeight: 1.6, color: "#F6E6F2" }}>{f.a}</p>
        </details>
      ))}
    </section>
  );
}

function WhatsAppHelp({ message, step }: { message: string; step: number }) {
  const link = whatsappLink(message);
  if (!link) return null;
  const onClick = () => {
    trackEvent("whatsapp_click", { step: step + 1 });
    try {
      (window as any).fbq?.("trackCustom", "WhatsAppClick", { step: step + 1 });
    } catch {}
    logBookingEvent(`/book/whatsapp-step-${step + 1}`);
  };
  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      className="m-glass"
      style={{ borderRadius: 22, padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, color: "#fff", textDecoration: "none" }}
    >
      <span style={{ width: 40, height: 40, borderRadius: 20, flexShrink: 0, background: "#25D366", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <MessageCircle size={20} color="#fff" aria-hidden="true" />
      </span>
      <span className="m-stack" style={{ flex: 1, gap: 2 }}>
        <span style={{ fontSize: 15, fontWeight: 800 }}>Have a question? Ask on WhatsApp</span>
        <span style={{ fontSize: 12, color: "#EBD9E6" }}>Timings, family joining, language. We usually reply within a few hours.</span>
      </span>
      <ChevronRight size={18} aria-hidden="true" />
    </a>
  );
}

/* ---------- main flow ---------- */

export default function MobileBooking() {
  const router = useRouter();
  const params = useSearchParams();
  const placeCurrency = useCurrency();
  const indiaPricing = useIndiaPricing();
  // Switching payment method on the last step changes the currency for this booking only.
  const [payCurrency, setPayCurrency] = useState<CurrencyCode | null>(null);
  const currency = payCurrency ?? placeCurrency;
  const tz = useVisitorTimeZone();
  const topRef = useRef<HTMLDivElement>(null);

  const initialPkg = params.get("pkg");
  const [step, setStep] = useState<Step>(initialPkg && PACKAGES.some((p) => p.id === initialPkg) ? 1 : 0);
  const [pkg, setPkg] = useState<PackageDefinition>(getPackage(initialPkg || "general"));

  const { slots, loading: loadingSlots, error: slotsError } = useSlots(pkg.id);
  const [dayIdx, setDayIdx] = useState(0);
  const [weekStart, setWeekStart] = useState(0);
  const [slotId, setSlotId] = useState("");

  const [details, setDetails] = useState<BookingDetails>({
    name: "",
    email: "",
    phone: "",
    birthDate: "",
    birthTime: "",
    birthPlace: "",
    gender: "",
    notes: params.get("topic") ? `About: ${params.get("topic")}. ` : "",
  });
  const [dialChoice, setDial] = useState<string | null>(null);
  const [localPhone, setLocalPhone] = useState("");
  const [timeUnknown, setTimeUnknown] = useState(false);
  const [cityOk, setCityOk] = useState(false);
  const [citySuggestions, setCitySuggestions] = useState<string[]>([]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [couponInput, setCouponInput] = useState("");
  const [quote, setQuote] = useState<CouponQuote | null>(null);
  const coupon = quote?.code ?? "";
  const [couponMsg, setCouponMsg] = useState<{ ok?: string; err?: string }>({});
  const [bookingId, setBookingId] = useState<string | undefined>();

  const { pay: startPayment, submitting, error: payError, setError: setPayError, paypalPending, resetPaypal, paypalRef } = useCheckout();

  const dial = dialChoice ?? defaultDialCode(tz);

  const go = (next: Step) => {
    setStep(next);
    setPayError("");
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ block: "start" }));
  };
  const back = () => {
    if (step === 0 || (step === 1 && initialPkg)) router.push(MOBILE_HOME);
    else if (step === 4) router.push(MOBILE_HOME);
    else {
      if (step === 3) resetPaypal();
      go((step - 1) as Step);
    }
  };

  // Days that have at least one free slot, in the visitor's time zone.
  const days = useMemo(() => {
    const map = new Map<string, Slot[]>();
    for (const s of slots) {
      const k = dayKey(s.startTime, tz);
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(s);
    }
    return Array.from(map.values());
  }, [slots, tz]);


  const selectedSlot = slots.find((s) => s.id === slotId);
  const daySlots = days[dayIdx] || [];
  const visibleDays = days.slice(weekStart, weekStart + 5);

  /* ----- details validation ----- */
  const validateDetails = () => {
    const errs: Record<string, string> = {};
    if (!details.name.trim()) errs.name = "Please enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(details.email.trim())) errs.email = "Please enter a valid email.";
    const digits = (dial + localPhone).replace(/\D/g, "");
    if (localPhone.replace(/\D/g, "").length < 6 || digits.length > 15) errs.phone = "Please enter your phone number.";
    if (!details.birthDate) errs.birthDate = "Please enter your date of birth.";
    if (!timeUnknown && !details.birthTime) errs.birthTime = "Enter a time, or tick “I don't know”.";
    const place = details.birthPlace.trim();
    if (!cityOk && !(place.includes(",") && place.split(/[\s,]+/).filter((w) => w.length > 1).length >= 2))
      errs.birthPlace = "Pick a place from the list, or type it as “City, Country”.";
    if (!details.gender) errs.gender = "Please choose one.";
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const finalDetails = (): BookingDetails => ({
    ...details,
    name: details.name.trim(),
    email: details.email.trim(),
    phone: `${dial} ${localPhone.trim()}`,
    birthTime: timeUnknown ? details.birthTime || "12:00" : details.birthTime,
    notes: [timeUnknown ? "Birth time not known exactly." : "", details.notes.trim()].filter(Boolean).join(" "),
  });

  /* ----- city autocomplete (OpenStreetMap, as on desktop) ----- */
  const cityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onCity = (val: string) => {
    setDetails((d) => ({ ...d, birthPlace: val }));
    setCityOk(false);
    if (cityTimer.current) clearTimeout(cityTimer.current);
    if (val.trim().length < 3) return setCitySuggestions([]);
    cityTimer.current = setTimeout(async () => {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(val)}&format=json&limit=5&featureType=city`);
        const data = await res.json();
        if (Array.isArray(data)) setCitySuggestions((data as { display_name: string }[]).map((d) => d.display_name));
      } catch {
        /* typing "City, Country" still works without suggestions */
      }
    }, 350);
  };

  const applyCoupon = async () => {
    if (!couponInput.trim()) return;
    try {
      const res = await fetch("/api/coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput }),
      });
      const data = await res.json();
      if (data.success) {
        setQuote(data.coupon as CouponQuote);
        setCouponMsg({ ok: data.coupon.description });
        resetPaypal();
      } else {
        setQuote(null);
        setCouponMsg({ err: data.error || "That code isn't valid." });
      }
    } catch {
      setCouponMsg({ err: "Couldn't check the code. Please try again." });
    }
  };

  const toDetails = () => {
    if (!selectedSlot) return;
    go(2);
  };

  const toPayment = () => {
    if (!validateDetails()) return;
    trackEvent("begin_checkout", {
      item_name: pkg.title,
      package_id: pkg.id,
      value: getDiscountedPrice(pkg, currency, quote),
      currency,
    });
    go(3);
  };

  const pay = () =>
    selectedSlot &&
    startPayment({
      pkg,
      slotId: selectedSlot.id,
      currency,
      coupon,
      quote,
      details: finalDetails(),
      onPaid: ({ bookingId }) => {
        setBookingId(bookingId);
        go(4);
      },
    });

  const copy = PACKAGE_COPY[pkg.id] || { title: pkg.title, desc: pkg.description };
  const helpMessage =
    step === 0
      ? "Hi, I have a question before booking a consultation."
      : selectedSlot
        ? `Hi, I'm booking the ${PACKAGE_COPY[pkg.id]?.title || pkg.title} for ${fmtDayShort(selectedSlot.startTime, tz)} ${fmtTime(selectedSlot.startTime, tz)} (${tzPlace(tz)}) and have a question.`
        : `Hi, I'm looking at the ${PACKAGE_COPY[pkg.id]?.title || pkg.title} and have a question about timings.`;
  const wa = whatsappLink();
  const err = (k: string) => (fieldErrors[k] ? <span className="m-error">{fieldErrors[k]}</span> : null);

  return (
    <div className="m-root m-dusk">
      <div className="m-orb" aria-hidden="true" style={{ top: 60, right: -60, width: 220, height: 220, background: "#FFD27A", filter: "blur(55px)", opacity: 0.3 }} />
      <div className="m-orb" aria-hidden="true" style={{ top: 640, left: -70, width: 240, height: 240, background: "#FF5FA2", filter: "blur(60px)", opacity: 0.28 }} />

      <div ref={topRef} className="m-content m-stack" style={{ gap: 20, padding: "14px 16px calc(48px + env(safe-area-inset-bottom))" }}>
        <TopBar step={step} onBack={back} />

        {/* STEP 0 — choose a session */}
        {step === 0 && (
          <>
            <Title sub="Both are private video calls on Google Meet.">
              Choose a <span className="m-accent">session</span>
            </Title>
            {PACKAGES.map((p) => {
              const c = PACKAGE_COPY[p.id] || { title: p.title, desc: p.description };
              const on = pkg.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setPkg(p);
                    setDayIdx(0);
                    setWeekStart(0);
                    setSlotId("");
                  }}
                  className="m-glass m-stack"
                  style={{ textAlign: "left", borderRadius: 28, padding: 22, gap: 8, color: "#fff", ...(on ? { border: "1.5px solid rgba(255,213,140,.9)", background: "rgba(255,213,140,.12)" } : {}) }}
                >
                  <span style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                    <span style={{ fontSize: 18, fontWeight: 800 }}>{c.title}</span>
                    <span style={{ width: 24, height: 24, borderRadius: 12, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", ...(on ? { background: "#FFD58C" } : { border: "1.5px solid rgba(255,255,255,.5)" }) }}>
                      {on && <Check size={15} strokeWidth={3} color="#1E0F26" aria-hidden="true" />}
                    </span>
                  </span>
                  <span style={{ fontSize: 14, lineHeight: 1.5, color: "#EBD9E6" }}>{p.duration.toLowerCase()} · {c.desc}</span>
                  <span style={{ fontFamily: "var(--m-serif)", fontSize: 30, fontWeight: 600 }}>{formatPrice(p, currency)}</span>
                </button>
              );
            })}
            <button type="button" className="m-btn" onClick={() => go(1)}>
              Continue <ArrowRight size={18} aria-hidden="true" />
            </button>
          </>
        )}

        {/* STEP 1 — pick a time */}
        {step === 1 && (
          <>
            <Title sub={`${copy.title} · ${pkg.duration.toLowerCase()} · ${formatPrice(pkg, currency)}`}>
              Pick your <span className="m-accent">moment</span>
            </Title>

            {loadingSlots && (
              <div className="m-glass" style={{ borderRadius: 28, padding: 28, display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
                <span className="m-spinner" style={{ borderColor: "rgba(255,255,255,.25)", borderTopColor: "#fff" }} /> Loading available times…
              </div>
            )}
            {!loadingSlots && slotsError && <ErrorNote>{slotsError}</ErrorNote>}
            {!loadingSlots && !slotsError && days.length === 0 && (
              <div className="m-glass m-stack" style={{ borderRadius: 28, padding: 22, gap: 10 }}>
                <span style={{ fontSize: 17, fontWeight: 800 }}>No open times right now</span>
                <span className="m-muted" style={{ fontSize: 14, lineHeight: 1.55 }}>
                  New slots open regularly. {wa ? "Message us and we'll find a time for you." : `Write to ${CONTACT_EMAIL} and we'll find a time for you.`}
                </span>
                <a href={wa || `mailto:${CONTACT_EMAIL}`} className="m-btn-outline" style={{ marginTop: 6 }}>{wa ? "Message on WhatsApp" : "Email us"}</a>
              </div>
            )}

            {days.length > 0 && (
              <>
                <div className="m-glass m-stack" style={{ borderRadius: 28, padding: 18, gap: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 16, fontWeight: 800 }}>{monthLabel(visibleDays[0][0].startTime, tz)}</span>
                    <span style={{ display: "flex", gap: 6 }}>
                      <button type="button" aria-label="Earlier days" className="m-icon-btn" disabled={weekStart === 0} onClick={() => setWeekStart(Math.max(0, weekStart - 5))} style={{ width: 40, height: 40, opacity: weekStart === 0 ? 0.35 : 1 }}>
                        <ChevronLeft size={16} strokeWidth={2.4} aria-hidden="true" />
                      </button>
                      <button type="button" aria-label="Later days" className="m-icon-btn" disabled={weekStart + 5 >= days.length} onClick={() => setWeekStart(weekStart + 5)} style={{ width: 40, height: 40, opacity: weekStart + 5 >= days.length ? 0.35 : 1 }}>
                        <ChevronRight size={16} strokeWidth={2.4} aria-hidden="true" />
                      </button>
                    </span>
                  </div>
                  <div role="radiogroup" aria-label="Day" style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 8 }}>
                    {visibleDays.map((d, i) => {
                      const idx = weekStart + i;
                      const on = idx === dayIdx;
                      return (
                        <button
                          key={d[0].id}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          aria-label={fmtDayLong(d[0].startTime, tz)}
                          onClick={() => {
                            setDayIdx(idx);
                            setSlotId("");
                          }}
                          style={{ height: 72, borderRadius: 20, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, ...(on ? { border: 0, background: "#fff", color: "#2A1235", boxShadow: "0 8px 22px rgba(255,210,122,.55)" } : { border: "1px solid rgba(255,255,255,.35)", background: "rgba(255,255,255,.1)", color: "#fff" }) }}
                        >
                          <span style={{ fontSize: 12, fontWeight: 600 }}>{weekdayShort(d[0].startTime, tz)}</span>
                          <span style={{ fontSize: 20, fontWeight: 800 }}>{dayOfMonth(d[0].startTime, tz)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="m-glass m-stack" style={{ borderRadius: 28, padding: 18, gap: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 16, fontWeight: 800 }}>Available times</span>
                    <button type="button" onClick={openPlacePicker} aria-label={`Times shown for ${tzPlace(tz)}. Change`} style={{ minHeight: 36, padding: "6px 10px", border: 0, borderRadius: 12, background: "rgba(255,255,255,.18)", color: "#fff", fontSize: 12, fontWeight: 700 }}>Your time · {tzPlace(tz)} · Change</button>
                  </div>
                  <div role="radiogroup" aria-label="Time" className="m-stack" style={{ gap: 10 }}>
                    {daySlots.map((s) => {
                      const on = s.id === slotId;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          onClick={() => setSlotId(s.id)}
                          style={{ height: 60, padding: "0 18px", borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "space-between", ...(on ? { border: 0, background: "linear-gradient(90deg, #FFD58C, #FF9C7A)", color: "#2A1235" } : { border: "1px solid rgba(255,255,255,.35)", background: "rgba(255,255,255,.08)", color: "#fff" }) }}
                        >
                          <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 18, fontWeight: 800 }}>
                            {on && <Check size={18} strokeWidth={2.8} aria-hidden="true" />}
                            {fmtTime(s.startTime, tz)}
                          </span>
                          {!isIndiaTz(tz) && (
                            <span style={{ fontSize: 13, fontWeight: on ? 700 : 600, color: on ? "#2A1235" : "#FFE9F0" }}>
                              {fmtTime(s.startTime, INDIA_TZ)} India
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="m-glass" style={{ borderRadius: 28, padding: "12px 12px 12px 20px", display: "flex", alignItems: "center", gap: 12 }}>
                  <span className="m-stack" style={{ flex: 1, minWidth: 0, gap: 2 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "#E9DDF2" }}>Your session</span>
                    <span style={{ fontSize: 16, fontWeight: 800 }}>
                      {selectedSlot ? `${fmtDayShort(selectedSlot.startTime, tz)} · ${fmtTime(selectedSlot.startTime, tz)}` : "Pick a time"}
                    </span>
                  </span>
                  <button type="button" className="m-btn" disabled={!selectedSlot} onClick={toDetails} style={{ height: 54, padding: "0 22px", borderRadius: 27, fontSize: 15 }}>
                    Continue <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </>
            )}
          </>
        )}

        {/* STEP 2 — details */}
        {step === 2 && selectedSlot && (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              toPayment();
            }}
            className="m-stack"
            style={{ gap: 20 }}
          >
            <Title sub={`${fmtDayShort(selectedSlot.startTime, tz)} · ${fmtTime(selectedSlot.startTime, tz)} ${tzPlace(tz)} · ${copy.title}`}>
              Your <span className="m-accent">details</span>
            </Title>

            <div className="m-glass m-stack" style={{ borderRadius: 26, padding: 20, gap: 10 }}>
              <span className="m-eyebrow" style={{ color: "#DCC6D6", marginBottom: 4 }}>Contact</span>
              <label htmlFor="b-name" className="m-label">Full name <span style={{ color: "#FFD58C" }}>*</span></label>
              <input id="b-name" className="m-input" autoComplete="name" value={details.name} aria-invalid={!!fieldErrors.name} onChange={(e) => setDetails({ ...details, name: e.target.value })} placeholder="Your name" />
              {err("name")}
              <label htmlFor="b-email" className="m-label" style={{ marginTop: 6 }}>Email <span style={{ color: "#FFD58C" }}>*</span></label>
              <input id="b-email" className="m-input" type="email" inputMode="email" autoComplete="email" value={details.email} aria-invalid={!!fieldErrors.email} onChange={(e) => setDetails({ ...details, email: e.target.value })} placeholder="you@example.com" />
              {err("email")}
              <label htmlFor="b-phone" className="m-label" style={{ marginTop: 6 }}>Phone (WhatsApp) <span style={{ color: "#FFD58C" }}>*</span></label>
              <div style={{ display: "flex", gap: 8 }}>
                <select aria-label="Country code" className="m-input" value={dial} onChange={(e) => setDial(e.target.value)} style={{ width: 112, flexShrink: 0, paddingRight: 8 }}>
                  {COUNTRY_CODES.map((c) => (
                    <option key={c.code} value={c.code} style={{ color: "#1E0F26" }}>{c.label}</option>
                  ))}
                </select>
                <input id="b-phone" className="m-input" type="tel" inputMode="tel" autoComplete="tel-national" value={localPhone} aria-invalid={!!fieldErrors.phone} onChange={(e) => setLocalPhone(e.target.value)} placeholder="416 555 0123" style={{ flex: 1, minWidth: 0 }} />
              </div>
              {err("phone") || <span className="m-faint" style={{ fontSize: 12 }}>So we can reach you if anything changes. Your Meet link comes by email.</span>}
            </div>

            <div className="m-glass m-stack" style={{ borderRadius: 26, padding: 20, gap: 10 }}>
              <span className="m-eyebrow" style={{ color: "#DCC6D6", marginBottom: 4 }}>Birth details</span>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
                <div className="m-stack" style={{ gap: 8, minWidth: 0 }}>
                  <label htmlFor="b-date" className="m-label">Date <span style={{ color: "#FFD58C" }}>*</span></label>
                  <input id="b-date" className="m-input" type="date" max={new Date().toISOString().slice(0, 10)} value={details.birthDate} aria-invalid={!!fieldErrors.birthDate} onChange={(e) => setDetails({ ...details, birthDate: e.target.value })} />
                </div>
                <div className="m-stack" style={{ gap: 8, minWidth: 0 }}>
                  <label htmlFor="b-time" className="m-label">Time {timeUnknown ? <span className="m-faint" style={{ fontWeight: 400 }}>(approx.)</span> : <span style={{ color: "#FFD58C" }}>*</span>}</label>
                  <input id="b-time" className="m-input" type="time" value={details.birthTime} aria-invalid={!!fieldErrors.birthTime} onChange={(e) => setDetails({ ...details, birthTime: e.target.value })} />
                </div>
              </div>
              {err("birthDate")}
              {err("birthTime")}
              <label style={{ display: "flex", gap: 10, alignItems: "center", minHeight: 36, fontSize: 14, color: "#F1DDEB" }}>
                <input type="checkbox" checked={timeUnknown} onChange={(e) => setTimeUnknown(e.target.checked)} style={{ width: 20, height: 20, accentColor: "#FFD58C" }} />
                I don&apos;t know my exact birth time
              </label>
              <label htmlFor="b-place" className="m-label" style={{ marginTop: 4 }}>Place of birth <span style={{ color: "#FFD58C" }}>*</span></label>
              <div style={{ position: "relative" }}>
                <input id="b-place" className="m-input" autoComplete="off" value={details.birthPlace} aria-invalid={!!fieldErrors.birthPlace} onChange={(e) => onCity(e.target.value)} placeholder="City, Country" />
                {citySuggestions.length > 0 && (
                  <ul role="listbox" className="m-glass-strong" style={{ position: "absolute", top: 58, left: 0, right: 0, zIndex: 5, listStyle: "none", margin: 0, padding: 6, borderRadius: 16 }}>
                    {citySuggestions.map((c) => (
                      <li key={c}>
                        <button
                          type="button"
                          onClick={() => {
                            setDetails((d) => ({ ...d, birthPlace: c }));
                            setCityOk(true);
                            setCitySuggestions([]);
                          }}
                          style={{ width: "100%", textAlign: "left", minHeight: 44, padding: "10px 12px", border: 0, borderRadius: 12, background: "transparent", color: "#fff", fontSize: 14, lineHeight: 1.4 }}
                        >
                          {c}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {err("birthPlace")}
              <span className="m-label" style={{ marginTop: 6 }}>Gender <span style={{ color: "#FFD58C" }}>*</span></span>
              <div role="radiogroup" aria-label="Gender" style={{ display: "flex", gap: 8 }}>
                {["Female", "Male", "Other"].map((g) => (
                  <button key={g} type="button" role="radio" aria-checked={details.gender === g} className="m-choice" onClick={() => setDetails({ ...details, gender: g })} style={{ flex: 1, height: 46, borderRadius: 23, fontSize: 14, fontWeight: 700 }}>
                    {g}
                  </button>
                ))}
              </div>
              {err("gender")}
            </div>

            <div className="m-glass m-stack" style={{ borderRadius: 26, padding: 20, gap: 10 }}>
              <label htmlFor="b-notes" className="m-label">What would you like to ask? <span className="m-faint" style={{ fontWeight: 400 }}>(optional)</span></label>
              <textarea id="b-notes" className="m-input" rows={3} value={details.notes} onChange={(e) => setDetails({ ...details, notes: e.target.value })} placeholder="e.g. career change next year, marriage timing" />
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "0 8px", fontSize: 13, color: "#EBD9E6" }}>
              <Lock size={14} aria-hidden="true" /> Your birth details are private and only seen by Shubham.
            </div>
            <button type="submit" className="m-btn">Continue to payment</button>
          </form>
        )}

        {/* STEP 3 — payment */}
        {step === 3 && selectedSlot && (
          <>
            <Title>
              Confirm <span className="m-accent">&amp; pay</span>
            </Title>

            <div className="m-glass m-stack" style={{ borderRadius: 26, padding: 20, gap: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <span className="m-stack" style={{ gap: 3 }}>
                  <span style={{ fontSize: 16, fontWeight: 800 }}>{copy.title}</span>
                  <span className="m-muted" style={{ fontSize: 13 }}>{pkg.duration.toLowerCase()} · Google Meet</span>
                </span>
                <button type="button" onClick={() => go(1)} style={{ border: 0, background: "transparent", color: "#F1DDEB", fontSize: 13, fontWeight: 600, minHeight: 36 }}>Change</button>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", borderRadius: 14, background: "rgba(255,255,255,.1)", fontSize: 14 }}>
                <Calendar size={16} color="#FFD58C" aria-hidden="true" />
                <span>
                  {fmtDayShort(selectedSlot.startTime, tz)} · {fmtTime(selectedSlot.startTime, tz)} <span className="m-faint">{tzPlace(tz)}</span>
                </span>
              </div>
              {!coupon ? (
                <div style={{ display: "flex", gap: 8 }}>
                  <input aria-label="Coupon code" className="m-input" value={couponInput} onChange={(e) => setCouponInput(e.target.value)} placeholder="Coupon code" style={{ flex: 1, minWidth: 0, height: 48, fontSize: 15 }} />
                  <button type="button" className="m-btn-outline" onClick={applyCoupon} style={{ padding: "0 18px" }}>Apply</button>
                </div>
              ) : (
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, fontSize: 13 }}>
                  <span style={{ color: "#8CF0AA" }}>✓ {couponMsg.ok}</span>
                  <button type="button" onClick={() => { setQuote(null); setCouponInput(""); setCouponMsg({}); resetPaypal(); }} style={{ border: 0, background: "transparent", color: "#F1DDEB", fontSize: 13, minHeight: 36 }}>Remove</button>
                </div>
              )}
              {couponMsg.err && <span className="m-error">{couponMsg.err}</span>}
              <div className="m-divider" style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingTop: 14 }}>
                <span className="m-muted" style={{ fontSize: 14 }}>Total</span>
                <span style={{ fontFamily: "var(--m-serif)", fontSize: 32, fontWeight: 600 }}>
                  {formatDiscountedPrice(pkg, currency, quote)} <span style={{ fontFamily: "var(--m-sans)", fontSize: 13, color: "#DCC6D6" }}>{currency}</span>
                </span>
              </div>
            </div>

            <div className="m-glass m-stack" style={{ borderRadius: 26, padding: 20, gap: 10 }}>
              <span className="m-eyebrow" style={{ color: "#DCC6D6", marginBottom: 4 }}>Pay with</span>
              <div role="radiogroup" aria-label="Payment method" className="m-stack" style={{ gap: 10 }}>
                {[
                  { inr: false, title: "PayPal or card", sub: "Visa, Mastercard, Amex, PayPal balance" },
                  // Rupee payment (and its price) is only offered to visitors in India.
                  { inr: true, title: currency === "INR" ? "UPI, cards & net banking" : "Paying from India?", sub: currency === "INR" ? `${formatDiscountedPrice(pkg, "INR", quote)} via Razorpay` : `Switch to ${formatDiscountedPrice(pkg, "INR", quote)} · UPI and cards via Razorpay` },
                ].filter((m) => !m.inr || indiaPricing).map((m) => {
                  const on = (currency === "INR") === m.inr;
                  return (
                    <button
                      key={m.title}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => {
                        if (on) return;
                        resetPaypal();
                        setPayCurrency(m.inr ? "INR" : placeCurrency !== "INR" ? placeCurrency : CANADA_TZ.test(tz) ? "CAD" : "USD");
                      }}
                      style={{ minHeight: 62, padding: "10px 16px", borderRadius: 18, display: "flex", alignItems: "center", gap: 12, textAlign: "left", color: "#fff", ...(on ? { border: "1px solid rgba(255,213,140,.8)", background: "rgba(255,213,140,.12)" } : { border: "1px solid rgba(255,255,255,.3)", background: "transparent" }) }}
                    >
                      <span style={{ width: 20, height: 20, borderRadius: 10, boxSizing: "border-box", flexShrink: 0, ...(on ? { border: "6px solid #FFD58C" } : { border: "1.5px solid #C9AEC1" }) }} />
                      <span className="m-stack" style={{ gap: 2 }}>
                        <span style={{ fontSize: 15, fontWeight: 700 }}>{m.title}</span>
                        <span className="m-muted" style={{ fontSize: 12 }}>{m.sub}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="m-glass m-stack" style={{ borderRadius: 26, padding: "18px 20px", gap: 12, fontSize: 13, color: "#F6E6F2" }}>
              <span style={{ display: "flex", gap: 10, alignItems: "center" }}><Lock size={16} color="#FFD58C" aria-hidden="true" /> Secure payment by PayPal &amp; Razorpay</span>
              <span style={{ display: "flex", gap: 10, alignItems: "center" }}><RefreshCw size={16} color="#FFD58C" aria-hidden="true" /> Free reschedule up to 24 hours before</span>
              <span style={{ display: "flex", gap: 10, alignItems: "center" }}><Check size={16} color="#FFD58C" strokeWidth={2.6} aria-hidden="true" /> Full refund if you cancel 24+ hours before</span>
              <span style={{ display: "flex", gap: 10, alignItems: "center" }}><ShieldCheck size={16} color="#FFD58C" aria-hidden="true" /> Birth details stay private</span>
            </div>

            {payError && <ErrorNote>{payError}</ErrorNote>}

            {!paypalPending ? (
              <button type="button" className="m-btn" onClick={pay} disabled={submitting}>
                {submitting ? <span className="m-spinner" aria-label="Processing" /> : <Lock size={16} aria-hidden="true" />}
                {submitting ? "Processing…" : `Pay ${formatDiscountedPrice(pkg, currency, quote)}`}
              </button>
            ) : (
              <div className="m-glass m-stack" style={{ borderRadius: 26, padding: 16, gap: 10 }}>
                <span style={{ fontSize: 14, fontWeight: 700, textAlign: "center" }}>Complete your payment with PayPal</span>
                <div ref={paypalRef} style={{ minHeight: 50 }} />
              </div>
            )}
            <p style={{ margin: "-6px 0 0", padding: "0 12px", textAlign: "center", fontSize: 12, lineHeight: 1.6, color: "#DCC6D6" }}>
              By paying you agree to the <Link href={mPath("/terms")} style={{ textDecoration: "underline" }}>terms</Link> and{" "}
              <Link href={mPath("/refund")} style={{ textDecoration: "underline" }}>refund policy</Link>.
            </p>
          </>
        )}

        {step < 4 && <BookingFAQ step={step} />}
        {step < 4 && <WhatsAppHelp message={helpMessage} step={step} />}

        {/* STEP 4 — confirmed */}
        {step === 4 && selectedSlot && (
          <>
            <div className="m-stack" style={{ padding: "28px 12px 4px", alignItems: "center", gap: 16, textAlign: "center" }}>
              <span style={{ width: 76, height: 76, borderRadius: 38, background: "rgba(255,213,140,.16)", border: "1px solid rgba(255,213,140,.6)", boxShadow: "0 0 60px rgba(255,213,140,.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Check size={34} strokeWidth={2.6} color="#FFD58C" aria-hidden="true" />
              </span>
              <h1 className="m-h1-sm">You&apos;re <span className="m-accent">booked</span></h1>
              <p className="m-muted" style={{ margin: 0, fontSize: 15, lineHeight: 1.6, maxWidth: 290 }}>
                We&apos;ve sent the details and your Google Meet link to {details.email.trim()}.
              </p>
            </div>

            <div className="m-glass m-stack" style={{ borderRadius: 26, padding: 20, gap: 16 }}>
              <div className="m-stack" style={{ gap: 4 }}>
                <span className="m-faint" style={{ fontSize: 12 }}>Session</span>
                <span style={{ fontSize: 16, fontWeight: 700 }}>{copy.title} · {pkg.duration.toLowerCase()}</span>
              </div>
              <div className="m-stack" style={{ gap: 4 }}>
                <span className="m-faint" style={{ fontSize: 12 }}>When</span>
                <span style={{ fontSize: 16, fontWeight: 700 }}>{fmtDayLong(selectedSlot.startTime, tz)}, {fmtTime(selectedSlot.startTime, tz)}</span>
                <span className="m-muted" style={{ fontSize: 13 }}>
                  {tzPlace(tz)} time{!isIndiaTz(tz) && ` · ${fmtTime(selectedSlot.startTime, INDIA_TZ)} in India`}
                </span>
              </div>
              <div className="m-stack" style={{ gap: 4 }}>
                <span className="m-faint" style={{ fontSize: 12 }}>Where</span>
                <span style={{ fontSize: 16, fontWeight: 700 }}>Google Meet</span>
                <span className="m-muted" style={{ fontSize: 13 }}>The link is in your email and calendar invite</span>
              </div>
              {bookingId && (
                <div className="m-stack m-divider" style={{ gap: 4, paddingTop: 14 }}>
                  <span className="m-faint" style={{ fontSize: 12 }}>Booking reference</span>
                  <span style={{ fontSize: 14, fontFamily: "ui-monospace, monospace", color: "#F6E6F2" }}>{bookingId.slice(0, 8).toUpperCase()}</span>
                </div>
              )}
            </div>

            <div className="m-stack" style={{ gap: 10 }}>
              <a href={gcalLink(selectedSlot, copy.title)} target="_blank" rel="noopener noreferrer" className="m-btn">
                <Calendar size={16} aria-hidden="true" /> Add to Google Calendar
              </a>
              {wa && (
                <a href={whatsappLink(`Hi, I just booked a session for ${fmtDayShort(selectedSlot.startTime, tz)}.`) || wa} target="_blank" rel="noopener noreferrer" className="m-glass m-btn-ghost">
                  <MessageCircle size={18} aria-hidden="true" /> Message us on WhatsApp
                </a>
              )}
            </div>

            <div className="m-glass m-stack" style={{ borderRadius: 26, padding: "18px 20px", gap: 10 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 700 }}><Clock size={16} color="#FFD58C" aria-hidden="true" /> Before your session</span>
              <span className="m-muted" style={{ fontSize: 14, lineHeight: 1.6 }}>
                Write down your questions, find a quiet spot, and join a couple of minutes early. Need a different time? Reschedule free up to 24 hours before.
              </span>
              <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Reschedule request")}`} className="m-link-gold">Reschedule →</a>
            </div>
            <Link href={MOBILE_HOME} className="m-btn-ghost" style={{ height: 48, fontSize: 15, color: "#F1DDEB" }}>Back to home</Link>
          </>
        )}
      </div>
    </div>
  );
}
