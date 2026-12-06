import { useState } from "react";
import { View, StyleSheet } from "react-native";

import HomeScreen from "./HomeScreen";
import ProfileScreen from "./ProfileScreen";

import BottomTabBar, { type Tab } from "../components/BottomTabBar";

import FloatingActionButton from "../components/FloatingActionButton";

import type { User } from "../types";

import { colors } from "../theme/colors";

interface MainScreenProps {
    user: User;
    onLogout: () => void;
}

export default function MainScreen({ user, onLogout }: MainScreenProps) {
    const [activeTab, setActiveTab] = useState<Tab>("home");

    return (
        <View style={styles.container}>
            {activeTab === "home" ? (
                <HomeScreen userId={user.USERID} />
            ) : (
                <ProfileScreen user={user} onLogout={onLogout} />
            )}

            {activeTab === "home" && (
                <View style={styles.createButton}>
                    <FloatingActionButton
                        onPress={() => {
                            console.log("Create event");
                        }}
                    />
                </View>
            )}

            <View style={styles.navigation} pointerEvents="box-none">
                <BottomTabBar
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                />
            </View>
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
