export default function Controls({
    skipDisabled,
    soundEnabled,
    isFullscreen,
    onSkip,
    onToggleAudio,
    onToggleFullscreen
}) {
    return (
        <div className="controls">
            <button
                onClick={onSkip}
                disabled={skipDisabled}
            >
                Skip Current Video
            </button>
            <button
                onClick={onToggleAudio}
                disabled={skipDisabled}
            >
                {soundEnabled ? 'Mute Audio' : 'Enable Audio'}
            </button>
            <button
                onClick={onToggleFullscreen}
                disabled={skipDisabled}
            >
                {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            </button>
        </div>
    );
}
