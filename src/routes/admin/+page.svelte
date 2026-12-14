<script>
    import { supabase } from '$lib/supabaseClient'; 
    import { fade } from 'svelte/transition';
    let { data } = $props(); // Contains our initial lists of stories and authors
    
    let activeTab = $state('users'); // 'stories' or 'users'
    let searchQuery = $state('');
    let stories = $state(data.stories ?? []);
    let authors = $state(data.authors ?? []);

    // Filtered lists based on search
    let filteredStories = $derived(
        stories.filter(s => 
            s.storytitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.authors?.display_name?.toLowerCase().includes(searchQuery.toLowerCase())
        )
    );
    
    let filteredAuthors = $derived(
        authors.filter(a => 
            a.display_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            a.email?.toLowerCase().includes(searchQuery.toLowerCase())
        )
);

    async function deleteStory(id) {
        if (!confirm("Are you sure? This is permanent.")) return;
        // Logic to call your Supabase delete action
    }

    async function deleteUser(id) {
        if (!confirm("Delete this user?")) return;
        // Logic to call your Supabase delete action
    }

    async function togglePublish(story) {
        console.log(story);
        const newValue = story.is_published === 1 ? 0 : 1;
        const { error } = await supabase
            .from('stories')
            .update({ is_published: newValue })
            .eq('id', story.id);

        if (!error) {
            const index = stories.findIndex(s => s.id === story.id);
            if (index !== -1) {
                stories[index].is_published = newValue;
            }
        }
    }

    async function updateDisplayName(author) {
        const newName = prompt("Enter new display name:", author.display_name);
        if (!newName || newName === author.display_name) return;

        const { error } = await supabase
            .from('authors')
            .update({ display_name: newName })
            .eq('id', author.id);

        if (!error) {
            author.display_name = newName;
        }
    }

    async function resetUserPassword(email) {
        if (!confirm(`Send a password reset email to ${email}?`)) return;

        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/reset-password`
        });

        if (error) {
            alert("Error: " + error.message);
        } else {
            alert("Reset email sent!");
        }
    }
</script>

<div class="min-h-screen bg-stone-50 font-sans text-stone-900">
    <!-- Admin Header -->
    <header class="bg-purple-100/25 border-b border-stone-200 px-8 py-6">
        <div class="max-w-6xl mx-auto flex justify-between items-end ">
            <div>
                <h1 class="text-2xl font-serif italic">Command Center</h1>
                <p class="text-[10px] font-bold uppercase tracking-widest text-stone-400">System Administrator Access</p>
            </div>
            
            <nav class="flex gap-4">
                <button 
                    onclick={() => activeTab = 'stories'}
                    class="text-[10px] font-bold uppercase tracking-widest pb-1 border-b-2 transition-colors {activeTab === 'stories' ? 'border-purple-600 text-purple-600' : 'border-transparent text-stone-400'}">
                    Stories
                </button>
                <button 
                    onclick={() => activeTab = 'users'}
                    class="text-[10px] font-bold uppercase tracking-widest pb-1 border-b-2 transition-colors {activeTab === 'users' ? 'border-purple-600 text-purple-600' : 'border-transparent text-stone-400'}">
                    Users
                </button>
            </nav>
        </div>
    </header>

    <main class="max-w-6xl mx-auto p-8">
        <!-- Search Bar -->
        <div class="mb-8">
            <input 
                bind:value={searchQuery}
                placeholder="Search {activeTab}..."
                class="w-full max-w-md bg-white border border-stone-200 px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 shadow-sm"
            />
        </div>

        {#if activeTab === 'stories'}
            <div in:fade class="bg-white border border-stone-200 shadow-sm overflow-hidden">
                <table class="w-full text-left text-sm">
                    <thead class="bg-stone-50 border-b border-stone-200 text-[10px] font-bold uppercase tracking-tighter text-stone-500">
                        <tr>
                            <th class="px-6 py-3">Title</th>
                            <th class="px-6 py-3">Author</th>
                            <th class="px-6 py-3">Created</th>
                            <th class="px-6 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-stone-100">
                        {#each filteredStories as story (story.id)}
                            <tr class="hover:bg-stone-50 transition-colors">
                                <td class="px-6 py-4 font-medium">{story.storytitle}</td>
                                <td class="px-6 py-4 font-mono text-[10px] text-stone-600">{story.authors.display_name}</td>
                                <td class="px-6 py-4 text-stone-500">{new Date(story.created).toLocaleDateString()}</td>
                                <td class="px-6 py-4 text-right">
                                    <button 
                                        onclick={() => togglePublish(story)}
                                        class="px-3 py-1 rounded-full text-[10px] font-bold uppercase transition-colors {story.is_published == 1 ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}"
                                    >
                                        {story.is_published == 1 ? 'Published' : 'Draft'}
                                    </button> | 
                                    <a href="create/edit/{story.id}" class="text-purple-400 hover:text-purple-600 text-[10px] font-bold uppercase">Edit</a> | 
                                    <button onclick={() => deleteStory(story.id)} class="text-red-400 hover:text-red-600 text-[10px] font-bold uppercase">Delete</button>
                                </td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </div>
        {:else}
            <div in:fade class="bg-white border border-stone-200 shadow-sm overflow-hidden">
                <table class="w-full text-left text-sm">
                    <thead class="bg-stone-50 border-b border-stone-200 text-[10px] font-bold uppercase tracking-tighter text-stone-500">
                        <tr>
                            <th class="px-6 py-3">Display Name</th>
                            <th class="px-6 py-3">Role</th>
                            <th class="px-6 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-stone-100">
                        {#each filteredAuthors as author (author.id)}
                            <tr class="hover:bg-stone-50 transition-colors border-b border-stone-100">
                                <td class="px-6 py-4">
                                    <div class="flex items-center gap-2">
                                        <span class="font-medium text-stone-900">{author.display_name}</span>
                                        <button 
                                            onclick={() => updateDisplayName(author)}
                                            class="text-stone-300 hover:text-stone-500 transition-colors"
                                            title="Edit Name"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                                        </button>
                                    </div>
                                    <span class="text-[10px] text-stone-400 font-mono block">{author.id}</span>
                                </td>
                                <td class="px-6 py-4">
                                    <span class="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase {author.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-stone-100 text-stone-600'}">
                                        {author.role}
                                    </span>
                                </td>
                                <td class="px-6 py-4 text-stone-500">
                                    <!-- Assuming you have email in your authors table -->
                                    {author.email ?? 'No Email Provided'}
                                </td>
                                <td class="px-6 py-4 text-right">
                                    <button 
                                        onclick={() => resetUserPassword(author.email)}
                                        class="text-stone-400 hover:text-purple-600 text-[10px] font-bold uppercase tracking-wider"
                                    >
                                        Reset PW
                                    </button>
                                    
                                    {#if author.role !== 'admin'}
                                        | <button onclick={() => deleteUser(author.user_id)} class="text-red-300 hover:text-red-600 text-[10px] font-bold uppercase">Delete User</button>
                                    {/if}
                                </td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </div>
        {/if}
    </main>
</div>