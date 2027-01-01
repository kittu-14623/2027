# Mela Nights

A mobile-friendly 3D romantic game set in an open-air Indian mela and park, built with React, Vite, Three.js, and React Three Fiber. Dev and Priya can explore a lantern-lit garden with a Ferris wheel, food stalls, a tree swing, a rose proposal arch, and a music stage.

## Run locally

```sh
npm install
npm run dev
```

## Play

- Move Dev with the on-screen joystick or WASD / arrow keys; Priya follows.
- Drag the scene to orbit the camera. Walk to the swing, proposal garden, or mela stage to reveal its action.
- The swing starts a gentle sitting animation. Proposing triggers Priya's "Yes!", floating hearts, a walk together, and a hug.
- Play the featured YouTube song at the stage, or choose an audio file from your device. Uploaded songs use Web Audio positional sound and get quieter as Dev walks away from the stage.
- Use the camera button to download a PNG of the 3D scene. Settings adjust music volume, graphics quality, lighting, and reset Dev's position.
- On-screen controls are designed for touch; the game also supports desktop keyboard input.

The park environment is built from procedural Three.js geometry. The featured YouTube video requires an internet connection; audio files selected from your device stay in the browser and are not uploaded.

## GitHub Pages

This repository's Pages site serves the `main` branch root. Run `npm run build` before pushing changes to update the published `index.html` and bundled `assets/` files in the repository root.
