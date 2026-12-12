import './App.css';
import Controls from './components/Controls';
import PlayerStage from './components/PlayerStage';
import useRetroTV from './hooks/useRetroTV';

export default function App() {
    const {
        activePlayer,
        isFullscreen,
        playerWrapperRef,
        skipDisabled,
        soundEnabled,
        statusText,
        skipCurrentVideo,
        toggleAudio,
        toggleFullscreen
    } = useRetroTV();

    return (
        <div className="tv-container">
            <PlayerStage
                wrapperRef={playerWrapperRef}
                activePlayer={activePlayer}
            />
            <Controls
                skipDisabled={skipDisabled}
                soundEnabled={soundEnabled}
                isFullscreen={isFullscreen}
                statusText={statusText}
                onSkip={skipCurrentVideo}
                onToggleAudio={toggleAudio}
                onToggleFullscreen={toggleFullscreen}
            />
        </div>
    );
}
