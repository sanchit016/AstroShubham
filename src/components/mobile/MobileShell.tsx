import "./mobile.css";
import { MOCK_MODE } from "./demo";
import LocationGate from "./LocationGate";

// Mobile fonts are loaded straight from Google Fonts rather than next/font: a second set of
// next/font fonts alongside the root layout's broke the Turbopack production build.
const FONTS_URL =
  "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Lora:wght@500;600;700&display=swap";

/**
 * `askLocation` shows the intro + location question. It is only used on the booking flow
 * (which search engines don't index), so home and service pages are never covered by it.
 */
export default function MobileShell({ children, askLocation = false }: { children: React.ReactNode; askLocation?: boolean }) {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href={FONTS_URL} precedence="default" />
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
