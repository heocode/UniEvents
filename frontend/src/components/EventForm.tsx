import { useImperativeHandle, useRef, useState, type Ref } from "react";

import {
    View,
    Text,
    TextInput,
    Pressable,
    StyleSheet,
    Keyboard,
    ActivityIndicator,
} from "react-native";

import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { Ionicons } from "@expo/vector-icons";
import CloseIcon from "../../assets/icons/close.svg";
import CheckIcon from "../../assets/icons/check.svg";

import EventIcon from "../../assets/icons/event.svg";

import { colors } from "../theme/colors";

import CategoryPicker from "./CategoryPicker";
import EventDatePicker from "./EventDatePicker";
import { createEvent, updateEvent } from "../api/events.api";
import { DEFAULT_EVENT_DURATION_MS, getEventDateError } from "../utils/eventDates";

import type { Event, EventCategory } from "../types";
import { useSheetGestureProtection, useSheetScroll } from "../sheet/SheetGestures";

export interface EventFormHandle {
    back: () => void;
    dismiss: () => boolean;
    canDismiss: () => boolean;
}

interface EventFormProps {
    ref?: Ref<EventFormHandle>;
    event?: Event;
    userId: number;
    onClose: () => void;
    onSaved: () => void;
}

export default function EventForm({
    ref,
    event,
    userId,
    onClose,
    onSaved,
}: EventFormProps) {

    const [title, setTitle] = useState(event?.TITLE ?? "");
    const [categoryId, setCategoryId] = useState<number | null>(event?.CATEGORYID ?? null);
    const [categoryName, setCategoryName] = useState(event?.CATEGORYNAME ?? "");

    const [description, setDescription] = useState(event?.DESCRIPTION ?? "");
    const [maxCapacity, setMaxCapacity] = useState(event?.MAXCAPACITY?.toString() ?? "");
    const [address, setAddress] = useState(event?.ADDRESS ?? "");

    const [startDate, setStartDate] = useState<Date | null>(event ? new Date(event.STARTDATE) : null);
    const [endDate, setEndDate] = useState<Date | null>(event ? new Date(event.ENDDATE) : null);
    const [content, setContent] = useState<
        "form" | "categories" | "start" | "end"
    >("form");
    const [submitDateError, setSubmitDateError] = useState<string | null>(null);
    const [pickerInitialDate, setPickerInitialDate] = useState(() => new Date());
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");
    const requestInProgress = useRef(false);
    const sheetScroll = useSheetScroll(content);
    const protectGesture = useSheetGestureProtection();

    const capacityValid =
        maxCapacity.trim() === "" ||
        (/^\d+$/.test(maxCapacity) &&
            Number.isSafeInteger(Number(maxCapacity)) &&
            Number(maxCapacity) > 0 &&
            Number(maxCapacity) <= 99999);

    const capacityTooLow = !!event && maxCapacity.trim() !== "" &&
        Number(maxCapacity) < event.PARTICIPANTCOUNT;

    const dateError = getEventDateError(startDate, endDate) ?? submitDateError;

    const isValid =
        title.trim().length > 0 &&
        categoryId !== null &&
        capacityValid &&
        !capacityTooLow &&
        !dateError;

    function resetForm() {
        setTitle("");
        setCategoryId(null);
        setCategoryName("");
        setDescription("");
        setMaxCapacity("");
        setAddress("");
        setStartDate(null);
        setEndDate(null);
        setContent("form");
        setSubmitDateError(null);
        setSubmitError("");
    }

    function handleClose() {
        if (requestInProgress.current) return false;
        Keyboard.dismiss();
        resetForm();
        onClose();
        return true;
    }

    async function handleSubmit() {
        if (requestInProgress.current) return;
        const currentDateError = getEventDateError(startDate, endDate);
        setSubmitDateError(currentDateError);
        if (currentDateError) return;
        if (!isValid || categoryId === null) return;

        Keyboard.dismiss();

        requestInProgress.current = true;
        setSubmitting(true);
        setSubmitError("");

        try {
            const input = {
                userId,
                title: title.trim(),
                categoryId,
                description: description.trim() || null,
                maxCapacity: maxCapacity.trim() ? Number(maxCapacity) : null,
                address: address.trim() || null,
                // Oracle keeps the stored timestamp when an edit passes null.
                startDate: event && startDate?.getTime() === new Date(event.STARTDATE).getTime()
                    ? null : startDate?.toISOString() ?? null,
                endDate: event && endDate?.getTime() === new Date(event.ENDDATE).getTime()
                    ? null : endDate?.toISOString() ?? null,
            };
            if (event) await updateEvent(event.EVENTID, input);
            else await createEvent(input);
        } catch (error) {
            setSubmitError(
                error instanceof Error ? error.message : event ? "Unable to save event" : "Unable to create event",
            );
            return;
        } finally {
            requestInProgress.current = false;
            setSubmitting(false);
        }

        resetForm();
        onSaved();
    }

    function formatDate(date: Date): string {
        return date.toLocaleString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
        });
    }

    function handleCategorySelect(category: EventCategory) {
        setCategoryId(category.CATEGORYID);
        setCategoryName(category.NAME);

        setContent("form");
    }

    function handleBack() {
        if (content !== "form") {
            setContent("form");
        } else {
            handleClose();
        }
    }

    function openDatePicker(field: "start" | "end") {
        Keyboard.dismiss();
        setPickerInitialDate(
            field === "start"
                ? new Date()
                : new Date(
                      (startDate?.getTime() ?? Date.now()) +
                          DEFAULT_EVENT_DURATION_MS,
                  ),
        );
        setContent(field);
    }

    useImperativeHandle(ref, () => ({
        back: handleBack,
        dismiss: handleClose,
        canDismiss: () => !requestInProgress.current,
    }));

    return (
        <View style={styles.container}>
            {content === "categories" ? (
                <CategoryPicker
                    selectedCategoryId={categoryId}
                    onSelect={handleCategorySelect}
                    onBack={() => setContent("form")}
                />
            ) : content === "start" || content === "end" ? (
                <EventDatePicker
                    key={content}
                    title={content === "start" ? "Starts" : "Ends"}
                    value={content === "start" ? startDate : endDate}
                    initialDate={pickerInitialDate}
                    resetValue={event
                        ? new Date(content === "start" ? event.STARTDATE : event.ENDDATE)
                        : null}
                    validate={(date) =>
                        content === "start"
                            ? getEventDateError(date ?? (event ? new Date(event.STARTDATE) : null), endDate)
                            : getEventDateError(startDate, date ?? (event ? new Date(event.ENDDATE) : null))
                    }
                    onConfirm={(date) => {
                        if (content === "start") {
                            setStartDate(date ?? (event ? new Date(event.STARTDATE) : null));
                        } else {
                            setEndDate(date ?? (event ? new Date(event.ENDDATE) : null));
                        }
                        setSubmitDateError(null);
                        setContent("form");
                    }}
                    onBack={() => setContent("form")}
                />
            ) : (
                <>
                    {/* Header */}

                    <View style={styles.header}>
                        <Pressable
                            disabled={submitting}
                            style={[styles.closeButton, submitting && styles.disabledButton]}
                            onPress={handleClose}
                            accessibilityLabel="Close"
                        >
                            <CloseIcon width={24} height={24} />
                        </Pressable>

                        <View style={styles.eventIcon}>
                            <EventIcon width={98} height={98} />
                        </View>

                        <Pressable
                            disabled={!isValid || submitting}
                            onPress={handleSubmit}
                            accessibilityLabel={event ? "Save event" : "Create event"}
                            accessibilityRole="button"
                            accessibilityState={{ disabled: !isValid || submitting, busy: submitting }}
                            style={[
                                styles.saveButton,
                                (!isValid || submitting) && styles.disabledButton,
                            ]}
                        >
                            {submitting ? (
                                <ActivityIndicator color={colors.white} />
                            ) : (
                                <CheckIcon width={24} height={24} />
                            )}
                        </Pressable>
                    </View>

                    {!!submitError && (
                        <Text
                            style={[styles.errorText, styles.submitError]}
                            accessibilityRole="alert"
                        >
                            {submitError}
                        </Text>
                    )}

                    {/* Form */}

                    <KeyboardAwareScrollView
                        {...sheetScroll}
                        pointerEvents={submitting ? "none" : "auto"}
                        style={styles.form}
                        contentContainerStyle={styles.formContent}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        keyboardDismissMode="none"
                        bottomOffset={12}
                        disableScrollOnKeyboardHide
                        automaticallyAdjustKeyboardInsets={false}
                    >
                        {/* Required fields */}

                        <View style={styles.group}>
                            <TextInput
                                onTouchStart={protectGesture}
                                style={styles.titleInput}
                                placeholder="Event title"
                                placeholderTextColor="#929292"
                                value={title}
                                editable={!submitting}
                                maxLength={150}
                                onChangeText={setTitle}
                            />

                            <View style={styles.divider} />

                            <Pressable
                                style={styles.categoryRow}
                                onPress={() => {
                                    Keyboard.dismiss();
                                    setContent("categories");
                                }}
                            >
                                <Text
                                    style={[
                                        styles.fieldValue,
                                        !categoryName &&
                                            styles.placeholder,
                                    ]}
                                >
                                    {categoryName ||
                                        "Select a category"}
                                </Text>

                                <Ionicons
                                    name="chevron-forward"
                                    size={22}
                                    color={colors.text}
                                />
                            </Pressable>
                        </View>

                        <Text style={styles.helperText}>
                            Enter your event title and select a
                            category.
                        </Text>

                        {/* Optional fields */}

                        <View style={styles.group}>
                            {/* Description */}

                            <View style={styles.field}>
                                <Text style={styles.label}>
                                    description
                                </Text>

                                <TextInput
                                    onTouchStart={protectGesture}
                                    style={[
                                        styles.input,
                                        styles.descriptionInput,
                                    ]}
                                    placeholder="Tell us about your event"
                                    placeholderTextColor="#929292"
                                    value={description}
                                    editable={!submitting}
                                    maxLength={1000}
                                    onChangeText={setDescription}
                                    multiline
                                    scrollEnabled={false}
                                />
                            </View>

                            <View style={styles.divider} />

                            {event && (
                                <>
                                    <View style={[styles.field, styles.readOnly]}>
                                        <Text style={styles.label}>status</Text>
                                        <Text style={[styles.fieldValue, styles.status]}>
                                            {event.EVENTSTATUS.toLowerCase()}
                                        </Text>
                                    </View>
                                    <View style={styles.divider} />
                                </>
                            )}

                            {/* Maximum capacity */}

                            <View style={styles.field}>
                                <Text style={styles.label}>
                                    maximum capacity
                                </Text>

                                <TextInput
                                    onTouchStart={protectGesture}
                                    style={styles.input}
                                    placeholder="No limit"
                                    placeholderTextColor="#929292"
                                    keyboardType="number-pad"
                                    value={maxCapacity}
                                    editable={!submitting}
                                    onChangeText={setMaxCapacity}
                                />

                                {!capacityValid && (
                                    <Text style={styles.errorText}>
                                        Enter a whole number from 1 to 99,999.
                                    </Text>
                                )}
                                {capacityValid && capacityTooLow && (
                                    <Text style={styles.errorText}>
                                        Capacity cannot be lower than the current participant count.
                                    </Text>
                                )}
                            </View>

                            <View style={styles.divider} />

                            {/* Location */}

                            <View style={styles.field}>
                                <Text style={styles.label}>
                                    location
                                </Text>

                                <TextInput
                                    onTouchStart={protectGesture}
                                    style={styles.input}
                                    placeholder="Where is it happening?"
                                    placeholderTextColor="#929292"
                                    value={address}
                                    editable={!submitting}
                                    maxLength={255}
                                    onChangeText={setAddress}
                                />
                            </View>

                            <View style={styles.divider} />

                            {/* Start date */}

                            <Pressable
                                style={styles.field}
                                onPress={() => openDatePicker("start")}
                            >
                                <Text style={styles.label}>starts</Text>

                                <Text
                                    style={[
                                        styles.fieldValue,
                                        !startDate &&
                                            styles.placeholder,
                                    ]}
                                >
                                    {startDate
                                        ? formatDate(startDate)
                                        : "Now"}
                                </Text>
                            </Pressable>

                            <View style={styles.divider} />

                            {/* End date */}

                            <Pressable
                                style={styles.field}
                                onPress={() => openDatePicker("end")}
                            >
                                <Text style={styles.label}>ends</Text>

                                <Text
                                    style={[
                                        styles.fieldValue,
                                        !endDate && styles.placeholder,
                                    ]}
                                >
                                    {endDate
                                        ? formatDate(endDate)
                                        : startDate
                                          ? "12 hours after start"
                                          : "In 12 hours"}
                                </Text>

                                {dateError && (
                                    <Text style={styles.errorText}>
                                        {dateError}
                                    </Text>
                                )}
                            </Pressable>
                            {event && (
                                <>
                                    <View style={styles.divider} />
                                    <View style={[styles.field, styles.readOnly]}>
                                        <Text style={styles.label}>created at</Text>
                                        <Text style={styles.fieldValue}>
                                            {formatDate(new Date(event.CREATEDAT))}
                                        </Text>
                                    </View>
                                </>
                            )}
                        </View>

                        <Text style={styles.optionalText}>
                            All fields below the category are optional.
                        </Text>
                    </KeyboardAwareScrollView>
                </>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    readOnly: { backgroundColor: "#E0E0E0" },
    status: { textTransform: "capitalize" },

    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",

        marginBottom: 12,
    },

    eventIcon: {
        width: 96,
        height: 96,
        borderRadius: 48,

        backgroundColor: "#FFFFFF",

        alignItems: "center",
        justifyContent: "center",
    },

    closeButton: {
        width: 46,
        height: 46,
        borderRadius: 23,

        backgroundColor: "#607DAA",

        alignItems: "center",
        justifyContent: "center",
    },

    saveButton: {
        width: 46,
        height: 46,
        borderRadius: 23,

        backgroundColor: "#607DAA",

        alignItems: "center",
        justifyContent: "center",
    },

    disabledButton: {
        backgroundColor: "#90A4BF",
    },

    form: {
        flex: 1,
    },

    formContent: {
        paddingBottom: 24,
    },

    group: {
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        overflow: "hidden",
    },

    titleInput: {
        minHeight: 48,

        paddingHorizontal: 12,
        paddingVertical: 10,

        fontSize: 17,
        color: colors.text,
    },

    categoryRow: {
        minHeight: 48,

        paddingHorizontal: 12,
        paddingVertical: 10,

        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    divider: {
        height: 1,
        backgroundColor: colors.border,
    },

    helperText: {
        fontSize: 13,
        color: colors.text,

        marginTop: 6,
        marginBottom: 12,
        marginHorizontal: 10,
    },

    field: {
        minHeight: 68,

        paddingHorizontal: 12,
        paddingVertical: 12,

        justifyContent: "center",
        gap: 3,
    },

    label: {
        fontSize: 15,
        fontWeight: "500",
        color: colors.text,
    },

    input: {
        fontSize: 17,
        color: colors.text,
        padding: 0,
    },

    descriptionInput: {
        textAlignVertical: "top",
    },

    fieldValue: {
        fontSize: 17,
        color: colors.text,
    },

    placeholder: {
        color: "#929292",
    },

    optionalText: {
        fontSize: 12,
        color: colors.textSecondary,

        marginHorizontal: 10,
        marginTop: 8,
    },

    errorText: {
        fontSize: 12,
        color: "#E04429",
    },
    submitError: {
        marginHorizontal: 10,
        marginBottom: 12,
    },
});
