import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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
import { useColors } from "@/hooks/useColors";

const ROLE_LABELS: Record<string, string> = {
  client: "Client / Artist",
  producer: "Producer",
  photographer: "Photographer / Director",
  admin: "Studio Administrator",
};

const ROLE_COLORS: Record<string, string> = {
  client: "#00D4FF",
  producer: "#7C5CF6",
  photographer: "#00C48C",
  admin: "#FFB020",
};

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [notifications, setNotifications] = useState(true);

  const s = styles(colors);

  if (!user) return null;

  const roleColor = ROLE_COLORS[user.role] ?? colors.primary;
  const topPad = insets.top + (Platform.OS === "web" ? 67 : 16);

  function handleLogout() {
    if (Platform.OS === "web") {
      logout();
      return;
    }
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          logout();
        },
      },
    ]);
  }

  return (
    <ScrollView
      style={[s.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        s.scroll,
        { paddingTop: topPad, paddingBottom: insets.bottom + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={s.profileHeader}>
        <View
          style={[s.avatar, { backgroundColor: user.avatarColor ?? roleColor }]}
        >
          <Text style={s.avatarText}>{user.name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={s.profileInfo}>
          <Text style={s.profileName}>{user.name}</Text>
          <Text style={[s.profileEmail, { color: colors.mutedForeground }]}>
            {user.email}
          </Text>
          <View
            style={[
              s.roleBadge,
              { backgroundColor: `${roleColor}15`, borderColor: `${roleColor}30` },
            ]}
          >
            <Text style={[s.roleText, { color: roleColor }]}>
              {ROLE_LABELS[user.role]}
            </Text>
          </View>
        </View>
      </View>

      {(user.role === "producer" || user.role === "photographer") &&
        !user.approved && (
          <View
            style={[
              s.pendingBanner,
              {
                backgroundColor: `${colors.warning}12`,
                borderColor: `${colors.warning}25`,
              },
            ]}
          >
            <Feather name="clock" size={14} color={colors.warning} />
            <Text style={[s.pendingText, { color: colors.warning }]}>
              Pending admin approval — you won't appear in searches until approved.
            </Text>
          </View>
        )}

      {(user.role === "producer" || user.role === "photographer") &&
        user.approved && (
          <View
            style={[
              s.approvedBanner,
              {
                backgroundColor: `${colors.success}12`,
                borderColor: `${colors.success}25`,
              },
            ]}
          >
            <Feather name="check-circle" size={14} color={colors.success} />
            <Text style={[s.approvedText, { color: colors.success }]}>
              Verified professional — clients can book sessions with you.
            </Text>
          </View>
        )}

      <View style={s.section}>
        <View style={s.sectionHeader}>
          <Text style={s.sectionTitle}>Profile Details</Text>
          <TouchableOpacity
            style={[
              s.editBtn,
              editing && { backgroundColor: colors.primary },
            ]}
            onPress={() => {
              setEditing(!editing);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          >
            <Feather
              name={editing ? "check" : "edit-2"}
              size={13}
              color={editing ? "#fff" : colors.foreground}
            />
            <Text
              style={[s.editBtnText, editing && { color: "#fff" }]}
            >
              {editing ? "Save" : "Edit"}
            </Text>
          </TouchableOpacity>
        </View>

        <View
          style={[s.fieldBlock, { borderColor: colors.border }]}
        >
          <Text style={[s.fieldLabel, { color: colors.mutedForeground }]}>
            Full Name
          </Text>
          {editing ? (
            <TextInput
              style={[s.fieldInput, { color: colors.foreground, borderColor: colors.border }]}
              value={name}
              onChangeText={setName}
              placeholderTextColor={colors.mutedForeground}
            />
          ) : (
            <Text style={[s.fieldValue, { color: colors.foreground }]}>{user.name}</Text>
          )}
        </View>

        <View style={[s.fieldBlock, { borderColor: colors.border }]}>
          <Text style={[s.fieldLabel, { color: colors.mutedForeground }]}>Email</Text>
          <Text style={[s.fieldValue, { color: colors.foreground }]}>{user.email}</Text>
        </View>

        {(user.role === "producer" || user.role === "photographer") && (
          <View style={[s.fieldBlock, { borderColor: colors.border }]}>
            <Text style={[s.fieldLabel, { color: colors.mutedForeground }]}>Bio</Text>
            {editing ? (
              <TextInput
                style={[
                  s.fieldInput,
                  s.bioInput,
                  { color: colors.foreground, borderColor: colors.border },
                ]}
                value={bio}
                onChangeText={setBio}
                multiline
                numberOfLines={3}
                placeholderTextColor={colors.mutedForeground}
                placeholder="Tell clients about yourself..."
              />
            ) : (
              <Text style={[s.fieldValue, { color: colors.foreground, lineHeight: 20 }]}>
                {user.bio ?? "No bio added yet."}
              </Text>
            )}
          </View>
        )}

        {(user.role === "producer" || user.role === "photographer") &&
          user.specialties && (
            <View style={[s.fieldBlock, { borderColor: colors.border }]}>
              <Text style={[s.fieldLabel, { color: colors.mutedForeground }]}>
                Specialties
              </Text>
              <View style={s.tagsWrap}>
                {user.specialties.map((sp) => (
                  <View
                    key={sp}
                    style={[
                      s.tag,
                      {
                        backgroundColor: `${roleColor}15`,
                        borderColor: `${roleColor}25`,
                      },
                    ]}
                  >
                    <Text style={[s.tagText, { color: roleColor }]}>{sp}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

        {(user.role === "producer" || user.role === "photographer") &&
          user.hourlyRate && (
            <View style={[s.fieldBlock, { borderColor: "transparent" }]}>
              <Text style={[s.fieldLabel, { color: colors.mutedForeground }]}>
                Hourly Rate
              </Text>
              <Text style={[s.rateValue, { color: roleColor }]}>
                ${user.hourlyRate}
                <Text style={[s.rateUnit, { color: colors.mutedForeground }]}>
                  /hr
                </Text>
              </Text>
            </View>
          )}
      </View>

      <View style={s.section}>
        <Text style={s.sectionTitle}>Preferences</Text>
        <View style={[s.settingRow, { borderColor: colors.border }]}>
          <View>
            <Text style={[s.settingLabel, { color: colors.foreground }]}>
              Notifications
            </Text>
            <Text style={[s.settingDesc, { color: colors.mutedForeground }]}>
              Booking confirmations and reminders
            </Text>
          </View>
          <Switch
            value={notifications}
            onValueChange={setNotifications}
            trackColor={{ false: colors.border, true: `${colors.primary}60` }}
            thumbColor={notifications ? colors.primary : colors.mutedForeground}
          />
        </View>
      </View>

      <TouchableOpacity
        style={[s.logoutBtn, { borderColor: colors.destructive }]}
        onPress={handleLogout}
        activeOpacity={0.8}
      >
        <Feather name="log-out" size={15} color={colors.destructive} />
        <Text style={[s.logoutText, { color: colors.destructive }]}>Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    root: { flex: 1 },
    scroll: { paddingHorizontal: 20 },
    profileHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 16,
      marginBottom: 20,
    },
    avatar: {
      width: 70,
      height: 70,
      borderRadius: 35,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarText: { fontSize: 26, fontFamily: "Inter_700Bold", color: "#fff" },
    profileInfo: { flex: 1 },
    profileName: {
      fontSize: 20,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      marginBottom: 2,
    },
    profileEmail: {
      fontSize: 13,
      fontFamily: "Inter_400Regular",
      marginBottom: 6,
    },
    roleBadge: {
      alignSelf: "flex-start",
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 20,
      borderWidth: 1,
    },
    roleText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
    pendingBanner: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 8,
      padding: 12,
      borderRadius: 10,
      borderWidth: 1,
      marginBottom: 16,
    },
    pendingText: {
      flex: 1,
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      lineHeight: 18,
    },
    approvedBanner: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      padding: 12,
      borderRadius: 10,
      borderWidth: 1,
      marginBottom: 16,
    },
    approvedText: { fontSize: 12, fontFamily: "Inter_500Medium" },
    section: { marginBottom: 24 },
    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 14,
    },
    sectionTitle: {
      fontSize: 16,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    editBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
      backgroundColor: colors.secondary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    editBtnText: {
      fontSize: 12,
      fontFamily: "Inter_500Medium",
      color: colors.foreground,
    },
    fieldBlock: {
      borderBottomWidth: 1,
      paddingVertical: 14,
    },
    fieldLabel: {
      fontSize: 11,
      fontFamily: "Inter_500Medium",
      textTransform: "uppercase",
      letterSpacing: 0.5,
      marginBottom: 4,
    },
    fieldValue: {
      fontSize: 15,
      fontFamily: "Inter_400Regular",
    },
    fieldInput: {
      fontSize: 15,
      fontFamily: "Inter_400Regular",
      borderWidth: 1,
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 8,
    },
    bioInput: { height: 80, textAlignVertical: "top" },
    tagsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 4 },
    tag: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 20,
      borderWidth: 1,
    },
    tagText: { fontSize: 12, fontFamily: "Inter_500Medium" },
    rateValue: { fontSize: 24, fontFamily: "Inter_700Bold" },
    rateUnit: { fontSize: 14, fontFamily: "Inter_400Regular" },
    settingRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: 14,
      borderBottomWidth: 1,
    },
    settingLabel: { fontSize: 15, fontFamily: "Inter_500Medium", marginBottom: 2 },
    settingDesc: { fontSize: 12, fontFamily: "Inter_400Regular" },
    logoutBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      height: 50,
      borderRadius: 12,
      borderWidth: 1.5,
      marginBottom: 20,
    },
    logoutText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  });
}
