export default function Controls({
    skipDisabled,
    soundEnabled,
    ccEnabled,
    isFullscreen,
    onSkip,
    onToggleAudio,
    onToggleCC,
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
                onClick={onToggleCC}
                disabled={skipDisabled}
            >
                {ccEnabled ? 'Disable CC' : 'Enable CC'}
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
