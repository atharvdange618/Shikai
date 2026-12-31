import { Octicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from "react-native";

import {
  Control,
  FontFamily,
  FontSize,
  IconSize,
  Radius,
  Spacing,
  useTheme,
  type ColorTokens,
} from "@/constants/theme";

interface SecretFieldProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  editable?: boolean;
  textInputProps?: Partial<TextInputProps>;
}

/** Token field with a show/hide control. Starts hidden. */
export function SecretField({
  value,
  onChangeText,
  placeholder,
  editable = true,
  textInputProps,
}: SecretFieldProps) {
  const { colors } = useTheme();
  const s = useMemo(() => buildStyles(colors), [colors]);
  const [visible, setVisible] = useState(false);

  return (
    <View style={s.wrap}>
      <TextInput
        {...textInputProps}
        style={[s.input, textInputProps?.style]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry={!visible}
        editable={editable}
      />
      <Pressable
        style={({ pressed }) => [s.toggle, pressed && s.pressed]}
        onPress={() => setVisible((current) => !current)}
        disabled={!editable}
        accessibilityRole="button"
        accessibilityLabel={visible ? "Hide token" : "Show token"}
        hitSlop={8}
      >
        <Octicons
          name={visible ? "eye-closed" : "eye"}
          size={IconSize.md}
          color={colors.textSecondary}
        />
      </Pressable>
    </View>
  );
}

function buildStyles(colors: ColorTokens) {
  return StyleSheet.create({
    wrap: {
      position: "relative",
      justifyContent: "center",
    },
    input: {
      fontFamily: FontFamily.mono,
      fontSize: FontSize.label,
      color: colors.textPrimary,
      backgroundColor: colors.surfaceInset,
      borderRadius: Radius.sm,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.sm,
      paddingRight: Control.height,
      minHeight: Control.height,
    },
    toggle: {
      position: "absolute",
      right: 0,
      top: 0,
      bottom: 0,
      width: Control.height,
      alignItems: "center",
      justifyContent: "center",
    },
    pressed: {
      opacity: 0.6,
    },
  });
}
