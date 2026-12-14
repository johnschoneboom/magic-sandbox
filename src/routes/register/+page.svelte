<script>
  import { supabase } from '$lib/supabaseClient';
  import GoogleLogin from '$lib/components/GoogleLogin.svelte';
  import Book from '$lib/components/Book.svelte';

  let email = $state('');
  let password = $state('');
  let displayName = $state('');
  let loading = $state(false);
  let message = $state(null);
  let isSubmitted = $state(false);

  async function handleRegister(e) {
    e.preventDefault();
    loading = true;
    message = null;

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: displayName, 
        }
      }
    });

    if (error) {
        loading = false;
        if (error.message.includes('unique_display_name')) {
            message = { type: 'error', text: "That Nom de Plume is already taken by another author."};
        } else {
            message = { type: 'error', text: error.message };
        }
    } else {
      isSubmitted = true;
      message = { type: 'success', text: 'Check your email for the confirmation link!' };
    }
  }
</script>
<div class="min-h-screen flex items-center justify-center bg-stone-50 px-4 py-12">
<div class="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16 max-w-5xl w-full">
  <div class="flex-shrink-0">
      <!-- This is the 'Box' the browser will actually transition -->
      <div 
        style="
          view-transition-name: hero-book; 
          width: 200px; 
          height: {200 * 1.4}px;
        "
        class="opacity-100 blur-[1px]"
      >
          <Book width={200} />
      </div>
  </div>
  <div class="w-full max-w-md" style="view-transition-name: form;">
  <div class="bg-white p-8 rounded-xl shadow-xl border border-stone-200">
    <form onsubmit={handleRegister} class="w-full max-w-md p-8 border border-stone-200 bg-white shadow-sm">
      <h1 class="text-3xl font-serif mb-2 text-stone-800">Create Account</h1>
      <p class="text-stone-500 text-sm mb-6">Start making magic stories.</p>

      {#if message}
        <div class="p-3 mb-4 text-sm border-l-4 {message.type === 'error' ? 'bg-red-50 border-red-500 text-red-700' : 'bg-green-50 border-green-500 text-green-700'}">
          {message.text}
        </div>
      {/if}

      {#if !isSubmitted}
      <div class="space-y-4">
        <div>
          <label class="block text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-1">Email Address</label>
          <input bind:value={email} type="email" required class="w-full p-3 border border-stone-200 focus:ring-1 focus:ring-purple-500 outline-none transition-all" />
        </div>

        <div>
          <label class="block text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-1">Author Name</label>
          <input bind:value={displayName} type="text" required maxlength="25" placeholder="Author name for your stories" class="w-full p-3 border border-stone-200 outline-none transition-all bg-white focus:ring-1 focus:ring-purple-500 placeholder:text-stone-300 placeholder:italic placeholder:font-light focus:placeholder:text-stone-100" />
        </div>

        <div>
          <label class="block text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-1">Password</label>
          <input bind:value={password} type="password" required class="w-full p-3 border border-stone-200 focus:ring-1 focus:ring-purple-500 outline-none transition-all" />
        </div>

        <button type="submit" disabled={loading} class="w-full bg-stone-900 text-white py-3 hover:bg-purple-600 disabled:bg-stone-300 transition-all font-bold tracking-widest uppercase text-xs mt-2">
          {loading ? 'Creating Account...' : 'Sign Up'}
        </button>
      </div>

      <GoogleLogin />
      <p class="mt-6 text-center text-xs text-stone-400">
        Already have an account? <a href="/login" class="text-purple-600 linelink ">Sign In</a>
      </p>
      {/if}
    </form>
    </div>
  </div>
</div>
</div>