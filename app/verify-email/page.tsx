"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import axios from "axios";
import api from "@/lib/api";
import AuthShell from "../components/AuthShell";

function VerifyEmail() {
    const token = useSearchParams().get("token") ?? "";
    const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
    // Bağlantı tek kullanımlıktır; geliştirme modunda effect iki kez çalışsa da istek bir kez gider.
    const sent = useRef(false);

    useEffect(() => {
        if (!token || sent.current) return;
        sent.current = true;
        api.post<{ message: string }>("/auth/verify-email", { token })
            .then(response => setResult({ ok: true, message: response.data.message }))
            .catch((error: unknown) => setResult({
                ok: false,
                message: axios.isAxiosError<{ message: string }>(error)
                    ? error.response?.data?.message || "E-posta doğrulanamadı."
                    : "E-posta doğrulanamadı.",
            }));
    }, [token]);

    if (!token) return <>
        <h1>Bağlantı eksik</h1>
        <p role="alert" className="deleteError">Bu sayfa e-postadaki doğrulama bağlantısıyla açılmalı.</p>
        <p className="auth-footer"><Link href="/">Giriş ekranına dön</Link></p>
    </>;
    if (!result) return <p role="status">E-posta adresin doğrulanıyor...</p>;
    if (!result.ok) return <>
        <h1>Doğrulanamadı</h1>
        <p role="alert" className="deleteError">{result.message}</p>
        <p className="auth-footer"><Link href="/">Giriş ekranına dön</Link></p>
    </>;
    return <>
        <h1>E-posta doğrulandı</h1>
        <p role="status" className="notice-success">{result.message}</p>
        <p className="auth-footer"><Link href="/">Giriş yap</Link></p>
    </>;
}

export default function VerifyEmailPage() {
    return <AuthShell>
        <Suspense fallback={<p role="status">Yükleniyor...</p>}><VerifyEmail /></Suspense>
    </AuthShell>;
}
