<script>
    import {fade, fly} from 'svelte/transition';
    import Book from '$lib/components/Book.svelte';

    let visible = $state(false);

    $effect(() => {
        visible = true;
    });

</script>

<div class="relative min-h-screen flex flex-col items-center justify-center bg-stone-50 p-6 text-stone-900 overflow-hidden">
  
  <!-- THE BACKGROUND BOOK -->
  <div class="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
    <!-- This is the 'Box' the browser will actually transition -->
    <div 
      style="
        position: fixed;
        view-transition-name: hero-book; 
        width: 300px; 
        height: {300 * 1.4}px;
        top: 30vh;
      "
      class="opacity-90 blur-[1px] mix-blend-multiply"
    >
        <Book width={300} />
    </div>
  </div>

  <!-- THE CONTENT LAYER -->
   {#if visible}
    <h1 class="font-sans font-extralight text-4xl cursor-default mb-6" 
        in:fly={{y: 20, duration: 800}} 
    >About Magic Stories</h1>

    <div 
        in:fade={{duration: 800, delay: 600}}
        class="font-serif max-w-2xl mx-auto z-10 prose prose-stone lg:prose-xl 
           px-12 py-12 bg-white/80 backdrop-blur-md border border-stone-200/60 
           shadow-2xl rounded-sm text-stone-900 leading-relaxed
           prose-a:text-purple-600 prose-a:no-underline"
        >

    <p>Magic Stories are stories that are (probably) never the same twice. Rather, it's the same story, sort of, but it goes to different places each time you load it. Same characters, different conflicts; same conflicts, different characters; same characters, same conflicts, different outcomes; etc. As a writer, this approach lets you play with a lot of different what-ifs. You can read 'em here, sure, but you can also register, log in, and make 'em yourself. Try it. It's fun.</p>

    <p>How is it done? There are two kinds of randomization at play. One is macro-level. Think of a story as made of pieces. A piece can be a parent and/or a child piece. A piece with no parent is a beginning. A piece with no children is an ending. There can be many beginnings, each one with many children, and those children can have children, and so on. You've got X number of beginnings; the engine picks one at random. That beginning has X number of children; the engine picks one at random. It continues picking random children of the current chapter until there's no more children to pick.</p>

    <p>Then there's micro-level randomizing. Within any given sentence, for example, you can give the engine a choice of words or phrases to select, by enclosing the options in squiggly brackets separated by the &quot;pipe&quot; character: <code class="bg-stone-100 px-2 py-0.5 rounded font-mono text-purple-700 font-bold animate-pulse">&#123; cool | awesome | ok I get it | nice | ok already &#125;</code>.</p>

    <h2 class="font-sans font-extralight text-3xl italic text-stone-700 border-t border-stone-100 pt-4 mt-6">
        About Me
    </h2>
    <p>My name is John Schoneboom. I'm a writer and a programmer and this is where my worlds collide. I'm interested in the creative potential of digital non-linear storytelling. Apart from reflecting the contingent nature of reality, magic stories force you to think about narrative structures in a way that is generally useful when writing. So for what is basically a fun experiment, I think it also has pretty good pedagogical applications.</p>

    <p class="text-sm italic text-stone-500 mt-12  pl-6">
        Find more at <a class="linelink text-purple-600" href="https://www.johnschoneboom.com">johnschoneboom.com</a>, 
        <a class="linelink text-purple-600" href="https://www.surrealpolitik.org">surrealpolitik.org</a>, <a class="linelink text-purple-600" href="https://www.bratumbooks.com">bratumbooks.com</a> or 
        <a class="linelink text-purple-600" href="https://www.wossafockenpoint.com">wossafockenpoint.com</a>. 
        Reach me at <a class="linelink text-purple-600" href="mailto:editor@magicstories.org">editor@magicstories.org</a>
    </p>
</div>
{/if}
</div>
