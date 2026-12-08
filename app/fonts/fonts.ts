import localFont from "next/font/local";

export const bodoniModa = localFont({
  src: [
    { path: "./BodoniModa-latin.woff2", style: "normal" },
    { path: "./BodoniModa-Italic-latin.woff2", style: "italic" },
  ],
  variable: "--font-serif",
  weight: "400 900",
  display: "swap",
  fallback: ["Georgia", "Cambria", "Times New Roman", "serif"],
});

export const inter = localFont({
  src: "./Inter-latin.woff2",
  variable: "--font-sans",
  weight: "300 700",
  display: "swap",
  fallback: [
    "ui-sans-serif",
    "system-ui",
    "-apple-system",
    "Segoe UI",
    "Roboto",
    "Helvetica Neue",
    "Arial",
    "sans-serif",
  ],
});
