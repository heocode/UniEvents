import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, Keyboard, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import CloseIcon from "../../assets/icons/close.svg";
import BackIcon from "../../assets/icons/back.svg";
import EventIcon from "../../assets/icons/event.svg";
import EditIcon from "../../assets/icons/edit.svg";
import EventForm, { type EventFormHandle } from "../components/EventForm";
import EventParticipants from "../components/EventParticipants";
import EventSheetContainer from "./EventSheetContainer";
import { deleteEvent, getEvent, setEventArchived } from "../api/events.api";
import type { EventDetails } from "../types";
import { colors } from "../theme/colors";
import { SheetScrollView, SheetTextInput } from "./SheetGestures";

interface ManageEventSheetProps {
    eventId: number;
    userId: number;
    onClose: () => void;
    onChanged: () => void;
}

function formatDate(value: string): string {
    const date = new Date(value);
    return `${date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}, ${date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`;
}

export default function ManageEventSheet({ eventId, userId, onClose, onChanged }: ManageEventSheetProps) {
    const [event, setEvent] = useState<EventDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [view, setView] = useState<"details" | "edit" | "participants">("details");
    const [busy, setBusy] = useState(false);
    const [participantQuery, setParticipantQuery] = useState("");
    const requestInProgress = useRef(false);
    const formRef = useRef<EventFormHandle>(null);

    const loadDetails = useCallback(() => getEvent(eventId, userId)
        .then((result) => { setEvent(result); setError(""); })
        .catch((error: unknown) => {
            setEvent(null);
            setError(error instanceof Error ? error.message : "Unable to load event");
        })
        .finally(() => setLoading(false)), [eventId, userId]);

    useEffect(() => { loadDetails(); }, [loadDetails]);

    const isOrganizer = event?.USERSTATUS === "ORGANIZER";
    const canEdit = isOrganizer && event?.EVENTSTATUS !== "COMPLETED";
    const hasRegistration = event?.USERSTATUS === "ORGANIZER" || event?.USERSTATUS === "JOINED" || event?.USERSTATUS === "ATTENDED" || event?.USERSTATUS === "MISSED";

    function handleBack() {
        if (requestInProgress.current) return;
        if (view === "edit") formRef.current?.back();
        else if (view === "participants") {
            Keyboard.dismiss();
            setParticipantQuery("");
            setView("details");
            setLoading(true);
            loadDetails();
        }
        else onClose();
    }

    function handleSwipeClose() {
        if (requestInProgress.current ||
            (view === "edit" && formRef.current?.canDismiss() === false)) return false;
        Keyboard.dismiss();
        onClose();
        return true;
    }

    async function handleArchive() {
        if (!event || !hasRegistration || requestInProgress.current) return;
        requestInProgress.current = true;
        setBusy(true);
        setError("");
        try {
            await setEventArchived(eventId, userId, event.ISVISIBLE !== 0);
            await loadDetails();
        } catch (error) {
            setError(error instanceof Error ? error.message : "Unable to update archive");
            return;
        } finally {
            requestInProgress.current = false;
            setBusy(false);
        }
        onChanged();
    }

    async function handleDelete() {
        if (!canEdit || requestInProgress.current) return;
        requestInProgress.current = true;
        setBusy(true);
        setError("");
        try {
            await deleteEvent(eventId, userId);
        } catch (error) {
            setError(error instanceof Error ? error.message : "Unable to delete event");
            return;
        } finally {
            requestInProgress.current = false;
            setBusy(false);
        }
        onChanged();
        onClose();
    }

    function confirmDelete() {
        Alert.alert("Delete event?", "This removes the event for everyone and cannot be undone.", [
            { text: "Cancel", style: "cancel" },
            { text: "Delete", style: "destructive", onPress: handleDelete },
        ]);
    }

    const details = event ? [
        ["description", event.DESCRIPTION || "No description"],
        ["status", event.EVENTSTATUS.charAt(0) + event.EVENTSTATUS.slice(1).toLowerCase()],
        ["participants", event.MAXCAPACITY === null ? `${event.PARTICIPANTCOUNT} joined` : `${event.PARTICIPANTCOUNT} out of ${event.MAXCAPACITY}`],
        ["location", event.ADDRESS || "Not specified"],
        ["starts", formatDate(event.STARTDATE)],
        ["ends", formatDate(event.ENDDATE)],
        ["created at", formatDate(event.CREATEDAT)],
        ["organizer", [event.ORGANIZERFIRSTNAME, event.ORGANIZERLASTNAME].filter(Boolean).join(" ")],
    ] : [];

    return (
        <EventSheetContainer visible onBack={handleBack} onSwipeClose={handleSwipeClose} edgeToEdge={view === "participants"}>
            {view === "edit" && event ? (
                <EventForm
                    ref={formRef}
                    userId={userId}
                    event={event}
                    onClose={() => setView("details")}
                    onSaved={() => {
                        setView("details");
                        setLoading(true);
                        loadDetails();
                        onChanged();
                    }}
                />
            ) : (
                <View style={styles.container}>
                    <View style={[styles.header, view === "participants" && styles.participantsHeader]}>
                        <Pressable style={styles.iconButton} disabled={busy} onPress={handleBack} accessibilityRole="button" accessibilityLabel={view === "participants" ? "Back" : "Close"}>
                            {view === "participants" ? <BackIcon width={24} height={24} /> : <CloseIcon width={24} height={24} />}
                        </Pressable>
                        {view === "participants" ? (
                            <View style={styles.participantsHeading}>
                                <Text style={styles.participantsTitle}>Participants</Text>
                                {event && (
                                    <Text style={styles.participantsCount}>
                                        {event.MAXCAPACITY === null
                                            ? `${event.PARTICIPANTCOUNT} joined`
                                            : `${event.PARTICIPANTCOUNT} out of ${event.MAXCAPACITY}`}
                                    </Text>
                                )}
                            </View>
                        ) : (
                            <View style={styles.eventIcon}><EventIcon width={98} height={98} /></View>
                        )}
                        {view === "details" && canEdit && !loading ? (
                            <Pressable style={styles.iconButton} disabled={busy} onPress={() => setView("edit")} accessibilityRole="button" accessibilityLabel="Edit event">
                                <EditIcon width={25} height={25} />
                            </Pressable>
                        ) : <View style={styles.spacer} />}
                    </View>

                    {view === "participants" && (
                        <View style={styles.searchContainer}>
                            <SheetTextInput
                                style={styles.searchInput}
                                value={participantQuery}
                                onChangeText={setParticipantQuery}
                                placeholder="Search participants"
                                placeholderTextColor={colors.textSecondary}
                                accessibilityLabel="Search participants by name or university"
                                autoCapitalize="none"
                                autoCorrect={false}
                                editable={!busy}
                            />
                        </View>
                    )}

                    {view === "participants" ? (
                        <EventParticipants
                            eventId={eventId}
                            userId={userId}
                            query={participantQuery}
                            onEventLoaded={setEvent}
                            onAttendanceChanged={onChanged}
                            onBusyChange={(pending) => {
                                requestInProgress.current = pending;
                                setBusy(pending);
                            }}
                        />
                    ) : loading ? (
                        <View style={styles.center}><ActivityIndicator color={colors.primary} size="large" /></View>
                    ) : !event ? (
                        <View style={styles.center}>
                            <Text style={styles.error}>{error}</Text>
                            <Pressable onPress={() => { setLoading(true); loadDetails(); }} accessibilityRole="button">
                                <Text style={styles.retry}>Try again</Text>
                            </Pressable>
                        </View>
                    ) : (
                        <SheetScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                            <View style={styles.heading}>
                                <Text style={styles.title}>{event.TITLE}</Text>
                                <Text style={styles.category}>{event.CATEGORYNAME}</Text>
                            </View>
                            <View style={styles.group}>
                                {details.map(([label, value], index) => (
                                    <View key={label} style={[styles.field, index > 0 && styles.divider]}>
                                        <Text style={styles.label}>{label}</Text>
                                        <Text style={styles.value}>{value}</Text>
                                    </View>
                                ))}
                            </View>

                            {!!error && <Text style={styles.error} accessibilityRole="alert">{error}</Text>}
                            {busy && <ActivityIndicator color={colors.primary} />}

                            <View style={styles.group}>
                                <Pressable style={styles.action} disabled={busy} onPress={() => setView("participants")} accessibilityRole="button">
                                    <Text style={styles.actionTitle}>Participants</Text>
                                    <Text style={styles.secondary}>{event.PARTICIPANTCOUNT} joined</Text>
                                    <Ionicons name="chevron-forward" size={22} color={colors.text} />
                                </Pressable>
                                {hasRegistration && (
                                    <Pressable style={[styles.action, styles.divider]} disabled={busy} onPress={handleArchive} accessibilityRole="button">
                                        <Text style={styles.actionTitle}>{event.ISVISIBLE === 0 ? "Restore Event" : "Archive Event"}</Text>
                                        <Text style={styles.secondary}>{event.ISVISIBLE === 0 ? "Show on your profile" : "Hide from your profile"}</Text>
                                    </Pressable>
                                )}
                                {isOrganizer && (
                                    <Pressable style={[styles.action, styles.divider, !canEdit && styles.disabled]} disabled={busy || !canEdit} onPress={confirmDelete} accessibilityRole="button">
                                        <Text style={[styles.actionTitle, styles.danger]}>Delete Event</Text>
                                        <Text style={styles.secondary}>{canEdit ? "Remove for everyone" : "Completed events cannot be deleted"}</Text>
                                    </Pressable>
                                )}
                            </View>
                        </SheetScrollView>
                    )}
                </View>
            )}
        </EventSheetContainer>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 8, marginBottom: 12 },
    participantsHeader: { paddingHorizontal: 16 },
    participantsHeading: { flex: 1, alignItems: "center", gap: 2 },
    participantsTitle: { fontSize: 20, fontWeight: "600", color: colors.text },
    participantsCount: { fontSize: 14, color: colors.textSecondary },
    searchContainer: { paddingHorizontal: 16, paddingBottom: 12 },
    searchInput: { minHeight: 44, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: colors.white, color: colors.text, fontSize: 16 },
    iconButton: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.secondary, alignItems: "center", justifyContent: "center" },
    spacer: { width: 46 },
    eventIcon: { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
    center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
    content: { paddingBottom: 24, gap: 12 },
    heading: { gap: 4 },
    title: { textAlign: "center", fontSize: 24, fontWeight: "600", color: colors.text },
    category: { textAlign: "center", fontSize: 18, color: colors.textSecondary, marginBottom: 4 },
    group: { backgroundColor: colors.white, borderRadius: 20, overflow: "hidden" },
    field: { paddingHorizontal: 12, paddingVertical: 12, minHeight: 68, justifyContent: "center", gap: 3 },
    divider: { borderTopWidth: 1, borderTopColor: colors.border },
    label: { fontSize: 15, fontWeight: "500", color: colors.text },
    value: { fontSize: 17, color: colors.text },
    action: { minHeight: 48, paddingHorizontal: 12, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
    actionTitle: { fontSize: 17, color: colors.text, flexGrow: 1 },
    secondary: { fontSize: 14, color: colors.textSecondary, flexShrink: 1 },
    danger: { color: colors.danger },
    disabled: { opacity: 0.5 },
    error: { color: colors.danger, fontSize: 13 },
    retry: { color: colors.primary, padding: 12, fontSize: 16 },
});
