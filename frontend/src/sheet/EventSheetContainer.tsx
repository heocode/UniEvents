import { useLayoutEffect, useState, type ReactNode } from "react";
import { Animated, Modal, View, Pressable, StyleSheet, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "../theme/colors";
import { createSheetGestureController, SheetGestureContext } from "./SheetGestures";

interface EventSheetContainerProps {
    visible: boolean;
    onBack: () => void;
    onSwipeClose: () => boolean;
    children: ReactNode;
    edgeToEdge?: boolean;
}

export default function EventSheetContainer({ visible, onBack, onSwipeClose, children, edgeToEdge = false }: EventSheetContainerProps) {
    const { height } = useWindowDimensions();
    const [gesture] = useState(() => createSheetGestureController(onSwipeClose));

    useLayoutEffect(() => { gesture.setCloseHandler(onSwipeClose); }, [gesture, onSwipeClose]);
    useLayoutEffect(() => {
        if (visible) gesture.reset();
    }, [visible, gesture]);

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onBack} statusBarTranslucent>
            <View style={styles.overlay}>
                <Pressable style={StyleSheet.absoluteFill} onPress={onBack} />
                <Animated.View
                    {...gesture.panHandlers}
                    style={{ height: height * 0.85, transform: [{ translateY: gesture.translateY }] }}
                >
                    <SafeAreaView edges={["bottom"]} style={[styles.sheet, edgeToEdge && styles.edgeToEdge]}>
                        <SheetGestureContext.Provider value={gesture}>
                            {children}
                        </SheetGestureContext.Provider>
                    </SafeAreaView>
                </Animated.View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0, 0, 0, 0.55)" },
    sheet: {
        flex: 1,
        backgroundColor: colors.background,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: 16,
        paddingTop: 14,
    },
    edgeToEdge: { paddingHorizontal: 0 },
});
