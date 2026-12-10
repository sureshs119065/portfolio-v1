# Part 8 – Polish, images, SEO, deploy

## What is built in
- Loading screen (logo + progress bar)
- Touch: one finger rotate, two fingers pinch-zoom; bigger number dots; bottom-sheet panels on phones
- Lighter mode on touch / small screens: fewer polygons, fewer stars, lower pixel ratio, no antialias
- 2D page: automatic when WebGL is missing, or the "2D view" button (same content from data.js)
- Keyboard: Tab through menu, number dots, bottom dock buttons; Enter opens; Esc closes viewer, then panel, then returns to globe; ← → in the design viewer
- Reduced motion: follows your system setting, plus the "Reduce motion" button (instant camera jumps, no spin or bobbing)
- SEO: title, description, Open Graph, Twitter, JSON-LD, favicon, robots.txt, noscript text

## Image compression
1. Resize: long edge max 1600 px (thumbnails 600 px)
2. Convert to WebP, quality 75–82: squoosh.app, or `cwebp -q 80 -resize 1600 0 in.png -o out.webp`
3. Target under 300 KB per image (under 100 KB for thumbnails)
4. Photoshop: File > Export > Save for Web, or Export As > WebP
5. Name files like `2025-vihansa-poster-event-01.webp` and list them in `src/data.js`

## After you have your live URL
Add to `index.html` `<head>`:
```
<link rel="canonical" href="https://YOUR-URL/" />
<meta property="og:url" content="https://YOUR-URL/" />
<meta property="og:image" content="https://YOUR-URL/og.jpg" />
```
(`og.jpg` = a 1200x630 image of your best design, put in `public/`.)
Also add your LinkedIn URL in `src/data.js` (`profile.linkedin`).

## Deploy on Vercel
1. Put the project on GitHub (`git init`, commit, push)
2. vercel.com > Add New > Project > import the repo
3. Framework: Vite (auto). Build command `npm run build`, output `dist`
4. Deploy. Every push to GitHub redeploys.

## Deploy on Netlify
1. Put the project on GitHub
2. app.netlify.com > Add new site > Import from Git
3. Build command `npm run build`, publish directory `dist`
4. Deploy site. Or drag the `dist` folder (after `npm run build`) onto Netlify Drop.
