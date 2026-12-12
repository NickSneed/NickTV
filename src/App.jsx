import { useEffect, useRef, useState } from 'react';
import './App.css';

const MAIN_PLAYLIST_ID = 'PLStk7CAkTW40';
const COMMERCIALS_PLAYLIST_ID = 'PLU0QUvx1mDgE';
const COMMERCIALS_PER_BREAK = 4;

export default function App() {
    const playerRefs = useRef({ main: null, commercials: null });
    const playerWrapperRef = useRef(null);
    const loadPhaseRef = useRef('INIT_MAIN');
    const mainVideosRef = useRef([]);
    const commercialVideosRef = useRef([]);
    const recentCommercialsRef = useRef([]);
    const commercialsRemainingRef = useRef(0);
    const playerErrorsRef = useRef({ main: null, commercials: null });
    const playlistsLoadedRef = useRef({ main: false, commercials: false });
    const activePlayerRef = useRef(null);
    const soundEnabledRef = useRef(false);

    const [statusText, setStatusText] = useState('Loading playlists...');
    const [skipDisabled, setSkipDisabled] = useState(true);
    const [activePlayer, setActivePlayer] = useState(null);
    const [soundEnabled, setSoundEnabled] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const playNextVideoRef = useRef(null);

    const toggleAudio = () => {
        const enabled = !soundEnabledRef.current;
        soundEnabledRef.current = enabled;
        setSoundEnabled(enabled);

        const activePlayerInstance = playerRefs.current[activePlayerRef.current];
        if (enabled) {
            activePlayerInstance?.unMute();
        } else {
            activePlayerInstance?.mute();
        }
    };

    const toggleFullscreen = async () => {
        const wrapper = playerWrapperRef.current;
        if (!wrapper?.requestFullscreen) return;

        try {
            if (document.fullscreenElement === wrapper) {
                await document.exitFullscreen();
            } else {
                await wrapper.requestFullscreen();
            }
        } catch (error) {
            console.error('Could not toggle fullscreen:', error);
        }
    };

    useEffect(() => {
        const players = playerRefs.current;
        const timers = [];
        const handleFullscreenChange = () => {
            setIsFullscreen(document.fullscreenElement === playerWrapperRef.current);
        };
        document.addEventListener('fullscreenchange', handleFullscreenChange);

        const pickRandomCommercial = () => {
            const comms = commercialVideosRef.current;
            if (!comms || comms.length === 0) return null;
            if (comms.length <= COMMERCIALS_PER_BREAK) {
                return comms[Math.floor(Math.random() * comms.length)];
            }
            let candidate;
            do {
                candidate = comms[Math.floor(Math.random() * comms.length)];
            } while (recentCommercialsRef.current.includes(candidate));

            recentCommercialsRef.current.push(candidate);
            if (recentCommercialsRef.current.length >= COMMERCIALS_PER_BREAK) {
                recentCommercialsRef.current.shift();
            }
            return candidate;
        };

        const playNextVideo = () => {
            if (commercialsRemainingRef.current > 0) {
                const adId = pickRandomCommercial();
                if (adId) {
                    const currentAdNum =
                        COMMERCIALS_PER_BREAK - commercialsRemainingRef.current + 1;
                    setStatusText(`Commercial Break (${currentAdNum} of ${COMMERCIALS_PER_BREAK})`);
                    commercialsRemainingRef.current--;
                    playerRefs.current.main?.stopVideo();
                    playerRefs.current.main?.mute();
                    activePlayerRef.current = 'commercials';
                    setActivePlayer('commercials');
                    if (soundEnabledRef.current) {
                        playerRefs.current.commercials?.unMute();
                    } else {
                        playerRefs.current.commercials?.mute();
                    }
                    playerRefs.current.commercials?.loadVideoById(adId);
                    return;
                }
            }

            if (mainVideosRef.current.length > 0) {
                const mainId =
                    mainVideosRef.current[Math.floor(Math.random() * mainVideosRef.current.length)];
                setStatusText('Now Playing: Main Feature');
                commercialsRemainingRef.current = COMMERCIALS_PER_BREAK;
                playerRefs.current.commercials?.stopVideo();
                playerRefs.current.commercials?.mute();
                activePlayerRef.current = 'main';
                setActivePlayer('main');
                if (soundEnabledRef.current) {
                    playerRefs.current.main?.unMute();
                } else {
                    playerRefs.current.main?.mute();
                }
                playerRefs.current.main?.loadVideoById(mainId);
            }
        };

        playNextVideoRef.current = playNextVideo;

        const pollPlaylist = (role, player) => {
            let attempts = 0;
            const timer = window.setInterval(() => {
                attempts++;
                const playlist = player.getPlaylist();

                if (playlist?.length > 0) {
                    window.clearInterval(timer);
                    if (role === 'main') {
                        mainVideosRef.current = playlist;
                    } else {
                        commercialVideosRef.current = playlist;
                    }
                    playlistsLoadedRef.current[role] = true;
                    console.log(`${role} playlist loaded:`, playlist);

                    if (playlistsLoadedRef.current.main && playlistsLoadedRef.current.commercials) {
                        loadPhaseRef.current = 'PLAYING';
                        setSkipDisabled(false);
                        playNextVideo();
                    }
                } else if (attempts >= 20) {
                    window.clearInterval(timer);
                    const playlistId = role === 'main' ? MAIN_PLAYLIST_ID : COMMERCIALS_PLAYLIST_ID;
                    console.error(`Could not load ${role} playlist`, {
                        playlistId,
                        playerError: playerErrorsRef.current[role],
                        currentPlaylist: playlist ?? null
                    });
                    setStatusText(
                        `Could not load ${role} playlist. Check the playlist ID and availability.`
                    );
                }
            }, 250);
            timers.push(timer);
        };

        const createPlayer = (role, elementId, playlistId) => {
            return new window.YT.Player(elementId, {
                playerVars: {
                    autoplay: 0,
                    cc_load_policy: 0,
                    mute: 1,
                    rel: 0,
                    controls: 0,
                    modestbranding: 1
                },
                events: {
                    onReady: (event) => {
                        const player = event.target;
                        playerRefs.current[role] = player;
                        player.cuePlaylist({ listType: 'playlist', list: playlistId });
                        pollPlaylist(role, player);
                    },
                    onStateChange: (event) => {
                        if (
                            role === activePlayerRef.current &&
                            loadPhaseRef.current === 'PLAYING' &&
                            event.data === window.YT.PlayerState.ENDED
                        ) {
                            playNextVideo();
                        }
                    },
                    onError: (event) => {
                        playerErrorsRef.current[role] = event.data;
                        console.warn(`YouTube ${role} player error:`, event.data);
                        if (
                            role === activePlayerRef.current &&
                            loadPhaseRef.current === 'PLAYING'
                        ) {
                            playNextVideo();
                        }
                    }
                }
            });
        };

        const initializePlayers = () => {
            if (!window.YT?.Player) return;
            playerRefs.current.main = createPlayer('main', 'main-player', MAIN_PLAYLIST_ID);
            playerRefs.current.commercials = createPlayer(
                'commercials',
                'commercial-player',
                COMMERCIALS_PLAYLIST_ID
            );
        };

        const apiReady = () => initializePlayers();
        window.onYouTubeIframeAPIReady = apiReady;
        if (window.YT?.Player) {
            initializePlayers();
        } else {
            const tag = document.createElement('script');
            tag.src = 'https://www.youtube.com/iframe_api';
            document.head.appendChild(tag);
        }

        return () => {
            if (window.onYouTubeIframeAPIReady === apiReady) {
                window.onYouTubeIframeAPIReady = null;
            }
            timers.forEach((timer) => window.clearInterval(timer));
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
            players.main?.destroy();
            players.commercials?.destroy();
        };
    }, []);

    return (
        <div className="tv-container">
            <div
                className="player-wrapper"
                ref={playerWrapperRef}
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

            <div className="controls">
                <button
                    onClick={() => playNextVideoRef.current && playNextVideoRef.current()}
                    disabled={skipDisabled}
                >
                    Skip Current Video
                </button>
                <button
                    onClick={toggleAudio}
                    disabled={skipDisabled}
                >
                    {soundEnabled ? 'Mute Audio' : 'Enable Audio'}
                </button>
                <button
                    onClick={toggleFullscreen}
                    disabled={skipDisabled}
                >
                    {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                </button>
                <span id="status">{statusText}</span>
            </div>
        </div>
    );
}
