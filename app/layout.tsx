import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EduAI — умный помощник по учёбе",
  description: "Подробные решения школьных заданий для 5–11 классов",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body>{children}</body></html>;
}