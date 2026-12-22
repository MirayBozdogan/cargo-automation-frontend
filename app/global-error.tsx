"use client";

import { useEffect } from "react";
import "./globals.css";

// Menü veya oturum bileşeni gibi kök yerleşimdeki bir hata error.tsx'e düşmez; bu sayfa onun yerine açılır.
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
    useEffect(() => { console.error(error); }, [error]);
    return <html lang="tr">
        <body>
            <title>Hata | Kargo Otomasyonu</title>
            <main>
                <h1>Bir şeyler ters gitti</h1>
                <p role="alert">Uygulama açılırken beklenmeyen bir hata oluştu.</p>
                <button className="button-primary" onClick={() => retry()}>Tekrar dene</button>
            </main>
        </body>
    </html>;
}
