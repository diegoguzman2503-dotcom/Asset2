export type UserRole = "client" | "producer" | "photographer" | "admin";
export type PostType = "status" | "project" | "music_embed" | "audio";
export type MusicPlatform = "spotify" | "apple_music" | "unknown";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: UserRole;
  bio?: string;
  specialties?: string[];
  hourlyRate?: number;
  approved?: boolean;
  avatarColor?: string;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  spotifyUrl?: string;
  appleMusicUrl?: string;
}

export interface Space {
  id: string;
  name: string;
  type: "main" | "auxiliary" | "photo";
  description: string;
  hourlyRate: number;
  features: string[];
  accentColor: string;
  imageKey: string;
}

export interface Booking {
  id: string;
  spaceId: string;
  clientId: string;
  talentId?: string;
  date: string;
  startHour: number;
  endHour: number;
  status: "pending" | "confirmed" | "cancelled";
  totalAmount: number;
  notes?: string;
  type: "space_only" | "space_with_talent";
  createdAt: string;
}

export interface Post {
  id: string;
  authorId: string;
  type: PostType;
  text?: string;
  title?: string;
  description?: string;
  streamingLink?: string;
  musicLink?: string;
  musicPlatform?: MusicPlatform;
  audioTitle?: string;
  audioDuration?: number;
  audioUrl?: string;
  likes: string[];
  createdAt: string;
}

export interface ShortVideo {
  id: string;
  authorId: string;
  title: string;
  description?: string;
  gradientColors: [string, string];
  accentColor: string;
  category: string;
  likes: string[];
  comments: number;
  shares: number;
  createdAt: string;
}

export const SEED_USERS: User[] = [
  {
    id: "user-admin",
    name: "Studio Admin",
    email: "admin@studio.com",
    password: "admin123",
    role: "admin",
    avatarColor: "#7C5CF6",
    emailVerified: true,
    phoneVerified: true,
  },
  {
    id: "user-client-1",
    name: "Alex Rivera",
    email: "alex@demo.com",
    password: "demo123",
    role: "client",
    bio: "Independent artist releasing my debut album.",
    avatarColor: "#00D4FF",
    emailVerified: true,
    phoneVerified: true,
    spotifyUrl: "https://open.spotify.com/artist/example",
    appleMusicUrl: "https://music.apple.com/us/artist/example",
  },
  {
    id: "user-producer-1",
    name: "Jordan Mills",
    email: "jordan@demo.com",
    password: "demo123",
    role: "producer",
    bio: "10+ years crafting beats across genres. Worked with major labels.",
    specialties: ["Tech House", "Minimal Deep Tech", "Hip-Hop", "R&B"],
    hourlyRate: 120,
    approved: true,
    avatarColor: "#FF6B6B",
    emailVerified: true,
    phoneVerified: true,
    spotifyUrl: "https://open.spotify.com/artist/example2",
  },
  {
    id: "user-producer-2",
    name: "Sam Torres",
    email: "sam@demo.com",
    password: "demo123",
    role: "producer",
    bio: "Electronic music producer and mixing engineer.",
    specialties: ["Electronic", "Ambient", "Techno", "Mixing & Mastering"],
    hourlyRate: 95,
    approved: true,
    avatarColor: "#FFB020",
    emailVerified: true,
    phoneVerified: true,
  },
  {
    id: "user-photo-1",
    name: "Maya Chen",
    email: "maya@demo.com",
    password: "demo123",
    role: "photographer",
    bio: "Visual storyteller. Editorial and music video specialist.",
    specialties: [
      "Editorial Portrait",
      "Music Video Direction",
      "Fashion",
      "Brand Identity",
    ],
    hourlyRate: 150,
    approved: true,
    avatarColor: "#00C48C",
    emailVerified: true,
    phoneVerified: true,
    appleMusicUrl: "https://music.apple.com/us/artist/example3",
  },
  {
    id: "user-photo-2",
    name: "Kai Nakamura",
    email: "kai@demo.com",
    password: "demo123",
    role: "photographer",
    bio: "Cinematographer and photographer with cinematic storytelling focus.",
    specialties: [
      "Cinematography",
      "Concert Photography",
      "Short Films",
      "Color Grading",
    ],
    hourlyRate: 180,
    approved: true,
    avatarColor: "#FF9500",
    emailVerified: true,
    phoneVerified: true,
  },
];

export const SEED_SPACES: Space[] = [
  {
    id: "space-main",
    name: "Main Studio",
    type: "main",
    description:
      "Professional recording, mixing, and mastering suite with SSL 9000 console and full outboard gear.",
    hourlyRate: 150,
    features: [
      "SSL 9000 Console",
      "Neve Outboard",
      "Isolation Booths",
      "Full Outboard Gear",
      "Monitoring Systems",
    ],
    accentColor: "#7C5CF6",
    imageKey: "main-studio",
  },
  {
    id: "space-aux",
    name: "Auxiliary Studio",
    type: "auxiliary",
    description:
      "Production, songwriting, and podcast sessions in an intimate creative environment.",
    hourlyRate: 85,
    features: [
      "Ableton & Logic Pro",
      "Vocal Booth",
      "Podcast Setup",
      "MIDI Controllers",
      "Soft Synths",
    ],
    accentColor: "#00D4FF",
    imageKey: "aux-studio",
  },
  {
    id: "space-photo",
    name: "Photo / Film Studio",
    type: "photo",
    description:
      "Cyclorama wall, professional lighting grid, and full set area for photo and video productions.",
    hourlyRate: 200,
    features: [
      "Cyclorama Wall",
      "Profoto Lighting",
      "Lighting Grid",
      "Set Build Area",
      "Full Production Support",
    ],
    accentColor: "#00C48C",
    imageKey: "photo-studio",
  },
];

function todayStr(offsetDays: number = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split("T")[0] as string;
}

function hoursAgo(h: number): string {
  return new Date(Date.now() - h * 60 * 60 * 1000).toISOString();
}

export const SEED_BOOKINGS: Booking[] = [
  {
    id: "booking-1",
    spaceId: "space-main",
    clientId: "user-client-1",
    talentId: "user-producer-1",
    date: todayStr(1),
    startHour: 10,
    endHour: 14,
    status: "confirmed",
    totalAmount: 1080,
    type: "space_with_talent",
    notes: "Tracking vocals for EP",
    createdAt: new Date().toISOString(),
  },
  {
    id: "booking-2",
    spaceId: "space-photo",
    clientId: "user-client-1",
    date: todayStr(3),
    startHour: 9,
    endHour: 12,
    status: "confirmed",
    totalAmount: 600,
    type: "space_only",
    notes: "Press photos shoot",
    createdAt: new Date().toISOString(),
  },
  {
    id: "booking-3",
    spaceId: "space-aux",
    clientId: "user-client-1",
    talentId: "user-producer-2",
    date: todayStr(5),
    startHour: 14,
    endHour: 18,
    status: "pending",
    totalAmount: 540,
    type: "space_with_talent",
    createdAt: new Date().toISOString(),
  },
  {
    id: "booking-4",
    spaceId: "space-main",
    clientId: "user-client-1",
    date: todayStr(-2),
    startHour: 12,
    endHour: 16,
    status: "confirmed",
    totalAmount: 600,
    type: "space_only",
    createdAt: new Date().toISOString(),
  },
];

export const SEED_POSTS: Post[] = [
  {
    id: "post-1",
    authorId: "user-client-1",
    type: "status",
    text: "Just wrapped up my first recording session at Studio Complex. The Main Studio's SSL console is absolutely incredible — the low-end response alone is worth every penny. Can't wait to come back next week!",
    likes: ["user-producer-1", "user-photo-1"],
    createdAt: hoursAgo(2),
  },
  {
    id: "post-2",
    authorId: "user-producer-1",
    type: "project",
    title: "Midnight Frequencies EP",
    description:
      "New EP out now — 5 tracks of deep electronic soul. Recorded and mixed entirely here at Studio Complex over six sessions. Stream on all platforms and let me know what you think.",
    streamingLink: "https://open.spotify.com/album/example",
    likes: ["user-client-1", "user-photo-1", "user-photo-2"],
    createdAt: hoursAgo(6),
  },
  {
    id: "post-3",
    authorId: "user-producer-2",
    type: "audio",
    text: "New trap beat I cooked up overnight. Sitting at 140bpm, heavy 808s. Available for licensing — DM me.",
    audioTitle: "Dark Matter (Demo)",
    audioDuration: 203,
    audioUrl: "https://cdn.studio-complex.demo/beats/dark-matter.mp3",
    likes: ["user-client-1", "user-photo-1", "user-photo-2", "user-producer-1"],
    createdAt: hoursAgo(12),
  },
  {
    id: "post-4",
    authorId: "user-photo-1",
    type: "music_embed",
    text: "Been playing this on repeat while editing the press shots from yesterday's shoot. Pure vibe.",
    musicLink: "https://open.spotify.com/track/4iV5W9uYEdYUVa79Axb7Rh",
    musicPlatform: "spotify",
    likes: ["user-client-1", "user-producer-2"],
    createdAt: hoursAgo(24),
  },
  {
    id: "post-5",
    authorId: "user-producer-1",
    type: "audio",
    text: "Studio session snippet — testing the room mics on this ambient piece. Full track drops Friday.",
    audioTitle: "3AM Sessions (Ambient Preview)",
    audioDuration: 118,
    audioUrl: "https://cdn.studio-complex.demo/beats/3am-sessions.mp3",
    likes: ["user-client-1"],
    createdAt: hoursAgo(36),
  },
  {
    id: "post-6",
    authorId: "user-producer-2",
    type: "status",
    text: "Opening up availability next week for mixing & mastering sessions. Rate includes Aux Studio time. Two slots left for May — hit me up before they're gone.",
    likes: [],
    createdAt: hoursAgo(48),
  },
  {
    id: "post-7",
    authorId: "user-photo-2",
    type: "project",
    title: "Neon Nights — Music Video",
    description:
      "Directed the new music video for emerging artist Leo Drake. Shot entirely in the Photo/Film Studio using practical neon lighting. Full video now available on all streaming platforms.",
    streamingLink: "https://music.apple.com/us/music-video/example",
    likes: ["user-client-1", "user-producer-1", "user-photo-1"],
    createdAt: hoursAgo(72),
  },
];

export const SEED_SHORTS: ShortVideo[] = [
  {
    id: "short-1",
    authorId: "user-producer-1",
    title: "Midnight studio session 🎹",
    description: "4AM vibes in the Main Studio. Just me, the SSL, and this melody that wouldn't leave my head.",
    gradientColors: ["#1a0533", "#4a1068"],
    accentColor: "#7C5CF6",
    category: "Behind The Scenes",
    likes: ["user-client-1", "user-photo-1", "user-photo-2"],
    comments: 14,
    shares: 7,
    createdAt: hoursAgo(3),
  },
  {
    id: "short-2",
    authorId: "user-photo-2",
    title: "Lighting rig setup timelapse ⚡",
    description: "Full cyclorama setup for the Neon Nights shoot. What took 2 hours in 30 seconds.",
    gradientColors: ["#001233", "#023e8a"],
    accentColor: "#00D4FF",
    category: "Photography",
    likes: ["user-client-1", "user-producer-1"],
    comments: 8,
    shares: 12,
    createdAt: hoursAgo(8),
  },
  {
    id: "short-3",
    authorId: "user-client-1",
    title: "Vocal booth take #47 😅",
    description: "Finally nailed it. The isolation in that booth is next level — zero bleed, pure signal.",
    gradientColors: ["#0d1b2a", "#1b4332"],
    accentColor: "#00C48C",
    category: "Recording",
    likes: ["user-producer-1", "user-photo-1", "user-producer-2"],
    comments: 22,
    shares: 5,
    createdAt: hoursAgo(18),
  },
  {
    id: "short-4",
    authorId: "user-photo-1",
    title: "Golden hour portrait session ✨",
    description: "When the lighting just clicks. No editing needed — straight out of camera.",
    gradientColors: ["#2d1b00", "#7c4f00"],
    accentColor: "#FFB020",
    category: "Photography",
    likes: ["user-client-1", "user-producer-2"],
    comments: 31,
    shares: 19,
    createdAt: hoursAgo(32),
  },
  {
    id: "short-5",
    authorId: "user-producer-2",
    title: "808 bass design from scratch 🔊",
    description: "How I built this bass patch in Serum — starting from a sine wave and getting that chest-thump.",
    gradientColors: ["#1a0000", "#5c0000"],
    accentColor: "#FF6B6B",
    category: "Production Tutorial",
    likes: ["user-producer-1", "user-client-1", "user-photo-2"],
    comments: 45,
    shares: 28,
    createdAt: hoursAgo(50),
  },
  {
    id: "short-6",
    authorId: "user-photo-2",
    title: "Short film — Black & White 🎞️",
    description: "30-second excerpt from 'Static', a noir short we shot here last month.",
    gradientColors: ["#111111", "#333333"],
    accentColor: "#aaaaaa",
    category: "Film",
    likes: ["user-client-1", "user-photo-1", "user-producer-1", "user-producer-2"],
    comments: 17,
    shares: 11,
    createdAt: hoursAgo(96),
  },
];
