import { useEffect, useRef, useState } from 'react';

export default function useFullscreen() {
    const wrapperRef = useRef(null);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

    useEffect(() => {
        const handleFullscreenChange = () => {
            if (isIOS) return; // iOS uses custom state tracking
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

    useEffect(() => {
        let timeoutId;
        const wrapper = wrapperRef.current;
        if (!wrapper || !isFullscreen) return;

        // Function to hide cursor
        const hideCursor = () => {
            wrapper.classList.add('cursor-hidden');
        };

        // Start timer immediately upon entering fullscreen
        timeoutId = setTimeout(hideCursor, 1000);

        const handleMouseMove = () => {
            wrapper.classList.remove('cursor-hidden');
            clearTimeout(timeoutId);
            timeoutId = setTimeout(hideCursor, 1000);
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            clearTimeout(timeoutId);
            wrapper.classList.remove('cursor-hidden');
        };
    }, [isFullscreen]);

    const toggleFullscreen = async () => {
        const wrapper = wrapperRef.current;
        if (!wrapper) return;

        // Handle iOS fallback (CSS-based pseudo-fullscreen)
        if (isIOS) {
            const nextState = !isFullscreen;
            setIsFullscreen(nextState);

            // Optional: Toggle a class on the wrapper or document body if needed
            if (nextState) {
                wrapper.classList.add('ios-fullscreen');
            } else {
                wrapper.classList.remove('ios-fullscreen');
            }
            return;
        }

        // Standard / WebKit fullscreen for other platforms
        try {
            const currentFullscreenEl =
                document.fullscreenElement || document.webkitFullscreenElement;

            if (!currentFullscreenEl) {
                if (wrapper.requestFullscreen) {
                    await wrapper.requestFullscreen();
                } else if (wrapper.webkitRequestFullscreen) {
                    wrapper.webkitRequestFullscreen();
                }
            } else {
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
