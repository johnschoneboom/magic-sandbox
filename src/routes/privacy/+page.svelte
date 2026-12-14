<script>
    import Book from '$lib/components/Book.svelte';
    import { resolve } from '$app/paths';
</script>
<div class="w-full bg-stone-100 p-2">
<article class="min-h-[60vh] bg-white border-white rounded-lg prose max-w-2xl mx-auto mt-20 mb-20 font-serif p-8">
    <div class="relative flex items-center justify-between">
        <h1 class="font-sans font-extralight">Privacy Policy</h1>
        <a href={resolve("/library")} class="hover:scale-110 transition-all duration-700 ease-in-out z-50" 
            style="width: 40px; height: 56px; view-transition-name: hero-book">
            <Book width={40} />
        </a>
    </div><div class="w-full border-b border-purple-600 border-solid h-0.3 min-h-1"></div>
    <div class="text-xl leading-relaxed">
    <p>Whether you log in through Google or our own login form, we only collect your name and email address to identify which stories are yours and to allow you to log in securely. We only use essential cookies to keep you logged in during your session, via supabase, which is the service we use to authenticate users. We do not sell your data to advertisers or otherwise share it with anyone and we never will.</p>
    </div>
</article>
</div>