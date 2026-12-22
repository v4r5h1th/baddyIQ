import React, { useState } from 'react';
import { Pressable as RNPressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

// On iOS (NativeWind), function-style `style={({ pressed }) => ...}` is dropped, so buttons render as plain text.
// This resolves the pressed state ourselves and always passes a static style object.
type SafePressableProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>);
};

export function Pressable({ style, onPressIn, onPressOut, children, ...rest }: SafePressableProps) {
  const [pressed, setPressed] = useState(false);
  const resolved = typeof style === 'function' ? style({ pressed }) : style;

  return (
    <RNPressable
      {...rest}
      onPressIn={(e) => {
        setPressed(true);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setPressed(false);
        onPressOut?.(e);
      }}
      style={resolved}
    >
      {typeof children === 'function' ? children({ pressed, hovered: false }) : children}
    </RNPressable>
  );
}
