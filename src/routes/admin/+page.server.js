import { error, redirect } from '@sveltejs/kit';

export async function load({ locals }) {
    // 1. Check if the hook actually gave us the getSession function
    if (!locals.getSession) {
        throw error(500, "Server configuration error");
    }

    const session = await locals.getSession();

    // 2. If no session, the user isn't logged in at all (or the cookie isn't being sent)
    if (!session) {
        throw redirect(303, '/login'); 
    }

    // 3. Now check the role
    const { data: profile, error: profileError } = await locals.supabase
        .from('authors')
        .select('role')
        .eq('id', session.user.id)
        .single();

    if (profileError || profile?.role !== 'admin') {
        throw error(403, "Forbidden: Royal Access Only");
    }

    // 4. If we got here, you're the king.
    const [storiesRes, authorsRes] = await Promise.all([
        locals.supabase.from('stories').select('id, storytitle, is_published, created, modified, user_id, authors!user_id (display_name)').order('modified', { ascending: false }),
        locals.supabase.from('authors').select('*').order('display_name')
    ]);
    console.log(authorsRes);
    return {
        stories: storiesRes.data ?? [],
        authors: authorsRes.data ?? []
    };
}