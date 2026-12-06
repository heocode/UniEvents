import { useEffect, useState } from "react";

import {
    View,
    Text,
    FlatList,
    ActivityIndicator,
    StyleSheet,
} from "react-native";

import { getFeed } from "../api/events.api";

import type { Event } from "../types";

import { colors } from "../theme/colors";

interface HomeScreenProps {
    userId: number;
}

export default function HomeScreen({ userId }: HomeScreenProps) {
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        loadFeed();
    }, [userId]);

    async function loadFeed() {
        setLoading(true);
        setError("");

        try {
            const result = await getFeed(userId);

            console.log("Events received:", result.length);

            setEvents(result);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to load events",
            );
        } finally {
            setLoading(false);
        }
    }

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.center}>
                <Text>{error}</Text>
            </View>
        );
    }

    return (
        <FlatList
            data={events}
            keyExtractor={(event) => String(event.EVENTID)}
            ListEmptyComponent={<Text>No events found</Text>}
            renderItem={({ item }) => (
                <View style={styles.item}>
                    <Text style={styles.title}>{item.TITLE}</Text>

                    <Text>
                        {item.ORGANIZERFIRSTNAME} {item.ORGANIZERLASTNAME}
                    </Text>

                    <Text>{item.EVENTSTATUS}</Text>
                    <Text>{item.USERSTATUS}</Text>
                </View>
            )}
        />
    );
}

const styles = StyleSheet.create({
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },

    item: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },

    title: {
        fontSize: 18,
        fontWeight: "600",
    },
});
