export const CHAPTERS = [
  { id: 'ch-hero', num: '01', label: 'Tunnel Intro' },
  { id: 'ch-frames', num: '02', label: 'Visual Craft' },
  { id: 'ch-kinetic', num: '03', label: 'Kinetic Type' },
  { id: 'ch-reel', num: '04', label: 'Template Reel' },
  { id: 'ch-split', num: '05', label: 'Unified Canvas' },
  { id: 'ch-workflow', num: '06', label: 'Workbench' },
  { id: 'ch-camera', num: '07', label: 'Camera Physics' },
  { id: 'ch-lighting', num: '08', label: '4-Up Lighting' },
  { id: 'ch-animate', num: '09', label: 'Still to Motion' },
  { id: 'ch-voice', num: '10', label: 'Audio Lab' },
  { id: 'ch-makers', num: '11', label: 'For Makers' },
  { id: 'ch-specs', num: '12', label: 'Specs' },
  { id: 'ch-pricing', num: '13', label: 'Credits' },
  { id: 'ch-footer', num: '14', label: 'Launchpad' },
];

export const HERO_STARTERS = [
  '16:9 Push In · Rain-slicked alley at dusk',
  '4-Up Frame · Brushed titanium watch lighting',
  '9:16 Drift · Portrait in golden hour wind',
  '48kHz Voice · Measured studio read, -10% speed',
];

export const PARALLAX_FRAMES = [
  {
    tag: '01 / 16:9 · PUSH IN · 24FPS MOTION',
    title: 'Sodium Greenhouse',
    grad: 'from-[#183329] via-[#2c664e] to-[#0f1714]',
    pos: 'left-4 xl:left-10 top-6 w-52 h-64',
    depth: 'slow',
  },
  {
    tag: '02 / 4-UP GRID · SOFTBOX KEY · PNG',
    title: 'Ceramic Study',
    grad: 'from-[#3d2d20] via-[#a8703b] to-[#171512]',
    pos: 'left-20 xl:left-32 bottom-8 w-64 h-44',
    depth: 'fast',
  },
  {
    tag: '03 / STILL-TO-MOTION · ORBIT DRIFT',
    title: 'Crimson Origami',
    grad: 'from-[#1a2938] via-[#8c1b22] to-[#12141a]',
    pos: 'right-16 xl:right-32 top-8 w-56 h-72',
    depth: 'mid',
  },
  {
    tag: '04 / STUDIO VOICE · 48KHZ WAV',
    title: 'Broadcast Stem',
    grad: 'from-[#281b45] via-[#6e2df0] to-[#14131c]',
    pos: 'right-4 xl:right-10 bottom-10 w-60 h-44',
    depth: 'fast',
  },
  {
    tag: '05 / PAN RIGHT · SLATE RIM LIGHT',
    title: 'Architectural Glass',
    grad: 'from-[#14232d] via-[#34658a] to-[#0f1419]',
    pos: 'left-[26%] top-2 w-44 h-32',
    depth: 'mid',
  },
  {
    tag: '06 / HORIZON DRIFT · 1:1 SQUARE',
    title: 'Warm Copper Rim',
    grad: 'from-[#382319] via-[#c75e30] to-[#161312]',
    pos: 'right-[25%] bottom-4 w-48 h-32',
    depth: 'slow',
  },
];

export const STACKED_STEPS = [
  {
    num: '1',
    bg: 'bg-[#22e56b]',
    tilt: '-rotate-2',
    title: 'Lock the look in 4-up.',
    body: 'Test lighting, lens warmth, and composition across four simultaneous PNG frames before motion.',
  },
  {
    num: '2',
    bg: 'bg-[#ffd41f]',
    tilt: 'rotate-1',
    title: 'Direct the camera path.',
    body: 'Drive Text to Video or elevate an approved still with Push In, Orbit, and Pan Right rigs.',
  },
  {
    num: '3',
    bg: 'bg-[#ff4f5e]',
    tilt: '-rotate-1',
    title: 'Record, save, and cast.',
    body: 'Capture a clean vocal reference in Clone Voices and lock it into your private studio roster.',
  },
  {
    num: '4',
    bg: 'bg-[#e08bff]',
    tilt: 'rotate-2',
    title: 'Dial pitch, speed, and ship.',
    body: 'Tune delivery cadence in Text to Speech and download 48kHz WAV, crisp PNG, and WebM.',
  },
];

export const CAMERA_RIGS = [
  {
    id: 'Push In',
    subtitle: 'Axial Dolly',
    fov: '35mm Anamorphic',
    speed: '0.6m / sec axial',
    desc: 'Steadies the horizon while advancing smoothly toward your focal subject for reveals and product hero shots.',
    spec: 'TEXT TO VIDEO · 16:9 / 9:16 / 1:1',
    angle: 0,
  },
  {
    id: 'Orbit',
    subtitle: 'Arcing Gimbal',
    fov: '50mm Prime',
    speed: '18° / sec radial',
    desc: 'Carries the lens along a controlled radial curve to expose depth, parallax, and specular reflections.',
    spec: 'PARALLAX SWEEP · WEBM EXPORT',
    angle: 95,
  },
  {
    id: 'Pan Right',
    subtitle: 'Locked Track',
    fov: '28mm Wide',
    speed: '1.2m / sec lateral',
    desc: 'Sweeps horizontally across architectural spaces, landscapes, and macro surfaces with steady cadence.',
    spec: 'HORIZONTAL TRACK · SMOOTH EASE',
    angle: 195,
  },
  {
    id: 'Crane Tilt',
    subtitle: 'Vertical Rise',
    fov: '40mm Studio',
    speed: '0.9m / sec climb',
    desc: 'Lifts perspective cleanly across tabletop sets and studio silhouettes without horizon distortion.',
    spec: 'ELEVATION ARC · CLEAN LOCK',
    angle: 280,
  },
];

export const LIGHTING_PASSES = [
  {
    code: 'FRAME A',
    title: 'Hard Key · High Contrast',
    note: 'Direct specular falloff across brushed metal surfaces',
    grad: 'from-[#332714] via-[#d8b86a] to-[#17130d]',
    accent: '#d8b86a',
  },
  {
    code: 'FRAME B',
    title: 'Soft Diffusion · Tungsten',
    note: 'Warm key wrap designed for editorial portraiture',
    grad: 'from-[#1a2233] via-[#7c8cff] to-[#11141f]',
    accent: '#7c8cff',
  },
  {
    code: 'FRAME C',
    title: 'Rim Separation · Emerald',
    note: 'Back-lit silhouette cut against deep studio shadows',
    grad: 'from-[#10291e] via-[#22e56b] to-[#0c1411]',
    accent: '#22e56b',
  },
  {
    code: 'FRAME D',
    title: 'Crimson Velvet · Studio',
    note: 'Deep chromatic split fill with sculptural edge highlight',
    grad: 'from-[#2e1218] via-[#ff4f5e] to-[#140e10]',
    accent: '#ff4f5e',
  },
];

export const DEPTH_CARDS = [
  {
    title: 'Parallax Drift',
    mode: 'Parallax Drift',
    bgGrad: 'from-[#162738] to-[#0c1118]',
    midColor: 'bg-[#7c8cff]/25',
    fgGrad: 'from-[#22e56b] to-[#135c33]',
  },
  {
    title: 'Slow Dolly',
    mode: 'Slow Dolly',
    bgGrad: 'from-[#2e2018] to-[#14100d]',
    midColor: 'bg-[#ead191]/25',
    fgGrad: 'from-[#ffd41f] to-[#916b09]',
  },
  {
    title: 'Horizon Pan',
    mode: 'Horizon Pan',
    bgGrad: 'from-[#241633] to-[#110d17]',
    midColor: 'bg-[#e08bff]/25',
    fgGrad: 'from-[#8429ff] to-[#47168a]',
  },
];

export const MAKER_ROLES = [
  {
    role: 'Filmmakers',
    summary: 'Block pre-vis sequences in 16:9, test Push In and Orbit camera moves, and lock scratch narration before set day.',
    ctaTo: '/text-to-video',
    ctaLabel: 'Open Text to Video',
  },
  {
    role: 'Designers',
    summary: 'Generate 4-up studio lighting contact sheets in PNG, iterate product surfaces fast, and export clean loops.',
    ctaTo: '/text-to-photo',
    ctaLabel: 'Open Text to Photo',
  },
  {
    role: 'Animators',
    summary: 'Turn keyframe stills into living WebM plates with Photo to Video drift—keeping composition and palette intact.',
    ctaTo: '/photo-to-video',
    ctaLabel: 'Open Photo to Video',
  },
  {
    role: 'Podcasters',
    summary: 'Save host voice profiles in Clone Voices, punch in reads via Text to Speech, and export uncompressed 48kHz WAV.',
    ctaTo: '/clone-voices',
    ctaLabel: 'Open Clone Voices',
  },
  {
    role: 'Marketers',
    summary: 'Cut 16:9 hero spots, 9:16 vertical social cuts, and 1:1 feed tiles from the exact same visual brief.',
    ctaTo: '/text-to-speech',
    ctaLabel: 'Open Text to Speech',
  },
];

export const GUIDE_CARDS = [
  {
    to: '/text-to-video',
    bg: 'bg-[#22e56b]',
    grad: 'from-[#1a3326] to-[#3f5e4d]',
    title: 'RATIO PARITY',
    sub: '16:9 · 9:16 · 1:1',
  },
  {
    to: '/photo-to-video',
    bg: 'bg-[#ffd41f]',
    grad: 'from-[#2f2718] to-[#594b2d]',
    title: 'STILL HANDOFF',
    sub: 'PNG TO WEBM DRIFT',
  },
  {
    to: '/text-to-speech',
    bg: 'bg-[#944dff]',
    grad: 'from-[#211836] to-[#432d73]',
    title: '48KHZ AUDIO',
    sub: 'UNCOMPRESSED WAV',
  },
];

export const CRAFT_SPECS = [
  { metric: 'WebM', title: 'Video & Motion', note: '16:9, 9:16 & 1:1 · Push In, Orbit, Pan Right' },
  { metric: '4-UP', title: 'Still Contact Grid', note: 'Simultaneous lighting variants exported as PNG' },
  { metric: '48kHz', title: 'Broadcast Audio', note: 'Clone Voices roster + pitch/speed WAV render' },
  { metric: '3 Ratios', title: 'Multi-Format Cut', note: 'Switch cinema, feed & reel frames without re-upload' },
  { metric: '0 Tabs', title: 'Unified Workbench', note: 'Stills pass straight into Photo to Video motion' },
  { metric: 'Clear', title: 'Credit Metering', note: 'Exact credit cost shown upfront prior to render' },
];

export const PRICING_TIERS = [
  {
    id: 'starter',
    name: 'Starter',
    monthly: '$0',
    pack: '$9',
    packLabel: 'Starter Pack · 450 cr',
    tagline: 'Explore the workbench.',
    bullets: [
      'Starter credits included right on signup',
      'Access Text to Photo (4-up PNG) & Speech',
      'Test 16:9, 9:16 & 1:1 studio framing',
    ],
    packBullets: [
      '450 one-time credits that never expire',
      'Access Text to Photo (4-up PNG) & Speech',
      'Test 16:9, 9:16 & 1:1 studio framing',
    ],
    cta: 'Start Free',
    packCta: 'Buy Starter Pack',
    to: '/signup',
    packTo: '/credits',
    featured: false,
  },
  {
    id: 'mmo',
    name: 'MMO',
    monthly: '$15.99',
    pack: '$24',
    packLabel: 'Creator Pack · 1,600 cr',
    tagline: 'Full-on video production making ($25.99 max tier).',
    bullets: [
      '3,200–6,000 monthly credits across all studios',
      'Unlocks Anajak Empire flagship model',
      'Unlimited Clone Voices + 48kHz WAV export',
    ],
    packBullets: [
      '1,600 one-time credits across all studios',
      'Full Generate Video & Text to Photo access',
      'Saved Clone Voices profiles + 48kHz WAV export',
    ],
    cta: 'Choose MMO',
    packCta: 'Buy Creator Pack',
    to: '/credits',
    packTo: '/credits',
    featured: true,
  },
  {
    id: 'business',
    name: 'Business & Team',
    monthly: '$34.99',
    pack: '$59',
    packLabel: 'Studio Pack · 4,800 cr',
    tagline: '4–5+ seats · Anajak Empire for all.',
    bullets: [
      'Business (4 seats) $34.99 · MMO Team (5 seats) $49.99',
      'Anajak Empire available for every team seat',
      'Commercial export rights + expandable seats',
    ],
    packBullets: [
      '4,800 one-time credits for heavy campaign slates',
      'Priority render queue across WebM, PNG & WAV',
      'Full voice roster & multi-ratio campaign cuts',
    ],
    cta: 'Choose Studio',
    packCta: 'Buy Studio Pack',
    to: '/credits',
    packTo: '/credits',
    featured: false,
  },
];
