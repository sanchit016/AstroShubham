import "./mobile.css";
import { mobileFontClasses } from "./fonts";
import { MOCK_MODE } from "./demo";

export default function MobileShell({ children }: { children: React.ReactNode }) {
  return (
    <div className={mobileFontClasses}>
      {MOCK_MODE && (
        <div
          role="status"
          style={{ position: "fixed", top: 0, left: "50%", transform: "translateX(-50%)", zIndex: 100, padding: "2px 10px", borderRadius: "0 0 8px 8px", background: "#FFD58C", color: "#1E0F26", font: "700 10px system-ui, sans-serif", letterSpacing: ".06em", whiteSpace: "nowrap", pointerEvents: "none" }}
        >
          DEMO MODE · NOTHING IS CHARGED
        </div>
      )}
      {children}
    </div>
  );
}
