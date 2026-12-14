<script>
    import Book from '$lib/components/Book.svelte';
</script>
<div class="w-full bg-stone-100 p-2">
<article class="min-h-[60vh] bg-white border-white rounded-lg prose max-w-2xl mx-auto mt-20 mb-20 font-serif p-8">
    <div class="relative flex items-center justify-between">
        <h1 class="font-sans font-extralight">Terms of Use</h1>
        <a href="/library" class="hover:scale-110 transition-all duration-700 ease-in-out z-50" 
            style="width: 40px; height: 56px; view-transition-name: hero-book">
            <Book width={40} />
        </a>
    </div>
    <div class="w-full border-b border-purple-600 border-solid h-0.3 min-h-1"></div>
    <div class="text-xl leading-relaxed">
        <p>You own the copyright to any stories you write on Magic Stories. You can make them publicly available or keep them private so that only you can see them. By making them public, you grant us the license to display them on the Magic Stories website. There is no charge for anyone to view stories here and no money is made by anybody. This is art for art's sake.</p>

        <p>No content is allowed that violates anybody else's copyright or is otherwise illegal. Each writer is personally responsible for the consequences of things like plagiarism or libel. It may be my circus, but you are not my monkeys.</p>
        
        <p>The Editor reserves the right to remove stories that violate these terms or that exceed his personal generously bounded sense of ugliness. It's sometimes difficult to say, for example, if a piece of writing is exploring themes of racism, or it's just actually racist. The Editor does not believe in censorship and errs on the side of freedom of expression. If the Editor sees something here on his beautifully crafted writing platform that makes him go yick, he will try to ignore it and get on with his life. If despite his best efforts he finds he cannot abide it, however, he reserves the right to remove it. He also reserves the right not to have to explain himself or defend his decisions. He promises to use this awesome power sparingly if at all.</p>

        <p>The service is provided 'as is'. We aren't responsible if a dragon accidentally eats your draft, or computers crash, or the database goes tits up.</p>
    </div>
</article>
</div>