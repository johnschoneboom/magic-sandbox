import { supabase } from '$lib/supabaseClient';

/**
 * 1. Fetches everything needed for a story
 */
export async function loadStoryData(id) {
  const [storyResult, chaptersResult] = await Promise.all([
    supabase.from('stories').select('*, authors(display_name)').eq('id', id).single(),
    supabase.from('chapters').select('*').eq('story_id', id)
  ]);

  if (storyResult.error) throw storyResult.error;

  return {
    meta: {
      ...storyResult.data,
      authorname: storyResult.data.authors?.display_name || 'Unknown'
    },
    chapters: chaptersResult.data || []
  };
}

/**
 * 2. Generates a randomized path through the tree
 */
export function generatePath(storyData) {
  if (!storyData || !storyData.chapters) return [];

  let path = [];
  const beginnings = storyData.chapters.filter(c => c.parent_id === null);

  if (beginnings.length === 0) return [];

  let current = beginnings[Math.floor(Math.random() * beginnings.length)];
  
  while (current) {
      path.push({ 
        ...current, 
        // We call the randomizer right here
        processedText: processMicroRandom(current.chapter_text) 
      });
      
      let children = storyData.chapters.filter(c => c.parent_id === current.id);
      current = children.length > 0 
        ? children[Math.floor(Math.random() * children.length)] 
        : null;
  }

  return path;
}

/**
 * 3. Handles {this|that} syntax
 */
export function processMicroRandom(text) {
  if (!text) return "";
  const regex = /\{([^{}]+)\}/;
  let result = text;
  while (regex.test(result)) {
      result = result.replace(regex, (match, choices) => {
        const parts = choices.split('|');
        return parts[Math.floor(Math.random() * parts.length)].trim();
      });
  }
  return result;
}


export function magicScramble(node, params) {
    let { 
        duration = 500, 
        speed = 30, 
        key = 0 
    } = params;
    
    const originalText = node.textContent;
    const glyphs = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ#%&@$*+<>!0123456789";
    let interval;

    function startScramble() {
        clearInterval(interval);
        const startTime = Date.now();

        // Notify parent if callbacks exist
        node.dispatchEvent(new CustomEvent('scrambleStart'));

        interval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const progress = elapsed / duration;

            if (progress >= 1) {
                clearInterval(interval);
                node.textContent = originalText;
                node.dispatchEvent(new CustomEvent('scrambleComplete'));
            } else {
                node.textContent = originalText
                    .split("")
                    .map((char, index) => {
                        if (char === " " || char === "\u00A0") return char;
                        // Only scramble if the "progress" hasn't reached this character's position
                        return Math.random() > progress 
                            ? glyphs[Math.floor(Math.random() * glyphs.length)] 
                            : char;
                    })
                    .join("");
            }
        }, speed);
    }

    // Run once on mount
    startScramble();

    return {
        update(newParams) {
            // If the key changes, re-run the scramble
            if (newParams.key !== key) {
                key = newParams.key;
                duration = newParams.duration || duration;
                speed = newParams.speed || speed;
                startScramble();
            }
        },
        destroy() {
            clearInterval(interval);
        }
    };
}


export async function togglePublish(story) {
    const newStatus = 1 - story.is_published; // The 0/1 flip trick
    
    // 1. Update UI (Deep reactivity handles the rest)
    story.is_published = newStatus;

    // 2. Sync to DB
    const { error } = await supabase
        .from('stories')
        .update({ is_published: newStatus })
        .eq('id', story.id);

    if (error) {
        // Rollback if DB fails
        story.is_published = 1 - newStatus;
        alert("Could not update status: " + error.message);
    }
}

export async function signInWithGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
            // Point this to your site's root or the library
            redirectTo: `${window.location.origin}/library` 
        }
    });
    
    if (error) console.error('Magic failed:', error.message);
}