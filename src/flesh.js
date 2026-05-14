import './css/style.css';
import { wireBirthdayIntro, wireScrollReveals } from './Brain.js';
import { primeIntroVideo } from './nerve.js';

const introVideo = document.querySelector('[data-intro-video]');
const startButton = document.querySelector('[data-start-video]');
const forceRedirectButton = document.querySelector('[data-force-redirect]');

const introRedirectUrl =
    typeof window !== 'undefined' && window.location.protocol === 'file:'
        ? new URL('page.html', window.location.href).href
        : '/birthday';

// Flesh is flesh: it primes the video, then hands the interaction basically things you see
// logic to Brain so the page thinks .
primeIntroVideo(introVideo);
wireBirthdayIntro({
    introVideo,
    startButton,
    forceRedirectButton,
    redirectUrl: introRedirectUrl,
});

// Wire scroll reveals for any intro animations (optional)
wireScrollReveals();
