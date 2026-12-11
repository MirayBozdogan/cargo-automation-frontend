"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import api from "@/lib/api";
import { clearSignedIn, hasSessionHint } from "@/lib/session";

export interface CurrentUser {
    id: number; name: string; surname: string; email: string;
    age: number; tc: string | null; telNo: string | null;
    role: "USER" | "STAFF" | "ADMIN"; active: boolean;
    // Doğrulanmayı bekleyen yeni e-posta; doğrulanana kadar giriş mevcut adresle yapılır.
    pendingEmail?: string | null;
}
interface AuthSnapshot { key: string; user: CurrentUser | null; error: string }
interface AuthContextValue {
    user: CurrentUser | null; loading: boolean; error: string;
    logout: () => void; logoutTo: (path: string) => void; reload: () => void;
}
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const [revision, setRevision] = useState(0);
    const [snapshot, setSnapshot] = useState<AuthSnapshot | null>(null);
    const key = `${pathname}:${revision}`;
    useEffect(() => {
        let active = true;
        async function load() {
            if (!hasSessionHint()) {
                if (active) setSnapshot({ key, user: null, error: "" });
                return;
            }
            try {
                const response = await api.get<CurrentUser>("/users/me");
                if (active) setSnapshot({ key, user: response.data, error: "" });
            } catch {
                if (active) setSnapshot({ key, user: null, error: "Oturum bilgileri alınamadı." });
            }
        }
        void load();
        return () => { active = false; };
    }, [key]);
    const current = snapshot?.key === key ? snapshot : null;
    function endSession() {
        // HttpOnly çerezi yalnız backend silebilir. İstek başarısız olsa da yerel oturum kapatılır.
        void api.post("/auth/logout").catch(() => undefined);
        clearSignedIn();
    }
    function logout() {
        endSession();
        setSnapshot({ key, user: null, error: "" });
        router.replace("/");
    }
    // Kullanıcı burada hemen boşaltılmaz; yoksa açık sayfanın "giriş yoksa / adresine git" kontrolü
    // verilen adresi ezer. Yeni sayfada oturum işareti olmadığı için kullanıcı zaten boş yüklenir.
    function logoutTo(path: string) {
        endSession();
        router.replace(path);
    }
    return <AuthContext.Provider value={{
        user: current?.user ?? null, loading: !current, error: current?.error ?? "",
        logout, logoutTo, reload: () => setRevision(value => value + 1),
    }}>{children}</AuthContext.Provider>;
}
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth, AuthProvider içinde kullanılmalıdır.");
    return context;
}
