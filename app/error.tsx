"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
    useEffect(() => { console.error(error); }, [error]);
    return <main>
        <h1>Bir şeyler ters gitti</h1>
        <p role="alert">Sayfa gösterilirken beklenmeyen bir hata oluştu. Tekrar dene; sorun sürerse biraz sonra yeniden gel.</p>
        <button className="button-primary" onClick={() => retry()}>Tekrar dene</button>
    </main>;
}
