import { View, Pressable, StyleSheet } from "react-native";

import { colors } from "../theme/colors";

import Logo from "../../assets/images/logo.svg";
import FilterIcon from "../../assets/icons/filter.svg";
import SearchIcon from "../../assets/icons/search.svg";

interface HeaderProps {
    onFilterPress: () => void;
    onSearchPress: () => void;
}

export default function Header({ onFilterPress, onSearchPress }: HeaderProps) {
    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Pressable
                    style={styles.iconButton}
                    onPress={onFilterPress}
                    accessibilityLabel="Filters"
                    accessibilityRole="button"
                >
                    <FilterIcon width={24} height={24} />
                </Pressable>

                <Logo width={100} height={32} />

                <Pressable
                    style={styles.iconButton}
                    onPress={onSearchPress}
                    accessibilityLabel="Search"
                    accessibilityRole="button"
                >
                    <SearchIcon width={24} height={24} />
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.background,
        paddingHorizontal: 16,
        paddingTop: 6,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",

        height: 44,
        paddingHorizontal: 12,

        borderRadius: 30,
        backgroundColor: "#F3F3F3",
    },

    iconButton: {
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
    },
});
