<script>
  import Book from '$lib/components/Book.svelte';
  import { getContext } from 'svelte';
  const { setHighlight } = getContext('libraryUi');
</script>

<div class="flex flex-col items-center justify-center min-h-[80vh]">
  <!-- THE HERO BOOK -->
  <div class="view-hero-book" style="width: 260px; height: 364px; view-transition-name: hero-book;">
    <Book width={260} />
  </div>
  
  <div class="h-full flex flex-col items-center justify-center">
    <p class="animate-pulse font-mono text-xs uppercase tracking-[0.3em] text-stone-400 max-w-sm text-center leading-relaxed">
        Select a story from the <span 
        role="button"
        tabindex="0"
        onmouseenter={() => setHighlight(true)}
        onmouseleave={() => setHighlight(false)}
        class="text-purple-500 shadow-purple-500/50 curl">library</span> whenever you're ready to read.
    </p>
  </div>
</div>

<style>
  .view-hero-book {
    view-transition-name: hero-book;
  }

  .curl {cursor: url('/img/star.svg'), auto;}
</style>