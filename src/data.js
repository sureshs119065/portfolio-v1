// ============================================================
//  ALL CONTENT LIVES HERE. Edit text, add items, add images.
//  Only real resume facts are used. Empty "" = still needed.
// ============================================================

export const profile = {
  name: 'Perumal G',
  title: 'Graphic Designer | Visual Designer',
  summary:
    'Graphic and Visual Designer pursuing a B.E. in Computer Science and Engineering, with hands-on experience from the Vihansa College Event, Tekace Club design team and personal projects. Skilled in Adobe Photoshop, Canva, poster and thumbnail design, photo manipulation, and social-media creatives, with a strong focus on typography, visual hierarchy, color, and clear visual storytelling.',
  email: 'gperumalgperumal143@gmail.com',
  phone: '+91 9787803154',
  whatsapp: '919787803154', // digits only, used in Part 8
  linkedin: '', // TODO: paste your LinkedIn URL
  resumeFile: '/Perumal_G_Resume.pdf', // file lives in /public
}

// One entry per country. lat/lon = where the marker sits on the globe.
// color / color2 = that country's palette.
export const countries = [
  { id: 'home', label: 'Home', country: 'India', lat: 11.0, lon: 77.0, color: '#FF9933', color2: '#138808' },
  { id: 'education', label: 'Education', country: 'United Kingdom', lat: 54.0, lon: -2.0, color: '#5B7CFA', color2: '#E8ECFF' },
  { id: 'experience', label: 'Experience', country: 'Germany', lat: 51.0, lon: 10.0, color: '#F2C94C', color2: '#3A3A44' },
  { id: 'skills', label: 'Skills', country: 'Japan', lat: 36.0, lon: 138.0, color: '#FF4D6D', color2: '#FFE5EC' },
  { id: 'college', label: 'College Gallery', country: 'France', lat: 46.0, lon: 2.0, color: '#7A5CFF', color2: '#F5F1E8' },
  { id: 'personal', label: 'Personal Gallery', country: 'Brazil', lat: -10.0, lon: -52.0, color: '#19C37D', color2: '#FFD60A' },
  { id: 'professional', label: 'Professional Gallery', country: 'United States', lat: 39.0, lon: -98.0, color: '#FF5A36', color2: '#F5F1E8' },
  { id: 'contact', label: 'Contact', country: 'UAE', lat: 24.0, lon: 54.0, color: '#3DDBD9', color2: '#FF5A36' },
]

// Each item = one 3D landmark + one info panel.
// shape: which 3D model to use (building | school | books | tower | gems)
export const sections = {
  education: [
    {
      id: 'edu-srit',
      shape: 'building',
      title: 'Sri Ramakrishna Institute of Technology',
      subtitle: 'Bachelor of Engineering in Computer Science and Engineering',
      period: '2023 – 2027',
      place: 'Coimbatore',
      details: ['CGPA: 7.56'],
    },
    {
      id: 'edu-school',
      shape: 'school',
      title: 'Government Higher Secondary School',
      subtitle: 'Higher Secondary Education – State Board',
      period: '2022 – 2023',
      place: 'B. Agaragaram',
      details: ['Percentage: 63.33%'],
    },
    {
      id: 'edu-certs',
      shape: 'books',
      title: 'Certifications & Achievements',
      subtitle: '',
      period: '',
      place: '',
      details: [
        'UI/UX Design Traineeship – Maiyyam',
        'AR/VR Workshop – Ramakrishna Engineering College',
        'Second Place – Pongal Poster Creation, Sri Ramakrishna Institute of Technology',
        'Third Prize – Photography Event, Sri Ramakrishna Institute of Technology',
      ],
    },
  ],

  experience: [
    {
      id: 'exp-vihansa',
      shape: 'tower',
      height: 0.62,
      title: 'Vihansa (College Event)',
      subtitle: 'Graphic Designer',
      period: '2025 – 2026',
      place: '',
      details: [
        'Designed visual content for Vihansa club events using Adobe Photoshop and Canva.',
        'Work included: event posters, social media posters, website posters, banners, certificates, ID cards and invitation cards.',
      ],
      tags: ['Adobe Photoshop', 'Canva'],
    },
    {
      id: 'exp-personal',
      shape: 'tower',
      height: 0.42,
      title: 'Personal Work',
      subtitle: 'Graphic Designer',
      period: 'Freelancing',
      place: '',
      details: [
        'Created custom photo frames, applying composition, color, and layout principles for visually appealing results.',
        'Campus Ride (UI Design): a ride-sharing platform designed specifically for students, with the goal of creating a simple, safe, and convenient experience.',
        'Medicare (UI Design): a healthcare appointment platform that makes it easier for patients to find doctors, view doctor profiles, select available schedules, book appointments, and manage medical records in one place.',
        'Motion Design: a dynamic burger promotional concept in Figma, created using product animation, visual design, layout, visual composition, color combinations, and transitions.',
      ],
      tags: ['Figma', 'UI/UX Designing'],
    },
    {
      id: 'exp-tekace',
      shape: 'tower',
      height: 0.52,
      title: 'Tekace (College Club)',
      subtitle: 'Design Team Head',
      period: '2025 – 2026',
      place: '',
      details: [
        'Led the design team in designing and creating UI/UX for: certificates, event posters, promotional content, invitation posters, ID cards, logo design.',
      ],
      tags: ['UI/UX', 'Logo design'],
    },
  ],

  skills: [
    {
      id: 'skill-design',
      shape: 'gems',
      title: 'Design',
      subtitle: '',
      period: '',
      place: '',
      details: [],
      tags: ['Adobe Photoshop', 'Canva', 'Poster Design', 'Thumbnail Design', 'Photo Manipulation', 'Social Media Design'],
    },
    {
      id: 'skill-visual',
      shape: 'gems',
      title: 'Visual',
      subtitle: '',
      period: '',
      place: '',
      details: [],
      tags: ['Typography', 'Layout', 'Composition', 'Color Theory', 'Visual Hierarchy', 'Branding', 'Image Editing', 'Visual Storytelling'],
    },
    {
      id: 'skill-additional',
      shape: 'gems',
      title: 'Additional',
      subtitle: '',
      period: '',
      place: '',
      details: [],
      tags: ['Photo Frame Designs', 'Creative Concept Development', 'Presentation Mockups', 'Figma', 'Basic UI/UX'],
    },
  ],
}

// Drop images into src/assets/designs/college or personal. Titles come from file names.
// Optional overrides, keyed by file name:
// 'vihansa-poster.webp': { title: '', year: '', tools: [], role: '', process: '', outcome: '' }
export const overrides = {}

const toList = (files) =>
  Object.entries(files)
    .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
    .map(([path, image]) => {
      const file = path.split('/').pop()
      const name = file.replace(/\.[^.]+$/, '')
      const year = name.match(/^(20\d\d)[-_ ]/)?.[1] || ''
      const text = name.slice(year ? 5 : 0).replace(/[-_]+/g, ' ').trim()
      return { id: path, image, video: /\.(mp4|webm)$/i.test(file), year, title: text.charAt(0).toUpperCase() + text.slice(1), ...overrides[file] }
    })

export const galleries = {
  college: toList(import.meta.glob('./assets/designs/college/*.{jpg,jpeg,png,webp,gif,avif,mp4,webm,JPG,JPEG,PNG,MP4,WEBM}', { eager: true, import: 'default' })),
  personal: toList(import.meta.glob('./assets/designs/personal/*.{jpg,jpeg,png,webp,gif,avif,mp4,webm,JPG,JPEG,PNG,MP4,WEBM}', { eager: true, import: 'default' })),
  professional: toList(import.meta.glob('./assets/designs/professional/*.{jpg,jpeg,png,webp,gif,avif,mp4,webm,JPG,JPEG,PNG,MP4,WEBM}', { eager: true, import: 'default' })),
}

// Links shown in the Contact country, dock and 2D page. Empty href = hidden.
export const contactLinks = [
  { id: 'email', label: 'Email', text: profile.email, href: `mailto:${profile.email}` },
  { id: 'linkedin', label: 'LinkedIn', text: 'LinkedIn profile', href: profile.linkedin },
  { id: 'resume', label: 'Resume', text: 'Download resume (PDF)', href: profile.resumeFile, download: true },
  { id: 'whatsapp', label: 'WhatsApp', text: profile.phone, href: `https://wa.me/${profile.whatsapp}` },
].filter((l) => l.href)
