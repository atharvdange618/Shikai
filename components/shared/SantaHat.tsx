import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";

import { isFestiveWindow } from "@/lib/festive";

const HAT_ASPECT = 564 / 442;

/** Santa hat perched on the top corner of an avatar. Shows only inside the festive window. */
export function SantaHatOverlay({ size }: { size: number }): React.ReactNode {
  if (!isFestiveWindow()) return null;

  const hatWidth = size * 0.78;

  return (
    <View
      pointerEvents="none"
      style={[
        styles.hat,
        {
          width: hatWidth,
          height: hatWidth / HAT_ASPECT,
          top: -size * 0.32,
          right: -size * 0.06,
        },
      ]}
    >
      <Image
        source={require("@/assets/images/santa-hat.png") as number}
        style={styles.image}
        contentFit="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  hat: {
    position: "absolute",
    transform: [{ rotate: "12deg" }],
  },
  image: {
    width: "100%",
    height: "100%",
  },
});
