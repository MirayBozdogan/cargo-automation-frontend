import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

const router = { replace: vi.fn(), push: vi.fn() };
let searchParams = new URLSearchParams();
vi.mock("next/navigation", () => ({
    useRouter: () => router,
    useSearchParams: () => searchParams,
}));
const post = vi.fn();
vi.mock("@/lib/api", () => ({ default: { post: (...args: unknown[]) => post(...args) } }));

import LoginPage from "./page";
import { AxiosError } from "axios";

function fillAndSubmit() {
    fireEvent.change(screen.getByLabelText("E-posta"), { target: { value: " musteri@example.com " } });
    fireEvent.change(screen.getByLabelText("Şifre"), { target: { value: "dogru-sifre-123" } });
    fireEvent.click(screen.getByRole("button", { name: "Giriş Yap" }));
}

describe("giriş ekranı", () => {
    beforeEach(() => { searchParams = new URLSearchParams(); });
    afterEach(() => { cleanup(); localStorage.clear(); post.mockReset(); router.replace.mockReset(); });

    test("şifremi unuttum bağlantısını gösterir", () => {
        render(<LoginPage />);
        expect(screen.getByRole("link", { name: "Şifremi unuttum" }).getAttribute("href")).toBe("/forgot-password");
    });

    test("başarılı girişte token saklamaz, oturum işareti koyup profile gider", async () => {
        post.mockResolvedValue({ data: { message: "Giriş başarılı." } });
        render(<LoginPage />);
        fillAndSubmit();
        await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/profile"));
        expect(post).toHaveBeenCalledWith("/auth/login", { email: "musteri@example.com", password: "dogru-sifre-123" });
        expect(localStorage.getItem("token")).toBeNull();
        expect(localStorage.getItem("signedIn")).toBe("1");
    });

    test("hatalı girişte backend mesajını gösterir ve yönlendirmez", async () => {
        post.mockRejectedValue(new AxiosError("401", "401", undefined, null,
            { data: { message: "Email veya şifre hatalı." }, status: 401, statusText: "", headers: {}, config: {} as never }));
        render(<LoginPage />);
        fillAndSubmit();
        expect(await screen.findByRole("alert")).toHaveProperty("textContent", "Email veya şifre hatalı.");
        expect(router.replace).not.toHaveBeenCalled();
        expect(localStorage.getItem("signedIn")).toBeNull();
    });

    test("e-postası doğrulanmamış hesapta yeni bağlantı istenebilir", async () => {
        post.mockRejectedValueOnce(new AxiosError("403", "403", undefined, null,
            { data: { message: "E-posta adresin henüz doğrulanmadı.", code: "EMAIL_NOT_VERIFIED" }, status: 403, statusText: "", headers: {}, config: {} as never }));
        post.mockResolvedValueOnce({ data: { message: "Bu adresle doğrulanmamış bir hesap varsa yeni doğrulama bağlantısı gönderildi." } });
        render(<LoginPage />);
        fillAndSubmit();
        expect(await screen.findByRole("alert")).toHaveProperty("textContent", "E-posta adresin henüz doğrulanmadı.");
        fireEvent.click(screen.getByRole("button", { name: "Doğrulama bağlantısını tekrar gönder" }));
        expect((await screen.findByRole("status")).textContent).toContain("yeni doğrulama bağlantısı gönderildi");
        expect(post).toHaveBeenLastCalledWith("/auth/resend-verification", { email: "musteri@example.com" });
        expect(router.replace).not.toHaveBeenCalled();
    });

    test("başka hatalarda tekrar gönder seçeneği çıkmaz", async () => {
        post.mockRejectedValue(new AxiosError("400", "400", undefined, null,
            { data: { message: "Email veya şifre hatalı." }, status: 400, statusText: "", headers: {}, config: {} as never }));
        render(<LoginPage />);
        fillAndSubmit();
        await screen.findByRole("alert");
        expect(screen.queryByRole("button", { name: "Doğrulama bağlantısını tekrar gönder" })).toBeNull();
    });

    test("e-posta değiştikten sonra doğrulama bilgisi görünür", () => {
        searchParams = new URLSearchParams("email=verify");
        render(<LoginPage />);
        expect(screen.getByRole("status").textContent).toContain("Yeni adresine gönderdiğimiz bağlantıyı");
    });

    test("tüm cihazlardan çıkıştan sonra bilgi mesajı görünür", () => {
        searchParams = new URLSearchParams("session=all");
        render(<LoginPage />);
        expect(screen.getByRole("status").textContent).toContain("Bütün cihazlardaki oturumların kapatıldı");
    });

    test("oturum süresi dolduysa bilgi mesajı görünür", () => {
        searchParams = new URLSearchParams("session=expired");
        render(<LoginPage />);
        expect(screen.getByRole("status").textContent).toContain("Oturumun sona erdi");
    });
});
