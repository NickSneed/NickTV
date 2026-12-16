import { useEffect, useRef, useState } from 'react';
import {
    COMMERCIALS_PER_BREAK,
    COMMERCIALS_PLAYLIST_ID,
    MAIN_PLAYLIST_ID,
    MAIN_REPEAT_LIMIT
} from '../config/playlists';
import { createRandomVideoPicker } from '../utils/videoSelection';

export default function useYouTubePlayers() {
    // --- State ---
    // Tracks UI-related state that triggers component re-renders
    const [statusText, setStatusText] = useState('Loading playlists...');
    const [skipDisabled, setSkipDisabled] = useState(true);
    const [activePlayer, setActivePlayer] = useState('main');
    const [soundEnabled, setSoundEnabled] = useState(false);
    const [ccEnabled, setCcEnabled] = useState(false);

    // --- Refs ---
    // Stores persistent values (players, queues, flags) that don't trigger re-renders
    const playerRefs = useRef({ main: null, commercials: null });
    const loadPhaseRef = useRef('INIT_MAIN');
    const mainVideosRef = useRef([]);
    const commercialVideosRef = useRef([]);
    const recentCommercialsRef = useRef([]);
    const recentMainVideosRef = useRef([]);
    const commercialsRemainingRef = useRef(0);
    const playerErrorsRef = useRef({ main: null, commercials: null });
    const playlistsLoadedRef = useRef({ main: false, commercials: false });
    const activePlayerRef = useRef(null);
    const soundEnabledRef = useRef(false);
    const ccEnabledRef = useRef(false);
    const playNextVideoRef = useRef(null);

    // --- Player Utilities ---
    // Helper functions to manage CC state, audio, and player interactions

    /**
     * Applies the current closed captions state to a specific player instance.
     * @param {Object} playerInstance - The YouTube player object.
     */
    const applyCCState = (playerInstance) => {
        if (!playerInstance) return;
        if (ccEnabledRef.current) {
            playerInstance.loadModule('captions');
            playerInstance.setOption('captions', 'track', { languageCode: 'en' });
        } else {
            playerInstance.unloadModule('captions');
        }
    };

    /**
     * Toggles the audio state (muted/unmuted) for the active player.
     */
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

    /**
     * Toggles the closed captions state and updates the active player.
     */
    const toggleCC = () => {
        ccEnabledRef.current = !ccEnabledRef.current;
        setCcEnabled(ccEnabledRef.current);

        const activePlayerInstance = playerRefs.current[activePlayerRef.current];
        if (activePlayerInstance) {
            applyCCState(activePlayerInstance);
        }
    };

    // --- Effects & Logic ---
    // Manages the YouTube Iframe API lifecycle, playlist initialization, and playback scheduling
    useEffect(() => {
        const players = playerRefs.current;
        const timers = [];
        const pickRandomCommercial = createRandomVideoPicker(
            commercialVideosRef,
            recentCommercialsRef,
            COMMERCIALS_PER_BREAK
        );
        const pickRandomMain = createRandomVideoPicker(
            mainVideosRef,
            recentMainVideosRef,
            MAIN_REPEAT_LIMIT
        );

        /**
         * Switches the active player and loads the specified video.
         * @param {string} toRole - The role of the player to switch to ('main' or 'commercials').
         * @param {string} videoId - The YouTube video ID to load.
         */
        const switchPlayer = (toRole, videoId) => {
            const fromRole = toRole === 'main' ? 'commercials' : 'main';
            playerRefs.current[fromRole]?.stopVideo();
            playerRefs.current[fromRole]?.mute();

            activePlayerRef.current = toRole;
            setActivePlayer(toRole);

            const activePlayerInstance = playerRefs.current[toRole];
            activePlayerInstance?.[soundEnabledRef.current ? 'unMute' : 'mute']();
            applyCCState(activePlayerInstance);
            activePlayerInstance?.loadVideoById(videoId);
        };

        /**
         * Determines the next video to play, choosing between ads and main content.
         */
        const playNextVideo = () => {
            if (commercialsRemainingRef.current > 0) {
                const adId = pickRandomCommercial();
                if (adId) {
                    const commercialNumber =
                        COMMERCIALS_PER_BREAK - commercialsRemainingRef.current + 1;
                    setStatusText(
                        `Commercial Break (${commercialNumber} of ${COMMERCIALS_PER_BREAK})`
                    );
                    commercialsRemainingRef.current--;
                    switchPlayer('commercials', adId);
                    return;
                }
            }

            if (mainVideosRef.current.length > 0) {
                const mainId = pickRandomMain();
                if (mainId) {
                    setStatusText('Now Playing: Main Feature');
                    commercialsRemainingRef.current = COMMERCIALS_PER_BREAK;
                    switchPlayer('main', mainId);
                }
            }
        };

        playNextVideoRef.current = playNextVideo;

        /**
         * Polls the YouTube player to confirm the playlist has loaded.
         * @param {string} role - The role of the player ('main' or 'commercials').
         * @param {Object} player - The YouTube player object.
         */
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

                    if (playlistsLoadedRef.current.main && playlistsLoadedRef.current.commercials) {
                        loadPhaseRef.current = 'PLAYING';
                        setSkipDisabled(false);
                        playNextVideo();
                    }
                } else if (attempts >= 20) {
                    window.clearInterval(timer);
                    setStatusText(
                        `Could not load ${role} playlist. Check the playlist ID and availability.`
                    );
                }
            }, 250);
            timers.push(timer);
        };

        /**
         * Creates and initializes a new YouTube player instance.
         * @param {string} role - The role of the player ('main' or 'commercials').
         * @param {string} elementId - The ID of the DOM element to host the player.
         * @param {string} playlistId - The YouTube playlist ID.
         * @returns {Object} The initialized YouTube player.
         */
        const createPlayer = (role, elementId, playlistId) => {
            return new window.YT.Player(elementId, {
                playerVars: {
                    autoplay: 0,
                    cc_load_policy: 0,
                    playsinline: 1,
                    mute: 1,
                    rel: 0,
                    controls: 0,
                    modestbranding: 1,
                    fs: 0
                },
                events: {
                    onReady: (event) => {
                        const player = event.target;
                        playerRefs.current[role] = player;
                        player.cuePlaylist({ listType: 'playlist', list: playlistId });
                        pollPlaylist(role, player);
                    },
                    onStateChange: (event) => {
                        if (role === activePlayerRef.current) {
                            applyCCState(event.target);
                            if (
                                loadPhaseRef.current === 'PLAYING' &&
                                event.data === window.YT.PlayerState.ENDED
                            ) {
                                playNextVideo();
                            }
                        }
                    },
                    onError: (event) => {
                        playerErrorsRef.current[role] = event.data;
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
            players.main?.destroy();
            players.commercials?.destroy();
        };
    }, []);

    return {
        activePlayer,
        skipDisabled,
        soundEnabled,
        statusText,
        ccEnabled,
        skipCurrentVideo: () => playNextVideoRef.current?.(),
        toggleAudio,
        toggleCC
    };
}
