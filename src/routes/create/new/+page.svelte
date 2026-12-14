<script>
  import { supabase } from '$lib/supabaseClient';
  import { goto } from '$app/navigation';
  import { magicScramble } from '$lib/actions';

  let title = $state('');
  let blurb = $state('');
  let isSubmitting = $state(false);

  async function createStory() {
    isSubmitting = true;
    
    // Get the current user session
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      alert("You must be logged in to create a story.");
      isSubmitting = false;
      return;
    }

    const { data, error } = await supabase
      .from('stories')
      .insert([
        { 
          storytitle: title, 
          blurb: blurb,
          user_id: user.id // Linking to the author
        }
      ])
      .select()
      .single();

    if (error) {
      console.error(error);
      alert("Error creating story: " + error.message);
    } else {
      // Redirect to a workspace for this specific story
      goto(`/create/edit/${data.id}`);
    }
    
    isSubmitting = false;
  }
</script>

<div class="max-w-2xl mx-auto mt-20 p-10 bg-white border border-stone-200 shadow-xl font-mono">
  <h1 class="text-3xl font-serif mb-8 border-b pb-4 text-stone-900">Start a New Magic Story</h1>
  
  <div class="space-y-6">
    <div>
      <label class="block text-[10px] uppercase tracking-[0.2em] mb-2 text-stone-500">Working Title</label>
      <input 
        bind:value={title}
        type="text" 
        placeholder="Add title here."
        class="w-full p-3 border border-stone-200 focus:outline-none focus:border-purple-500 bg-stone-50"
      />
    </div>

    <div>
      <label class="block text-[10px] uppercase tracking-[0.2em] mb-2 text-stone-500">Brief Synopsis</label>
      <textarea 
        bind:value={blurb}
        rows="4"
        placeholder="A short descriptive blurb."
        class="w-full p-3 border border-stone-200 focus:outline-none focus:border-purple-500 bg-stone-50"
      ></textarea>
    </div>

    <button 
      onclick={createStory}
      disabled={isSubmitting || !title}
      class="w-full py-4 bg-stone-900 text-white font-bold uppercase tracking-widest hover:bg-purple-800 disabled:bg-stone-300 transition-all"
    >
      <span use:magicScramble={{ key: isSubmitting, duration: 800 }}>
        {isSubmitting ? 'Creating story...' : 'Start Writing'}
      </span>
    </button>
  </div>
</div>