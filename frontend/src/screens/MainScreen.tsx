import { useState } from "react";
import { View, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import HomeScreen from "./HomeScreen";
import ProfileScreen from "./ProfileScreen";

import BottomTabBar, { type Tab } from "../components/BottomTabBar";
import CreateEventSheet from "../sheet/CreateEventSheet";
import ManageEventSheet from "../sheet/ManageEventSheet";
import UserProfileModal from "../components/UserProfileModal";

import FloatingActionButton from "../components/FloatingActionButton";

import type { User } from "../types";

import { colors } from "../theme/colors";

interface MainScreenProps {
    user: User;
    onLogout: () => void;
}

export default function MainScreen({ user, onLogout }: MainScreenProps) {
    const insets = useSafeAreaInsets();
    const navigationBottom = Math.max(8, insets.bottom - 16);
    const [activeTab, setActiveTab] = useState<Tab>("home");

    const [createEventVisible, setCreateEventVisible] = useState(false);
    const [feedVersion, setFeedVersion] = useState(0);
    const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
    const [selectedProfileId, setSelectedProfileId] = useState<number | null>(null);
    const [profileVersion, setProfileVersion] = useState(0);

    return (
        <View style={styles.container}>
            {activeTab === "home" ? (
                <HomeScreen
                    userId={user.USERID}
                    refreshKey={feedVersion}
                    onOpenEvent={(event) => setSelectedEventId(event.EVENTID)}
                    onOpenProfile={(userId) => {
                        if (userId === user.USERID) setActiveTab("profile");
                        else setSelectedProfileId(userId);
                    }}
                />
            ) : (
                <ProfileScreen
                    user={user}
                    refreshKey={profileVersion}
                    onLogout={onLogout}
                    onOpenEvent={(event) => setSelectedEventId(event.EVENTID)}
                    onChanged={() => setFeedVersion((version) => version + 1)}
                />
            )}

            {activeTab === "home" && (
                <View style={[styles.createButton, { bottom: navigationBottom + 60 }]}>
                    <FloatingActionButton
                        onPress={() => setCreateEventVisible(true)}
                    />
                </View>
            )}

            <View
                style={[styles.navigation, { bottom: navigationBottom }]}
                pointerEvents="box-none"
            >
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
                    onChanged={() => {
                        setFeedVersion((version) => version + 1);
                        setProfileVersion((version) => version + 1);
                    }}
                />
            )}
            {selectedProfileId !== null && (
                <UserProfileModal
                    key={selectedProfileId}
                    user={user}
                    profileUserId={selectedProfileId}
                    onClose={() => setSelectedProfileId(null)}
                    onChanged={() => {
                        setFeedVersion((version) => version + 1);
                        setProfileVersion((version) => version + 1);
                    }}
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
        left: 0,
        right: 0,
        alignItems: "center",
    },

    createButton: {
        position: "absolute",
        right: 16,
    },
});
