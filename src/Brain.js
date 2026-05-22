import { clearFallbackTimer, getFallbackDelayMs, scheduleFallbackTimer } from './nerve.js';

export const wireBirthdayIntro = ({
    introVideo,
    introBackdropVideo,
    startButton,
    forceRedirectButton,
    redirectUrl = './page.html',
} = {}) => {
    if (!introVideo || !startButton) {
        return;
    }

    const redirectToPage = () => {
        clearFallbackTimer(fallbackTimer);
        fallbackTimer = null;
        window.location.href = redirectUrl;
    };

    const syncBackdrop = () => {
        if (!introBackdropVideo) return;
        introBackdropVideo.currentTime = introVideo.currentTime;
    };

    let fallbackTimer = null;
    let isAttemptingPlay = false;

    const showFallbackButton = () => {
        clearFallbackTimer(fallbackTimer);
        fallbackTimer = null;
        if (forceRedirectButton) {
            forceRedirectButton.hidden = false;
        }
    };

    const scheduleFallback = () => {
        clearFallbackTimer(fallbackTimer);
        fallbackTimer = null;
        // Use a fixed 50s fallback so the button appears predictably even if
        // the media duration or ended event is unreliable.
        fallbackTimer = scheduleFallbackTimer(showFallbackButton, getFallbackDelayMs());
    };

    const startPlaybackWithSound = async () => {
        if (isAttemptingPlay) return;

        const unmuteWhilePlaying = !introVideo.paused && introVideo.muted;
        if (!unmuteWhilePlaying && !introVideo.paused) return;

        isAttemptingPlay = true;

        try {
            introVideo.muted = false;

            // Attempt playback (or resume with sound after muted autoplay)
            await introVideo.play();
            if (introBackdropVideo) {
                introBackdropVideo.muted = true;
                syncBackdrop();
                await introBackdropVideo.play().catch(() => {});
            }

            // Only hide the button once we are sure playback started with sound
            if (!introVideo.muted) {
                startButton.hidden = true;
            }
        } catch (err) {
            console.warn("Autoplay blocked or failed:", err);
            startButton.hidden = false;

            // Muted autoplay is allowed in most browsers — keep the moment moving
            // until they tap Start for sound (same button as before).
            try {
                introVideo.muted = true;
                await introVideo.play();
                if (introBackdropVideo) {
                    introBackdropVideo.muted = true;
                    syncBackdrop();
                    await introBackdropVideo.play().catch(() => {});
                }
            } catch {
                // Still blocked or not ready; Start / force-redirect remain available
            }
        } finally {
            isAttemptingPlay = false;
        }
    };

    startButton.addEventListener('click', startPlaybackWithSound);
    if (forceRedirectButton) {
        forceRedirectButton.addEventListener('click', redirectToPage);
    }

    introVideo.addEventListener('ended', redirectToPage, { once: true });
    introVideo.addEventListener('seeked', syncBackdrop);

    // If the video actually starts playing with sound, hide Start and stop the failsafe.
    // When muted autoplay is active, keep Start visible so one tap still unmutes.
    introVideo.addEventListener('playing', () => {
        clearFallbackTimer(fallbackTimer);
        fallbackTimer = null;
        if (!introVideo.muted && !introVideo.paused) {
            startButton.hidden = true;
        }
    });
    
    introVideo.addEventListener('error', showFallbackButton);
    // Do not use `stalled`: buffering pauses can fire it without a real failure.
    introVideo.addEventListener('abort', showFallbackButton);

    // Failsafe: arm immediately so slow / missing metadata still surfaces "Continue".
    // If metadata arrives while we are still waiting to play, reset the window from then.
    scheduleFallback();
    if (introVideo.readyState < 1) {
        introVideo.addEventListener(
            'loadedmetadata',
            () => {
                if (introVideo.paused) {
                    scheduleFallback();
                }
            },
            { once: true },
        );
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
    if (!revealElements.length) {
        return;
    }
    const toObserve = [];
    revealElements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const alreadyVisible = rect.top < window.innerHeight && rect.bottom > 0;
        if (alreadyVisible) {
            el.classList.add(revealClass);
        } else {
            toObserve.push(el);
        }
    });

    if (!toObserve.length) {
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add(revealClass);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold });

    toObserve.forEach((el) => {
        observer.observe(el);
    });
};
/**
 * Wires gallery videos to autoplay looped and muted.
 * Videos will attempt autoplay on page load and persist through gestures.
 */
export const wireGalleryVideos = (selector = '[data-cute-video], [data-charming-video]') => {
    const videos = document.querySelectorAll(selector);
    if (!videos.length) return;

    videos.forEach((video) => {
        video.muted = true;
        video.loop = true;
        video.playsinline = true;

        // Attempt autoplay (usually fails, but necessary for some browsers)
        video.play().catch(() => {
            // Autoplay blocked; will retry on first interaction
        });
    });

    // On user interaction, ensure all videos are playing
    const interactionEvents = ['click', 'pointerdown', 'touchstart', 'keydown'];
    const attemptPlayAll = () => {
        videos.forEach((video) => {
            if (video.paused) {
                video.play().catch(() => {});
            }
        });
    };

    interactionEvents.forEach((e) =>
        document.addEventListener(e, attemptPlayAll, { passive: true })
    );
};
/**
 * Handles background music playback with a listener-based fallback for autoplay blocks.
 */
export const wireBackgroundMusic = (selector = '#bg-music') => {
    const music = document.querySelector(selector);
    if (!music) return;

    music.volume = 1;
    if ('playsInline' in music) {
        music.playsInline = true;
    }

    // Pointer/keyboard activation unlocks audio; omit `scroll` to avoid firing
    // play() on every scroll frame while waiting for a gesture.
    const interactionEvents = ['click', 'pointerdown', 'touchstart', 'keydown', 'mousedown'];
    const passiveListenerOpts = { passive: true };

    let playPending = false;

    const onVisible = () => {
        if (document.visibilityState === 'visible') attemptPlay();
    };

    const onPageShow = (event) => {
        if (event.persisted) attemptPlay();
    };

    const attemptPlay = () => {
        if (!music.paused) return;
        if (playPending) return;

        playPending = true;
        music.play()
            .then(() => {
                interactionEvents.forEach((e) =>
                    document.removeEventListener(e, attemptPlay, passiveListenerOpts)
                );
            })
            .catch(() => {
                // Still blocked; allow another attempt after this tick
            })
            .finally(() => {
                playPending = false;
            });
    };

    // Initial attempt (usually fails on load, but worth a try)
    attemptPlay();

    // Setup interaction listeners
    interactionEvents.forEach((e) =>
        document.addEventListener(e, attemptPlay, passiveListenerOpts)
    );

    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pageshow', onPageShow);
};
