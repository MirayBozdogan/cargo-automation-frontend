import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

// E-postadaki bağlantının tek kullanımlık anahtarını okur ve adres çubuğundan siler.
// Adres değişince useSearchParams da boşalır; bu yüzden ilk değer state'te saklanır.
export function useLinkToken() {
    const searchParams = useSearchParams();
    const [token] = useState(() => searchParams.get("token") ?? "");
    useEffect(() => {
        if (token) window.history.replaceState(null, "", window.location.pathname);
    }, [token]);
    return token;
}
