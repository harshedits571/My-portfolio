export type ProjectFormat = "vertical" | "landscape" | "design" | "web";

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  format: ProjectFormat;
  aspectRatio: "9:16" | "16:9" | "4:5";
  duration?: string;
  fps?: string;
  tools: string[];
  summary: string;
  deliverable: string;
  watchUrl?: string;
  liveUrl?: string;
  thumbnail?: string;
  year: string;
  hidden?: boolean;
}

export interface ServiceItem {
  number: string;
  title: string;
  description: string;
  deliverables: string[];
}

export interface SkillItem {
  name: string;
  role: string;
  detail: string;
  level: string;
}

export interface JourneyMilestone {
  year: string;
  tag: string;
  title: string;
  summary: string;
}

export const PROFILE = {
  brand: "HARSH EDITS",
  name: "Harsh Kumar Singh",
  role: "Video Editor, Motion Designer & Web Developer",
  location: "Hubli, Karnataka, India",
  email: "harshks7890@gmail.com",
  phone: "+91 83100 65980",
  experienceYears: "5+",
  portraitUrl: "/images/profile.png",
  cvUrl: "/cv",
  headline: "I edit videos, design motion graphics, and build websites",
  subheadline:
    "Harsh Kumar — four years of editing narrative documentaries, 9:16 vertical reels, 3D camera tracking, and visual key art for creators and brands.",
  aboutLead:
    "I'm Harsh Kumar, a video editor and motion designer based in Karnataka, India. Over the past four years I've worked across documentary recreations, vertical reels, GeoLayers map animations, and commercial brand edits.",
  aboutBody:
    "Every cut has one job: keep the viewer watching without feeling rushed. Whether I'm tracking 3D typography into live-action footage in After Effects, pacing a documentary breakdown in Premiere Pro, or compositing a YouTube thumbnail in Photoshop, the focus stays on rhythm, clarity, and visual weight.",
};

export const STATS = [
  { label: "Years in post-production", value: "4@+" },
  { label: "Delivery formats", value: "16:9 & 9:16" },
  { label: "Primary suite", value: "AE / PR / PS" },
  { label: "Based in", value: "Karnataka" },
];

export const PROJECTS: ProjectItem[] = [
  // LANDSCAPE / DOCUMENTARY (16:9)
  {
    id: "mission-raniganj",
    title: "Mission Raniganj — Timeline Recreation",
    category: "Documentary recreation",
    format: "landscape",
    aspectRatio: "16:9",
    duration: "02:45",
    fps: "24fps",
    tools: ["After Effects", "Premiere Pro", "3D Camera", "Sound Design"],
    summary:
      "Scene-by-scene documentary recreation inspired by Mission Raniganj, combining layered compositing, atmospheric grading, and custom timeline pacing.",
    deliverable: "Long-form documentary breakdown with multi-layer AE timeline",
    watchUrl:
      "https://www.canva.com/design/DAGWbjrSRdw/VE79neafAq6OE8dJ0zoIew/watch?utm_content=DAGWbjrSRdw&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=h99bed71e7b",
    year: "2024",
  },
  {
    id: "air-india-report",
    title: "Air India — Preliminary Report Breakdown",
    category: "Documentary explainer",
    format: "landscape",
    aspectRatio: "16:9",
    duration: "04:12",
    fps: "30fps",
    tools: ["Premiere Pro", "After Effects", "GeoLayers", "Motion Graphics"],
    summary:
      "Investigative documentary edit covering the Ahmedabad aviation preliminary report, combining map callouts, document highlights, and measured pacing.",
    deliverable: "16:9 YouTube documentary explainer",
    year: "2025",
  },
  {
    id: "crime-investigation",
    title: "Crime Investigation — Narrative Documentary",
    category: "Documentary storytelling",
    format: "landscape",
    aspectRatio: "16:9",
    duration: "05:30",
    fps: "24fps",
    tools: ["Premiere Pro", "After Effects", "Color Grading", "SFX"],
    summary:
      "Atmospheric crime investigation edit built with custom sound design, textured evidence overlays, and tension-driven pacing from script to final master.",
    deliverable: "Full narrative documentary edit & visual treatment",
    year: "2024",
  },
  {
    id: "maharaja-efx",
    title: "Maharaja — Cinema VFX & EFX Cut",
    category: "VFX & compositing",
    format: "landscape",
    aspectRatio: "16:9",
    duration: "01:18",
    fps: "24fps",
    tools: ["After Effects", "Rotoscoping", "3D Camera Tracking", "Compositing"],
    summary:
      "Movie EFX sequence featuring frame-accurate rotoscoping, 3D camera-tracked typography, and speed-ramped transitions.",
    deliverable: "Cinema EFX showcase edit",
    year: "2024",
  },

  // VERTICAL REELS (9:16)
  {
    id: "karnataka-food-map",
    title: "Karnataka Famous Food — GeoLayers Map",
    category: "Map animation reel",
    format: "vertical",
    aspectRatio: "9:16",
    duration: "00:54",
    fps: "60fps",
    tools: ["After Effects", "GeoLayers", "Motion Graphics"],
    summary:
      "Custom 3D map animation highlighting Karnataka's regional dishes, built in After Effects with GeoLayers camera fly-overs and callout cards.",
    deliverable: "9:16 vertical map-animation reel",
    watchUrl:
      "https://www.canva.com/design/DAGWbuH9GTQ/HeTKF3QsgT0HM4kEAhO1kA/watch?utm_content=DAGWbuH9GTQ&utm_campaign=designshare&utm_medium=link&utm_source=editor",
    year: "2024",
  },
  {
    id: "3d-timeline-reel",
    title: "3D Camera Timeline Edit",
    category: "3D motion reel",
    format: "vertical",
    aspectRatio: "9:16",
    duration: "00:42",
    fps: "60fps",
    tools: ["After Effects", "3D Camera", "Keyframing"],
    summary:
      "Vertical timeline sequence built with a virtual 3D camera rig in After Effects, depth-of-field pulls, and rhythmic cuts.",
    deliverable: "9:16 vertical 3D motion reel",
    watchUrl:
      "https://www.canva.com/design/DAGWi2s1SSE/pyNcE5f7qcmDEhGW-B7XMQ/watch?utm_content=DAGWi2s1SSE&utm_campaign=designshare&utm_medium=link&utm_source=editor",
    year: "2024",
  },
  {
    id: "dropshipping-promo",
    title: "Drop Shipping — Brand Promo",
    category: "Commercial reel",
    format: "vertical",
    aspectRatio: "9:16",
    duration: "00:38",
    fps: "60fps",
    tools: ["After Effects", "Premiere Pro", "Motion Graphics"],
    summary:
      "Promotional reel for an e-commerce business featuring motion graphics that contributed to a 20% lift in client engagement.",
    deliverable: "9:16 ad creative & motion package",
    watchUrl:
      "https://www.canva.com/design/DAGWixCxdyU/l13315UmcZ-yPWbotQarJQ/watch?utm_content=DAGWixCxdyU&utm_campaign=designshare&utm_medium=link&utm_source=editor",
    year: "2024",
  },
  {
    id: "finance-typo",
    title: "Finance Breakdown — Kinetic Typography",
    category: "Typography & motion",
    format: "vertical",
    aspectRatio: "9:16",
    duration: "00:48",
    fps: "60fps",
    tools: ["After Effects", "Kinetic Type", "Sound Design"],
    summary:
      "Client finance explainer built around kinetic typography, animated data callouts, and audio-synced transitions.",
    deliverable: "9:16 retention-focused finance reel",
    watchUrl:
      "https://www.canva.com/design/DAGZHV0YLVs/QVQpgvwAvOC-z4pIiDs55Q/edit?utm_content=DAGZHV0YLVs&utm_campaign=designshare&utm_medium=link2&utm_source=sharebutton",
    year: "2024",
  },
  {
    id: "pc-components",
    title: "PC Components — Hardware Showcase",
    category: "Brand edit",
    format: "vertical",
    aspectRatio: "9:16",
    duration: "00:35",
    fps: "60fps",
    tools: ["Premiere Pro", "After Effects", "Speed Ramping"],
    summary:
      "Product edit crafted for a custom PC hardware store, combining beat-matched speed ramps, spec overlays, and clean lighting polish.",
    deliverable: "9:16 retail product reel",
    watchUrl:
      "https://www.canva.com/design/DAGWi2s1SSE/pyNcE5f7qcmDEhGW-B7XMQ/watch?utm_content=DAGWi2s1SSE&utm_campaign=designshare&utm_medium=link&utm_source=editor",
    year: "2024",
  },

  // DESIGN & THUMBNAILS (real assets from harsh-edits.webflow.io)
  {
    id: "crime-story-thumbnail",
    title: "Crime Story — YouTube Thumbnail",
    category: "Thumbnail design",
    format: "design",
    aspectRatio: "16:9",
    tools: ["Adobe Photoshop", "Color Manipulation", "Lighting"],
    summary:
      "Dramatic YouTube documentary thumbnail engineered for click-through rate using selective rim lighting, atmospheric depth, and clear focal hierarchy.",
    deliverable: "1280x720 YouTube thumbnail master",
    thumbnail: "/images/work/asset_10.png",
    year: "2024",
  },
  {
    id: "lost-river-poster",
    title: "Lost River — Cinematic Key Art",
    category: "Poster design",
    format: "design",
    aspectRatio: "4:5",
    tools: ["Adobe Photoshop", "Illustrator", "Typography"],
    summary:
      "Festival-inspired cinematic movie poster balancing moody composition, custom title treatment, and subtle film texture.",
    deliverable: "Print & digital key art poster",
    thumbnail: "/images/work/asset_7.png",
    year: "2024",
  },
  {
    id: "the-road-poster",
    title: "The Road — Visual Narrative Poster",
    category: "Poster design",
    format: "design",
    aspectRatio: "4:5",
    tools: ["Adobe Photoshop", "Compositing", "Grading"],
    summary:
      "Visual narrative poster designed to convey scale and mood through restrained color grading and layered matte compositing.",
    deliverable: "Key art & social release set",
    thumbnail: "/images/work/asset_8.png",
    year: "2024",
  },
  {
    id: "burger-promo",
    title: "Double-Stacked Burger — Social Promo",
    category: "Social media design",
    format: "design",
    aspectRatio: "4:5",
    tools: ["Adobe Photoshop", "Typography", "Lighting"],
    summary:
      "Promotional social visual showcasing layered food photography, bold offer hierarchy, and warm studio contrast.",
    deliverable: "Social campaign graphic",
    thumbnail: "/images/work/asset_6.png",
    year: "2024",
  },

  // WEB DEVELOPMENT
  {
    id: "web-personal-portfolio",
    title: "Personal Studio Portfolio & Admin CMS",
    category: "Portfolio website",
    format: "web",
    aspectRatio: "16:9",
    tools: ["Next.js", "React", "Tailwind CSS", "Firebase"],
    summary:
      "Custom-built video editing and creative portfolio with a live Firebase admin panel, Cloudinary media pipeline, and responsive mobile layout.",
    deliverable: "Full-stack portfolio web application",
    year: "2026",
  },
  {
    id: "web-ecommerce-store-1",
    title: "E-Commerce Storefront — Client Build I",
    category: "E-commerce website",
    format: "web",
    aspectRatio: "16:9",
    tools: ["React", "Tailwind CSS", "Cart & Checkout"],
    summary:
      "Clean, mobile-responsive e-commerce storefront built for a retail client with fast product browsing, category filters, and streamlined checkout.",
    deliverable: "Responsive e-commerce web storefront",
    year: "2025",
  },
  {
    id: "web-ecommerce-store-2",
    title: "E-Commerce Brand Store — Client Build II",
    category: "E-commerce website",
    format: "web",
    aspectRatio: "16:9",
    tools: ["Next.js", "Responsive UI", "Product Catalog"],
    summary:
      "Second client e-commerce build focused on product presentation, fast page loads, and intuitive mobile shopping.",
    deliverable: "Custom client e-commerce website",
    year: "2025",
  },
];

export const SERVICES: ServiceItem[] = [
  {
    number: "01",
    title: "Documentary & Long-Form Editing",
    description:
      "Narrative pacing, investigative breakdowns, and retention-driven YouTube storytelling cut with clean rhythm and sound design.",
    deliverables: [
      "16:9 YouTube documentaries",
      "Sound design & dialogue mix",
      "B-roll & archival pacing",
    ],
  },
  {
    number: "02",
    title: "Vertical Reels & Short-Form",
    description:
      "9:16 edits for Instagram Reels, YouTube Shorts, and brand campaigns built around strong hooks and visual clarity.",
    deliverables: [
      "9:16 creator & brand reels",
      "Kinetic typography",
      "GeoLayers map animations",
    ],
  },
  {
    number: "03",
    title: "3D Camera Tracking & VFX",
    description:
      "Integrating 3D elements, callouts, and depth-aware typography directly into live-action footage with frame-accurate rotoscoping.",
    deliverables: [
      "After Effects 3D camera rigs",
      "Frame-by-frame rotoscoping",
      "Scene compositing & EFX",
    ],
  },
  {
    number: "04",
    title: "Thumbnails & Visual Identity",
    description:
      "High-CTR YouTube thumbnails, cinematic posters, and brand graphics designed to pair with your video content.",
    deliverables: [
      "YouTube thumbnails",
      "Movie & event key art",
      "Logo & brand graphics",
    ],
  },
];

export const SKILLS: SkillItem[] = [
  {
    name: "Adobe After Effects",
    role: "Motion & VFX",
    detail: "3D camera rigs, GeoLayers map animations, kinetic typography, and compositing.",
    level: "Primary",
  },
  {
    name: "Adobe Premiere Pro",
    role: "Narrative editing",
    detail: "Multi-track documentary assembly, pacing, speed ramps, and audio mixing.",
    level: "Primary",
  },
  {
    name: "3D Camera Tracking",
    role: "Spatial integration",
    detail: "Anchoring 3D text, callouts, and objects into handheld or moving live footage.",
    level: "Specialty",
  },
  {
    name: "Rotoscoping",
    role: "Compositing",
    detail: "Subject isolation for behind-subject typography, masking, and cinema EFX.",
    level: "Specialty",
  },
  {
    name: "GeoLayers",
    role: "Map storytelling",
    detail: "Custom animated geographical sequences for documentary and food or travel reels.",
    level: "Specialty",
  },
  {
    name: "Adobe Photoshop",
    role: "Thumbnails & key art",
    detail: "YouTube thumbnails, photo manipulation, lighting, and poster compositions.",
    level: "Primary",
  },
  {
    name: "Adobe Illustrator",
    role: "Vector systems",
    detail: "Custom icons, logos, and scalable vector assets for motion graphics.",
    level: "Core",
  },
  {
    name: "Sound & Color Polish",
    role: "Finishing",
    detail: "SFX layering, risers, dialogue clarity, and mood-consistent color grading.",
    level: "Core",
  },
];

export const JOURNEY: JourneyMilestone[] = [
  {
    year: "2021—23",
    tag: "YouTube & hardware",
    title: "Cutting my own channel while working in PC hardware",
    summary:
      "Spent three years building my YouTube channel from scratch while working as a Desktop Engineer at Techstore—learning retention pacing, audio rhythm, and how PC hardware performance shapes smooth post-production.",
  },
  {
    year: "2024",
    tag: "Craft & training",
    title: "Formal training at Arena Animation & first freelance clients",
    summary:
      "Completed Video Editing & Graphic Design at Arena Animation Hubli and went full freelance in September 2024—delivering 30+ commercials, Reels, and Hindi/English ad campaigns averaging 10K+ views.",
  },
  {
    year: "2025",
    tag: "3D, GeoLayers & code",
    title: "3D camera tracking, documentary cuts & web builds",
    summary:
      "Expanded into After Effects 3D camera rigs, GeoLayers map animations, and documentary recreations—while building my own After Effects plugin (EasyWorkflow Pro) and client e-commerce storefronts.",
  },
  {
    year: "2026",
    tag: "Post-production & web",
    title: "End-to-end storytelling & custom digital products",
    summary:
      "Combining 16:9 documentaries, 9:16 vertical campaigns, and custom Next.js web builds so creators and brands get both sharp edits and strong digital presence.",
  },
];
