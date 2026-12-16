import useFullscreen from './useFullscreen';
import useYouTubePlayers from './useYouTubePlayers';

/**
 * A composite hook that combines video player management and fullscreen
 * functionality into a single interface for the TV UI.
 *
 * @returns {Object} Combined state and control functions for the retro TV interface.
 */
export default function useRetroTV() {
    // Manages the YouTube player instances, video cycling, and playback state
    const playerState = useYouTubePlayers();

    // Manages the fullscreen container, state, and browser-specific logic
    const { isFullscreen, toggleFullscreen: baseToggleFullscreen, wrapperRef } = useFullscreen();

    /**
     * Wrapper for toggling fullscreen. Currently just proxies to the base
     * hook, but available here for any future custom TV-specific logic
     * (e.g., triggering sound effects or animations during transition).
     */
    const toggleFullscreen = () => {
        baseToggleFullscreen();
    };

    return {
        ...playerState,
        isFullscreen,
        playerWrapperRef: wrapperRef,
        toggleFullscreen
    };
}
