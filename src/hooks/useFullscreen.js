import { useEffect, useRef, useState } from 'react';

/**
 * Custom hook to manage fullscreen state, including mouse-idle cursor hiding
 * and specific fallbacks for iOS devices.
 */
export default function useFullscreen() {
    const wrapperRef = useRef(null);
    const [isFullscreen, setIsFullscreen] = useState(false);

    // Check for iOS platform to apply workarounds
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

    // Sync isFullscreen state with actual document events
    useEffect(() => {
        const handleFullscreenChange = () => {
            if (isIOS) return; // iOS doesn't trigger standard fullscreenchange events
            setIsFullscreen(
                document.fullscreenElement === wrapperRef.current ||
                    document.webkitFullscreenElement === wrapperRef.current
            );
        };

        document.addEventListener('fullscreenchange', handleFullscreenChange);
        document.addEventListener('webkitfullscreenchange', handleFullscreenChange);

        return () => {
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
            document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
        };
    }, [isIOS]);

    // Handle idle-mouse cursor hiding logic
    useEffect(() => {
        let timeoutId;
        const wrapper = wrapperRef.current;
        if (!wrapper || !isFullscreen) return;

        // Apply class to hide cursor
        const hideCursor = () => {
            wrapper.classList.add('cursor-hidden');
        };

        // Start 1s inactivity timer when entering fullscreen
        timeoutId = setTimeout(hideCursor, 1000);

        const handleMouseMove = () => {
            wrapper.classList.remove('cursor-hidden'); // Show cursor on move
            clearTimeout(timeoutId); // Reset the timer
            timeoutId = setTimeout(hideCursor, 1000);
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            clearTimeout(timeoutId);
            wrapper.classList.remove('cursor-hidden'); // Ensure cursor is visible on exit
        };
    }, [isFullscreen]);

    /**
     * Toggles fullscreen mode, using browser APIs or custom iOS CSS classes.
     */
    const toggleFullscreen = async () => {
        const wrapper = wrapperRef.current;
        if (!wrapper) return;

        // iOS Fallback: Uses CSS 'ios-fullscreen' class for a faux-fullscreen experience
        if (isIOS) {
            const nextState = !isFullscreen;
            setIsFullscreen(nextState);

            if (nextState) {
                wrapper.classList.add('ios-fullscreen');
            } else {
                wrapper.classList.remove('ios-fullscreen');
            }
            return;
        }

        // Standard / WebKit fullscreen implementation for desktops and Android
        try {
            const currentFullscreenEl =
                document.fullscreenElement || document.webkitFullscreenElement;

            if (!currentFullscreenEl) {
                // Request fullscreen if not currently active
                if (wrapper.requestFullscreen) {
                    await wrapper.requestFullscreen();
                } else if (wrapper.webkitRequestFullscreen) {
                    wrapper.webkitRequestFullscreen();
                }
            } else {
                // Exit fullscreen if already active
                if (document.exitFullscreen) {
                    await document.exitFullscreen();
                } else if (document.webkitExitFullscreen) {
                    document.webkitExitFullscreen();
                }
            }
        } catch (error) {
            console.error('Could not toggle fullscreen:', error);
        }
    };

    return { isFullscreen, toggleFullscreen, wrapperRef };
}
