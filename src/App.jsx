import { useEffect } from 'react';
import './App.css';
import Controls from './components/Controls';
import PlayerStage from './components/PlayerStage';
import StatusDisplay from './components/StatusDisplay';
import useRetroTV from './hooks/useRetroTV';

export default function App() {
    const {
        activePlayer,
        isFullscreen,
        ccEnabled,
        playerWrapperRef,
        skipDisabled,
        soundEnabled,
        statusText,
        skipCurrentVideo,
        toggleAudio,
        toggleCC,
        toggleFullscreen
    } = useRetroTV();

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (
                event.key === 'ArrowRight' &&
                !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)
            ) {
                if (!skipDisabled) {
                    event.preventDefault();
                    skipCurrentVideo();
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [skipCurrentVideo, skipDisabled]);

    return (
        <div className="tv-container">
            <a
                href="#"
                className="tv-title-link"
                onClick={(e) => {
                    e.preventDefault();
                    window.location.reload();
                }}
            >
                Retro TV
            </a>
            <PlayerStage
                wrapperRef={playerWrapperRef}
                activePlayer={activePlayer}
                isFullscreen={isFullscreen}
                onExitFullscreen={toggleFullscreen}
            />
            <StatusDisplay statusText={statusText} />
            <Controls
                skipDisabled={skipDisabled}
                soundEnabled={soundEnabled}
                ccEnabled={ccEnabled}
                isFullscreen={isFullscreen}
                onSkip={skipCurrentVideo}
                onToggleAudio={toggleAudio}
                onToggleCC={toggleCC}
                onToggleFullscreen={toggleFullscreen}
            />
        </div>
    );
}
