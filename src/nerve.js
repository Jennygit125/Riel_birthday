const FALLBACK_DELAY_MS = 49000;

export const primeIntroVideo = (video) => {
    if (!video) {
        return;
    }

    // Metadata only: avoids pulling the whole file up front; playback still
    // streams when autoplay runs (keeps bandwidth for fonts/CSS on first paint).
    video.preload = 'metadata';
};

export const getFallbackDelayMs = () => FALLBACK_DELAY_MS;

export const scheduleFallbackTimer = (callback, delayMs) => window.setTimeout(callback, delayMs);

export const clearFallbackTimer = (timerId) => {
    if (timerId != null) {
        window.clearTimeout(timerId);
    }
};
