import "./mobile.css";
import { mobileFontClasses } from "./fonts";

export default function MobileShell({ children }: { children: React.ReactNode }) {
  return <div className={mobileFontClasses}>{children}</div>;
}
