import { Pressable, StyleSheet } from "react-native";

import PlusIcon from "../../assets/icons/plus.svg";

interface FloatingActionButtonProps {
    onPress: () => void;
}

export default function FloatingActionButton({
    onPress,
}: FloatingActionButtonProps) {
    return (
        <Pressable
            accessibilityLabel="Create event"
            accessibilityRole="button"
            onPress={onPress}
            style={({ pressed }) => [
                styles.button,
                {
                    opacity: pressed ? 0.75 : 1,
                },
            ]}
        >
            <PlusIcon width={24} height={24} />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        width: 48,
        height: 48,

        borderRadius: 24,
        backgroundColor: "#607DAA",

        justifyContent: "center",
        alignItems: "center",
    },
});
