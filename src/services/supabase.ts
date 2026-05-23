import { createBrowserClient } from "@supabase/ssr";

// Browser client (React)
function getBrowserClient(url: string, anonKey: string) {
    return createBrowserClient(url, anonKey);
}

export const supabase = getBrowserClient(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_ANON_KEY
);

