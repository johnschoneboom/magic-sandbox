<script>
    import { page } from '$app/state';
    import { slide, fly, fade } from 'svelte/transition';
    import { quintOut } from 'svelte/easing';
    import Book from '$lib/components/Book.svelte';
    
    // Import your shared engine
    import { magicScramble, loadStoryData, generatePath } from '$lib/actions';
  
    let storyData = $state(null); 
    let titleFinished = $state(false);
    let currentPath = $state([]);
    let isRemixing = $state(false);
  
    // React to the URL changing
    $effect(() => {
        const id = page.params.storyId;
        if (id) {
            // We must 'await' the promise and then assign it to our local state
            loadStoryData(id).then(data => {
                storyData = data;
                // Once data is in, generate the first path
                currentPath = generatePath(storyData);
            }).catch(err => {
                console.error("Failed to load story:", err);
            });
        }
    });

    // Wrapper function for the button to trigger the state update
    function handleRemix() {
        isRemixing = true;
        if (storyData) {
            currentPath = generatePath(storyData);
        }
        setTimeout(() => {
          isRemixing = false;
        }, 600);
    }
</script>

<a href="/library" class="hover:scale-110 absolute transition-all duration-700 ease-in-out z-50 top-24 right-18" 
    style="width: 40px; height: 56px; view-transition-name: hero-book">
    <Book width={40} />
</a>
{#if storyData}
  <div class="relative mb-12 pb-8 min-h-[150px]"> 
    {#key storyData.meta.id}
      <div class="max-w-[calc(100%-200px)]"> 
        <h1 class="text-3xl font-serif text-stone-900 mb-2" 
          use:magicScramble={{ key: storyData.meta.id }} 
          onscrambleStart={() => titleFinished = false}
          onscrambleComplete={() => titleFinished = true}
        >
          {storyData.meta.storytitle}
        </h1>
        
        {#if titleFinished}
          <div in:fly={{ x: -20, duration: 800 }}>
            <h2 class="text-xl text-stone-500 italic font-serif">
              by {storyData.meta.authorname}
            </h2>
          </div>

          <div in:fade={{duration: 400}} out:fade={{duration: 0}}
          class="absolute top-0 right-0">
            <button 
              onclick={handleRemix}
              disabled={isRemixing}
              class="
                relative flex items-center justify-center mx-auto mb-6 
                transition-all duration-500 ease-in-out shadow-lg overflow-hidden
                bg-stone-100 text-black border-black border hover:bg-stone-800 hover:text-white
                text-xs
                {isRemixing ? 'bg-black w-10 h-10' : 'w-12 h-12'} rounded-full
                
                md:h-12 md:rounded-lg md:text-lg {isRemixing ? 'md:w-12' : 'md:w-32'}
              "
            >
              {#if isRemixing}
                <!-- A simple spinning magic icon -->
                <div class="animate-spin text-amber-400">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
                </div>
              {:else}
                <span class="font-serif tracking-wide">Remix</span>
              {/if}
            </button>
          </div>
        {/if}
      </div>
    {/key}
  </div>

  <div class="story-container min-h-[400px]">
    {#if titleFinished}
      {#key currentPath}
        <div 
          class="border-t border-b border-stone-200 overflow-hidden bg-stone-50"
          in:slide={{ duration: 600, easing: quintOut, delay: 400 }}
          out:slide={{ duration: 400, easing: quintOut }}
        >
          <div class="py-8 space-y-0">
            {#each currentPath as chapter (chapter.id)}
              <p 
                in:fade={{ duration: 400, delay: 600 }}
                class="font-mono text-xl leading-relaxed text-stone-800 whitespace-pre-wrap"
              >
                {chapter.processedText}
              </p>
            {/each}
          </div>
        </div>
      {/key}
    {/if}
  </div>
{:else}
  <!-- Optional Loading State -->
  <div class="flex items-center justify-center h-64 text-stone-300 italic">
    Fetching that one off the shelf...
  </div>
{/if}