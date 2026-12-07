import "./mobile.css";
import { MOCK_MODE } from "./demo";
import LocationGate from "./LocationGate";

// Mobile fonts (DM Sans, Lora) are self-hosted in public/fonts with @font-face in mobile.css.
// (next/font isn't used: a second set of next/font fonts broke the Turbopack production build.)
// The two used above the fold are preloaded so text renders in its final font sooner.

/**
 * `askLocation` shows the intro + location question. It is only used on the booking flow
 * (which search engines don't index), so home and service pages are never covered by it.
 */
export default function MobileShell({ children, askLocation = false }: { children: React.ReactNode; askLocation?: boolean }) {
  return (
    <>
      <link rel="preload" href="/fonts/dm-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="" />
      <link rel="preload" href="/fonts/lora-latin-600-normal.woff2" as="font" type="font/woff2" crossOrigin="" />
      {MOCK_MODE && (
        <div
          role="status"
          style={{ position: "fixed", top: 0, left: "50%", transform: "translateX(-50%)", zIndex: 100, padding: "2px 10px", borderRadius: "0 0 8px 8px", background: "#FFD58C", color: "#1E0F26", font: "700 10px system-ui, sans-serif", letterSpacing: ".06em", whiteSpace: "nowrap", pointerEvents: "none" }}
        >
          DEMO MODE · NOTHING IS CHARGED
        </div>
      )}
      {children}
      {askLocation && <LocationGate />}
    </>
  );
}
