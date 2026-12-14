<script>
  import Book from '$lib/components/Book.svelte';
</script>

<!-- We add 'relative' and 'overflow-hidden' to ensure the book stays contained -->
<div class="relative min-h-screen flex flex-col items-center justify-center bg-stone-50 p-6 text-stone-900 overflow-hidden">
  
  <!-- THE BACKGROUND BOOK -->
  <div class="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
    <!-- This is the 'Box' the browser will actually transition -->
    <div 
      style="
        view-transition-name: hero-book; 
        width: 300px; 
        height: {300 * 1.4}px;
        margin-top: -20vh;
      "
      class="opacity-100 blur-[1px]"
    >
        <Book width={300} />
    </div>
  </div>

  <!-- THE CONTENT LAYER -->
  <div class="relative z-10 max-w-2xl text-center space-y-8">
    <blockquote class="text-2xl md:text-3xl font-serif italic leading-relaxed text-stone-800">
      "I reflected on the subject of my spare-time literary activities. One beginning and one ending for a book was a thing I did not agree with. A good book may have three openings entirely dissimilar and inter-related only in the prescience of the author, or for that matter one hundred times as many endings."
    </blockquote>
    
    <cite class="block text-lg font-medium tracking-wide text-stone-500 uppercase">
      — Flann O'Brien, *At Swim-Two-Birds*
    </cite>

    <div class="pt-10">
      <a 
        href="/library" 
        class="baskerville-magic inline-block px-8 py-3 border border-stone-800 text-stone-800 hover:bg-stone-800 hover:text-white transition-all duration-300 tracking-widest uppercase text-sm bg-white/50 backdrop-blur-sm"
      >
        Enter the Library
      </a>
    </div>
  </div>
</div>

<style>
    .baskerville-magic {
        font-family: "Baskervville", serif;
        font-optical-sizing: auto;
        font-weight: 400;
        font-style: normal;
    }

    blockquote {text-shadow: 0 2px 10px rgba(250, 250, 249, 0.8);}
</style>