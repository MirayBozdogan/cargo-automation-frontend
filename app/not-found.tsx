import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Sayfa bulunamadı" };

export default function NotFound() {
    return <main>
        <p className="eyebrow">404</p>
        <h1>Sayfa bulunamadı</h1>
        <p>Aradığın sayfa taşınmış veya hiç var olmamış olabilir. Adresi kontrol et.</p>
        <Link className="button-primary" href="/">Ana sayfaya dön</Link>
    </main>;
}
