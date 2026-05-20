const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Serve static assets from 'dist'. 
// express.static automatically serves index.html for the '/' route.
app.use(express.static(path.join(__dirname, 'dist')));

// 2. Clean routes for the bridge and birthday page

app.get('/intro-text', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'intro-text.html'));
});

// Clean route for the birthday page
app.get('/page', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'page.html'));
});

// 3. Fallback: redirect all other requests to the intro page
app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Local link: http://localhost:${PORT}`);
});
