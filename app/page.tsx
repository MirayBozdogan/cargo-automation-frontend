"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import api from "@/lib/api";
import { markSignedIn } from "@/lib/session";
import AuthShell from "./components/AuthShell";

function LoginForm() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    // Backend şifre doğruysa ama e-posta doğrulanmamışsa "EMAIL_NOT_VERIFIED" kodu döner.
    const [needsVerification, setNeedsVerification] = useState(false);
    const [resendState, setResendState] = useState<"idle" | "sending" | "sent">("idle");
    const [resendMessage, setResendMessage] = useState("");
    const searchParams = useSearchParams();
    const sessionExpired = searchParams.get("session") === "expired";
    const emailChanged = searchParams.get("email") === "verify";
    const loggedOutEverywhere = searchParams.get("session") === "all";

    const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (isSubmitting) return;
        setError("");
        setNeedsVerification(false);
        setResendState("idle");
        setIsSubmitting(true);
        try {
            // Backend JWT'yi HttpOnly çerez olarak yazar; yanıtta token yoktur.
            await api.post("/auth/login", { email: email.trim(), password });
            markSignedIn();
            router.replace("/profile");
        } catch (error: unknown) {
            if (axios.isAxiosError<{ message: string; code?: string }>(error)) {
                setNeedsVerification(error.response?.data?.code === "EMAIL_NOT_VERIFIED");
                setError(error.response?.data?.message || "Giriş yapılamadı. Lütfen tekrar deneyin.");
            } else {
                setError("Beklenmeyen bir hata oluştu.");
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const resendVerification = async () => {
        if (resendState === "sending") return;
        setResendState("sending");
        try {
            const response = await api.post<{ message: string }>("/auth/resend-verification", { email: email.trim() });
            setResendMessage(response.data.message);
            setResendState("sent");
        } catch {
            setResendMessage("Bağlantı gönderilemedi. Biraz sonra tekrar dene.");
            setResendState("sent");
        }
    };

    return <AuthShell>
        <p className="eyebrow">TEKRAR MERHABA</p>
        <h1>Hesabına giriş yap</h1>
        <p className="auth-description">Gönderilerini ve adreslerini yönetmek için giriş yap.</p>
        {sessionExpired && <p role="status">Oturumun sona erdi. Lütfen yeniden giriş yap.</p>}
        {loggedOutEverywhere && <p role="status" className="notice-success">Bütün cihazlardaki oturumların kapatıldı. Devam etmek için yeniden giriş yap.</p>}
        {emailChanged && <p role="status" className="notice-success">E-posta adresin değişti. Yeni adresine gönderdiğimiz bağlantıyı açtıktan sonra giriş yapabilirsin.</p>}
        <form onSubmit={handleLogin}>
            <fieldset disabled={isSubmitting} className="registration-fields">
                <label htmlFor="loginEmail">E-posta</label>
                <input id="loginEmail" type="email" autoComplete="username" required
                    placeholder="ornek@eposta.com" value={email} onChange={e => setEmail(e.target.value)} />
                <label htmlFor="loginPassword">Şifre</label>
                <input id="loginPassword" type="password" autoComplete="current-password" required
                    placeholder="Şifre" value={password} onChange={e => setPassword(e.target.value)} />
                <p className="auth-forgot"><Link href="/forgot-password">Şifremi unuttum</Link></p>
                {error && <p role="alert" className="deleteError">{error}</p>}
                {needsVerification && (resendState === "sent"
                    ? <p role="status" className="notice-success">{resendMessage}</p>
                    : <button className="button-link" type="button" onClick={resendVerification} disabled={resendState === "sending"}>
                        {resendState === "sending" ? "Gönderiliyor..." : "Doğrulama bağlantısını tekrar gönder"}
                    </button>)}
                <button className="button-primary" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Giriş yapılıyor..." : "Giriş Yap"}
                </button>
                <p className="auth-footer">Henüz hesabın yok mu? <button className="button-link" type="button" onClick={() => router.push("/register")}>Kayıt ol</button></p>
            </fieldset>
        </form>
    </AuthShell>;
}

export default function LoginPage() {
    return <Suspense fallback={<main><p>Giriş ekranı yükleniyor...</p></main>}>
        <LoginForm />
    </Suspense>;
}
