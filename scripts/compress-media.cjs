/**
 * Optimizes bundled media for the web.
 *
 * Video: stream-copy + faststart (this project's MP4 is already efficient H.264;
 * re-encoding with x264 was larger than the source).
 * Audio: re-encode MP3 audio only (strip embedded cover art), 160 kb/s.
 *
 * Backs up replaced files as *.bak (gitignored). Requires: npm install
 * Run: npm run compress:media
 */

const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ffmpeg = require('ffmpeg-static');
if (!ffmpeg || !fs.existsSync(ffmpeg)) {
    console.error('ffmpeg binary missing. Run: npm install');
    process.exit(1);
}

const root = path.join(__dirname, '..');
const src = path.join(root, 'src');

function mb(bytes) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;
}

function runFfmpeg(args) {
    const res = spawnSync(ffmpeg, args, { stdio: 'inherit' });
    if (res.error) throw res.error;
    if (res.status !== 0) {
        throw new Error(`ffmpeg exited with code ${res.status}`);
    }
}

function replaceWithBackup(finalPath, tmpPath) {
    const bak = `${finalPath}.bak`;
    if (fs.existsSync(bak)) fs.unlinkSync(bak);
    fs.renameSync(finalPath, bak);
    fs.renameSync(tmpPath, finalPath);
    console.log(`  Backup: ${path.basename(bak)}`);
}

function processVideo() {
    const input = path.join(src, 'Happy_birthday.mp4');
    const tmp = path.join(src, 'Happy_birthday.tmp.mp4');
    if (!fs.existsSync(input)) {
        console.warn('Skip video: Happy_birthday.mp4 not found');
        return;
    }
    const before = fs.statSync(input).size;
    console.log(`\nVideo  (before): ${mb(before)}`);

    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);

    // Remux only: keep the original H.264/AAC bit-for-bit; +faststart moves the moov
    // atom for quicker start. Re-encoding this file with x264 was *larger* than the source.
    runFfmpeg(['-y', '-i', input, '-c', 'copy', '-movflags', '+faststart', tmp]);

    const after = fs.statSync(tmp).size;
    // Remux + faststart adds a tiny bit of container overhead; accept if within ~2%.
    if (after > before * 1.02) {
        console.warn(
            `Video remux much larger (${mb(after)} vs ${mb(before)}); keeping original.`,
        );
        fs.unlinkSync(tmp);
        return;
    }
    const saved = Math.max(0, Math.round((1 - after / before) * 100));
    console.log(`Video  (after):  ${mb(after)}  (${saved}% smaller, moov at start)`);
    replaceWithBackup(input, tmp);
}

function processAudio() {
    const input = path.join(src, 'music', 'bg-music.mp3');
    const tmp = path.join(src, 'music', 'bg-music.tmp.mp3');
    if (!fs.existsSync(input)) {
        console.warn('Skip audio: music/bg-music.mp3 not found');
        return;
    }
    const before = fs.statSync(input).size;
    console.log(`\nAudio  (before): ${mb(before)}`);

    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);

    runFfmpeg([
        '-y',
        '-i',
        input,
        '-map',
        '0:a',
        '-vn',
        '-c:a',
        'libmp3lame',
        '-b:a',
        '160k',
        tmp,
    ]);

    const after = fs.statSync(tmp).size;
    if (after >= before) {
        console.log(`Audio  (skip):  output not smaller than ${mb(before)}`);
        fs.unlinkSync(tmp);
        return;
    }
    const saved = Math.max(0, Math.round((1 - after / before) * 100));
    console.log(`Audio  (after):  ${mb(after)}  (~${saved}% smaller)`);
    replaceWithBackup(input, tmp);
}

function processGalleryVideo(filename) {
    const input = path.join(src, 'visuals', filename);
    const ext = path.extname(filename);
    const basename = path.basename(filename, ext);
    const tmp = path.join(src, 'visuals', `${basename}.tmp${ext}`);
    
    if (!fs.existsSync(input)) {
        console.warn(`Skip video: visuals/${filename} not found`);
        return;
    }
    
    const before = fs.statSync(input).size;
    console.log(`\n${filename} (before): ${mb(before)}`);

    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);

    // Same as main video: remux only + faststart for quicker playback start
    runFfmpeg(['-y', '-i', input, '-c', 'copy', '-movflags', '+faststart', tmp]);

    const after = fs.statSync(tmp).size;
    if (after > before * 1.02) {
        console.warn(
            `${filename} remux much larger (${mb(after)} vs ${mb(before)}); keeping original.`,
        );
        fs.unlinkSync(tmp);
        return;
    }
    const saved = Math.max(0, Math.round((1 - after / before) * 100));
    console.log(`${filename} (after):  ${mb(after)}  (${saved}% smaller, moov at start)`);
    replaceWithBackup(input, tmp);
}

try {
    console.log('Using ffmpeg:', ffmpeg);
    processVideo();
    processAudio();
    processGalleryVideo('cute.mp4');
    processGalleryVideo('transis.mp4');
    console.log('\nDone. Originals saved as *.bak (delete when happy). Re-run npm run build.');
} catch (e) {
    console.error(e.message || e);
    process.exit(1);
}
