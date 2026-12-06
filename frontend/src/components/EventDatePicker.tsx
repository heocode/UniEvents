import { useState } from "react";
import { View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import { DateTimePicker } from "@expo/ui/community/datetime-picker";

import BackIcon from "../../assets/icons/back.svg";
import CheckIcon from "../../assets/icons/check.svg";
import { colors } from "../theme/colors";
import EventTimePicker from "./EventTimePicker";
import { useSheetGestureProtection, useSheetScroll } from "../sheet/SheetGestures";

interface EventDatePickerProps {
    title: string;
    value: Date | null;
    initialDate: Date;
    resetValue?: Date | null;
    validate: (date: Date | null) => string | null;
    onConfirm: (date: Date | null) => void;
    onBack: () => void;
}

export default function EventDatePicker({
    title,
    value,
    initialDate,
    resetValue = null,
    validate,
    onConfirm,
    onBack,
}: EventDatePickerProps) {
    const sheetScroll = useSheetScroll();
    const protectGesture = useSheetGestureProtection();
    const [draft, setDraft] = useState<Date | null>(value);
    const [pickerDate, setPickerDate] = useState(value ?? initialDate);
    const [mode, setMode] = useState<"date" | "time">("date");
    const [confirmationError, setConfirmationError] = useState<string | null>(null);
    const [calendarHeight, setCalendarHeight] = useState(0);
    const [viewportHeight, setViewportHeight] = useState(0);
    const [contentHeight, setContentHeight] = useState(0);
    const error = validate(draft) ?? confirmationError;
    const pickerHeight = Math.max(calendarHeight, 216);
    const canScroll = contentHeight > viewportHeight + 1;

    function handleChange(selectedDate: Date) {
        // Android inline pickers also emit their initial value on mount.
        // Opening a picker or resetting it must not replace Oracle defaults.
        const unchanged = mode === "date"
            ? selectedDate.getFullYear() === pickerDate.getFullYear() &&
              selectedDate.getMonth() === pickerDate.getMonth() &&
              selectedDate.getDate() === pickerDate.getDate()
            : selectedDate.getHours() === pickerDate.getHours() &&
              selectedDate.getMinutes() === pickerDate.getMinutes();
        if (unchanged) return;

        const next = new Date(pickerDate);

        if (mode === "date") {
            next.setFullYear(
                selectedDate.getFullYear(),
                selectedDate.getMonth(),
                selectedDate.getDate(),
            );
        } else {
            next.setHours(selectedDate.getHours(), selectedDate.getMinutes());
        }

        next.setSeconds(0, 0);
        setPickerDate(next);
        setDraft(next);
        setConfirmationError(null);
    }

    function handleConfirm() {
        const currentError = validate(draft);
        setConfirmationError(currentError);
        if (!currentError) onConfirm(draft);
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Pressable
                    style={styles.iconButton}
                    onPress={onBack}
                    accessibilityRole="button"
                    accessibilityLabel="Back"
                >
                    <BackIcon width={24} height={24} />
                </Pressable>

                <Text style={styles.title}>{title}</Text>

                <Pressable
                    style={[styles.iconButton, !!error && styles.disabledButton]}
                    onPress={handleConfirm}
                    disabled={!!error}
                    accessibilityRole="button"
                    accessibilityLabel="Confirm date and time"
                    accessibilityState={{ disabled: !!error }}
                >
                    <CheckIcon width={24} height={24} />
                </Pressable>
            </View>

            <ScrollView
                {...sheetScroll}
                style={styles.scroll}
                contentContainerStyle={styles.content}
                onLayout={({ nativeEvent }) => setViewportHeight(nativeEvent.layout.height)}
                onContentSizeChange={(_, height) => setContentHeight(height)}
                scrollEnabled={canScroll}
                showsVerticalScrollIndicator={canScroll}
                bounces={false}
                alwaysBounceVertical={false}
            >
                <View style={styles.group}>
                    <Text style={styles.value}>
                        {pickerDate.toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                        })}
                        {"\n"}
                        {pickerDate.toLocaleTimeString("en-US", {
                            hour: "numeric",
                            minute: "2-digit",
                            hour12: false,
                        })}
                    </Text>

                    <View style={styles.tabs}>
                        {(["date", "time"] as const).map((item) => (
                            <Pressable
                                key={item}
                                style={[styles.tab, mode === item && styles.selectedTab]}
                                onPress={() => setMode(item)}
                                accessibilityRole="tab"
                                accessibilityState={{ selected: mode === item }}
                            >
                                <Text style={styles.tabText}>
                                    {item === "date" ? "Date" : "Time"}
                                </Text>
                            </Pressable>
                        ))}
                    </View>

                    <View
                        onTouchStart={protectGesture}
                        style={[
                            styles.pickerArea,
                            { minHeight: pickerHeight },
                            mode === "time" && { height: pickerHeight },
                        ]}
                    >
                        {mode === "time" ? (
                            <EventTimePicker
                                value={pickerDate}
                                onChange={handleChange}
                            />
                        ) : (
                            <View
                                onLayout={({ nativeEvent }) => {
                                    const height = Math.ceil(nativeEvent.layout.height);
                                    if (height > 0) setCalendarHeight(height);
                                }}
                            >
                                <DateTimePicker
                                    style={styles.picker}
                                    value={pickerDate}
                                    mode="date"
                                    presentation="inline"
                                    display="inline"
                                    themeVariant="light"
                                    accentColor={colors.primary}
                                    onValueChange={(_, selectedDate) => handleChange(selectedDate)}
                                />
                            </View>
                        )}
                    </View>
                </View>

                {error && (
                    <Text style={styles.error} accessibilityRole="alert">
                        {error}
                    </Text>
                )}
            </ScrollView>

            <View style={styles.footer}>
                <Pressable
                    style={styles.resetButton}
                    onPress={() => {
                        setDraft(resetValue);
                        setPickerDate(resetValue ?? initialDate);
                        setConfirmationError(null);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Reset date and time"
                >
                    <Text style={styles.resetText}>Reset</Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 20,
        gap: 8,
    },
    iconButton: {
        width: 46,
        height: 46,
        borderRadius: 23,
        backgroundColor: colors.secondary,
        alignItems: "center",
        justifyContent: "center",
    },
    disabledButton: { backgroundColor: colors.disabled },
    title: { flexShrink: 1, fontSize: 18, fontWeight: "600", color: colors.text },
    scroll: { flex: 1 },
    content: { paddingBottom: 12, gap: 12 },
    group: { backgroundColor: colors.white, borderRadius: 20, overflow: "hidden" },
    value: { fontSize: 17, color: colors.text, padding: 14, textAlign: "center" },
    pickerArea: { justifyContent: "center" },
    picker: { width: "100%", alignSelf: "center" },
    tabs: { flexDirection: "row", gap: 8, paddingHorizontal: 12, paddingBottom: 12 },
    tab: { flex: 1, alignItems: "center", padding: 12, borderRadius: 12 },
    selectedTab: { backgroundColor: colors.upcoming },
    tabText: { fontSize: 16, fontWeight: "500", color: colors.primary },
    resetButton: {
        minHeight: 48,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.white,
        borderRadius: 20,
    },
    footer: { paddingTop: 12, paddingBottom: 24 },
    resetText: { fontSize: 17, color: colors.primary },
    error: { fontSize: 12, color: colors.danger, marginHorizontal: 10 },
});
