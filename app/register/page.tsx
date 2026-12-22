"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import axios from "axios";
import api from "@/lib/api";
import AuthShell from "../components/AuthShell";

export default function RegisterPage() {
    const [form, setForm] = useState({
        name: "", surname: "", email: "", age: "18",
        tc: "", telNo: "", password: "",
    });
    const [passwordConfirmation, setPasswordConfirmation] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [registeredEmail, setRegisteredEmail] = useState("");

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (isSubmitting) return;
        setError("");
        if (form.password !== passwordConfirmation) {
            setError("Şifreler eşleşmiyor.");
            return;
        }
        setIsSubmitting(true);
        try {
            await api.post("/auth/register", {
                ...form,
                name: form.name.trim(), surname: form.surname.trim(),
                email: form.email.trim(), age: Number(form.age),
            });
            setForm({ name: "", surname: "", email: "", age: "18", tc: "", telNo: "", password: "" });
            setPasswordConfirmation("");
            setRegisteredEmail(form.email.trim());
        } catch (error: unknown) {
            setError(axios.isAxiosError<{ message: string }>(error)
                ? error.response?.data?.message || "Kayıt yapılamadı. Lütfen tekrar deneyin."
                : "Beklenmeyen bir hata oluştu.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (registeredEmail) {
        return <AuthShell>
            <h1>E-postanı kontrol et</h1>
            <p role="status" className="notice-success">
                Hesabın oluşturuldu. <strong>{registeredEmail}</strong> adresine bir doğrulama bağlantısı gönderdik.
                Bağlantıyı açtıktan sonra giriş yapabilirsin.
            </p>
            <p className="auth-description">E-posta gelmediyse giriş ekranında şifrenle giriş yapmayı dene; yeni bağlantı isteme seçeneği orada çıkar.</p>
            <Link href="/">Giriş ekranına dön</Link>
        </AuthShell>;
    }

    return <AuthShell>
        <p className="eyebrow">ARAMIZA KATIL</p>
        <h1>Müşteri kaydı</h1>
        <p className="auth-description">Gönderilerini yönetmek için hesabını oluştur.</p>
        <form onSubmit={handleSubmit}>
            <fieldset disabled={isSubmitting} className="registration-fields">
                <label htmlFor="name">Ad</label>
                <input id="name" autoComplete="given-name" required value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })} />
                <label htmlFor="surname">Soyad</label>
                <input id="surname" autoComplete="family-name" required value={form.surname}
                    onChange={e => setForm({ ...form, surname: e.target.value })} />
                <label htmlFor="email">E-posta</label>
                <input id="email" type="email" autoComplete="email" required value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })} />
                <label htmlFor="age">Yaş</label>
                <input id="age" type="number" min={18} step={1} required value={form.age}
                    onChange={e => setForm({ ...form, age: e.target.value })} />
                <label htmlFor="tc">TC kimlik numarası</label>
                <input id="tc" inputMode="numeric" pattern="[0-9]{11}" maxLength={11} required value={form.tc}
                    onChange={e => setForm({ ...form, tc: e.target.value })} />
                <label htmlFor="telNo">Telefon</label>
                <input id="telNo" type="tel" autoComplete="tel" pattern="05[0-9]{9}" maxLength={11}
                    placeholder="05XXXXXXXXX" required value={form.telNo}
                    onChange={e => setForm({ ...form, telNo: e.target.value })} />
                <label htmlFor="password">Şifre (en az 8 karakter)</label>
                <input id="password" type="password" autoComplete="new-password" minLength={8} required value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })} />
                <label htmlFor="passwordConfirmation">Şifre tekrar</label>
                <input id="passwordConfirmation" type="password" autoComplete="new-password" minLength={8} required
                    value={passwordConfirmation} onChange={e => setPasswordConfirmation(e.target.value)} />
                {error && <p role="alert" className="deleteError">{error}</p>}
                <button className="button-primary" type="submit">{isSubmitting ? "Kaydediliyor..." : "Kayıt ol"}</button>
            </fieldset>
        </form>
        <p className="auth-footer">Zaten hesabın var mı? <Link href="/">Giriş yap</Link></p>
    </AuthShell>;
}
