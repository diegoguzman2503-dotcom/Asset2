import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TalentCard } from "@/components/TalentCard";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";
import type { Space, User } from "@/data/seed";

type Step = 1 | 2 | 3 | 4;

const HOURS = [
  "12am","1am","2am","3am","4am","5am","6am","7am","8am","9am","10am","11am",
  "12pm","1pm","2pm","3pm","4pm","5pm","6pm","7pm","8pm","9pm","10pm","11pm",
];
const BOOKING_HOURS = Array.from({ length: 14 }, (_, i) => i + 8);

function getNext14Days(): string[] {
  return Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d.toISOString().split("T")[0] as string;
  });
}

export default function NewBookingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { spaces, users, addBooking, isSlotAvailable, isTalentAvailable } = useApp();
  const params = useLocalSearchParams<{ spaceId?: string; talentId?: string }>();

  const [step, setStep] = useState<Step>(1);
  const [selectedSpace, setSelectedSpace] = useState<Space | null>(
    params.spaceId ? (spaces.find((s) => s.id === params.spaceId) ?? null) : null
  );
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [startHour, setStartHour] = useState<number | null>(null);
  const [endHour, setEndHour] = useState<number | null>(null);
  const [selectedTalent, setSelectedTalent] = useState<User | null>(
    params.talentId ? (users.find((u) => u.id === params.talentId) ?? null) : null
  );
  const [includeTalent, setIncludeTalent] = useState(!!params.talentId);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const s = styles(colors);
  const topPad = insets.top + (Platform.OS === "web" ? 67 : 16);
  const dates = getNext14Days();

  const availableTalent = useMemo(() => {
    if (!selectedDate || startHour === null || endHour === null) {
      return users.filter(
        (u) =>
          (u.role === "producer" || u.role === "photographer") && u.approved
      );
    }
    return users.filter(
      (u) =>
        (u.role === "producer" || u.role === "photographer") &&
        u.approved &&
        isTalentAvailable(u.id, selectedDate, startHour, endHour)
    );
  }, [users, selectedDate, startHour, endHour, isTalentAvailable]);

  const totalAmount = useMemo(() => {
    if (!selectedSpace || startHour === null || endHour === null) return 0;
    const hours = endHour - startHour;
    const spaceRate = selectedSpace.hourlyRate * hours;
    const talentRate = selectedTalent?.hourlyRate
      ? selectedTalent.hourlyRate * hours
      : 0;
    return spaceRate + talentRate;
  }, [selectedSpace, startHour, endHour, selectedTalent]);

  const slotAvailable = useMemo(() => {
    if (!selectedSpace || !selectedDate || startHour === null || endHour === null) return true;
    return isSlotAvailable(selectedSpace.id, selectedDate, startHour, endHour);
  }, [selectedSpace, selectedDate, startHour, endHour, isSlotAvailable]);

  async function handleConfirm() {
    if (!selectedSpace || !selectedDate || startHour === null || endHour === null || !user) return;

    setSaving(true);
    await new Promise((r) => setTimeout(r, 600));

    await addBooking({
      spaceId: selectedSpace.id,
      clientId: user.id,
      talentId: selectedTalent?.id,
      date: selectedDate,
      startHour,
      endHour,
      status: "pending",
      totalAmount,
      notes: notes.trim() || undefined,
      type: selectedTalent ? "space_with_talent" : "space_only",
    });

    setSaving(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    if (Platform.OS === "web") {
      router.replace("/(tabs)/bookings");
    } else {
      Alert.alert(
        "Booking Submitted",
        "Your booking is pending confirmation. You'll be notified once approved.",
        [{ text: "View Bookings", onPress: () => router.replace("/(tabs)/bookings") }]
      );
    }
  }

  function canAdvance() {
    if (step === 1) return !!selectedSpace;
    if (step === 2) return !!selectedDate && startHour !== null && endHour !== null && slotAvailable;
    if (step === 3) return true;
    return false;
  }

  const STEPS = ["Space", "Time", "Talent", "Review"];

  return (
    <View style={[s.root, { backgroundColor: colors.background }]}>
      <View style={[s.header, { paddingTop: topPad }]}>
        <TouchableOpacity
          style={s.backBtn}
          onPress={() => (step > 1 ? setStep((step - 1) as Step) : router.back())}
        >
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={s.title}>New Booking</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={s.stepsRow}>
        {STEPS.map((label, i) => {
          const sNum = (i + 1) as Step;
          const done = sNum < step;
          const active = sNum === step;
          return (
            <View key={label} style={s.stepItem}>
              <View
                style={[
                  s.stepDot,
                  done && { backgroundColor: colors.primary },
                  active && { backgroundColor: colors.primary, borderColor: `${colors.primary}40`, borderWidth: 3 },
                  !done && !active && { backgroundColor: colors.secondary, borderColor: colors.border, borderWidth: 1 },
                ]}
              >
                {done ? (
                  <Feather name="check" size={10} color="#fff" />
                ) : (
                  <Text style={[s.stepNum, active && { color: "#fff" }]}>
                    {sNum}
                  </Text>
                )}
              </View>
              <Text
                style={[
                  s.stepLabel,
                  (active || done) && { color: colors.foreground },
                ]}
              >
                {label}
              </Text>
            </View>
          );
        })}
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[s.scroll, { paddingBottom: insets.bottom + 120 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {step === 1 && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Select a Space</Text>
            {spaces.map((sp) => (
              <TouchableOpacity
                key={sp.id}
                style={[
                  s.spaceOption,
                  { borderColor: selectedSpace?.id === sp.id ? sp.accentColor : colors.border },
                  selectedSpace?.id === sp.id && { backgroundColor: `${sp.accentColor}10` },
                ]}
                onPress={() => setSelectedSpace(sp)}
                activeOpacity={0.8}
              >
                <View style={[s.spaceColorDot, { backgroundColor: sp.accentColor }]} />
                <View style={{ flex: 1 }}>
                  <Text style={[s.spaceName, { color: colors.foreground }]}>{sp.name}</Text>
                  <Text style={[s.spaceDesc, { color: colors.mutedForeground }]} numberOfLines={1}>
                    {sp.description}
                  </Text>
                </View>
                <Text style={[s.spaceRate, { color: sp.accentColor }]}>${sp.hourlyRate}/hr</Text>
                {selectedSpace?.id === sp.id && (
                  <View style={[s.checkCircle, { backgroundColor: sp.accentColor }]}>
                    <Feather name="check" size={12} color="#fff" />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {step === 2 && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Pick a Date</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.datesRow}>
              {dates.map((d) => {
                const dt = new Date(d + "T00:00:00");
                const isSelected = d === selectedDate;
                return (
                  <TouchableOpacity
                    key={d}
                    style={[
                      s.dateChip,
                      {
                        borderColor: isSelected ? colors.primary : colors.border,
                        backgroundColor: isSelected ? colors.primary : colors.card,
                      },
                    ]}
                    onPress={() => {
                      setSelectedDate(d);
                      setStartHour(null);
                      setEndHour(null);
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={[s.dateDay, isSelected && { color: "rgba(255,255,255,0.8)" }]}>
                      {dt.toLocaleDateString("en-US", { weekday: "short" })}
                    </Text>
                    <Text style={[s.dateNum, isSelected && { color: "#fff" }]}>
                      {dt.getDate()}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {selectedDate && (
              <>
                <Text style={[s.sectionTitle, { marginTop: 20 }]}>Start Time</Text>
                <View style={s.hoursGrid}>
                  {BOOKING_HOURS.map((h) => {
                    const avail = !selectedSpace || isSlotAvailable(selectedSpace.id, selectedDate, h, h + 1);
                    const sel = startHour === h;
                    return (
                      <TouchableOpacity
                        key={h}
                        style={[
                          s.hourChip,
                          sel && { backgroundColor: colors.primary, borderColor: colors.primary },
                          !avail && { opacity: 0.35 },
                        ]}
                        onPress={() => {
                          if (!avail) return;
                          setStartHour(h);
                          if (endHour !== null && endHour <= h) setEndHour(null);
                        }}
                        disabled={!avail}
                        activeOpacity={0.7}
                      >
                        <Text style={[s.hourText, sel && { color: "#fff" }]}>
                          {HOURS[h]}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {startHour !== null && (
                  <>
                    <Text style={[s.sectionTitle, { marginTop: 20 }]}>End Time</Text>
                    <View style={s.hoursGrid}>
                      {BOOKING_HOURS.filter((h) => h > startHour!).map((h) => {
                        const avail = !selectedSpace || isSlotAvailable(selectedSpace.id, selectedDate, startHour!, h);
                        const sel = endHour === h;
                        return (
                          <TouchableOpacity
                            key={h}
                            style={[
                              s.hourChip,
                              sel && { backgroundColor: colors.primary, borderColor: colors.primary },
                              !avail && { opacity: 0.35 },
                            ]}
                            onPress={() => {
                              if (!avail) return;
                              setEndHour(h);
                            }}
                            disabled={!avail}
                            activeOpacity={0.7}
                          >
                            <Text style={[s.hourText, sel && { color: "#fff" }]}>
                              {HOURS[h]}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </>
                )}

                {startHour !== null && endHour !== null && !slotAvailable && (
                  <View style={[s.conflictBanner, { backgroundColor: `${colors.destructive}12`, borderColor: `${colors.destructive}30` }]}>
                    <Feather name="alert-circle" size={14} color={colors.destructive} />
                    <Text style={[s.conflictText, { color: colors.destructive }]}>
                      This time slot conflicts with an existing booking. Please choose different hours.
                    </Text>
                  </View>
                )}
              </>
            )}
          </View>
        )}

        {step === 3 && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Add a Professional (optional)</Text>

            <View style={s.talentToggle}>
              <TouchableOpacity
                style={[
                  s.toggleBtn,
                  !includeTalent && { backgroundColor: colors.primary, borderColor: colors.primary },
                ]}
                onPress={() => {
                  setIncludeTalent(false);
                  setSelectedTalent(null);
                }}
                activeOpacity={0.8}
              >
                <Text style={[s.toggleText, !includeTalent && { color: "#fff" }]}>
                  Space Only
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  s.toggleBtn,
                  includeTalent && { backgroundColor: colors.primary, borderColor: colors.primary },
                ]}
                onPress={() => setIncludeTalent(true)}
                activeOpacity={0.8}
              >
                <Text style={[s.toggleText, includeTalent && { color: "#fff" }]}>
                  Space + Talent
                </Text>
              </TouchableOpacity>
            </View>

            {includeTalent && (
              <View style={s.talentList}>
                {availableTalent.length === 0 ? (
                  <Text style={[s.noTalentText, { color: colors.mutedForeground }]}>
                    No professionals available for this time slot.
                  </Text>
                ) : (
                  availableTalent.map((t) => (
                    <TalentCard
                      key={t.id}
                      user={t}
                      onSelect={(u) => setSelectedTalent(selectedTalent?.id === u.id ? null : u)}
                      selected={selectedTalent?.id === t.id}
                    />
                  ))
                )}
              </View>
            )}

            <Text style={[s.sectionTitle, { marginTop: 20 }]}>Session Notes (optional)</Text>
            <TextInput
              style={[s.notesInput, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.input }]}
              placeholder="Describe your session goals..."
              placeholderTextColor={colors.mutedForeground}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        )}

        {step === 4 && selectedSpace && selectedDate && startHour !== null && endHour !== null && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Review & Confirm</Text>

            <View style={[s.reviewCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[s.reviewSection, { borderBottomColor: colors.border }]}>
                <Text style={s.reviewLabel}>Space</Text>
                <View style={s.reviewValueRow}>
                  <View style={[s.reviewDot, { backgroundColor: selectedSpace.accentColor }]} />
                  <Text style={[s.reviewValue, { color: colors.foreground }]}>
                    {selectedSpace.name}
                  </Text>
                </View>
              </View>

              <View style={[s.reviewSection, { borderBottomColor: colors.border }]}>
                <Text style={s.reviewLabel}>Date & Time</Text>
                <Text style={[s.reviewValue, { color: colors.foreground }]}>
                  {new Date(selectedDate + "T00:00:00").toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                  })}
                </Text>
                <Text style={[s.reviewSub, { color: colors.mutedForeground }]}>
                  {HOURS[startHour]} – {HOURS[endHour]} ({endHour - startHour} hr{endHour - startHour > 1 ? "s" : ""})
                </Text>
              </View>

              {selectedTalent && (
                <View style={[s.reviewSection, { borderBottomColor: colors.border }]}>
                  <Text style={s.reviewLabel}>Professional</Text>
                  <View style={s.reviewValueRow}>
                    <View style={[s.reviewAvatar, { backgroundColor: selectedTalent.avatarColor ?? colors.primary }]}>
                      <Text style={s.reviewAvatarText}>
                        {selectedTalent.name.charAt(0)}
                      </Text>
                    </View>
                    <Text style={[s.reviewValue, { color: colors.foreground }]}>
                      {selectedTalent.name}
                    </Text>
                  </View>
                </View>
              )}

              <View style={s.reviewSection}>
                <Text style={s.reviewLabel}>Breakdown</Text>
                <View style={s.priceBreakdown}>
                  <View style={s.priceRow}>
                    <Text style={[s.priceItem, { color: colors.mutedForeground }]}>
                      {selectedSpace.name} × {endHour - startHour}h
                    </Text>
                    <Text style={[s.priceVal, { color: colors.foreground }]}>
                      ${selectedSpace.hourlyRate * (endHour - startHour)}
                    </Text>
                  </View>
                  {selectedTalent && (
                    <View style={s.priceRow}>
                      <Text style={[s.priceItem, { color: colors.mutedForeground }]}>
                        {selectedTalent.name.split(" ")[0]} × {endHour - startHour}h
                      </Text>
                      <Text style={[s.priceVal, { color: colors.foreground }]}>
                        ${(selectedTalent.hourlyRate ?? 0) * (endHour - startHour)}
                      </Text>
                    </View>
                  )}
                  <View style={[s.totalRow, { borderTopColor: colors.border }]}>
                    <Text style={[s.totalLabel, { color: colors.foreground }]}>Total</Text>
                    <Text style={[s.totalVal, { color: colors.primary }]}>
                      ${totalAmount.toLocaleString()}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {notes.trim() && (
              <View style={[s.notesPreview, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[s.notesPreviewLabel, { color: colors.mutedForeground }]}>Notes</Text>
                <Text style={[s.notesPreviewText, { color: colors.foreground }]}>{notes}</Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      <View
        style={[
          s.footer,
          {
            backgroundColor: colors.background,
            borderTopColor: colors.border,
            paddingBottom: insets.bottom + 16,
          },
        ]}
      >
        {step < 4 ? (
          <TouchableOpacity
            style={[
              s.nextBtn,
              { backgroundColor: canAdvance() ? colors.primary : colors.secondary },
            ]}
            onPress={() => canAdvance() && setStep((step + 1) as Step)}
            disabled={!canAdvance()}
            activeOpacity={0.85}
          >
            <Text style={[s.nextBtnText, !canAdvance() && { color: colors.mutedForeground }]}>
              Continue
            </Text>
            <Feather
              name="arrow-right"
              size={17}
              color={canAdvance() ? "#fff" : colors.mutedForeground}
            />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[s.confirmBtn, saving && { opacity: 0.7 }]}
            onPress={handleConfirm}
            disabled={saving}
            activeOpacity={0.85}
          >
            {saving ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Feather name="check" size={17} color="#fff" />
                <Text style={s.confirmBtnText}>Confirm Booking · ${totalAmount.toLocaleString()}</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    root: { flex: 1 },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 20,
      paddingBottom: 12,
    },
    backBtn: {
      width: 40,
      height: 40,
      borderRadius: 10,
      backgroundColor: colors.secondary,
      alignItems: "center",
      justifyContent: "center",
    },
    title: { fontSize: 17, fontFamily: "Inter_700Bold", color: colors.foreground },
    stepsRow: {
      flexDirection: "row",
      paddingHorizontal: 20,
      paddingBottom: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    stepItem: { flex: 1, alignItems: "center", gap: 4 },
    stepDot: {
      width: 24,
      height: 24,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    stepNum: {
      fontSize: 11,
      fontFamily: "Inter_600SemiBold",
      color: colors.mutedForeground,
    },
    stepLabel: {
      fontSize: 10,
      fontFamily: "Inter_500Medium",
      color: colors.mutedForeground,
    },
    scroll: { paddingHorizontal: 20 },
    section: { paddingTop: 20 },
    sectionTitle: {
      fontSize: 13,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      textTransform: "uppercase",
      letterSpacing: 1,
      marginBottom: 14,
    },
    spaceOption: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 14,
      borderRadius: 12,
      borderWidth: 1.5,
      marginBottom: 10,
      backgroundColor: colors.card,
    },
    spaceColorDot: { width: 10, height: 10, borderRadius: 5 },
    spaceName: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
    spaceDesc: { fontSize: 12, fontFamily: "Inter_400Regular" },
    spaceRate: { fontSize: 14, fontFamily: "Inter_700Bold" },
    checkCircle: {
      width: 22,
      height: 22,
      borderRadius: 11,
      alignItems: "center",
      justifyContent: "center",
    },
    datesRow: { marginBottom: 4 },
    dateChip: {
      alignItems: "center",
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 12,
      borderWidth: 1,
      marginRight: 8,
      minWidth: 54,
    },
    dateDay: {
      fontSize: 10,
      fontFamily: "Inter_500Medium",
      color: colors.mutedForeground,
      textTransform: "uppercase",
    },
    dateNum: {
      fontSize: 18,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      marginTop: 2,
    },
    hoursGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    hourChip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 8,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
    },
    hourText: {
      fontSize: 13,
      fontFamily: "Inter_500Medium",
      color: colors.foreground,
    },
    conflictBanner: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 8,
      padding: 12,
      borderRadius: 10,
      borderWidth: 1,
      marginTop: 12,
    },
    conflictText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
    talentToggle: {
      flexDirection: "row",
      backgroundColor: colors.secondary,
      borderRadius: 10,
      padding: 3,
      marginBottom: 16,
    },
    toggleBtn: {
      flex: 1,
      paddingVertical: 10,
      alignItems: "center",
      borderRadius: 8,
      borderWidth: 1,
      borderColor: "transparent",
    },
    toggleText: {
      fontSize: 13,
      fontFamily: "Inter_600SemiBold",
      color: colors.mutedForeground,
    },
    talentList: { gap: 10 },
    noTalentText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingVertical: 20 },
    notesInput: {
      borderWidth: 1,
      borderRadius: 12,
      padding: 14,
      fontSize: 14,
      fontFamily: "Inter_400Regular",
      minHeight: 100,
    },
    reviewCard: {
      borderRadius: 14,
      borderWidth: 1,
      overflow: "hidden",
    },
    reviewSection: {
      padding: 14,
      borderBottomWidth: 1,
      gap: 4,
    },
    reviewLabel: {
      fontSize: 10,
      fontFamily: "Inter_600SemiBold",
      color: colors.mutedForeground,
      textTransform: "uppercase",
      letterSpacing: 1,
      marginBottom: 4,
    },
    reviewValue: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
    reviewSub: { fontSize: 13, fontFamily: "Inter_400Regular" },
    reviewValueRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    reviewDot: { width: 8, height: 8, borderRadius: 4 },
    reviewAvatar: {
      width: 24,
      height: 24,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    reviewAvatarText: { fontSize: 11, fontFamily: "Inter_700Bold", color: "#fff" },
    priceBreakdown: { gap: 6 },
    priceRow: { flexDirection: "row", justifyContent: "space-between" },
    priceItem: { fontSize: 13, fontFamily: "Inter_400Regular" },
    priceVal: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
    totalRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      paddingTop: 10,
      marginTop: 4,
      borderTopWidth: 1,
    },
    totalLabel: { fontSize: 15, fontFamily: "Inter_700Bold" },
    totalVal: { fontSize: 18, fontFamily: "Inter_700Bold" },
    notesPreview: {
      padding: 14,
      borderRadius: 12,
      borderWidth: 1,
      marginTop: 12,
    },
    notesPreviewLabel: {
      fontSize: 10,
      fontFamily: "Inter_600SemiBold",
      textTransform: "uppercase",
      letterSpacing: 1,
      marginBottom: 4,
    },
    notesPreviewText: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19 },
    footer: {
      paddingHorizontal: 20,
      paddingTop: 16,
      borderTopWidth: 1,
    },
    nextBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      borderRadius: 14,
      height: 54,
    },
    nextBtnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_700Bold" },
    confirmBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      borderRadius: 14,
      height: 54,
      backgroundColor: colors.success,
    },
    confirmBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  });
}
