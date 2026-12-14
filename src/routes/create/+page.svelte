<script>
  import { supabase } from '$lib/supabaseClient';
  import { fly } from 'svelte/transition';
  import Book from '$lib/components/Book.svelte';
  import { authorProfile } from '$lib/state.svelte.js';
  import { togglePublish } from '$lib/actions';
  
  
  let myStories = $state([]);
  let isLoading = $state(true);
  let showButton = $state(false);

  // Instead of manual fetching, we use a derived check
    let userLoggedIn = $derived(!!authorProfile.profile);
    
    // If you need the specific user ID for queries
    let userId = $derived(authorProfile.profile?.id);

    $effect(() => {
        // Once the store is no longer 'null' (or we're sure it's empty), stop loading
        if (authorProfile.profile !== undefined) {
            isLoading = false;
            initializeDashboard();
        }

    });

  async function initializeDashboard() {
    // Fetch this user's stories
    const { data, error } = await supabase
      .from('stories')
      .select('*')
      .eq('user_id', userId)
      .order('modified', { ascending: false });

    if (!error) myStories = data;
  }

  async function confirmDelete(id) {
    if (confirm("Are you sure you want to delete this manuscript? This magic cannot be undone.")) {
      const { error } = await supabase.from('stories').delete().eq('id', id);
      if (!error) {
        myStories = myStories.filter(s => s.id !== id);
      }
    }
  }

  $effect(() => {
    // A 400ms delay feels intentional but not "slow"
    const timer = setTimeout(() => {
        showButton = true;
    }, 400);

    return () => clearTimeout(timer);
});
</script>

<div class="max-w-5xl mx-auto py-12 px-6">
  <header class="sticky top-24 z-40 bg-white/95 backdrop-blur-sm flex justify-between items-end border-b border-stone-200 pb-6 mb-12 pt-4">
    <div class="flex items-center gap-6">
      <a 
        href="/" 
        style="width: 40px; height: 56px; view-transition-name: hero-book;"
        class="flex-shrink-0 transition-transform duration-300 hover:scale-110"
      >
        <Book width={40} />
      </a>
      <div>
        <h1 class="text-3xl font-serif text-stone-900 leading-tight">Creator Dashboard</h1>
        <p class="text-stone-500 italic mt-1 font-serif">
          Welcome, {authorProfile?.displayName  || 'awesome person'}.
        </p>
      </div>
    </div>
    
    <div 
        class="absolute left-0 right-0 h-16 pointer-events-none" 
        style="top: 100%; background: linear-gradient(to bottom, white, rgba(255,255,255,0.8) 40%, transparent);"
    ></div>
  </header>

  {#if isLoading}
    <div class="py-20 text-center text-stone-400 italic font-serif">Consulting the archives...</div>
  {:else if !userLoggedIn}
    <div class="py-20 text-center border-2 border-dashed border-stone-200 rounded-lg">
      <p class="text-stone-500 font-serif mb-4">You must be logged in to make magic.</p>
      <a href="/login" class="text-purple-600 linelink font-bold">Login</a> or 
      <a href="/register" class="text-purple-600 linelink font-bold">Register</a>
    </div>
  {:else if myStories.length === 0}
    <div class="py-20 text-center border-2 border-dashed border-stone-200 rounded-lg">
      <p class="text-stone-400 font-serif italic mb-4">Your personal library is empty.</p>
      <a href="/create/new" class="text-purple-600 linelink font-bold uppercase tracking-widest text-xs">Begin your first draft</a>
    </div>
  {:else}
    <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
      {#each myStories as story, i (i)}
        <div 
          in:fly={{ y: 15, delay: i * 50 }}
          class="bg-white border border-stone-200 p-8 hover:border-purple-200 transition-all shadow-sm flex flex-col justify-between"
        >
          <div>
            <div class="flex justify-between items-start mb-4">
              <h3 class="text-2xl font-serif text-stone-800">{story.storytitle || 'Untitled'}</h3>
              <div class="text-[10px] font-mono text-stone-300 bg-stone-50 px-2 py-1 uppercase tracking-widest">
                ID: {story.id}
              </div>
            </div>
            <p class="text-stone-500 font-serif italic line-clamp-3 leading-relaxed">
              {story.blurb || 'No blurb provided yet.'}
            </p>
          </div>

          <div class="mt-8 pt-6 border-t border-stone-50 flex items-center justify-between">
            <div class="flex gap-6">
              <a href="/library/{story.id}" class="text-xs font-mono font-bold uppercase text-stone-900 border-b-2 border-transparent hover:border-purple-600 hover:text-purple-600 transition-all">
                View
              </a>
              <a href="/create/edit/{story.id}" class="text-xs font-mono font-bold uppercase text-stone-900 border-b-2 border-transparent hover:border-blue-600 hover:text-blue-600 transition-all">
                Edit
              </a>
              <button 
                  onclick={() => togglePublish(story)}
                  class="text-[10px] font-mono uppercase tracking-widest transition-colors"
                  class:text-stone-400={story.is_published === 0}
                  class:text-purple-600={story.is_published === 1}
              >
                  {story.is_published === 1 ? '● Public' : '○ Private'}
              </button>
            </div>
            
            <button 
              onclick={() => confirmDelete(story.id)}
              class="text-xs font-mono font-bold uppercase text-stone-300 hover:text-red-600 transition-all"
            >
              Delete
            </button>
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>
