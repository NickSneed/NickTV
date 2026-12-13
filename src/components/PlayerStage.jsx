export default function PlayerStage({ wrapperRef, activePlayer, isFullscreen, onExitFullscreen }) {
    const handleClick = () => {
        if (isFullscreen && onExitFullscreen) {
            onExitFullscreen();
        }
    };

    return (
        <div
            className="player-wrapper"
            ref={wrapperRef}
            onClick={handleClick}
            style={{ cursor: isFullscreen ? 'pointer' : 'default' }}
        >
            <div className="player-inner-wrapper">
                <div
                    className={`player-layer ${activePlayer === 'main' ? '' : 'is-hidden'}`}
                    aria-hidden={activePlayer !== 'main'}
                >
                    <div id="main-player"></div>
                </div>
                <div
                    className={`player-layer ${activePlayer === 'commercials' ? '' : 'is-hidden'}`}
                    aria-hidden={activePlayer !== 'commercials'}
                >
                    <div id="commercial-player"></div>
                </div>
            </div>
        </div>
    );
}
