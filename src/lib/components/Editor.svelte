<script>
  import { slide, fade, fly } from 'svelte/transition';
  import { cubicInOut } from 'svelte/easing';
  import Branches from '$lib/components/Branches.svelte';

  let { node, mode, onSave, onCancel } = $props();
  let localName = $state(node?.chapter_name || '');
  let localText = $state(node?.chapter_text || '');
  let justSaved = $state(false);

  // Keep local state in sync
  $effect(() => {
    localName = node?.chapter_name || '';
    localText = node?.chapter_text || '';
  });

  let isDirty = $derived(localName !== node?.chapter_name || localText !== node?.chapter_text);
  let isPreview = $state(false);
  let isScanning = $state(false);
  

  async function handleSave() {
      await onSave({ ...node, chapter_name: localName, chapter_text: localText });
      justSaved = true;
      setTimeout(() => { justSaved = false; }, 2000);
  }

  // Syntax Validation Logic
  let syntaxErrors = $derived.by(() => {
    const errors = [];
    const text = localText || '';
    
    const opens = (text.match(/\{/g) || []).length;
    const closes = (text.match(/\}/g) || []).length;
    if (opens !== closes) {
      errors.push(opens > closes ? 'Missing "}"' : 'Extra "}"');
    }

    const randomizerRegex = /\{([^{}]+)\}/g;
    let match;
    while ((match = randomizerRegex.exec(text)) !== null) {
      if (!match[1].includes('|')) {
        errors.push("Randomizer needs a '|'");
      }
    }
    return errors;
  });

  let rerollTrigger = $state(0);

  // In the script:
  let manifestedText = $derived(manifest(localText, rerollTrigger));

  // In the function:
  function manifest(text, trigger) { 
    // the 'trigger' is here just to force Svelte to re-run this 
    // whenever rerollTrigger changes.
    if (!text) return "";
    let renderedText = text;
    const regex = /\{([^{}]+)\}/;

    while (regex.test(renderedText)) {
      renderedText = renderedText.replace(regex, (match, choices) => {
        const parts = choices.split('|');
        return parts[Math.floor(Math.random() * parts.length)].trim();
      });
    }
    return renderedText;
  }

  async function handleRemix() {
    if (isScanning) return; // Prevent double-clicks
    
    isScanning = true;
    
    // 1. Wait for the scan animation to get halfway (when text is "dissolved")
    setTimeout(() => {
      rerollTrigger++;
    }, 200);

    // 2. Reset the scanning state after animation finishes
    setTimeout(() => {
      isScanning = false;
    }, 600);
  }
</script>

<!-- The new grid wrapper to hold both the Editor and the Helper -->
<div class="grid grid-cols-12 gap-12 max-w-6xl mx-auto px-6">
  
  <!-- LEFT: MAIN EDITOR (8 columns) -->
  <div class="col-span-8">
    <div class="mb-8 border-b border-stone-100 pb-4 flex justify-between items-end">
  <!-- LEFT SIDE: Identity -->
  <div>
    <span class="text-[10px] text-purple-500 font-mono uppercase tracking-widest">
      {mode === 'edit' ? 'Editing Story' : 'Creating New Story Path'}
    </span>
    <input 
      bind:value={localName}
      class="block w-full text-l placeholder-gray-400 placeholder-opacity-25 font-mono italic border-none outline-solid outline-purple-100 focus:ring-0 mt-2 bg-transparent" 
      placeholder="Short name"
    />
  </div>

  <!-- RIGHT SIDE: Actions & Errors grouped together -->
  <div class="flex items-center gap-4 mb-1">
    <!-- Live Error Badge (Slides in without pushing the button) -->
    {#if syntaxErrors.length > 0}
      <div transition:slide={{ axis: 'x' }}>
        <span class="text-[9px] font-bold text-amber-600 bg-amber-50 px-2 py-1 border border-amber-200 uppercase tracking-tighter whitespace-nowrap">
          ⚠️ {syntaxErrors[0]}
        </span>
      </div>
    {/if}
    {#if isPreview}
      <button 
          onclick={() => handleRemix()}
          class="group flex items-center gap-2 px-3 py-1 bg-stone-900 text-white text-[10px] font-bold uppercase tracking-widest rounded-full hover:bg-purple-700 transition-all shadow-md active:scale-95"
        >
          <span>✦</span>
          <span>REMIX</span>
        </button>
    {/if}
    <button 
      onclick={() => isPreview = !isPreview}
      class="px-4 py-2 text-[10px] font-bold uppercase tracking-widest border border-stone-200 hover:bg-purple-50 transition-colors whitespace-nowrap bg-white shadow-sm"
    >
      {isPreview ? 'Edit' : 'Preview'}
    </button>
  </div>
</div>
  <div class="pb-3">
    <div class="flex items-center gap-2">
      <div class="w-1.5 h-1.5 rounded-full {syntaxErrors.length === 0 ? 'bg-green-400' : 'bg-amber-400 animate-pulse'}"></div>
        <span class="text-[10px] text-stone-400 uppercase tracking-tighter">Code checker: {syntaxErrors.length === 0 ? 'All good' : 'Needs fixing'}</span>
      </div>
  </div>
{#if isPreview}
  <div class="max-w-2xl mx-auto mb-4 px-8 bg-white shadow-xl min-h-[40vh] font-serif transition-all duration-700">
    <div class=" relative overflow-hidden min-h-40 bg-white p-8">
  
      <!-- The Laser Line -->
      {#if isScanning}
        <div class="scanner-line"></div>
      {/if}

      <!-- The Text Content -->
      <div class="transition-all duration-400 {isScanning ? 'opacity-0 scale-95 blur-sm' : 'opacity-100 scale-100 blur-0'}">
        {#key manifestedText}
          <div 
            in:fade={{ duration: 400, delay: 200 }}
            class="whitespace-pre-wrap font-serif text-xl leading-relaxed text-stone-700"
          >
            {manifestedText}
          </div>
        {/key}
      </div>

    </div>

    <div class="mt-4 pt-8 mx-auto border-t border-stone-100 text-center">
       
      <div class="flex gap-4 justify-center">
         <!-- This is where we'll pull in the child branches later -->
         <div class="px-6 py-3 border border-stone-200 text-stone-400 text-xs italic">End of Section</div>
       </div>
    </div>
  </div>
{:else}
    <textarea 
      bind:value={localText}
      class="w-full h-[40vh] p-6 border border-stone-200 placeholder-gray-400 placeholder-opacity-25 focus:ring-2 focus:ring-purple-50 focus:outline-none font-mono text-lg leading-relaxed text-stone-900 bg-white resize-none shadow-inner"
      placeholder="Writing goes here..."
    ></textarea>

    <div class="flex justify-end gap-6 mt-8">
      <button onclick={onCancel} class="text-xs uppercase text-stone-400 hover:text-stone-900">Discard</button>
      <button 
          onclick={handleSave}
          disabled={!isDirty && !justSaved}
          class="px-4 py-2 rounded text-xs font-mono transition-all duration-300 
                {isDirty ? 'bg-purple-600 text-white shadow-lg' : 'bg-stone-100 text-stone-400 cursor-not-allowed'}"
      >
          {#if justSaved}
              <span class="flex items-center gap-1">✓ SAVED</span>
          {:else if isDirty}
              SAVE CHANGES
          {:else}
              NO CHANGES
          {/if}
      </button>
    </div>
  {/if}
  </div>

  <!-- RIGHT: SYNTAX HELPER (4 columns) -->
  <aside class="col-span-4">
    <div class="sticky top-0 p-6 bg-stone-50 border border-stone-200 rounded-sm">
      <h3 class="text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-6">Writing Guide</h3>
      
      <div class="space-y-6">
        <div>
          <p class="text-[11px] font-bold text-stone-700 mb-2">Macrorandomization (Branching)</p>
          <p class="text-[10px] text-stone-500 leading-relaxed mb-3">
            When the story engine reaches a fork, it picks a path at random.
          </p>
          
          <!-- The Branch Diagram -->
          <div class="bg-white border border-stone-200 shadow-sm rounded-sm p-4 flex justify-center">
            <div class="max-w-[140px] w-full">
              <Branches />
            </div>
          </div>
          
          <p class="text-[10px] text-stone-500 mt-3 leading-relaxed italic border-l-2 border-stone-100 pl-2">
            Use the <span class="text-purple-600 font-bold">+ Branch</span> tool in the sidebar to create new paths. Each one short and many of them is a good rule of thumb.
          </p>
        </div>
        <div>
          <p class="text-[11px] font-bold text-stone-700 mb-2">Microrandomization</p>
          <div class="font-mono text-[10px] bg-white p-3 border border-stone-200 text-purple-600 leading-relaxed">
            The traveler saw a &#123; wee little | shiny | loquacious &#125; moose.
          </div>
          <p class="text-[10px] text-stone-500 mt-3 leading-relaxed italic border-l-2 border-stone-100 pl-2">
            The story engine picks at random from pipe-separated options enclosed in curly braces. Do lots of this for maximum variation.
          </p>
        </div>

        <div>
          <p class="text-[11px] font-bold text-stone-700 mb-2">Chapter Naming</p>
          <p class="text-[10px] text-stone-500 leading-relaxed italic border-l-2 border-stone-100 pl-2">
            The identifier at the top is just for you. Use it to keep track of your story branches in the sidebar.
          </p>
        </div>
      </div>
    </div>
  </aside>
</div>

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