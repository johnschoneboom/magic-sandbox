<script>
  let { width= 150} = $props();
  let height = $derived(width * 1.4);
  let depth = $derived(width * 0.2);
  
  // This also needs to be derived so the pages reposition
  let pageLayers = $derived([-(depth/4), 0, (depth/4)]);
</script>

<div class="book-container" style="width: {width}px; height: {height}px;">
  <div class="ghost-book">
    <!-- Front Cover -->
    <div class="face front" style="transform: translateZ({depth/2}px); width: {width}px; height: {height}px;"></div>
    
    <!-- Back Cover -->
    <div class="face back" style="transform: translateZ(-{depth/2}px); width: {width}px; height: {height}px;"></div>

    <!-- The Spine -->
    <div class="face side" style="width: {depth}px; height: {height}px; transform: translateX(-50%) rotateY(90deg);"></div>

    {#each pageLayers as zOffset}
        <div 
            class="face page" 
            style="
            width: {width - 4}px; 
            height: {height - 4}px; 
            transform: translate(-50%, -50%) translateZ({zOffset}px);
            "
        ></div>
        {/each}
  </div>
</div>

<style>
  .book-container {
    perspective: 2000px;
    display: flex;
    justify-content: center;
    align-items: center;
    transform-style: preserve-3d;
  }

  .ghost-book {
    width: 100%;
    height: 100%;
    position: relative;
    transform-style: preserve-3d;
    animation: slowRotate 20s infinite linear;
  }

  .face {
    position: absolute;
    top:0;left:0;
    pointer-events: none;
    border: 0.5px solid rgba(139, 92, 246, 0.15);
    background: rgba(255, 255, 255, 0.02);
    transition: width 0.7s ease-in-out, height 0.7s ease-in-out;
  }

  .front, .back {
    /* Only the front gets a stronger border and the blur */
    border: 1px solid rgba(139, 92, 246, 0.3);
    background: rgba(255, 255, 255, 0.05);
    backdrop-filter: blur(1.5px);
    /* Subtle outer glow instead of a thick border */
    box-shadow: 0 0 15px rgba(139, 92, 246, 0.1);
    background: rgba(139, 92, 246, 0.03);
    border-radius: 0 4px 4px 0;
    
  }

  .back {
    transform: translateZ(0px) rotateY(180deg);
    backface-visibility: visible;
  }

  .side {
    left: 0;
    background: rgba(139, 92, 246, 0.08);
    border: none;
    /* Hide the spine edges so they don't add to the "thick corner" look */
    border-right: 1px solid rgba(139, 92, 246, 0.2);
  }

  .page {
    top: 50%;
    left: 50%;
    transform-origin: center;
    background: transparent;
    border: 0.5px solid rgba(139, 92, 246, 0.08);
  }

  @keyframes slowRotate {
    from { transform: rotateX(15deg) rotateY(0deg); }
    to { transform: rotateX(15deg) rotateY(360deg); }
  }
</style>