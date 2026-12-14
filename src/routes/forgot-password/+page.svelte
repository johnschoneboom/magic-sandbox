<script>
    import { supabase } from '$lib/supabaseClient';
    let email = $state('');
    let status = $state('idle'); // 'idle', 'sending', 'sent', 'error'
    let errorMessage = $state('');

    async function sendResetEmail() {
        status = 'sending';
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            // This is the CRITICAL part: the return address
            redirectTo: `${window.location.origin}/reset-password`,
        });

        if (error) {
            status = 'error';
            errorMessage = error.message;
        } else {
            status = 'sent';
        }
    }
</script>

<div class="max-w-sm mx-auto mt-24 px-6 font-serif">
    <h1 class="text-2xl mb-2">Forgot the darn thing?</h1>
    <p class="text-stone-500 text-sm mb-8 italic">Enter your email and we'll send you a link to reset your password.</p>

    {#if status === 'sent'}
        <div class="p-4 bg-purple-50 text-purple-700 text-sm border border-purple-100">
            Check your inbox. Your friendly neighborhood magic stories editor has sent you a recovery link.
        </div>
    {:else}
        <input 
            type="email" 
            bind:value={email} 
            placeholder="Email address"
            class="w-full border-b border-stone-300 py-2 outline-none focus:border-purple-600 transition-colors"
        />

        <button 
            onclick={sendResetEmail}
            disabled={status === 'sending'}
            class="mt-8 w-full text-xs font-mono uppercase tracking-[0.2em] bg-stone-900 text-white py-3 hover:bg-purple-700 transition-colors disabled:bg-stone-400"
        >
            {status === 'sending' ? 'Sending...' : 'Send Reset Link'}
        </button>

        {#if status === 'error'}
            <p class="mt-4 text-xs text-red-500">{errorMessage}</p>
        {/if}
    {/if}
    
    <div class="mt-6 text-center">
        <a href="/login" class="text-xs font-mono uppercase text-stone-400 hover:text-stone-900">← Back to Login</a>
    </div>
</div>