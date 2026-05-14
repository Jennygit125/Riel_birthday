import { clearFallbackTimer, getFallbackDelayMs, scheduleFallbackTimer } from './nerve.js';

export const wireBirthdayIntro = ({
    introVideo,
    startButton,
    forceRedirectButton,
    redirectUrl = './page.html',
} = {}) => {
    if (!introVideo || !startButton) {
        return;
    }

    const redirectToPage = () => {
        window.location.href = redirectUrl;
    };

    let fallbackTimer = null;
    let playbackStarted = false;

    const showFallbackButton = () => {
        if (forceRedirectButton) {
            forceRedirectButton.hidden = false;
        }
    };

    const scheduleFallback = () => {
        clearFallbackTimer(fallbackTimer);
        // Use a fixed 50s fallback so the button appears predictably even if
        // the media duration or ended event is unreliable.
        fallbackTimer = scheduleFallbackTimer(showFallbackButton, getFallbackDelayMs());
    };

    const startPlaybackWithSound = async () => {
        try {
            // Check if already playing to avoid redundant attempts
            if (!introVideo.paused) return;

            introVideo.muted = false;
            playbackStarted = true;

            // Attempt playback
            await introVideo.play();

            // Only hide the button once we are sure playback started
            startButton.hidden = true;
            // If we are playing, we can clear the watchdog for a moment, 
            // or let it stay as a safety net if it stalls later.
        } catch (err) {
            console.warn("Autoplay blocked or failed:", err);
            playbackStarted = false;
            startButton.hidden = false;
        }
    };

    introVideo.addEventListener('ended', redirectToPage, { once: true });

    // If the video actually starts playing, we can hide the start button 
    // and stop the emergency fallback timer.
    introVideo.addEventListener('playing', () => {
        startButton.hidden = true;
        clearFallbackTimer(fallbackTimer);
    });
    
    introVideo.addEventListener('error', showFallbackButton);
    introVideo.addEventListener('stalled', showFallbackButton);
    introVideo.addEventListener('abort', showFallbackButton);

    // Ensure timing failsafe starts even if metadata is already loaded
    if (introVideo.readyState >= 1) {
        scheduleFallback();
    } else {
        introVideo.addEventListener('loadedmetadata', scheduleFallback);
    }

    // Automatic start attempt
    startPlaybackWithSound();
};


/**
 * Encapsulates the intersection observer logic for scroll reveals.
 * Exported to be called by page-specific Flesh files.
 */
export const wireScrollReveals = ({
    selector = '.reveal-up',
    revealClass = 'revealed',
    threshold = 0.10,
} = {}) => {
    const revealElements = document.querySelectorAll(selector);
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add(revealClass);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold });

    revealElements.forEach((el) => {
        observer.observe(el);
        // Failsafe: if element is already in view (top of page), reveal it immediately
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
            el.classList.add(revealClass);
        }
    });
};

/**
 * Handles background music playback with a listener-based fallback for autoplay blocks.
 */
export const wireBackgroundMusic = (selector = '#bg-music') => {
    const music = document.querySelector(selector);
    if (!music) return;

    // mousedown and keydown are stronger user activation signals than scroll
    const interactionEvents = ['click', 'touchstart', 'scroll', 'keydown', 'mousedown'];

    const attemptPlay = () => {
        if (!music.paused) return;

        music.play()
            .then(() => {
                console.log('Audio context unlocked and playing.');
                // Clean up all listeners once successful
                interactionEvents.forEach(e => 
                    document.removeEventListener(e, attemptPlay)
                );
            })
            .catch(() => {
                // Playback failed (likely still blocked); keep listeners active
            });
    };

    // Initial attempt (usually fails on load, but worth a try)
    attemptPlay();

    // Setup interaction listeners
    interactionEvents.forEach(e => 
        document.addEventListener(e, attemptPlay, { passive: true })
    );

    // Fallback for when the user switches back to this tab
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') attemptPlay();
    });
};
