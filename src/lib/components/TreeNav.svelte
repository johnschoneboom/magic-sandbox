<script>
  let { chapters, activeId, onSelect, onAddBranch, onDelete } = $props();

  function getDepth(chapter, all, depth = 0) {
    if (!chapter.parent_id) return depth;
    const parent = all.find(c => c.id === chapter.parent_id);
    return parent ? getDepth(parent, all, depth + 1) : depth;
  }

  function countChildren(parentId) {
    return chapters.filter(c => c.parent_id === parentId).length;
  }
</script>

<aside class="w-80 border-r border-stone-200 overflow-y-auto bg-stone-50 h-full flex flex-col">
  <div class="p-4 border-b border-stone-200 bg-white sticky top-0 z-10 flex justify-between items-center">
    <h3 class="text-[10px] uppercase tracking-widest text-stone-400 font-bold">Story Map</h3>
    <button onclick={() => onAddBranch(null)} class="text-[10px] text-purple-600 font-bold hover:text-stone-900 transition-colors">
      + ADD BEGINNING
    </button>
  </div>

  {#if chapters.length === 0}
    <div class="p-8 text-center">
      <p class="text-xs text-stone-400 italic mb-4">Every great story needs to start somewhere. Even 
        if it starts in the middle.<br><br> When you add chapters, they'll turn up here in this side bar in 
        the form of a story map.
      </p>
      
    </div>
  {/if}

  <div class="p-2 pt-4">
    {#each chapters as chapter (chapter.id)}
      {@const depth = getDepth(chapter, chapters)}
      
      <div 
        style="margin-left: {depth * 1.2}rem"
        class="relative group mb-1 flex items-start"
      >
        <!-- The Connector Lines -->
        {#if depth > 0}
          <div 
            class="absolute -left-4 top-0 w-4 h-5 border-l border-b border-stone-300 rounded-bl-lg"
          ></div>
        {/if}

        <div 
          class="flex-1 p-2 rounded transition-all cursor-pointer border
          {activeId === chapter.id 
            ? 'bg-white border-purple-400 shadow-sm ring-1 ring-purple-100' 
            : 'border-transparent hover:bg-white hover:border-stone-200'}"
          onclick={() => onSelect(chapter)}
        >
        <!-- The Pulse Bar -->
        {#if activeId === chapter.id}
          <div class="absolute left-0 top-0 bottom-0 w-1 bg-purple-500 animate-pulse"></div>
        {/if}
          <div class="flex justify-between items-center gap-2  hover:bg-purple-100 ">
            <span class="text-[11px] font-bold uppercase truncate text-stone-700leading-tight">
                {chapter.chapter_name || 'Untitled'}
            </span>
            <button 
                onclick={(e) => { e.stopPropagation(); onDelete(chapter.id); }} 
                class="opacity-0 group-hover:opacity-100 text-stone-300 hover:text-red-500 text-lg leading-none"
            >
                ×
            </button>
          </div>

          <div class="flex items-center gap-3 mt-1 ml-4">
            <button 
              onclick={(e) => { e.stopPropagation(); onAddBranch(chapter.id); }}
              class="text-[9px] font-bold text-purple-400 hover:text-purple-700 uppercase tracking-tighter"
            >
              + Add Branch
            </button>
            
            <!-- Small indicator for child count -->
            {#if countChildren(chapter.id) > 0}
                <span class="text-[8px] text-stone-300 font-mono italic">
                ({countChildren(chapter.id)})
                </span>
            {/if}
          </div>
        </div>
      </div>
    {/each}
  </div>
</aside>

<style>
  /* Optional: Custom scrollbar to keep it looking clean */
  aside::-webkit-scrollbar {
    width: 4px;
  }
  aside::-webkit-scrollbar-thumb {
    background: #e5e7eb;
    border-radius: 10px;
  }
</style>