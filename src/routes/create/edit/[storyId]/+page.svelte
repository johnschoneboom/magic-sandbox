<script>
  import { page } from '$app/state';
  import { supabase } from '$lib/supabaseClient';
  import { fly, slide, fade } from 'svelte/transition';
  import { loadStoryData, generatePath, togglePublish } from '$lib/actions';
  
  // Components
  import TreeNav from '$lib/components/TreeNav.svelte';
  import Editor from '$lib/components/Editor.svelte';
  import Book from '$lib/components/Book.svelte';

  let storyId = $state(page.params.storyId);
  let story = $state(null);
  let chapters = $state([]);
  let loading = $state(true);
  let user = $state(null);
  let isReadMode = $state(false);
  let previewPath = $state([]);
  let isRemixing = $state(false); 
  let remixKey = $state(0);

  // UI State
  let mode = $state('idle'); // 'idle', 'edit', 'add'
  let selectedNode = $state(null);
  let selectedParentId = $state(null);
  let orderedChapters = $derived(buildTree(chapters));

  //Editing states
  let isEditingTitle = $state(false);
  let editedTitle = $state('');

  $effect(() => {
    if (story && !isEditingTitle) {
      editedTitle = story.storytitle;
    }
  });

  $effect(() => {
    // This tells Svelte: "Whenever storyId changes, run this function"
    const currentId = storyId;
    if (currentId) {
        initializeWorkshop();
    }
  });

  function togglePreview() {
    if (!isReadMode) {
        previewPath = generatePath({ chapters }); 
    }
    isReadMode = !isReadMode;
  }

  function closePreview() {
    isReadMode = false;
    // Optional: Reset the path to save memory
    previewPath = []; 
  }

  function handleKeydown(event) {
    if (event.key === 'Escape' && isReadMode) {
        closePreview();
    }
  }

  function handleRemix() {
    if(isRemixing) return; //in case of double clicks
        isRemixing = true;
        remixKey++; 

        // Update data after a slight delay
        setTimeout(() => {
            previewPath = generatePath({ chapters });
        }, 150);

        // Keep the state active for the full duration
        setTimeout(() => {
            isRemixing = false;
        }, 1000); 
    }

  async function updateStoryTitle() {
    if (!editedTitle.trim()) return;
    
    const { error } = await supabase
      .from('stories')
      .update({ storytitle: editedTitle })
      .eq('id', storyId);

    if (!error) {
      story.storytitle = editedTitle;
      isEditingTitle = false;
    } else {
      alert("Failed to update title: " + error.message);
    }
  }

  async function initializeWorkshop() {
    loading = true;

    // 1. Auth check remains local
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    user = currentUser;

    if (!user) {
        goto('/login');
        return;
    }

    try {
        // 2. Direct use of the imported function
        const data = await loadStoryData(storyId);
        
        story = data.meta;
        chapters = data.chapters;

        if (chapters.length === 0) {
            handleAddBranch(null); 
        }
    } catch (err) {
        console.error("Initialization failed:", err);
    } finally {
        loading = false;
    }
  }

  // Orchestrators for Components
  function handleSelect(node) {
    selectedNode = { ...node };
    mode = 'edit';
  }

  function handleAddBranch(parentId) {
    console.log("Adding branch to parent:", parentId); // Debug to see what's being passed
    selectedParentId = parentId; // null for beginnings, ID for children
    
    // Reset the node object for the Editor so it's a blank slate
    selectedNode = { 
      chapter_name: '', 
      chapter_text: '',
      parent_id: parentId // Store it here too just to be safe
    };
    
    mode = 'add';
  }

  // A helper to sort the flat list into a tree-order list
  function buildTree(list) {
    const map = {};
    const roots = [];
    
    // 1. Create a map for quick lookup
    list.forEach(item => {
      map[item.id] = { ...item, children: [] };
    });
    
    // 2. Build the hierarchy
    list.forEach(item => {
      if (item.parent_id && map[item.parent_id]) {
        map[item.parent_id].children.push(map[item.id]);
      } else {
        roots.push(map[item.id]);
      }
    });

    // 3. Flatten it back out in order
    const flattened = [];
    function recurse(node) {
      flattened.push(node);
      node.children.forEach(recurse);
    }
    roots.forEach(recurse);
    
    return flattened;
  }

  // Database Actions
  async function saveChapter(payload) {
    if (!user) return;

    const { data, error } = await supabase
      .from('chapters')
      .insert([{
        story_id: storyId,
        user_id: user.id,
        chapter_name: payload.chapter_name,
        chapter_text: payload.chapter_text,
        parent_id: selectedParentId
      }])
      .select()
      .single();

    if (!error) {
      chapters = [...chapters, data];
      
      // Pivot to 'edit' mode for the newly created chapter
      selectedNode = data; 
      mode = 'edit';
      
      // Clear the parent anchor since we are now editing an existing node
      selectedParentId = null; 
    }
  }

  async function updateChapter(payload) {
    const { error } = await supabase
      .from('chapters')
      .update({ 
        chapter_name: payload.chapter_name, 
        chapter_text: payload.chapter_text 
      })
      .eq('id', payload.id);
    
    if (!error) {
      // 1. Update the master list so the Sidebar reflects changes
      chapters = chapters.map(c => c.id === payload.id ? { ...c, ...payload } : c);
      
      // 2. Update the selectedNode so the Editor knows the "saved" state has changed
      // This is the key to fixing the 'isDirty' logic!
      selectedNode = { ...payload }; 
      
      // 3. Stay in edit mode!
      // mode = 'idle'; // Keep this commented out or removed
    }
  }

  async function deleteChapter(id) {
    const childCount = chapters.filter(c => c.parent_id === id).length;
    const msg = childCount > 0 
      ? `Delete this chapter and its child branches?` 
      : "Delete this chapter?";
    
    if (!confirm(msg)) return;

    const { error } = await supabase.from('chapters').delete().eq('id', id);
    
    if (!error) {
      // 1. Identify all descendants to be removed
      const idsToRemove = new Set();
      
      function collectDescendants(parentId) {
        idsToRemove.add(parentId);
        chapters
          .filter(c => c.parent_id === parentId)
          .forEach(child => collectDescendants(child.id));
      }

      collectDescendants(id);

      // 2. Filter the state in one go
      chapters = chapters.filter(c => !idsToRemove.has(c.id));

      // 3. Reset UI if the active node was one of the deleted ones
      if (selectedNode && idsToRemove.has(selectedNode.id)) {
        mode = 'idle';
        selectedNode = null;
      }
    } else {
      alert("Delete failed: " + error.message);
    }
  }
</script>
<svelte:window onkeydown={handleKeydown} />
<div class="h-[calc(100vh-96px)] overflow-hidden flex flex-col font-mono bg-white">
    <header class="h-20 border-b border-stone-200 px-8 flex justify-between items-center bg-white shrink-0 z-20">
        <div class="flex items-center gap-6">
            <a href="/create" style="view-transition-name: hero-book;" class="flex-shrink-0 transition-transform duration-300 hover:scale-110">
                <Book width={40} />
            </a>
            <div>
                {#if story}
                    {#if isEditingTitle}
                        <div class="flex items-center gap-2" in:slide={{ axis: 'x' }}>
                            <input bind:value={editedTitle} onkeydown={(e) => e.key === 'Enter' && updateStoryTitle()} class="text-xl font-serif text-stone-900 border-b border-purple-400 focus:outline-none bg-stone-50 px-1 w-full" autofocus />
                            <button onclick={updateStoryTitle} class="text-[10px] font-bold text-green-600">SAVE</button>
                            <button onclick={() => isEditingTitle = false} class="text-[10px] font-bold text-stone-400">ESC</button>
                        </div>
                    {:else}
                        <div class="group flex items-center gap-3">
                            <h1 class="text-xl font-serif text-stone-900">{story.storytitle}</h1>
                            <button onclick={() => isEditingTitle = true} class="opacity-0 group-hover:opacity-100 text-[10px] text-stone-400 hover:text-purple-600 transition-all">EDIT</button>
                        </div>
                    {/if}
                  
                {:else}
                    <div class="h-6 w-32 bg-stone-50 animate-pulse rounded"></div>
                {/if}
                <p class="text-[9px] text-stone-400 uppercase tracking-[0.3em] mt-1">Story Workshop</p>
                {#if story}
                <div class="text-[9px] text-stone-400 uppercase tracking-[0.3em] mt-1">Publication status: <button 
                      onclick={() => togglePublish(story)}
                      class="ml-4 text-[10px] font-mono uppercase tracking-widest transition-colors hover:text-purple-600"
                      class:text-stone-400={story.is_published === 0}
                      class:text-purple-600={story.is_published === 1}
                  >
                      {story.is_published === 1 ? '● Public' : '○ Private'}
                  </button></div>
            {/if}
            </div>
              <button 
                  onclick={togglePreview}
                  class="px-4 py-1.5 border border-stone-200 rounded-full text-[10px] font-mono hover:border-stone-900 transition-colors"
              >
                  Preview Story
              </button>
        </div>
        <div class="flex items-center text-stone-400 text-[10px] font-mono italic">
            {chapters.length} chapters so far
        </div>
    </header>

    <!-- Main Workspace -->
    <div class="flex flex-1 overflow-hidden min-h-0">
        <!-- Sidebar: The 'bg-stone-50' here must be the master background for the whole column -->
        <aside class="w-80 flex-shrink-0 border-r border-stone-200 bg-stone-50 flex flex-col h-full overflow-hidden shadow-[inset_-10px_0_15px_-15px_rgba(0,0,0,0.8)]">
            <div class="flex-1 overflow-y-auto custom-scrollbar">
                <TreeNav 
                    chapters={orderedChapters} 
                    activeId={selectedNode?.id}
                    onSelect={handleSelect}
                    onAddBranch={handleAddBranch}
                    onDelete={deleteChapter}
                />
            </div>
        </aside>

        <!-- Main Content Area -->
        <main class="flex-1 overflow-y-auto bg-white flex flex-col h-full">
            {#if mode !== 'idle'}
                <div in:fly={{ y: 10, duration: 300 }} class="pt-4">
                    <Editor 
                        node={selectedNode}
                        {mode}
                        onCancel={() => mode = 'idle'}
                        onSave={mode === 'edit' ? updateChapter : saveChapter}
                    />
                </div>
            {:else}
                <!-- Constellation View: fills the flex-1 space of main -->
                <div class="flex-1 flex flex-col items-center justify-center overflow-hidden relative p-8">
                  <div class="relative group cursor-default">
                    <!-- CONSTELLATION BACKGROUND -->
                    <div class="absolute inset-0 pointer-events-none opacity-40">
                      <svg width="100%" height="100%" class="text-purple-200" preserveAspectRatio="xMidYMid slice">
                        <line x1="10%" y1="30%" x2="50%" y2="50%" stroke="currentColor" stroke-width="1" class="animate-pulse" />
                        <line x1="50%" y1="50%" x2="80%" y2="40%" stroke="currentColor" stroke-width="1" style="animation-delay: 1s" class="animate-pulse" />
                        <line x1="50%" y1="50%" x2="40%" y2="80%" stroke="currentColor" stroke-width="1" style="animation-delay: 2s" class="animate-pulse" />
                        <circle cx="10%" cy="30%" r="3" fill="currentColor" />
                        <circle cx="50%" cy="50%" r="3" fill="#7e22ce" class="opacity-80" />
                        <circle cx="80%" cy="40%" r="3" fill="currentColor" />
                        <circle cx="40%" cy="80%" r="3" fill="currentColor" />
                      </svg>
                    </div>

                    <div class="relative flex flex-col items-center">
                      <div class="w-px h-12 bg-gradient-to-b from-transparent via-purple-300 to-transparent mb-8"></div>
                      <p class="text-[11px] font-mono text-stone-400 uppercase tracking-[0.5em] mb-2 text-center">
                        Select or create a branch to begin.
                      </p>
                      <div class="flex gap-4 items-center opacity-0 group-hover:opacity-100 transition-opacity duration-1000">
                        <span class="text-[1rem] text-stone-300 italic">Decisions, decisions.</span>
                      </div>
                    </div>
                  </div>
                </div>
            {/if}
        </main>
    </div>
</div>

<!-- FULL STORY PREVIEW -->

{#if isReadMode}
    <div 
        class="fixed inset-0 z-[100] bg-stone-50 overflow-y-auto flex flex-col"
        transition:fade={{ duration: 200 }}
    >
        <!-- Overlay Header: Remains Sticky -->
        <header class="sticky top-0 z-[110] bg-white/90 backdrop-blur-md border-b border-stone-200 px-8 h-16 flex items-center justify-between shrink-0">
            <div class="flex items-center gap-6">
                <span class="text-[10px] font-mono tracking-widest text-stone-400 uppercase">
                    Draft Preview: {story?.storytitle}
                </span>
                <button 
                    onclick={handleRemix}
                    class="group flex items-center gap-2 px-3 py-1 bg-stone-900 text-white text-[10px] font-bold rounded-full hover:bg-purple-700 transition-all"
                >
                    <span class={isRemixing ? 'animate-spin' : ''}>✦</span>
                    REMIX
                </button>
            </div>
            
            <button 
                onclick={() => isReadMode = false}
                class="text-[10px] font-bold hover:text-red-500 transition-colors"
            >
                CLOSE [ESC]
            </button>
        </header>

        <!-- NEW: The "Floor" of the Reading Room -->
        <!-- This ensures the white background of the article is part of a container that stretches -->
        <div class="flex-1 w-full bg-stone-50 py-12 flex flex-col items-center">
            
            <!-- The Manuscript: Removed 'my-8' and 'min-h-screen' in favor of 'h-fit' and padding -->
            <article class="w-full max-w-2xl bg-white shadow-sm p-12 md:p-24 h-fit min-h-full font-serif">
                <h1 class="text-4xl mb-16 text-center text-stone-900 lowercase italic tracking-tighter">
                    {story?.storytitle}
                </h1>
                <div class="relative overflow-hidden">
                    {#if isRemixing}
                        <div class="scanner-line"></div>
                    {/if}
                      <!-- Content inside this key block will re-render and fade -->
                    {#key remixKey}
                      <div 
                          in:fade={{ duration: 400, delay: 400 }} 
                          class="origin-top"
                      >
                          {#each previewPath as chapter (chapter.id)}
                              <section class="mb-12 group relative">
                                  <!-- Node Label (unchanged) -->
                                  <div class="absolute -left-32 top-0 w-24 text-right opacity-0 group-hover:opacity-100 transition-opacity hidden md:block">
                                      <span class="text-[9px] font-mono text-stone-300 uppercase leading-none">
                                          node: {chapter.chapter_name}
                                      </span>
                                  </div>
                                  
                                  <div class="text-xl leading-relaxed text-stone-800 whitespace-pre-wrap">
                                      {chapter.processedText}
                                  </div>
                              </section>
                          {/each}
                      </div>
                  {/key}
                </div>

                <!-- End markers -->
                <div class="flex flex-col items-center pt-24 pb-12 opacity-30">
                    <div class="w-1 h-1 rounded-full bg-stone-900 mb-2"></div>
                    <div class="w-1 h-1 rounded-full bg-stone-900 mb-2"></div>
                    <div class="w-1 h-1 rounded-full bg-stone-900"></div>
                </div>
            </article>
        </div>
    </div>
{/if}


<style>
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
    animation: scan 1s linear infinite;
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
    from { transform: translateY(-100px); opactiy: 1;}
    to { transform: translateY(100vh); opacity: 0}
  }
</style>