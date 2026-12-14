import { json, error } from '@sveltejs/kit';
import { createClient } from '@supabase/supabase-js'; // 1. Import direct constructor
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY } from '$env/static/public';

export async function GET({ request }) {
    // 2. Keep your security lock securely in place
    const authHeader = request.headers.get('authorization');
    
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
        throw error(401, 'Unauthorized');
    }

    try {
        // 3. Instantiate an isolated, serverless-friendly client with NO auth caching
        const cronSupabase = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
            auth: { 
                persistSession: false, 
                autoRefreshToken: false 
            }
        });

        // 4. Fire an INSERT write request to guarantee Supabase counts the activity
        const { error: insertError } = await cronSupabase
            .from('cron_heartbeat')
            .insert([{}]); // Passing an empty object lets the database generate the defaults automatically

        if (insertError) throw insertError;

        // 5. Clean up old entries older than 3 days so the table stays practically empty
        const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
        await cronSupabase
            .from('cron_heartbeat')
            .delete()
            .lt('inserted_at', threeDaysAgo);

        return json({ success: true, message: 'Database state updated and verified!' });
    } catch (err) {
        console.error('Keep-alive failed:', err);
        throw error(500, 'Database ping failed');
    }
}