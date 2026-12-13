import useFullscreen from './useFullscreen';
import useYouTubePlayers from './useYouTubePlayers';

export default function useRetroTV() {
    const playerState = useYouTubePlayers();
    const { isFullscreen, toggleFullscreen, wrapperRef } = useFullscreen();

    return {
        ...playerState,
        isFullscreen,
        playerWrapperRef: wrapperRef,
        toggleFullscreen
    };
}
