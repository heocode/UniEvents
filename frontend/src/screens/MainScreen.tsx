import { useState } from "react";
import { View, StyleSheet } from "react-native";

import HomeScreen from "./HomeScreen";
import ProfileScreen from "./ProfileScreen";

import BottomTabBar, { type Tab } from "../components/BottomTabBar";
import CreateEventSheet from "../sheet/CreateEventSheet";
import ManageEventSheet from "../sheet/ManageEventSheet";

import FloatingActionButton from "../components/FloatingActionButton";

import type { User } from "../types";

import { colors } from "../theme/colors";

interface MainScreenProps {
    user: User;
    onLogout: () => void;
}

export default function MainScreen({ user, onLogout }: MainScreenProps) {
    const [activeTab, setActiveTab] = useState<Tab>("home");

    const [createEventVisible, setCreateEventVisible] = useState(false);
    const [feedVersion, setFeedVersion] = useState(0);
    const [selectedEventId, setSelectedEventId] = useState<number | null>(null);

    return (
        <View style={styles.container}>
            {activeTab === "home" ? (
                <HomeScreen
                    userId={user.USERID}
                    refreshKey={feedVersion}
                    onOpenEvent={(event) => setSelectedEventId(event.EVENTID)}
                />
            ) : (
                <ProfileScreen user={user} onLogout={onLogout} />
            )}

            {activeTab === "home" && (
                <View style={styles.createButton}>
                    <FloatingActionButton
                        onPress={() => setCreateEventVisible(true)}
                    />
                </View>
            )}

            <View style={styles.navigation} pointerEvents="box-none">
                <BottomTabBar
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                />
            </View>

            <CreateEventSheet
                userId={user.USERID}
                visible={createEventVisible}
                onClose={() => setCreateEventVisible(false)}
                onCreated={() => {
                    setCreateEventVisible(false);
                    setFeedVersion((version) => version + 1);
                }}
            />
            {selectedEventId !== null && (
                <ManageEventSheet
                    key={selectedEventId}
                    eventId={selectedEventId}
                    userId={user.USERID}
                    onClose={() => setSelectedEventId(null)}
                    onChanged={() => setFeedVersion((version) => version + 1)}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },

    navigation: {
        position: "absolute",
        bottom: 8,
        left: 0,
        right: 0,
        alignItems: "center",
    },

    createButton: {
        position: "absolute",
        right: 16,
        bottom: 68,
    },
});
