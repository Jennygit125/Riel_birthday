import './css/style.css';
import { wireBirthdayIntro, wireScrollReveals } from './Brain.js';
import { primeIntroVideo } from './nerve.js';

const introVideo = document.querySelector('[data-intro-video]');
const introBackdropVideo = document.querySelector('[data-intro-video-backdrop]');
const startButton = document.querySelector('[data-start-video]');
const forceRedirectButton = document.querySelector('[data-force-redirect]');

const introRedirectUrl =
    typeof window !== 'undefined' && window.location.protocol === 'file:'
        ? new URL('intro-text.html', window.location.href).href
        : '/intro-text';

// Flesh is flesh: it primes the video, then hands the interaction basically things you see
// logic to Brain so the page thinks .
primeIntroVideo(introVideo);
primeIntroVideo(introBackdropVideo);
wireBirthdayIntro({
    introVideo,
    introBackdropVideo,
    startButton,
    forceRedirectButton,
    redirectUrl: introRedirectUrl,
});

// Wire scroll reveals for any intro animations (optional)
wireScrollReveals();
