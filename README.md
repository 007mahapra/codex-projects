# Airink

Draw with a webcam, mouse, stylus or touchscreen. Airink can also try to read an uppercase English letter or short word. Video and handwriting processing stay in your browser. No API key or backend is required.

## Run on your computer

Install [Node.js LTS](https://nodejs.org/) (22.12 or newer) and [Git](https://git-scm.com/downloads). Open PowerShell on Windows or Terminal on macOS or Linux. Run these commands one line at a time.

```sh
git clone https://github.com/007mahapra/codex-projects.git
cd codex-projects
npm ci
npm run dev
```

If you already have the source, open a terminal in the folder containing `package.json` and start with `npm ci`. The first install needs internet access. If you downloaded a ZIP, extract it first. Use a Git clone for publishing.

Open the **Local** address printed by Vite, usually http://localhost:5173/. Leave the terminal open. Press Ctrl+C to stop. Next time, run `npm run dev` from the project folder. Run `npm ci` again if the dependencies change.

## Test the app

1. **Draw** with your mouse or finger. Change color and brush size. Try Undo, then Save PNG. Open the downloaded image and check the strokes on a white background.
2. **Start camera** and allow access. Show one hand in good light. Move your index finger to aim, pinch thumb and index finger together to draw, then separate them to move without drawing. Select Stop camera when finished.
3. **Write** reads the entire canvas. Select Clear, print `HI` in large separate block letters and select Recognize. Tesseract works best with printed text and may misread freehand strokes. Switching modes keeps your drawing. Reloading clears it.

## Build and serve the production version locally

Stop the development server, then run these commands from the project folder.

```sh
npm run build
npm run preview
```

Open the printed URL, usually http://localhost:4173/. Repeat the tests above. Rebuild after editing source files. The preview server is for local testing only.

The complete static site is in `dist/`. To serve it locally without Vite, you can copy this folder to a computer with Python 3, open a terminal inside it and run `python -m http.server 8000 --bind 127.0.0.1` (use `python3` on macOS or Linux). Open http://localhost:8000/. Double-clicking the HTML file can prevent model loading.

## Publish to GitHub Pages

Only follow this section when you want to put the site online. GitHub Pages sites can be public even when the source repository is private. You need repository write access, permission to configure Pages and a plan that supports Pages for this repository.

1. In your Git clone, run `git remote -v` and confirm that `origin` points to your intended repository. The following commands publish the **current local build** to a separate `gh-pages` branch. Use that branch only for generated site files because publishing replaces its contents.
2. Run the following commands in the project folder after `npm ci`. Accept the prompt to install the gh-pages tool if asked. Sign in to GitHub through Git if prompted.

   ```sh
   npm run build
   npx gh-pages@6 -d dist
   ```

3. Open [Settings → Pages](https://github.com/007mahapra/codex-projects/settings/pages). Under **Build and deployment**, select **Deploy from a branch**, choose **gh-pages** and **/ (root)**, then click **Save**.
4. Allow a few minutes for deployment. Check the **Actions** tab for errors and use **Visit site** in Pages settings. The expected default address for this repository is https://007mahapra.github.io/codex-projects/.
5. Repeat the camera and handwriting tests over HTTPS. To publish updates, repeat step 2. Push your source changes to `main` separately for version history.

## Troubleshooting

- **Camera unavailable** — Use localhost or HTTPS, allow camera access in the browser and operating system, and close other apps using the camera. A plain HTTP address on your local network may block camera access.
- **Blank page or missing models** — Check that Pages serves the generated `gh-pages` branch and that the URL ends in a slash. Rebuild and publish the entire `dist/` folder. The build uses relative paths to support project subdirectories.
- **How assets work** — `assets.js` runs before development and production builds. It copies MediaPipe Tasks Vision, the hand model from ptmaker-vision-models, Tesseract.js worker and WebAssembly files, and English data from installed packages into `public/`. Vite includes these in `dist/`.
