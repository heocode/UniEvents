import { DateTimePicker } from "@expo/ui/community/datetime-picker";

import { colors } from "../theme/colors";

export interface EventTimePickerProps {
    value: Date;
    onChange: (date: Date) => void;
}

export default function EventTimePicker({ value, onChange }: EventTimePickerProps) {
    return (
        <DateTimePicker
            style={{ width: "100%" }}
            value={value}
            mode="time"
            presentation="inline"
            is24Hour
            themeVariant="light"
            accentColor={colors.primary}
            onValueChange={(_, date) => onChange(date)}
        />
    );
}
