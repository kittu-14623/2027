# Our Little World

A cozy, mobile-first 3D memory room built with React, Vite, Three.js, and React Three Fiber.

## Run locally

```sh
npm install
npm run dev
```

## Explore

- Move with the on-screen joystick or WASD / arrow keys; the companion follows and avoids room furniture.
- Use Meet, Gallery, and Music to jump around the room.
- Hug and Photo trigger character animations, heart feedback, and a saved canvas snapshot.
- Add your own images, captions, and audio files. Photos are stored in this browser's local storage.
- On desktop, the scene is framed like a phone; on mobile, it fills the screen.

The starter gallery artwork and background music are generated locally, so the experience works without external image or audio services. Uploaded media stays in your browser and is not sent to a server.

## GitHub Pages

This repository's Pages site serves the `main` branch root. Run `npm run build` before pushing changes to update the published `index.html` and bundled `assets/` files in the repository root.
