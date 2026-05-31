import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type Lang = "en" | "es";

const translations = {
  en: {
    // Tabs
    home: "Home",
    explore: "Explore",
    feed: "Community",
    shorts: "Shorts",
    bookings: "Bookings",
    calendar: "Calendar",
    profile: "Profile",
    sessions: "Sessions",
    dashboard: "Dashboard",
    // Feed
    communityFeed: "Community",
    studioFeed: "Studio feed & updates",
    whatsOnMind: "What's on your mind?",
    post: "Post",
    allPosts: "All",
    updates: "Updates",
    projects: "Projects",
    audioLabel: "Audio",
    music: "Music",
    like: "Like",
    comment: "Comment",
    share: "Share",
    noPosts: "No posts yet",
    beFirst: "Be the first to share something with the community",
    createPost: "Create a post",
    // Shorts
    shortsTitle: "Shorts",
    forYou: "For You",
    // Profile & Settings
    profileTitle: "Profile",
    settings: "Settings",
    configuracion: "Settings",
    language: "Language",
    appLanguage: "App Language",
    languageSubtitle: "Switch the entire app between English and Spanish",
    english: "English",
    spanish: "Español",
    signOut: "Sign Out",
    signOutConfirm: "Are you sure you want to sign out?",
    cancel: "Cancel",
    notifications: "Notifications",
    notifDesc: "Booking confirmations and reminders",
    profileDetails: "Profile Details",
    edit: "Edit",
    save: "Save",
    fullName: "Full Name",
    email: "Email",
    phone: "Phone",
    bio: "Bio",
    nobio: "No bio added yet.",
    specialties: "Specialties",
    hourlyRate: "Hourly Rate",
    streamingProfiles: "Streaming Profiles",
    streamingSubtitle: "Link your profiles to display on your public page",
    saveLinks: "Save Links",
    saving: "Saving...",
    posts: "Posts",
    likes: "Likes",
    verified: "Verified",
    pendingApproval: "Pending admin approval — you won't appear in searches until approved.",
    verifiedPro: "Verified professional — clients can book sessions with you.",
    preferences: "Preferences",
    // New Post
    newPost: "New Post",
    publishCancel: "Cancel",
    publish: "Publish",
    statusUpdate: "Status Update",
    shareQuick: "Share a quick update or announcement",
    projectType: "Project",
    showcaseRelease: "Showcase a release or music video",
    musicShare: "Music Share",
    pasteMusicLink: "Paste a Spotify or Apple Music link",
    audioTrack: "Audio Track",
    shareABeat: "Share a beat, preview, or voice note",
    postType: "POST TYPE",
    postingTo: "Posting to Community Feed",
    statusPlaceholder: "What's on your mind? Share a studio update, availability, or announcement...",
    captionOptional: "Add a caption (optional)...",
    projectTitle: "Project title (e.g. Midnight Frequencies EP)",
    projectDesc: "Describe your project — the story behind it, where it was made...",
    streamingLink: "Streaming link (Spotify, Apple Music, YouTube...)",
    pasteSpotify: "Paste Spotify or Apple Music link...",
    supportedLinks: "Supported: open.spotify.com, music.apple.com",
    audioTitle: "Track title (e.g. Midnight Freestyle)",
    audioDuration: "Duration (seconds)",
    audioUrl: "Audio file URL (optional)",
    writeCaption: "Write a caption for your audio post...",
    // Auth
    signIn: "Sign In",
    createAccount: "Create Account",
    emailLabel: "Email",
    passwordLabel: "Password",
    nameLabel: "Full Name",
    phoneLabel: "Phone Number",
    newToStudio: "New to Studio?",
    alreadyHaveAccount: "Already have an account?",
    signingIn: "Signing in...",
    creating: "Creating account...",
    // Verification
    verifyEmail: "Verify Your Email",
    verifyPhone: "Verify Your Phone",
    verifyEmailSubtitle: "We sent a 6-digit code to",
    verifyPhoneSubtitle: "We sent a 6-digit code to",
    enterCode: "Enter Code",
    verify: "Verify",
    verifying: "Verifying...",
    resendCode: "Resend Code",
    demoHint: "Demo: use code 123456",
    // Explore
    exploreTitle: "Explore",
    discoverSpaces: "Discover spaces & talent",
    spaces: "Spaces",
    talent: "Talent",
    bookNow: "Book Now",
    viewProfile: "View Profile",
    // Bookings
    myBookings: "My Bookings",
    upcomingBookings: "Upcoming",
    pastBookings: "Past",
    noBookings: "No bookings yet",
    bookASession: "Book a Session",
    // General
    perHour: "/hr",
    close: "Close",
    back: "Back",
  },
  es: {
    // Tabs
    home: "Inicio",
    explore: "Explorar",
    feed: "Comunidad",
    shorts: "Cortos",
    bookings: "Reservas",
    calendar: "Calendario",
    profile: "Perfil",
    sessions: "Sesiones",
    dashboard: "Panel",
    // Feed
    communityFeed: "Comunidad",
    studioFeed: "Feed del estudio y actualizaciones",
    whatsOnMind: "¿Qué tienes en mente?",
    post: "Publicar",
    allPosts: "Todo",
    updates: "Actualizaciones",
    projects: "Proyectos",
    audioLabel: "Audio",
    music: "Música",
    like: "Me gusta",
    comment: "Comentar",
    share: "Compartir",
    noPosts: "Sin publicaciones aún",
    beFirst: "Sé el primero en compartir algo con la comunidad",
    createPost: "Crear publicación",
    // Shorts
    shortsTitle: "Cortos",
    forYou: "Para ti",
    // Profile & Settings
    profileTitle: "Perfil",
    settings: "Configuración",
    configuracion: "Configuración",
    language: "Idioma",
    appLanguage: "Idioma de la app",
    languageSubtitle: "Cambia la app entre inglés y español",
    english: "English",
    spanish: "Español",
    signOut: "Cerrar sesión",
    signOutConfirm: "¿Estás seguro de que quieres cerrar sesión?",
    cancel: "Cancelar",
    notifications: "Notificaciones",
    notifDesc: "Confirmaciones de reservas y recordatorios",
    profileDetails: "Detalles del perfil",
    edit: "Editar",
    save: "Guardar",
    fullName: "Nombre completo",
    email: "Correo electrónico",
    phone: "Teléfono",
    bio: "Biografía",
    nobio: "Sin biografía aún.",
    specialties: "Especialidades",
    hourlyRate: "Tarifa por hora",
    streamingProfiles: "Perfiles de streaming",
    streamingSubtitle: "Vincula tus perfiles para mostrarlos en tu página pública",
    saveLinks: "Guardar enlaces",
    saving: "Guardando...",
    posts: "Publicaciones",
    likes: "Me gustas",
    verified: "Verificado",
    pendingApproval: "Aprobación pendiente — no aparecerás en búsquedas hasta que se apruebe.",
    verifiedPro: "Profesional verificado — los clientes pueden reservar sesiones contigo.",
    preferences: "Preferencias",
    // New Post
    newPost: "Nueva publicación",
    publishCancel: "Cancelar",
    publish: "Publicar",
    statusUpdate: "Estado",
    shareQuick: "Comparte una actualización rápida o anuncio",
    projectType: "Proyecto",
    showcaseRelease: "Muestra un lanzamiento o video musical",
    musicShare: "Compartir música",
    pasteMusicLink: "Pega un enlace de Spotify o Apple Music",
    audioTrack: "Pista de audio",
    shareABeat: "Comparte un beat, vista previa o nota de voz",
    postType: "TIPO DE PUBLICACIÓN",
    postingTo: "Publicando en el Feed de la Comunidad",
    statusPlaceholder: "¿Qué tienes en mente? Comparte una actualización del estudio, disponibilidad o anuncio...",
    captionOptional: "Añade un pie de foto (opcional)...",
    projectTitle: "Título del proyecto (ej. EP Midnight Frequencies)",
    projectDesc: "Describe tu proyecto — la historia detrás, dónde se hizo...",
    streamingLink: "Enlace de streaming (Spotify, Apple Music, YouTube...)",
    pasteSpotify: "Pega un enlace de Spotify o Apple Music...",
    supportedLinks: "Compatible: open.spotify.com, music.apple.com",
    audioTitle: "Título de la pista (ej. Midnight Freestyle)",
    audioDuration: "Duración (segundos)",
    audioUrl: "URL del archivo de audio (opcional)",
    writeCaption: "Escribe un pie de foto para tu publicación de audio...",
    // Auth
    signIn: "Iniciar sesión",
    createAccount: "Crear cuenta",
    emailLabel: "Correo electrónico",
    passwordLabel: "Contraseña",
    nameLabel: "Nombre completo",
    phoneLabel: "Número de teléfono",
    newToStudio: "¿Nuevo en Studio?",
    alreadyHaveAccount: "¿Ya tienes una cuenta?",
    signingIn: "Iniciando sesión...",
    creating: "Creando cuenta...",
    // Verification
    verifyEmail: "Verifica tu correo",
    verifyPhone: "Verifica tu teléfono",
    verifyEmailSubtitle: "Enviamos un código de 6 dígitos a",
    verifyPhoneSubtitle: "Enviamos un código de 6 dígitos a",
    enterCode: "Ingresar código",
    verify: "Verificar",
    verifying: "Verificando...",
    resendCode: "Reenviar código",
    demoHint: "Demo: usa el código 123456",
    // Explore
    exploreTitle: "Explorar",
    discoverSpaces: "Descubre espacios y talentos",
    spaces: "Espacios",
    talent: "Talento",
    bookNow: "Reservar ahora",
    viewProfile: "Ver perfil",
    // Bookings
    myBookings: "Mis reservas",
    upcomingBookings: "Próximas",
    pastBookings: "Pasadas",
    noBookings: "Sin reservas aún",
    bookASession: "Reservar una sesión",
    // General
    perHour: "/hr",
    close: "Cerrar",
    back: "Atrás",
  },
} as const;

export type TKey = keyof typeof translations.en;

interface LanguageContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: TKey) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  t: (k) => translations.en[k],
});

const LANG_KEY = "@studio_lang";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    AsyncStorage.getItem(LANG_KEY).then((v) => {
      if (v === "en" || v === "es") setLangState(v);
    });
  }, []);

  const setLang = useCallback(async (l: Lang) => {
    setLangState(l);
    await AsyncStorage.setItem(LANG_KEY, l);
  }, []);

  const t = useCallback(
    (key: TKey): string => translations[lang][key] ?? translations.en[key],
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}
