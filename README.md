# Airink

Use Node 22.12+ and run `npm ci` followed by `npm run dev`. Open the local address shown by Vite. For deployment, run `npm run build` and serve the contents of `dist/` at the root of an HTTPS site. Camera access requires HTTPS or localhost and browser permission.

Start the camera, show one hand, and move your index fingertip to aim. Pinch the thumb and index finger together to draw, then separate them to move. A mouse, stylus or touch also works. Save PNG exports the strokes on white.

Write mode reads the entire canvas. Clear it first, print one uppercase English letter or a short word with gaps between letters, then select Recognize. Tesseract is designed for print and can misread freehand strokes. The result is a guess. Switching modes preserves your drawing. Reloading clears it.

Video and recognition run in the browser. The build copies MediaPipe Tasks Vision, the hand model distributed by ptmaker-vision-models, Tesseract.js worker and WASM, and English data from npm packages into public/. No cloud inference or API keys are needed.
