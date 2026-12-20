import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { raisedCard } from '../theme';

export default function Card({ children, style, onPress, accessibilityLabel, ...rest }) {
  if (!onPress) {
    return (
      <View style={[styles.card, style]} {...rest}>
        {children}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.card, style, pressed && styles.pressed]}
      {...rest}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    ...raisedCard,
    padding: 16,
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.99 }],
  },
});
