<script>
    import { magicScramble } from "$lib/actions";
    import { page } from "$app/state"; // Svelte 5 page state
    import { supabase } from "$lib/supabaseClient";
    import { goto } from "$app/navigation";
    import { authorProfile } from '$lib/state.svelte.js';
    import Logo from '$lib/components/Logo.svelte';

    const logoText = "Magic Stories";
    // We track the 'version' of each letter to trigger the scramble action
    let letterVersions = $state(new Array(logoText.length).fill(0));
    let isHovered = $state(false);
    let interval;

    function handleMouseEnter() {
      isHovered = true;
      // Every 150ms, pick a random letter to "spark"
      interval = setInterval(() => {
        const i = Math.floor(Math.random() * logoText.length);
        if (logoText[i] !== " ") {
          letterVersions[i] += 1;
        }
      }, 150);
    }

    function handleMouseLeave() {
      isHovered = false;
      clearInterval(interval);
    }

    let session = $state(null);
    let isEditingName = $state(false);
    let newDisplayName = $state("");

    function startEditing() {
        newDisplayName = authorProfile?.displayName || "Anonymous";
        isEditingName = true;
    }

    async function saveName() {
        if (!newDisplayName.trim() || newDisplayName === authorProfile.displayName) {
            isEditingName = false;
            return;
        }

        const { error } = await supabase
            .from('authors')
            .update({ display_name: newDisplayName })
            .eq('id', session.user.id);

        if (!error) {
            // Optimistically update the local state
            authorProfile.displayName = newDisplayName;
            isEditingName = false;
        } else {
            console.error("Error updating name:", error.message);
        }
    }

    async function handleLogout() {
        await supabase.auth.signOut();
        goto("/");
    }

    // Helper to check if a link is active
    const isActive = (path) => page.url.pathname.startsWith(path);
</script>
<header class="w-full border-b border-stone-200 bg-white/90 backdrop-blur-md sticky top-0 z-50 font-mono">
  <div class="px-6 min-h-24 py-4 flex flex-col sm:flex-row items-center justify-between gap-8">
    
    <!-- LEFT: Brand -->
    <div class="flex items-center gap-3 self-center sm:self-auto shrink-0">
      <!--<div class="w-8 h-8 bg-purple-600 rounded-sm shrink-0"></div>-->
      <Logo />
      <a 
        href="/" 
        class="flex cormorant-garamond-magic text-4xl font-extralight tracking-tight no-underline"
        onmouseenter={handleMouseEnter}
        onmouseleave={handleMouseLeave}
      >
        {#each logoText.split("") as char, i (i)}
          <span 
            class="inline-block transition-colors duration-700"
            class:text-purple-600={letterVersions[i] > 0 && isHovered}
            class:text-stone-900={!(letterVersions[i] > 0 && isHovered)}
            use:magicScramble={{ 
              key: letterVersions[i], 
              duration: 1000, 
              speed: 50 
            }}
          >
            {char === " " ? "\u00A0" : char}
          </span>
        {/each}
      </a>
    </div>

    <!-- RIGHT: All Navigation & Auth Grouped -->
    <div class="flex flex-col sm:flex-row items-center gap-6 sm:gap-10">
      
      <!-- Tier 1: Major Headings (Row on Mobile, Stack on Desktop) -->
      <nav class="flex flex-row sm:flex-col items-center sm:items-end gap-4 sm:gap-1">
          {#each [
              { name: 'Library', path: '/library', classes: '' },
              { name: 'Create', path: '/create', classes: 'hidden md:block' },
              { name: 'About', path: '/about', classes: '' }
          ] as link (link)}
              <a 
                  href={link.path}
                  class="{link.classes} text-xs font-mono uppercase tracking-[0.2em] relative group transition-all duration-300 pr-1
                      {isActive(link.path) 
                          ? 'text-purple-600 font-medium' 
                          : 'text-stone-400 hover:text-stone-800'}"
              >
                  {link.name}

                  {#if isActive(link.path)}
                      <span class="absolute -left-4 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-purple-600 rounded-full shadow-[0_0_8px_rgba(147,51,234,0.4)]"></span>
                  {/if}
              </a>
          {/each}
      </nav>

      <!-- Auth Section -->
      <div class="flex items-center text-xs tracking-widest uppercase border-t sm:border-t-0 sm:border-l border-stone-200 pt-6 sm:pt-0 sm:pl-8">
        {#if authorProfile.profile}
          <div class="flex items-center space-x-6">
              <div class="flex flex-col items-center sm:items-end">
                    <div class="flex flex-col items-center sm:items-end">
                        <span class="text-[9px] font-mono text-stone-400 uppercase tracking-widest leading-none mb-1">Author</span>
                        
                        {#if isEditingName}
                            <input 
                                bind:value={newDisplayName}
                                onblur={saveName}
                                onkeydown={(e) => e.key === 'Enter' && saveName()}
                                class="bg-transparent border-b border-purple-400 text-stone-900 font-serif italic text-center sm:text-right focus:outline-none w-32"
                                autoFocus
                            />
                        {:else}
                            <button 
                                onclick={startEditing}
                                class="font-bold text-stone-800 leading-none hover:text-purple-600 transition-colors cursor-pointer"
                                title="Click to change your nom-de-plume"
                            >
                                {authorProfile.displayName || 'Anonymous'}
                            </button>
                        {/if}
                    </div>
              </div>
              <button 
                onclick={handleLogout} 
                class="hover:text-red-500 transition-colors text-[9px] border border-stone-200 px-2 py-1 hover:border-red-200 uppercase shrink-0"
              >
                Logout
              </button>
          </div>
        {:else}
          <div class="flex items-center space-x-4">
            <a href="/login" class="hover:text-stone-900 transition-colors">Login</a>
            <a href="/register" class="px-5 py-2 bg-stone-900 text-white hover:bg-purple-700 transition-all shadow-sm">Join</a>
          </div>
        {/if}
      </div>
      
    </div>
  </div>
</header>
<style>
  .playfair-display-magic {
    font-family: "Playfair Display", serif;
    font-optical-sizing: auto;
    font-weight: 400;
    font-style: normal;
  }

  .cormorant-garamond-magic {
    font-family: "Cormorant Garamond", serif;
    font-optical-sizing: auto;
    font-weight: 300;
    font-style: normal;
  }

</style>