/**
 * Creates a random video picker function that avoids repeating recently played videos.
 *
 * @param {React.RefObject<Array>} videosRef - A ref containing the full list of available videos.
 * @param {React.RefObject<Array>} recentVideosRef - A ref containing the queue of recently played videos.
 * @param {number} repeatLimit - The maximum number of recent videos to avoid repeating.
 * @returns {Function} A function that returns a randomly selected video object or null if no videos are available.
 */
export function createRandomVideoPicker(videosRef, recentVideosRef, repeatLimit) {
    return () => {
        const videos = videosRef.current;

        // Ensure there are videos available to pick from
        if (!videos || videos.length === 0) return null;

        // If the library is small, ignore history to prevent infinite loops
        if (videos.length <= repeatLimit) {
            return videos[Math.floor(Math.random() * videos.length)];
        }

        let candidate;
        // Keep picking until we find a video not in the recent history
        do {
            candidate = videos[Math.floor(Math.random() * videos.length)];
        } while (recentVideosRef.current.includes(candidate));

        // Update history: push new video
        recentVideosRef.current.push(candidate);

        // Maintain history size: remove oldest if limit is reached
        if (recentVideosRef.current.length >= repeatLimit) {
            recentVideosRef.current.shift();
        }

        return candidate;
    };
}
