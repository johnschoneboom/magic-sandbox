// $lib/state.svelte.js
export const authorProfile = $state({
    displayName: '',
    profile: undefined,
    
    // Helper to set data from anywhere
    setProfile(data) {
        this.profile = data;
        this.displayName = data?.display_name || '';
    }
});