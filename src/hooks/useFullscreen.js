import { useEffect, useRef, useState } from 'react';

export default function useFullscreen() {
    const wrapperRef = useRef(null);
    const [isFullscreen, setIsFullscreen] = useState(false);

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(document.fullscreenElement === wrapperRef.current);
        };

        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => {
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
        };
    }, []);

    const toggleFullscreen = async () => {
        const wrapper = wrapperRef.current;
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

    return { isFullscreen, toggleFullscreen, wrapperRef };
}
