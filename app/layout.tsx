import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gol Dillera Matchday",
  description: "Planillaje, estadísticas e historia deportiva de Gol Dillera F.C.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/gol-dillera-app-icon.png", apple: "/gol-dillera-app-icon.png" },
};
export const viewport: Viewport = { themeColor: "#041d38" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>{children}</body></html>;
}
