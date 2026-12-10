import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export function useScrollToHash(isReady: boolean) {
    const { hash } = useLocation();

    useEffect(() => {
        if (!isReady || !hash) return;

        const frame = requestAnimationFrame(() => {
            const id = decodeURIComponent(hash.slice(1));
            document.getElementById(id)?.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        });

        return () => cancelAnimationFrame(frame);
    }, [hash, isReady]);
}
