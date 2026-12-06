import type { ReactNode } from "react";
import { Modal, View, Pressable, StyleSheet, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "../theme/colors";

interface EventSheetContainerProps {
    visible: boolean;
    onBack: () => void;
    children: ReactNode;
    edgeToEdge?: boolean;
}

export default function EventSheetContainer({ visible, onBack, children, edgeToEdge = false }: EventSheetContainerProps) {
    const { height } = useWindowDimensions();
    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onBack} statusBarTranslucent>
            <View style={styles.overlay}>
                <Pressable style={StyleSheet.absoluteFill} onPress={onBack} />
                <SafeAreaView edges={["bottom"]} style={[styles.sheet, edgeToEdge && styles.edgeToEdge, { height: height * 0.85 }]}>
                    {children}
                </SafeAreaView>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0, 0, 0, 0.55)" },
    sheet: {
        backgroundColor: colors.background,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: 16,
        paddingTop: 14,
    },
    edgeToEdge: { paddingHorizontal: 0 },
});
