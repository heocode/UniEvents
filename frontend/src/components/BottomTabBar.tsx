import { View, Pressable, StyleSheet } from "react-native";

import HomeIcon from "../../assets/icons/home.svg";
import ProfileIcon from "../../assets/icons/student.svg";

export type Tab = "home" | "profile";

interface BottomTabBarProps {
    activeTab: Tab;
    onTabChange: (tab: Tab) => void;
}

export default function BottomTabBar({
    activeTab,
    onTabChange,
}: BottomTabBarProps) {
    return (
        <View style={styles.container}>
            <Pressable
                onPress={() => onTabChange("home")}
                style={[styles.tab, activeTab === "home" && styles.activeTab]}
            >
                <HomeIcon width={28} height={28} />
            </Pressable>

            <Pressable
                onPress={() => onTabChange("profile")}
                style={[
                    styles.tab,
                    activeTab === "profile" && styles.activeTab,
                ]}
            >
                <ProfileIcon width={32} height={32} />
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",

        backgroundColor: "#FFFFFF",
        borderRadius: 40,

        padding: 5,
        gap: 5,

        alignSelf: "center",
    },

    tab: {
        width: 72,
        height: 46,

        borderRadius: 30,

        alignItems: "center",
        justifyContent: "center",
    },

    activeTab: {
        backgroundColor: "#607DAA",
    },
});
