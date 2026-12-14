<script>
  import { setContext } from 'svelte';
  import { page } from '$app/state';
  import { supabase } from '$lib/supabaseClient';
  import Library from '$lib/components/Library.svelte';
 
  let { children } = $props();
  const activeId = $derived(page.params.storyId ? Number(page.params.storyId) : null);
  let allStories = $state([]);
  
  // Derive highlight state: highlight the library sidebar if no story is active
  let isLibraryHighlighted = $state(false);

  setContext('libraryUi', {
    setHighlight: (val) => isLibraryHighlighted = val
  });

  async function fetchLibrary() {
    const { data, error } = await supabase
      .from('stories')
      .select('*, authors(display_name)')
      .eq('is_published', 1)
      .order('modified', { ascending: false });

    if (!error) {
      allStories = data.map(s => ({
        ...s,
        authorname: s.authors?.display_name || 'Unknown Author'
      }));
    } else {
      console.error("Supabase Error:", error);
    }
  }

  $effect(() => {
    fetchLibrary();
  });
</script>

<div class="flex flex-1 bg-white">
  <div class="w-80 border-r bg-stone-50 h-screen overflow-y-auto sticky top-0">
    <Library 
        {allStories} 
        {activeId}
        {isLibraryHighlighted}
    />
  </div>
    <main class="relative w-full max-w-3xl mx-auto p-10 bg-stone-50 overflow-y-auto">
        {@render children()}
    </main>
</div>