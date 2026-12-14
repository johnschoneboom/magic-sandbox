import { createServerClient } from '@supabase/ssr';
import { env } from '$env/dynamic/public';

export async function handle({ event, resolve }) {
    const supabaseUrl = env.PUBLIC_SUPABASE_URL; // Access via env object
    const supabaseKey = env.PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
        console.error("Variables are missing from $env/dynamic/public");
        return resolve(event);
    }
    // 1. Initialize the Supabase client for this specific request
    event.locals.supabase = createServerClient(supabaseUrl, supabaseKey, {
        global: {
            headers: { 'x-my-custom-header': 'magic-stories' },
        },
        cookies: {
            getAll: () => event.cookies.getAll(),
            setAll: (cookiesToSet) => {
                cookiesToSet.forEach(({ name, value, options }) => {
                    event.cookies.set(name, value, { ...options, path: '/' });
                });
            },
        },
    });

    // 2. Helper function to get the session easily in load functions
    event.locals.getSession = async () => {
        const { data: { session } } = await event.locals.supabase.auth.getSession();
        return session;
    };

    // 3. Resolve the request
    return resolve(event, {
        filterSerializedResponseHeaders(name) {
            return name === 'content-range';
        },
    });
}