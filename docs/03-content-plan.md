# Part 4 – Content plan (from resume)

## Resume → section map (all in src/data.js)
| Section | Country | Content used |
|---|---|---|
| Home | India | Name, title, professional summary |
| Education | UK | SRIT B.E. CSE 2023–2027 (CGPA 7.56); Govt Higher Secondary School, B. Agaragaram 2022–2023 (63.33%); certifications and achievements |
| Experience | Germany | Vihansa (Graphic Designer 2025–2026); Personal Work / Freelancing (photo frames, Campus Ride, Medicare, burger motion concept); Tekace (Design Team Head 2025–2026) |
| Skills | Japan | Design, Visual, Additional skill groups |
| College Gallery | France | Your college designs (Vihansa / Tekace): posters, banners, certificates, ID cards, invitations, logos |
| Personal Gallery | Brazil | Photo frames, Photoshop compositions, Figma UI (Campus Ride, Medicare), burger motion concept |
| Contact | UAE | Email, phone/WhatsApp, LinkedIn, resume download |

## Missing from you
1. LinkedIn URL (resume shows a link label only)
2. Confirm WhatsApp number = +91 9787803154
3. Final resume PDF file for the download button
4. For every design: image, title, year, tools, your role, process (1–2 lines), outcome (1 line)
5. Which designs are College vs Personal
6. Dates for Personal Work projects (Campus Ride, Medicare, burger motion)
7. Optional: profile photo

## Design file naming
```
public/designs/college/YYYY-source-type-short-title-NN.webp
public/designs/personal/YYYY-type-short-title-NN.webp
```
Examples: `2025-vihansa-poster-event-01.webp`, `2025-tekace-certificate-01.webp`, `2025-personal-photo-frame-01.webp`.
- lowercase, hyphens, no spaces
- WebP, long edge max 1600 px, under 300 KB
- Optional thumbnail: same name + `-thumb` (600 px)
- Then add one entry per image in `galleries` inside `src/data.js`
