import { DatePicker, Host } from "@expo/ui/swift-ui";
import { datePickerStyle, environment, tint } from "@expo/ui/swift-ui/modifiers";

import { colors } from "../theme/colors";
import type { EventTimePickerProps } from "./EventTimePicker";

export default function EventTimePicker({ value, onChange }: EventTimePickerProps) {
    return (
        <Host
            style={{ flex: 1, width: "100%" }}
            alignment="center"
            colorScheme="light"
            ignoreSafeArea="all"
        >
            <DatePicker
                selection={value}
                displayedComponents={["hourAndMinute"]}
                onDateChange={onChange}
                modifiers={[
                    datePickerStyle("wheel"),
                    environment("locale", "en_GB"),
                    tint(colors.primary),
                ]}
            />
        </Host>
    );
}
