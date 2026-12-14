<script>
    import { supabase } from '$lib/supabaseClient';
    let newPassword = $state('');
    let message = $state('');

    async function handleReset() {
        const { error } = await supabase.auth.updateUser({
            password: newPassword
        });

        if (error) {
            message = "Error: " + error.message;
        } else {
            message = "Password updated! Redirecting to library...";
            setTimeout(() => {
                window.location.href = '/library';
            }, 2000);
        }
    }
</script>

<div class="max-w-md mx-auto mt-20 font-serif">
    <h1 class="text-2xl mb-6">Reset Password.</h1>
    
    <input 
        type="password" 
        bind:value={newPassword} 
        placeholder="Enter new password"
        class="border-b border-stone-300 w-full p-2 outline-none focus:border-purple-600 transition-colors"
    />
    
    <button 
        onclick={handleReset}
        class="mt-8 text-xs font-mono uppercase tracking-widest bg-stone-900 text-white px-6 py-3 hover:bg-purple-700 transition-colors"
    >
        Update Password
    </button>

    {#if message}
        <p class="mt-4 text-sm italic text-purple-600">{message}</p>
    {/if}
</div>