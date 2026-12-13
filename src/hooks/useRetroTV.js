import useFullscreen from './useFullscreen';
import useYouTubePlayers from './useYouTubePlayers';

export default function useRetroTV() {
    const playerState = useYouTubePlayers();
    const { isFullscreen, toggleFullscreen: baseToggleFullscreen, wrapperRef } = useFullscreen();

    const toggleFullscreen = () => {
        baseToggleFullscreen();
        if (!isFullscreen && !playerState.soundEnabled) {
            playerState.toggleAudio();
        }
    };

    return {
        ...playerState,
        isFullscreen,
        playerWrapperRef: wrapperRef,
        toggleFullscreen
    };
}
