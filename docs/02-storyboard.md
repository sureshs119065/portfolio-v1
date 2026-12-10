# Part 3 – Visitor journey

1. **Loading**: logo + progress bar on navy; globe fades in.
2. **Intro globe**: globe spins; camera starts far, eases in; name "PERUMAL G – Graphic | Visual Designer" appears; button "Start exploring".
3. **Camera travel**: click a marker, menu item or minimap dot; camera flies on a curved arc (GSAP, ~2 s, ease in-out), globe rotates the country to front, palette crossfades to that country's colors.
4. **Country scenes**
   - India (Home): welcome panel, short summary.
   - UK (Education): 2 landmark blocks (college, school); click opens info panel.
   - Germany (Experience): timeline of buildings: Vihansa, Personal/Freelance, Tekace; click opens role panel.
   - Japan (Skills): floating tool cards grouped Design / Visual / Additional.
   - France (College Gallery) and Brazil (Personal Gallery): designs as 3D frames; France = still, formal, white frames; Brazil = tilted, colorful, floating cards.
   - UAE (Contact): email, LinkedIn, resume download, WhatsApp as 4 buttons on a "runway".
5. **Gallery detail view**: click frame → image zooms to center overlay: image, title, year, tools, my role, process, outcome; Next / Previous arrows and Esc to close.
6. **Controls**: top menu (7 sections), minimap (dots on a flat map, current highlighted), "Back to globe" button always visible, sound/motion toggle.
7. **Mobile**: drag to rotate, pinch to zoom, tap markers; bottom tab bar instead of top menu; low-poly count halved, no shadows, pixel ratio capped at 1.5; panels as bottom sheets.
8. **2D fallback** (no WebGL or reduced-motion): same 7 sections as a scrolling page with cards and the same data.js content; keyboard accessible.

Next: Part 4 (content plan) once you approve Parts 2–3.
