import { useEffect, useState } from "react";

import {
    View,
    Text,
    Pressable,
    ScrollView,
    ActivityIndicator,
    StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import BackIcon from "../../assets/icons/back.svg";

import { getCategories } from "../api/events.api";

import type { EventCategory } from "../types";

import { colors } from "../theme/colors";
import { useSheetScroll } from "../sheet/SheetGestures";

interface CategoryPickerProps {
    selectedCategoryId: number | null;
    onSelect: (category: EventCategory) => void;
    onBack: () => void;
}

export default function CategoryPicker({
    selectedCategoryId,
    onSelect,
    onBack,
}: CategoryPickerProps) {
    const sheetScroll = useSheetScroll();
    const [categories, setCategories] = useState<EventCategory[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        loadCategories();
    }, []);

    async function loadCategories() {
        setLoading(true);
        setError("");

        try {
            const result = await getCategories();

            setCategories(result);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to load categories",
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Pressable
                    style={styles.backButton}
                    onPress={onBack}
                    accessibilityLabel="Back"
                >
                    <BackIcon width={24} height={24} />
                </Pressable>

                <Text style={styles.title}>Select a category</Text>

                <View style={styles.spacer} />
            </View>

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            ) : error ? (
                <View style={styles.center}>
                    <Text style={styles.errorText}>{error}</Text>

                    <Pressable onPress={loadCategories}>
                        <Text style={styles.retry}>Try again</Text>
                    </Pressable>
                </View>
            ) : (
                <ScrollView {...sheetScroll} showsVerticalScrollIndicator={false}>
                    <View style={styles.group}>
                        {categories.map((category, index) => {
                            const selected =
                                selectedCategoryId === category.CATEGORYID;

                            return (
                                <Pressable
                                    key={category.CATEGORYID}
                                    onPress={() => onSelect(category)}
                                    accessibilityRole="button"
                                    accessibilityState={{
                                        selected,
                                    }}
                                    style={({ pressed }) => [
                                        styles.category,
                                        index > 0 && styles.divider,
                                        pressed && styles.pressed,
                                    ]}
                                >
                                    <View style={styles.content}>
                                        <Text style={styles.name}>
                                            {category.NAME}
                                        </Text>

                                        {category.DESCRIPTION && (
                                            <Text style={styles.description}>
                                                {category.DESCRIPTION}
                                            </Text>
                                        )}
                                    </View>

                                    {selected && (
                                        <Ionicons
                                            name="checkmark"
                                            size={22}
                                            color={colors.primary}
                                        />
                                    )}
                                </Pressable>
                            );
                        })}
                    </View>

                    {categories.length === 0 && (
                        <Text style={styles.errorText}>
                            No categories available
                        </Text>
                    )}
                </ScrollView>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 20,
    },

    backButton: {
        width: 46,
        height: 46,
        borderRadius: 23,
        backgroundColor: "#607DAA",
        alignItems: "center",
        justifyContent: "center",
    },

    spacer: {
        width: 46,
    },

    title: {
        fontSize: 18,
        fontWeight: "600",
        color: colors.text,
    },

    group: {
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        overflow: "hidden",
    },

    category: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 14,
        paddingVertical: 14,
        gap: 12,
    },

    content: {
        flex: 1,
        gap: 4,
    },

    name: {
        fontSize: 17,
        fontWeight: "500",
        color: colors.text,
    },

    description: {
        fontSize: 12,
        color: colors.textSecondary,
    },

    divider: {
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },

    pressed: {
        backgroundColor: "#F0F0F0",
    },

    center: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
    },

    errorText: {
        fontSize: 14,
        textAlign: "center",
        color: colors.textSecondary,
    },

    retry: {
        fontSize: 16,
        fontWeight: "600",
        color: colors.primary,
    },
});
