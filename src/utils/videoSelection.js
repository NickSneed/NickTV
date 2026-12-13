export function createRandomVideoPicker(videosRef, recentVideosRef, repeatLimit) {
    return () => {
        const videos = videosRef.current;
        if (!videos || videos.length === 0) return null;

        if (videos.length <= repeatLimit) {
            return videos[Math.floor(Math.random() * videos.length)];
        }

        let candidate;
        do {
            candidate = videos[Math.floor(Math.random() * videos.length)];
        } while (recentVideosRef.current.includes(candidate));

        recentVideosRef.current.push(candidate);
        if (recentVideosRef.current.length >= repeatLimit) {
            recentVideosRef.current.shift();
        }

        return candidate;
    };
}
