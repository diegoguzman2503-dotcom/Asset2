export type UserRole = "client" | "producer" | "photographer" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  bio?: string;
  specialties?: string[];
  hourlyRate?: number;
  approved?: boolean;
  avatarColor?: string;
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

export const SEED_USERS: User[] = [
  {
    id: "user-admin",
    name: "Studio Admin",
    email: "admin@studio.com",
    password: "admin123",
    role: "admin",
    avatarColor: "#7C5CF6",
  },
  {
    id: "user-client-1",
    name: "Alex Rivera",
    email: "alex@demo.com",
    password: "demo123",
    role: "client",
    bio: "Independent artist releasing my debut album.",
    avatarColor: "#00D4FF",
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
