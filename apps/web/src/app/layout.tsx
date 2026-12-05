import type { Metadata } from "next";
import type { ReactNode } from "react";
import { brandName } from "@/components/brand";
import { Providers } from "@/components/providers";
import "./globals.css";
const description = "Demo de cuentas, transferencias y cobros QR en pesos colombianos.";

export const metadata: Metadata = {
  title: brandName,
  description,
  openGraph: { title: brandName, description, type: "website" },
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="es" suppressHydrationWarning><body><a href="#main-content" className="sr-only z-[100] rounded bg-background p-3 text-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Saltar al contenido</a><Providers>{children}</Providers></body></html>;
}
