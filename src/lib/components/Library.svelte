<script>
  import { fade } from 'svelte/transition';
  import { flip } from 'svelte/animate';

  // Props
  let { allStories = [], activeId, isLibraryHighlighted = false} = $props();
  let searchQuery = $state("");
  let sortBy = $state("storytitle"); // Matches your column name

  // Derived state for filtering and sorting
  let filteredStories = $derived(
    allStories
      .filter(s => {
        // Using your exact column names
        const title = s.storytitle || "";
        const author = s.authorname || "";
        return (
          title.toLowerCase().includes(searchQuery.toLowerCase()) || 
          author.toLowerCase().includes(searchQuery.toLowerCase())
        );
      })
      .sort((a, b) => {
        if (sortBy === 'modified') {
          return new Date(b.modified).getTime() - new Date(a.modified).getTime();
        }

        const valA = String(a[sortBy] || "").toLowerCase();
        const valB = String(b[sortBy] || "").toLowerCase();
        
        return valA.localeCompare(valB);
      })
  );

  function formatDate(dateStr) {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
</script>

<nav class="relative w-80 h-screen bg-stone-50 border-r flex flex-col font-sans">
  {#if isLibraryHighlighted}
    <div 
      transition:fade={{ duration: 400 }}
      class="scanner-line">
    </div>
  {/if}
  <div class="p-4 border-b bg-white shadow-sm space-y-3">
    <h2 class="text-[10px] font-bold text-stone-400 uppercase tracking-[0.2em]">The Library</h2>
    
    <div class="relative group">
      <input 
        bind:value={searchQuery}
        placeholder="Search titles/authors"
        class="w-full px-3 py-2 text-sm border border-stone-200 rounded focus:ring-1 focus:ring-purple-500 outline-none transition-all bg-stone-50 group-hover:bg-white"
      />
    </div>

    <div class="flex items-center justify-between text-[10px] uppercase tracking-widest text-stone-500">
      <span>Sort</span>
      <select bind:value={sortBy} class="bg-transparent font-bold text-purple-700 cursor-pointer outline-none">
        <option value="storytitle">Title</option>
        <option value="authorname">Author</option>
        <option value="modified">Date</option>
      </select>
    </div>
  </div>

  <ul class="flex-1 overflow-y-auto custom-scrollbar">
    {#each filteredStories as s (s.id)}
      <li animate:flip={{ duration: 400 }}>
        <a href="/library/{s.id}"
          class="block w-full text-left p-5 border-b border-stone-100 hover:bg-white transition-all group 
                {activeId === s.id ? 'bg-white border-l-4 border-l-purple-600 cursor-default' : 'hover:bg-stone-100'}"
        >
          <div class="font-serif text-lg text-stone-800 group-hover:text-purple-700 transition-colors leading-tight">
            {s.storytitle}
          </div>
          
          <div class="flex justify-between text-[9px] uppercase tracking-widest text-stone-400 mt-2">
            <span class="text-stone-600 font-bold">{s.authorname}</span>
            <span>{formatDate(s.modified)}</span>
          </div>

          {#if s.blurb}
            <p class="text-xs text-stone-500 mt-3 line-clamp-2 italic font-serif leading-relaxed opacity-80">
              {s.blurb}
            </p>
          {/if}
        </a>
      </li>
    {/each}
  </ul>
</nav>

<style>
  .custom-scrollbar::-webkit-scrollbar { width: 4px; }
  .custom-scrollbar::-webkit-scrollbar-thumb { background: #e7e5e4; border-radius: 10px; }
  .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }

  .scanner-line {
    position: absolute;
    left: 0;
    right: 0;
    height: 100px;
    /* A fading gradient that looks like a soft beam of light */
    background: linear-gradient(
      to bottom,
      transparent,
      rgba(147, 51, 234, 0.08),
      rgba(147, 51, 234, 0.2),
      rgba(147, 51, 234, 0.08),
      transparent
    );
    z-index: 40; /* High enough to be over the list, but maybe under the search header? */
    pointer-events: none; /* Crucial: ensures you can still click buttons through it */
    animation: scan 2s linear infinite;
  }

  /* A sharper leading edge for the "scan" */
  .scanner-line::after {
    content: '';
    position: absolute;
    bottom: 50%;
    left: 0;
    right: 0;
    height: 1px;
    background: rgba(147, 51, 234, 0.4);
    box-shadow: 0 0 15px rgba(147, 51, 234, 0.6);
  }

  @keyframes scan {
    from { transform: translateY(-100px); }
    to { transform: translateY(100vh); }
  }
</style>