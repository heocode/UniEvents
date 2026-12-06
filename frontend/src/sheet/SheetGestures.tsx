import { createContext, useContext, useEffect } from "react";
import {
    Animated,
    PanResponder,
    ScrollView,
    TextInput,
    type NativeScrollEvent,
    type NativeSyntheticEvent,
    type ScrollViewProps,
    type TextInputProps,
} from "react-native";

interface SheetGestureCallbacks {
    setScrollOffset: (offset: number) => void;
    markScrollTouch: () => void;
    protectTouch: () => void;
}

// Gesture coordinates are imperative controller data, separate from rendered React state.
export function createSheetGestureController(onClose: () => boolean) {
    const translateY = new Animated.Value(0);
    let scrollOffset = 0;
    let touchInScroll = false;
    let protectedTouch = false;
    let startedAtTop = true;
    let close = onClose;
    const resetPosition = () => Animated.spring(translateY, {
        toValue: 0, stiffness: 250, damping: 28, mass: 1, useNativeDriver: true,
    }).start();

    const responder = PanResponder.create({
        onStartShouldSetPanResponderCapture: () => {
            startedAtTop = scrollOffset <= 1;
            touchInScroll = false;
            protectedTouch = false;
            return false;
        },
        onMoveShouldSetPanResponderCapture: (_, state) =>
            state.numberActiveTouches === 1 && state.dy > 10 &&
            state.dy > Math.abs(state.dx) * 1.3 && !protectedTouch &&
            (!touchInScroll || startedAtTop),
        onPanResponderGrant: () => translateY.stopAnimation(),
        onPanResponderMove: (_, state) => translateY.setValue(Math.max(0, state.dy)),
        onPanResponderRelease: (_, state) => {
            const shouldClose = state.dy > 100 || (state.dy > 30 && state.vy > 0.7);
            if (!shouldClose || !close()) resetPosition();
        },
        onPanResponderTerminate: resetPosition,
        onPanResponderTerminationRequest: () => false,
    });

    return {
        panHandlers: responder.panHandlers,
        translateY,
        setScrollOffset: (offset: number) => { scrollOffset = Math.max(0, offset); },
        markScrollTouch: () => { touchInScroll = true; },
        protectTouch: () => { protectedTouch = true; },
        setCloseHandler: (handler: () => boolean) => { close = handler; },
        reset: () => {
            translateY.stopAnimation();
            translateY.setValue(0);
            scrollOffset = 0;
        },
    };
}

export const SheetGestureContext = createContext<SheetGestureCallbacks | null>(null);

export function useSheetScroll(resetKey?: string) {
    const gesture = useContext(SheetGestureContext);

    useEffect(() => {
        gesture?.setScrollOffset(0);
    }, [gesture, resetKey]);

    return {
        scrollEventThrottle: 16,
        onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
            gesture?.setScrollOffset(event.nativeEvent.contentOffset.y);
        },
        onTouchStart: () => {
            gesture?.markScrollTouch();
        },
    };
}

export function useSheetGestureProtection() {
    const gesture = useContext(SheetGestureContext);
    return () => {
        gesture?.protectTouch();
    };
}

export function SheetScrollView(props: Omit<ScrollViewProps, "onScroll" | "onTouchStart">) {
    const scroll = useSheetScroll();
    return <ScrollView {...props} {...scroll} />;
}

export function SheetTextInput(props: Omit<TextInputProps, "onTouchStart">) {
    const protectGesture = useSheetGestureProtection();
    return <TextInput {...props} onTouchStart={protectGesture} />;
}
