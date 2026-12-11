import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import type { CurrentUser } from "../components/AuthProvider";

const router = { replace: vi.fn() };
vi.mock("next/navigation", () => ({ useRouter: () => router }));
let auth: { user: CurrentUser | null; loading: boolean; error: string };
const logoutTo = vi.fn();
vi.mock("../components/AuthProvider", () => ({
    useAuth: () => ({ ...auth, logout: vi.fn(), logoutTo, reload: vi.fn() }),
}));
const post = vi.fn();
vi.mock("@/lib/api", () => ({ default: { post: (...args: unknown[]) => post(...args) } }));

import ProfilePage from "./page";

const customer: CurrentUser = {
    id: 5, name: "Ayşe", surname: "Yılmaz", email: "ayse@example.com", age: 30,
    tc: null, telNo: null, role: "USER", active: true,
};

describe("profil ekranı", () => {
    afterEach(() => { cleanup(); router.replace.mockReset(); post.mockReset(); logoutTo.mockReset(); });

    test("tüm cihazlardan çıkış onay ister, sonra oturumları kapatıp girişe döner", async () => {
        auth = { user: customer, loading: false, error: "" };
        post.mockResolvedValue({ data: { message: "Bütün cihazlardaki oturumların kapatıldı." } });
        render(<ProfilePage />);
        fireEvent.click(screen.getByRole("button", { name: "Tüm cihazlardan çıkış yap" }));
        expect(post).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole("button", { name: "Evet, hepsinden çık" }));
        await waitFor(() => expect(logoutTo).toHaveBeenCalledWith("/?session=all"));
        expect(post).toHaveBeenCalledWith("/users/me/logout-all");
    });

    test("vazgeçilirse istek gitmez; hata olursa oturum açık kalır", async () => {
        auth = { user: customer, loading: false, error: "" };
        render(<ProfilePage />);
        fireEvent.click(screen.getByRole("button", { name: "Tüm cihazlardan çıkış yap" }));
        fireEvent.click(screen.getByRole("button", { name: "Vazgeç" }));
        expect(screen.getByRole("button", { name: "Tüm cihazlardan çıkış yap" })).toBeTruthy();
        expect(post).not.toHaveBeenCalled();

        post.mockRejectedValue(new Error("ağ"));
        fireEvent.click(screen.getByRole("button", { name: "Tüm cihazlardan çıkış yap" }));
        fireEvent.click(screen.getByRole("button", { name: "Evet, hepsinden çık" }));
        expect((await screen.findByRole("alert")).textContent).toContain("Oturumlar kapatılamadı");
        expect(logoutTo).not.toHaveBeenCalled();
    });

    test("kendi bilgilerini düzenleme bağlantısını gösterir", () => {
        auth = { user: customer, loading: false, error: "" };
        render(<ProfilePage />);
        expect(screen.getByRole("link", { name: "Bilgilerimi düzenle" }).getAttribute("href")).toBe("/users/5/edit");
        expect(screen.getByRole("link", { name: "Gönderilerim" }).getAttribute("href")).toBe("/users/5");
        expect(screen.getByRole("link", { name: "Şifremi değiştir" }).getAttribute("href")).toBe("/profile/password");
    });

    test("bekleyen e-posta değişikliği uyarısını yalnız gerektiğinde gösterir", () => {
        auth = { user: customer, loading: false, error: "" };
        const { unmount } = render(<ProfilePage />);
        expect(screen.queryByText(/doğrulanmayı bekliyor/)).toBeNull();
        unmount();
        auth = { user: { ...customer, pendingEmail: "yeni@example.com" }, loading: false, error: "" };
        render(<ProfilePage />);
        const notice = screen.getByRole("status");
        expect(notice.textContent).toContain("yeni@example.com");
        expect(notice.textContent).toContain("mevcut adresini kullan");
    });

    test("personel yönetimi bağlantısı yalnız yöneticiye görünür", () => {
        auth = { user: customer, loading: false, error: "" };
        const { unmount } = render(<ProfilePage />);
        expect(screen.queryByRole("link", { name: "Personel Yönetimi" })).toBeNull();
        unmount();
        auth = { user: { ...customer, role: "ADMIN" }, loading: false, error: "" };
        render(<ProfilePage />);
        expect(screen.getByRole("link", { name: "Personel Yönetimi" })).toBeTruthy();
    });

    test("oturum yoksa giriş ekranına yönlendirir", () => {
        auth = { user: null, loading: false, error: "" };
        render(<ProfilePage />);
        expect(router.replace).toHaveBeenCalledWith("/");
    });
});
