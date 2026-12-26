import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Klasemen Galatama",
  description: "Klasemen pertandingan Galatama real-time"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}
