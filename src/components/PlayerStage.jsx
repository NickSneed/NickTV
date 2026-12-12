export default function PlayerStage({ wrapperRef, activePlayer }) {
    return (
        <div
            className="player-wrapper"
            ref={wrapperRef}
        >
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
    );
}
