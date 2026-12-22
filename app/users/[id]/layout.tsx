import type { Metadata } from "next";
import type { ReactNode } from "react";

// Şablon tekrar yazılır: başlık düz metin olursa alt sayfalar kök yerleşimin şablonunu kaybeder.
export const metadata: Metadata = {
    title: { default: "Gönderilerim", template: "%s | Kargo Otomasyonu" },
};

export default function Layout({ children }: { children: ReactNode }) { return children; }
