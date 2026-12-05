import { Lora, DM_Sans } from "next/font/google";

export const lora = Lora({
  variable: "--m-font-serif",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const dmSans = DM_Sans({
  variable: "--m-font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const mobileFontClasses = `${lora.variable} ${dmSans.variable}`;
