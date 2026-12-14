<script>
    import Book from '$lib/components/Book.svelte';
    import { resolve } from '$app/paths';
</script>
<div class="w-full bg-stone-100 p-2">
<article class="min-h-[60vh] bg-white border-white rounded-lg prose max-w-2xl mx-auto mt-20 mb-20 font-serif p-8">
    <div class="relative flex items-center justify-between">
        <h1 class="font-sans font-extralight">Contact Us</h1>
        <a href={resolve("/library")} class="hover:scale-110 transition-all duration-700 ease-in-out z-50" 
            style="width: 40px; height: 56px; view-transition-name: hero-book">
            <Book width={40} />
        </a>
    </div><div class="w-full border-b border-purple-600 border-solid h-0.3 min-h-1"></div>
    <div class="text-xl leading-relaxed">
    <p>Your Editor-in-Chief here at Magic Stories is John Schoneboom, who is just an ordinary person who likes non-linear digital storytelling and wants to see what other people can do with it. You can reach him at <a href="mailto:editor@magicstories.org">editor@magicstories.org</a>.</p>
    
<p>Speaking of contacts, Magic Stories exists alongside a cluster of sibling projects dedicated to sympathetically resonating corners of art and text. Perhaps in your process of reaching out, you might be interested in checking these sites out as well.</p>

            <div class="space-y-2 mt-6">
                <a 
                    href="https://www.johnschoneboom.com" 
                    target="_blank"
                    class="not-prose flex items-start gap-5 p-4 -mx-4 rounded hover:bg-stone-100/60 transition-colors group border-b border-stone-200/60 last:border-b-0"
                >
                    <div class="w-16 h-16 bg-stone-100 shrink-0 border border-stone-200 rounded overflow-hidden mt-0.5 pt-0" >
                        <img 
                            src="/img/johnSchoneboom.png" 
                            alt="John Schoneboom" 
                            class="w-full h-full object-cover filter grayscale group-hover:grayscale-0 transition-all duration-300" 
                        />
                    </div>
                    
                    <div class="flex-1">
                        <h4 class="font-sans text-sm font-medium tracking-wide text-slate-900 group-hover:text-bratum-orange transition-colors">
                            johnschoneboom.com
                        </h4>
                        <p class="font-sans text-sm text-slate-500 leading-relaxed max-w-xl mt-1">
                            John Schoneboom—well, that's me, your Magic Stories Editor-in-Chief. This is my author website where you will find a bit more about me and my published work.
                        </p>
                    </div>
                </a>


                <a 
                    href="https://www.surrealpolitik.org" 
                    target="_blank"
                    class="not-prose flex items-start gap-5 p-4 -mx-4 rounded hover:bg-stone-100/60 transition-colors group border-b border-stone-200/60 last:border-b-0"
                >
                    <div class="w-16 h-16 bg-stone-100 shrink-0 border border-stone-200 rounded overflow-hidden mt-0.5 pt-0" >
                        <img 
                            src="/img/surrealpolitik.png" 
                            alt="SurrealPolitik" 
                            class="w-full h-full object-cover filter grayscale group-hover:grayscale-0 transition-all duration-300" 
                        />
                    </div>
                    
                    <div class="flex-1">
                        <h4 class="font-sans text-sm font-medium tracking-wide text-slate-900 group-hover:text-bratum-orange transition-colors">
                            surrealpolitik.org
                        </h4>
                        <p class="font-sans text-sm text-slate-500 leading-relaxed max-w-xl mt-1">
                            Probably the best place in the world to find amazing quotes pertaining to the nexus of delusion, paranoia, and the national security state.
                        </p>
                    </div>
                </a>

                <a 
                    href="https://www.bratumbooks.com" 
                    target="_blank"
                    class="not-prose flex items-start gap-5 p-4 -mx-4 rounded hover:bg-stone-100/60 transition-colors group border-b border-stone-200/60 last:border-b-0"
                >
                    <div class="w-16 h-16 bg-stone-100 shrink-0 border border-stone-200 rounded overflow-hidden mt-0.5 pt-0" >
                        <img 
                            src="/img/bratumbooks_logo.png" 
                            alt="Bratum Books" 
                            class="w-full h-full object-cover filter grayscale group-hover:grayscale-0 transition-all duration-300" 
                        />
                    </div>
                    
                    <div class="flex-1">
                        <h4 class="font-sans text-sm font-medium tracking-wide text-slate-900 group-hover:text-bratum-orange transition-colors">
                            bratumbooks.com
                        </h4>
                        <p class="font-sans text-sm text-slate-500 leading-relaxed max-w-xl mt-1">
                            Independent publisher of uncommon short stories. You're a writer -- go here and join the mailing list. You'll be notified whenever there's a call for submissions. 
                        </p>
                    </div>
                </a>


                <a 
                    href="https://www.bonkworld.org" 
                    target="_blank"
                    class="not-prose flex items-start gap-5 p-4 -mx-4 rounded hover:bg-stone-100/60 transition-colors group border-b border-stone-200/60 last:border-b-0"
                >
                    <div class="w-16 h-16 bg-stone-100 shrink-0 border border-stone-200 rounded overflow-hidden mt-0.5 pt-0" >
                        <img 
                            src="/img/bonkworld.png" 
                            alt="Bonkworld" 
                            class="w-full h-full object-cover filter grayscale group-hover:grayscale-0 transition-all duration-300" 
                        />
                    </div>
                    
                    <div class="flex-1">
                        <h4 class="font-sans text-sm font-medium tracking-wide text-slate-900 group-hover:text-bratum-orange transition-colors">
                            bonkworld.org
                        </h4>
                        <p class="font-sans text-sm text-slate-500 leading-relaxed max-w-xl mt-1">
                            A rarely updated yet always fun home for creative hijinx mainly perpetrated by me and my best pal Abby. Bonk, you know, is a sound effect, not a dirty word.
                        </p>
                    </div>
                </a>


                <a 
                    href="https://www.wossafockenpoint.org" 
                    target="_blank"
                    class="not-prose flex items-start gap-5 p-4 -mx-4 rounded hover:bg-stone-100/60 transition-colors group border-b border-stone-200/60 last:border-b-0"
                >
                    <div class="w-16 h-16 bg-stone-100 shrink-0 border border-stone-200 rounded overflow-hidden mt-0.5 pt-0" >
                        <img 
                            src="/img/wossafockenpoint.png" 
                            alt="Wossafocken Point" 
                            class="w-full h-full object-cover filter grayscale group-hover:grayscale-0 transition-all duration-300" 
                        />
                    </div>
                    
                    <div class="flex-1">
                        <h4 class="font-sans text-sm font-medium tracking-wide text-slate-900 group-hover:text-bratum-orange transition-colors">
                            wossafockenpoint.org
                        </h4>
                        <p class="font-sans text-sm text-slate-500 leading-relaxed max-w-xl mt-1">
                            A hypnotic veil for you to pierce with your alert and receptive mentality beams.
                        </p>
                    </div>
                </a>
            </div>
            </div>
</article>
</div>