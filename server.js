const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

const distPath = path.join(__dirname, 'dist');

// Check if the 'dist' directory exists before starting the server
if (!fs.existsSync(distPath)) {
    console.error(`Error: 'dist' folder not found at ${distPath}`);
    console.error('Please run "npm run build" to generate the build folder before starting the server.');
    process.exit(1);
}

// 1. Serve static assets from 'dist'.
// express.static automatically serves index.html for the '/' route.
app.use(express.static(distPath));

// 2. Clean routes for the bridge and birthday page

app.get('/intro-text', (req, res) => {
    res.sendFile(path.join(distPath, 'intro-text.html'));
});

// Clean route for the birthday page
app.get('/page', (req, res) => {
    res.sendFile(path.join(distPath, 'page.html'));
});

// 3. Fallback: redirect all other requests to the intro page
app.use((req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Local link: http://localhost:${PORT}`);
});
