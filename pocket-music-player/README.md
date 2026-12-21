# Pocket Music

A free, mobile-first local audio player. It plays files selected from the user's device; it does not upload, stream, or bundle copyrighted music.

## Run it
Open `index.html` in a modern browser, or serve this folder from any static web host. On Android, open the site in Chrome and tap **Add music** to select audio files from the phone.

## Features
- Multiple local audio files in one session
- Play/pause, previous/next, seek, and volume
- Shuffle, repeat-all, and repeat-one
- Searchable playlist and remove-track controls
- Responsive dark interface

## Privacy and limitations
Audio files are read locally by the browser using object URLs. They are not uploaded to a server. The selected file list is session-only and must be added again after the page is closed or refreshed. Background playback and lock-screen media controls depend on browser and device support. The app does not include a streaming catalogue or music downloads.

## Supported formats
Playback depends on browser codec support. Common formats include MP3, M4A/AAC, WAV, OGG and Opus; FLAC support varies by browser.

## Hosting
This is a static site and can be hosted using GitHub Pages or another static web host.