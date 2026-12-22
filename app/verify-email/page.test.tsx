import { cleanup, render, screen } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { AxiosError } from "axios";

let searchParams = new URLSearchParams();
vi.mock("next/navigation", () => ({ useSearchParams: () => searchParams }));
const post = vi.fn();
vi.mock("@/lib/api", () => ({ default: { post: (...args: unknown[]) => post(...args) } }));

import VerifyEmailPage from "./page";

describe("e-posta doğrulama ekranı", () => {
    afterEach(() => { cleanup(); post.mockReset(); });

    test("bağlantıdaki anahtarı bir kez gönderir ve başarıyı gösterir", async () => {
        searchParams = new URLSearchParams("token=abc123");
        window.history.replaceState(null, "", "/verify-email?token=abc123");
        post.mockResolvedValue({ data: { message: "E-posta adresin doğrulandı. Artık giriş yapabilirsin." } });
        render(<StrictMode><VerifyEmailPage /></StrictMode>);
        expect(await screen.findByRole("heading", { name: "E-posta doğrulandı" })).toBeTruthy();
        expect(window.location.search).toBe("");
        expect(post).toHaveBeenCalledTimes(1);
        expect(post).toHaveBeenCalledWith("/auth/verify-email", { token: "abc123" });
        expect(screen.getByRole("link", { name: "Giriş yap" }).getAttribute("href")).toBe("/");
    });

    test("geçersiz bağlantıda sunucu mesajını gösterir", async () => {
        searchParams = new URLSearchParams("token=eski");
        const error = new AxiosError("Bad Request");
        error.response = { status: 400, data: { message: "Doğrulama bağlantısı geçersiz veya süresi dolmuş." } } as never;
        post.mockRejectedValue(error);
        render(<VerifyEmailPage />);
        expect((await screen.findByRole("alert")).textContent).toBe("Doğrulama bağlantısı geçersiz veya süresi dolmuş.");
    });

    test("anahtar yoksa istek göndermez", () => {
        searchParams = new URLSearchParams();
        render(<VerifyEmailPage />);
        expect(screen.getByRole("alert").textContent).toContain("doğrulama bağlantısıyla açılmalı");
        expect(post).not.toHaveBeenCalled();
    });
});
