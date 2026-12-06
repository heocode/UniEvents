import { useState } from "react";

import {
    View,
    Text,
    TextInput,
    Modal,
    Pressable,
    StyleSheet,
    useWindowDimensions,
    Keyboard,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { Ionicons } from "@expo/vector-icons";
import CloseIcon from "../../assets/icons/close.svg";
import CheckIcon from "../../assets/icons/check.svg";

import EventIcon from "../../assets/icons/event.svg";

import { colors } from "../theme/colors";

import CategoryPicker from "../components/CategoryPicker";

import type { EventCategory } from "../types";

interface CreateEventSheetProps {
    visible: boolean;
    onClose: () => void;
}

export default function CreateEventSheet({
    visible,
    onClose,
}: CreateEventSheetProps) {
    const { height } = useWindowDimensions();

    const [title, setTitle] = useState("");
    const [categoryId, setCategoryId] = useState<number | null>(null);
    const [categoryName, setCategoryName] = useState("");

    const [description, setDescription] = useState("");
    const [maxCapacity, setMaxCapacity] = useState("");
    const [address, setAddress] = useState("");

    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);
    const [showCategories, setShowCategories] = useState(false);

    const capacityValid =
        maxCapacity.trim() === "" ||
        (/^\d+$/.test(maxCapacity) &&
            Number.isSafeInteger(Number(maxCapacity)) &&
            Number(maxCapacity) > 0);

    const datesValid = !startDate || !endDate || endDate > startDate;

    const isValid =
        title.trim().length > 0 &&
        categoryId !== null &&
        capacityValid &&
        datesValid;

    function resetForm() {
        setTitle("");
        setCategoryId(null);
        setCategoryName("");
        setDescription("");
        setMaxCapacity("");
        setAddress("");
        setStartDate(null);
        setEndDate(null);
        setShowCategories(false);
    }

    function handleClose() {
        Keyboard.dismiss();
        resetForm();
        onClose();
    }

    function handleSubmit() {
        if (!isValid) return;

        Keyboard.dismiss();

        console.log({
            title: title.trim(),
            categoryId,
            description: description.trim() || null,
            maxCapacity: maxCapacity ? Number(maxCapacity) : null,
            address: address.trim() || null,
            startDate: startDate?.toISOString() ?? null,
            endDate: endDate?.toISOString() ?? null,
        });
    }

    function formatDate(date: Date): string {
        return date.toLocaleString("en-US", {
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

        setShowCategories(false);
    }

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={handleClose}
            statusBarTranslucent
        >
            <View style={styles.overlay}>
                <Pressable
                    style={StyleSheet.absoluteFill}
                    onPress={handleClose}
                />
                <SafeAreaView
                    edges={["bottom"]}
                    style={[styles.sheet, { height: height * 0.85 }]}
                >
                    {showCategories ? (
                        <CategoryPicker
                            selectedCategoryId={categoryId}
                            onSelect={handleCategorySelect}
                            onBack={() => setShowCategories(false)}
                        />
                    ) : (
                        <>
                            {/* Header */}

                            <View style={styles.header}>
                                <Pressable
                                    style={styles.closeButton}
                                    onPress={handleClose}
                                    accessibilityLabel="Close"
                                >
                                    <CloseIcon width={24} height={24} />
                                </Pressable>

                                <View style={styles.eventIcon}>
                                    <EventIcon width={98} height={98} />
                                </View>

                                <Pressable
                                    disabled={!isValid}
                                    onPress={handleSubmit}
                                    accessibilityLabel="Create event"
                                    style={[
                                        styles.saveButton,
                                        !isValid && styles.disabledButton,
                                    ]}
                                >
                                    <CheckIcon width={24} height={24} />
                                </Pressable>
                            </View>

                            {/* Form */}

                            <KeyboardAwareScrollView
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
                                        style={styles.titleInput}
                                        placeholder="Event title"
                                        placeholderTextColor="#929292"
                                        value={title}
                                        onChangeText={setTitle}
                                    />

                                    <View style={styles.divider} />

                                    <Pressable
                                        style={styles.categoryRow}
                                        onPress={() => {
                                            Keyboard.dismiss();
                                            setShowCategories(true);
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
                                            style={[
                                                styles.input,
                                                styles.descriptionInput,
                                            ]}
                                            placeholder="Tell us about your event"
                                            placeholderTextColor="#929292"
                                            value={description}
                                            onChangeText={setDescription}
                                            multiline
                                            scrollEnabled={false}
                                        />
                                    </View>

                                    <View style={styles.divider} />

                                    {/* Maximum capacity */}

                                    <View style={styles.field}>
                                        <Text style={styles.label}>
                                            maximum capacity
                                        </Text>

                                        <TextInput
                                            style={styles.input}
                                            placeholder="No limit"
                                            placeholderTextColor="#929292"
                                            keyboardType="number-pad"
                                            value={maxCapacity}
                                            onChangeText={setMaxCapacity}
                                        />

                                        {!capacityValid && (
                                            <Text style={styles.errorText}>
                                                Enter a positive whole number.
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
                                            style={styles.input}
                                            placeholder="Where is it happening?"
                                            placeholderTextColor="#929292"
                                            value={address}
                                            onChangeText={setAddress}
                                        />
                                    </View>

                                    <View style={styles.divider} />

                                    {/* Start date */}

                                    <Pressable
                                        style={styles.field}
                                        onPress={() => {
                                            Keyboard.dismiss();
                                            console.log("Select start date");
                                        }}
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
                                        onPress={() => {
                                            Keyboard.dismiss();
                                            console.log("Select end date");
                                        }}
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
                                                  ? "Select end date"
                                                  : "In 12 hours"}
                                        </Text>

                                        {!datesValid && (
                                            <Text style={styles.errorText}>
                                                End date must be after start
                                                date.
                                            </Text>
                                        )}
                                    </Pressable>
                                </View>

                                <Text style={styles.optionalText}>
                                    All fields below the category are optional.
                                </Text>
                            </KeyboardAwareScrollView>
                        </>
                    )}
                </SafeAreaView>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: "flex-end",
        backgroundColor: "rgba(0, 0, 0, 0.55)",
    },

    sheet: {
        backgroundColor: colors.background,

        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,

        paddingHorizontal: 16,
        paddingTop: 14,
    },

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
});
