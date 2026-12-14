<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
	import Nav from '$lib/components/Nav.svelte';
	import { onNavigate } from '$app/navigation';
	import { authorProfile } from '$lib/state.svelte.js';
    import { supabase } from '$lib/supabaseClient';
	import Footer from '$lib/components/Footer.svelte';
	
	let { children } = $props();

	$effect(() => {
        // 1. Set up the live listener (handles login, logout, and token refresh)
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            
            if (session?.user) {
                // Someone is here! Fetch their persona.
                fetchProfile(session.user.id);
            } else {
                // No session? Wipe the global store.
                authorProfile.setProfile(null);
            }
        });

        // 2. Svelte 5 cleanup: kill the listener when the app unmounts
        return () => subscription.unsubscribe();
    });

    async function fetchProfile(userId) {
        const { data: profile } = await supabase
            .from('authors')
            .select('id, display_name')
            .eq('id', userId)
            .single();
        
        if (profile) authorProfile.setProfile(profile);
    }

	onNavigate((navigation) => {
		if (!document.startViewTransition) return;

		return new Promise((resolve) => {
			document.startViewTransition(async () => {
			resolve();
			await navigation.complete;
			});
		});
	});
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>
<div class="min-h-screen flex flex-col">
	<Nav />
    <main class="grow">
        {@render children()}
    </main>
    
    <Footer />
</div>

<style>
	/* This targets the 'flight' of the book across pages */
	::view-transition-group(hero-book) {
		animation-duration: 0.8s;
		animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
	}

	/* Optional: You can also slow down the cross-fade of the "old" vs "new" book */
	::view-transition-old(hero-book),
	::view-transition-new(hero-book) {
		animation-duration: 0.8s;
	}
</style>