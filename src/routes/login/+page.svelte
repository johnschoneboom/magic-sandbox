<script>
  import { supabase } from '$lib/supabaseClient';
  import { goto } from '$app/navigation';
  import GoogleLogin from '$lib/components/GoogleLogin.svelte';
  import Book from '$lib/components/Book.svelte';

  let email = $state('');
  let password = $state('');
  let loading = $state(false);
  let errorMessage = $state(null);

  async function handleLogin(e) {
    e.preventDefault();
    loading = true;
    errorMessage = null;

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      errorMessage = error.message;
      loading = false;
    } else {
      // Success! Send them to the library
      goto('/library');
    }
  }

</script>

<div class="min-h-screen flex items-center justify-center bg-stone-50 px-4 py-12">
<div class="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16 max-w-5xl w-full">

  <div style="view-transition-name: form" class="w-full max-w-md">
    <div class="bg-white p-8 rounded-xl shadow-xl border border-stone-200">
      <form onsubmit={handleLogin} class="w-full max-w-md p-8 border border-stone-200 bg-white shadow-sm">
        <h1 class="text-3xl font-serif mb-2 text-stone-800">Welcome Back</h1>
        <p class="text-stone-500 text-sm mb-6">Log the heck in and make some magic.</p>

        {#if errorMessage}
          <div class="p-3 mb-4 text-sm border-l-4 bg-red-50 border-red-500 text-red-700">
            {errorMessage}
          </div>
        {/if}

        <div class="space-y-4">
          <div>
            <label class="block text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-1">Email Address</label>
            <input bind:value={email} type="email" required class="w-full p-3 border border-stone-200 focus:ring-1 focus:ring-purple-500 outline-none transition-all" />
          </div>

          <div>
            <label class="block text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-1 flex justify-between">
              <span>Password</span>
              <!-- Optional: We can build a reset page later -->
              <a href="/forgot-password" class="normal-case font-normal text-stone-400 hover:text-stone-600 transition-colors">Forgot?</a>
            </label>
            <input bind:value={password} type="password" required class="w-full p-3 border border-stone-200 focus:ring-1 focus:ring-purple-500 outline-none transition-all" />
          </div>

          <button type="submit" disabled={loading} class="w-full bg-stone-900 text-white py-3 hover:bg-purple-600 disabled:bg-stone-300 transition-all font-bold tracking-widest uppercase text-xs mt-2">
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </div>

        <GoogleLogin />

        <p class="mt-6 text-center text-xs text-stone-400">
          New here? <a href="/register" class="text-purple-600 linelink">Create an account</a>
        </p>
      </form>
  </div>
</div>
<div class="shrink-0">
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
</div>
</div>