import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Linking from "expo-linking";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/context/AuthContext";
import { useApp } from "@/context/AppContext";
import { useLang, type Lang } from "@/context/LanguageContext";
import { useColors } from "@/hooks/useColors";

const ROLE_COLORS: Record<string, string> = {
  client: "#00D4FF",
  producer: "#7C5CF6",
  photographer: "#00C48C",
  admin: "#FFB020",
};

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout, updateUser } = useAuth();
  const { posts } = useApp();
  const { t, lang, setLang } = useLang();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [spotifyUrl, setSpotifyUrl] = useState(user?.spotifyUrl ?? "");
  const [appleMusicUrl, setAppleMusicUrl] = useState(user?.appleMusicUrl ?? "");
  const [notifications, setNotifications] = useState(true);
  const [savingLinks, setSavingLinks] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const s = styles(colors);

  if (!user) return null;

  const roleColor = ROLE_COLORS[user.role] ?? colors.primary;
  const topPad = insets.top + (Platform.OS === "web" ? 67 : 16);
  const myPosts = posts.filter((p) => p.authorId === user.id);

  function handleLogout() {
    if (Platform.OS === "web") { logout(); return; }
    Alert.alert(t("signOut"), t("signOutConfirm"), [
      { text: t("cancel"), style: "cancel" },
      {
        text: t("signOut"),
        style: "destructive",
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          logout();
        },
      },
    ]);
  }

  async function handleSaveProfile() {
    if (editing) {
      await updateUser({ name: name.trim() || user!.name, bio: bio.trim() || undefined });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setEditing(!editing);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  async function handleSaveLinks() {
    setSavingLinks(true);
    await updateUser({
      spotifyUrl: spotifyUrl.trim() || undefined,
      appleMusicUrl: appleMusicUrl.trim() || undefined,
    });
    setSavingLinks(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  function openLink(url: string) {
    Linking.openURL(url).catch(() => {});
  }

  function handleLangSelect(l: Lang) {
    setLang(l);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  const hasStreamingLinks = user.spotifyUrl || user.appleMusicUrl;

  return (
    <ScrollView
      style={[s.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[s.scroll, { paddingTop: topPad, paddingBottom: insets.bottom + 100 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={s.profileHeader}>
        <View style={s.avatarWrap}>
          <View style={[s.avatar, { backgroundColor: user.avatarColor ?? roleColor }]}>
            <Text style={s.avatarText}>{user.name.charAt(0).toUpperCase()}</Text>
          </View>
          {user.emailVerified && user.phoneVerified && (
            <View style={[s.verifiedBadge, { backgroundColor: colors.success }]}>
              <Feather name="check" size={9} color="#fff" />
            </View>
          )}
        </View>
        <View style={s.profileInfo}>
          <Text style={[s.profileName, { color: colors.foreground }]}>{user.name}</Text>
          <Text style={[s.profileEmail, { color: colors.mutedForeground }]}>{user.email}</Text>
          <View style={[s.roleBadge, { backgroundColor: `${roleColor}15`, borderColor: `${roleColor}30` }]}>
            <Text style={[s.roleText, { color: roleColor }]}>
              {user.role === "client" ? "Client / Artist"
                : user.role === "producer" ? "Producer"
                : user.role === "photographer" ? "Photographer / Director"
                : "Studio Admin"}
            </Text>
          </View>
        </View>
      </View>

      <View style={s.statsRow}>
        <View style={[s.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[s.statValue, { color: colors.foreground }]}>{myPosts.length}</Text>
          <Text style={[s.statLabel, { color: colors.mutedForeground }]}>{t("posts")}</Text>
        </View>
        <View style={[s.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[s.statValue, { color: colors.foreground }]}>
            {myPosts.reduce((sum, p) => sum + p.likes.length, 0)}
          </Text>
          <Text style={[s.statLabel, { color: colors.mutedForeground }]}>{t("likes")}</Text>
        </View>
        {user.emailVerified && (
          <View style={[s.statBox, { backgroundColor: `${colors.success}10`, borderColor: `${colors.success}20` }]}>
            <Feather name="shield" size={18} color={colors.success} />
            <Text style={[s.statLabel, { color: colors.success }]}>{t("verified")}</Text>
          </View>
        )}
      </View>

      {(user.role === "producer" || user.role === "photographer") && !user.approved && (
        <View style={[s.banner, { backgroundColor: `${colors.warning}12`, borderColor: `${colors.warning}25` }]}>
          <Feather name="clock" size={14} color={colors.warning} />
          <Text style={[s.bannerText, { color: colors.warning }]}>{t("pendingApproval")}</Text>
        </View>
      )}
      {(user.role === "producer" || user.role === "photographer") && user.approved && (
        <View style={[s.banner, { backgroundColor: `${colors.success}12`, borderColor: `${colors.success}25` }]}>
          <Feather name="check-circle" size={14} color={colors.success} />
          <Text style={[s.bannerText, { color: colors.success }]}>{t("verifiedPro")}</Text>
        </View>
      )}

      <View style={s.section}>
        <View style={s.sectionHeader}>
          <Text style={[s.sectionTitle, { color: colors.foreground }]}>{t("profileDetails")}</Text>
          <TouchableOpacity
            style={[s.editBtn, editing && { backgroundColor: colors.primary }]}
            onPress={handleSaveProfile}
          >
            <Feather name={editing ? "check" : "edit-2"} size={13} color={editing ? "#fff" : colors.foreground} />
            <Text style={[s.editBtnText, { color: editing ? "#fff" : colors.foreground }]}>
              {editing ? t("save") : t("edit")}
            </Text>
          </TouchableOpacity>
        </View>
        <View style={[s.field, { borderColor: colors.border }]}>
          <Text style={[s.fieldLabel, { color: colors.mutedForeground }]}>{t("fullName")}</Text>
          {editing ? (
            <TextInput style={[s.fieldInput, { color: colors.foreground, borderColor: colors.border }]} value={name} onChangeText={setName} placeholderTextColor={colors.mutedForeground} />
          ) : (
            <Text style={[s.fieldValue, { color: colors.foreground }]}>{user.name}</Text>
          )}
        </View>
        <View style={[s.field, { borderColor: colors.border }]}>
          <Text style={[s.fieldLabel, { color: colors.mutedForeground }]}>{t("email")}</Text>
          <View style={s.fieldRow}>
            <Text style={[s.fieldValue, { color: colors.foreground }]}>{user.email}</Text>
            {user.emailVerified && (
              <View style={[s.miniVerified, { backgroundColor: `${colors.success}15` }]}>
                <Feather name="check" size={10} color={colors.success} />
                <Text style={[s.miniVerifiedText, { color: colors.success }]}>{t("verified")}</Text>
              </View>
            )}
          </View>
        </View>
        {user.phone && (
          <View style={[s.field, { borderColor: colors.border }]}>
            <Text style={[s.fieldLabel, { color: colors.mutedForeground }]}>{t("phone")}</Text>
            <View style={s.fieldRow}>
              <Text style={[s.fieldValue, { color: colors.foreground }]}>
                {"••••" + user.phone.replace(/\D/g, "").slice(-4)}
              </Text>
              {user.phoneVerified && (
                <View style={[s.miniVerified, { backgroundColor: `${colors.success}15` }]}>
                  <Feather name="check" size={10} color={colors.success} />
                  <Text style={[s.miniVerifiedText, { color: colors.success }]}>{t("verified")}</Text>
                </View>
              )}
            </View>
          </View>
        )}
        {(user.role !== "admin") && (
          <View style={[s.field, { borderColor: "transparent" }]}>
            <Text style={[s.fieldLabel, { color: colors.mutedForeground }]}>{t("bio")}</Text>
            {editing ? (
              <TextInput
                style={[s.fieldInput, s.bioInput, { color: colors.foreground, borderColor: colors.border }]}
                value={bio}
                onChangeText={setBio}
                multiline
                numberOfLines={3}
                placeholderTextColor={colors.mutedForeground}
                placeholder="Tell the community about yourself..."
              />
            ) : (
              <Text style={[s.fieldValue, { color: colors.foreground, lineHeight: 20 }]}>
                {user.bio ?? t("nobio")}
              </Text>
            )}
          </View>
        )}
        {(user.role === "producer" || user.role === "photographer") && user.specialties && (
          <View style={[s.field, { borderColor: colors.border }]}>
            <Text style={[s.fieldLabel, { color: colors.mutedForeground }]}>{t("specialties")}</Text>
            <View style={s.tagsWrap}>
              {user.specialties.map((sp) => (
                <View key={sp} style={[s.tag, { backgroundColor: `${roleColor}15`, borderColor: `${roleColor}25` }]}>
                  <Text style={[s.tagText, { color: roleColor }]}>{sp}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
        {(user.role === "producer" || user.role === "photographer") && user.hourlyRate && (
          <View style={[s.field, { borderColor: "transparent" }]}>
            <Text style={[s.fieldLabel, { color: colors.mutedForeground }]}>{t("hourlyRate")}</Text>
            <Text style={[s.rateValue, { color: roleColor }]}>
              ${user.hourlyRate}<Text style={[s.rateUnit, { color: colors.mutedForeground }]}>{t("perHour")}</Text>
            </Text>
          </View>
        )}
      </View>

      <View style={s.section}>
        <View style={s.sectionHeader}>
          <View style={s.sectionTitleRow}>
            <Feather name="music" size={15} color={colors.foreground} />
            <Text style={[s.sectionTitle, { color: colors.foreground }]}>{t("streamingProfiles")}</Text>
          </View>
        </View>
        <Text style={[s.streamingSub, { color: colors.mutedForeground }]}>{t("streamingSubtitle")}</Text>
        {hasStreamingLinks && (
          <View style={s.streamingBadgesRow}>
            {user.spotifyUrl && (
              <TouchableOpacity style={[s.streamingBadge, { backgroundColor: "#1DB95415", borderColor: "#1DB95430" }]} onPress={() => openLink(user.spotifyUrl!)} activeOpacity={0.8}>
                <Feather name="music" size={14} color="#1DB954" />
                <Text style={[s.streamingBadgeText, { color: "#1DB954" }]}>Spotify</Text>
                <Feather name="external-link" size={11} color="#1DB95480" />
              </TouchableOpacity>
            )}
            {user.appleMusicUrl && (
              <TouchableOpacity style={[s.streamingBadge, { backgroundColor: "#FC3C4415", borderColor: "#FC3C4430" }]} onPress={() => openLink(user.appleMusicUrl!)} activeOpacity={0.8}>
                <Feather name="headphones" size={14} color="#FC3C44" />
                <Text style={[s.streamingBadgeText, { color: "#FC3C44" }]}>Apple Music</Text>
                <Feather name="external-link" size={11} color="#FC3C4480" />
              </TouchableOpacity>
            )}
          </View>
        )}
        <View style={s.streamingFields}>
          <View style={[s.streamingInput, { borderColor: spotifyUrl ? "#1DB954" : colors.border, backgroundColor: colors.input }]}>
            <View style={[s.streamingIcon, { backgroundColor: "#1DB95415" }]}>
              <Feather name="music" size={14} color="#1DB954" />
            </View>
            <TextInput
              style={[s.streamingField, { color: colors.foreground }]}
              placeholder="open.spotify.com/artist/..."
              placeholderTextColor={colors.mutedForeground}
              value={spotifyUrl}
              onChangeText={setSpotifyUrl}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
            />
            {spotifyUrl.length > 0 && <TouchableOpacity onPress={() => setSpotifyUrl("")}><Feather name="x" size={14} color={colors.mutedForeground} /></TouchableOpacity>}
          </View>
          <View style={[s.streamingInput, { borderColor: appleMusicUrl ? "#FC3C44" : colors.border, backgroundColor: colors.input }]}>
            <View style={[s.streamingIcon, { backgroundColor: "#FC3C4415" }]}>
              <Feather name="headphones" size={14} color="#FC3C44" />
            </View>
            <TextInput
              style={[s.streamingField, { color: colors.foreground }]}
              placeholder="music.apple.com/us/artist/..."
              placeholderTextColor={colors.mutedForeground}
              value={appleMusicUrl}
              onChangeText={setAppleMusicUrl}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
            />
            {appleMusicUrl.length > 0 && <TouchableOpacity onPress={() => setAppleMusicUrl("")}><Feather name="x" size={14} color={colors.mutedForeground} /></TouchableOpacity>}
          </View>
          <TouchableOpacity
            style={[s.saveLinksBtn, { borderColor: colors.primary, opacity: savingLinks ? 0.7 : 1 }]}
            onPress={handleSaveLinks}
            disabled={savingLinks}
            activeOpacity={0.85}
          >
            <Feather name="save" size={14} color={colors.primary} />
            <Text style={[s.saveLinksBtnText, { color: colors.primary }]}>
              {savingLinks ? t("saving") : t("saveLinks")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={s.section}>
        <TouchableOpacity
          style={s.sectionHeader}
          onPress={() => { setSettingsOpen((o) => !o); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
          activeOpacity={0.8}
        >
          <View style={s.sectionTitleRow}>
            <Feather name="settings" size={15} color={colors.foreground} />
            <Text style={[s.sectionTitle, { color: colors.foreground }]}>{t("settings")}</Text>
          </View>
          <Feather name={settingsOpen ? "chevron-up" : "chevron-down"} size={16} color={colors.mutedForeground} />
        </TouchableOpacity>

        {settingsOpen && (
          <>
            <View style={[s.settingRow, { borderColor: colors.border }]}>
              <View>
                <Text style={[s.settingLabel, { color: colors.foreground }]}>{t("notifications")}</Text>
                <Text style={[s.settingDesc, { color: colors.mutedForeground }]}>{t("notifDesc")}</Text>
              </View>
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: colors.border, true: `${colors.primary}60` }}
                thumbColor={notifications ? colors.primary : colors.mutedForeground}
              />
            </View>

            <View style={[s.langSection, { borderColor: colors.border }]}>
              <View style={s.langHeader}>
                <Feather name="globe" size={14} color={colors.foreground} />
                <View>
                  <Text style={[s.settingLabel, { color: colors.foreground }]}>{t("appLanguage")}</Text>
                  <Text style={[s.settingDesc, { color: colors.mutedForeground }]}>{t("languageSubtitle")}</Text>
                </View>
              </View>
              <View style={s.langOptions}>
                {(["en", "es"] as Lang[]).map((l) => {
                  const active = lang === l;
                  const label = l === "en" ? t("english") : t("spanish");
                  const flag = l === "en" ? "🇺🇸" : "🇪🇸";
                  return (
                    <TouchableOpacity
                      key={l}
                      style={[
                        s.langOption,
                        {
                          backgroundColor: active ? `${colors.primary}15` : colors.input,
                          borderColor: active ? colors.primary : colors.border,
                        },
                      ]}
                      onPress={() => handleLangSelect(l)}
                      activeOpacity={0.8}
                    >
                      <Text style={s.langFlag}>{flag}</Text>
                      <Text style={[s.langLabel, { color: active ? colors.primary : colors.foreground }]}>
                        {label}
                      </Text>
                      {active && <Feather name="check" size={14} color={colors.primary} />}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </>
        )}
      </View>

      <TouchableOpacity
        style={[s.logoutBtn, { borderColor: colors.destructive }]}
        onPress={handleLogout}
        activeOpacity={0.8}
      >
        <Feather name="log-out" size={15} color={colors.destructive} />
        <Text style={[s.logoutText, { color: colors.destructive }]}>{t("signOut")}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    root: { flex: 1 },
    scroll: { paddingHorizontal: 20 },
    profileHeader: { flexDirection: "row", alignItems: "center", gap: 16, marginBottom: 16 },
    avatarWrap: { position: "relative" },
    avatar: { width: 70, height: 70, borderRadius: 35, alignItems: "center", justifyContent: "center" },
    avatarText: { fontSize: 26, fontFamily: "Inter_700Bold", color: "#fff" },
    verifiedBadge: { position: "absolute", bottom: 2, right: 2, width: 18, height: 18, borderRadius: 9, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: colors.background },
    profileInfo: { flex: 1 },
    profileName: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 2 },
    profileEmail: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 6 },
    roleBadge: { alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
    roleText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
    statsRow: { flexDirection: "row", gap: 10, marginBottom: 16 },
    statBox: { flex: 1, alignItems: "center", paddingVertical: 12, borderRadius: 12, borderWidth: 1, gap: 2 },
    statValue: { fontSize: 20, fontFamily: "Inter_700Bold" },
    statLabel: { fontSize: 11, fontFamily: "Inter_500Medium" },
    banner: { flexDirection: "row", alignItems: "flex-start", gap: 8, padding: 12, borderRadius: 10, borderWidth: 1, marginBottom: 16 },
    bannerText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
    section: { marginBottom: 24 },
    sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
    sectionTitleRow: { flexDirection: "row", alignItems: "center", gap: 7 },
    sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
    streamingSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 12, marginTop: -10 },
    streamingBadgesRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
    streamingBadge: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, borderWidth: 1 },
    streamingBadgeText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
    streamingFields: { gap: 10 },
    streamingInput: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderRadius: 12, paddingHorizontal: 10, height: 48, gap: 8 },
    streamingIcon: { width: 30, height: 30, borderRadius: 8, alignItems: "center", justifyContent: "center" },
    streamingField: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular" },
    saveLinksBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7, height: 44, borderRadius: 12, borderWidth: 1.5 },
    saveLinksBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
    editBtn: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: colors.secondary, borderWidth: 1, borderColor: colors.border },
    editBtnText: { fontSize: 12, fontFamily: "Inter_500Medium" },
    field: { borderBottomWidth: 1, paddingVertical: 14 },
    fieldLabel: { fontSize: 11, fontFamily: "Inter_500Medium", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 },
    fieldValue: { fontSize: 15, fontFamily: "Inter_400Regular" },
    fieldRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    miniVerified: { flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 10 },
    miniVerifiedText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
    fieldInput: { fontSize: 15, fontFamily: "Inter_400Regular", borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8 },
    bioInput: { height: 80, textAlignVertical: "top" },
    tagsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 4 },
    tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
    tagText: { fontSize: 12, fontFamily: "Inter_500Medium" },
    rateValue: { fontSize: 24, fontFamily: "Inter_700Bold" },
    rateUnit: { fontSize: 14, fontFamily: "Inter_400Regular" },
    settingRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 14, borderBottomWidth: 1 },
    settingLabel: { fontSize: 15, fontFamily: "Inter_500Medium", marginBottom: 2 },
    settingDesc: { fontSize: 12, fontFamily: "Inter_400Regular" },
    langSection: { borderBottomWidth: 1, paddingVertical: 14 },
    langHeader: { flexDirection: "row", alignItems: "flex-start", gap: 10, marginBottom: 12 },
    langOptions: { flexDirection: "row", gap: 10 },
    langOption: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 12, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1.5 },
    langFlag: { fontSize: 18 },
    langLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", flex: 1 },
    logoutBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, height: 50, borderRadius: 12, borderWidth: 1.5, marginBottom: 20 },
    logoutText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  });
}
