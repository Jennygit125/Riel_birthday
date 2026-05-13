import './css/style.css';
import { wireScrollReveals, wireBackgroundMusic } from './Brain.js';

// Page Flesh: Boots the logic for the second page (page.html)
// This mirrors the pattern in flesh.js for consistency.
wireScrollReveals({
    selector: '.reveal-up',
    threshold: 0.15, // Slightly higher threshold for better feel on the main page
});

// Start the background music
wireBackgroundMusic('#bg-music');

console.log('Flesh booted the birthday page, and Brain is handling the scroll reveal animations.');