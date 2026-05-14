const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Serve static assets from 'dist'. 
// express.static automatically serves index.html for the '/' route.
app.use(express.static(path.join(__dirname, 'dist')));

// 2. Clean route for the birthday page (maps /birthday to page.html)

// Clean route for the birthday page
app.get('/birthday', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'page.html'));
});

// 3. Fallback: redirect all other requests to the intro page
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Local link: http://localhost:${PORT}`);
});