<script>
    import { resolve } from '$app/paths';
</script>

<footer class="bg-white border-t border-stone-200 pb-12 pt-8">
    <div class="max-w-4xl mx-auto px-4">
        <div class="flex flex-col md:flex-row justify-between items-center gap-6">
            
            <!-- Branding -->
            <div class="flex flex-col items-center md:items-start">
                <span class="text-xs font-mono uppercase tracking-[0.3em] text-stone-500">
                    Magic Stories
                </span>
                <span class="text-[10px] font-mono text-stone-400 mt-1">
                    © {new Date().getFullYear()} — All rights reserved by respective authors.
                </span>
            </div>

            <!-- Navigation -->
            <nav class="flex gap-8">
                <a href={resolve("/terms")} class="text-[10px] font-mono uppercase tracking-widest text-stone-500 hover:text-purple-600 transition-colors">
                    Terms
                </a>
                <a href={resolve("/privacy")} class="text-[10px] font-mono uppercase tracking-widest text-stone-500 hover:text-purple-600 transition-colors">
                    Privacy
                </a>
                <a href={resolve("/contact")} class="text-[10px] font-mono uppercase tracking-widest text-stone-500 hover:text-purple-600 transition-colors">
                    Contact
                </a>
            </nav>
            
        </div>
    </div>
</footer>