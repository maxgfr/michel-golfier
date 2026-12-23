import { Spectral } from "next/font/google";

// Two calls, so that only the three faces the site uses are downloaded: asking for
// both weights and both styles at once would also bring a semibold italic.
export const roman = Spectral({
  subsets: ["latin"],
  weight: ["400", "600"],
  style: "normal",
  display: "swap",
  variable: "--font-roman",
});

export const italic = Spectral({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  display: "swap",
  variable: "--font-italic",
});
