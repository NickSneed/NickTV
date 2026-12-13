import useFullscreen from './useFullscreen';
import useYouTubePlayers from './useYouTubePlayers';

export default function useRetroTV() {
    const playerState = useYouTubePlayers();
    const { isFullscreen, toggleFullscreen: baseToggleFullscreen, wrapperRef } = useFullscreen();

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
