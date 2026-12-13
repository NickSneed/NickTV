import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

// Fix for rotating on ios in PWA
window.addEventListener('orientationchange', () => {
    window.scrollTo(0, 0);
    // Sometimes a short timeout is needed for iOS layout to catch up
    setTimeout(() => {
        window.scrollTo(0, 0);
    }, 100);
});

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <App />
    </StrictMode>
);
