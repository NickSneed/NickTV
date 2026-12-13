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

    return (
        <div className="tv-container">
            <StatusDisplay statusText={statusText} />
            <PlayerStage
                wrapperRef={playerWrapperRef}
                activePlayer={activePlayer}
            />
            <Controls
                skipDisabled={skipDisabled}
                soundEnabled={soundEnabled}
                ccEnabled={ccEnabled} // <-- Pass down
                isFullscreen={isFullscreen}
                onSkip={skipCurrentVideo}
                onToggleAudio={toggleAudio}
                onToggleAudio={toggleAudio}
                onToggleCC={toggleCC} // <-- Pass down
                onToggleFullscreen={toggleFullscreen}
            />
        </div>
    );
}
