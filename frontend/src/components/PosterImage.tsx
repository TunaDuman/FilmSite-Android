import React from 'react';
import { Image, StyleSheet, View, type ImageStyle, type StyleProp } from 'react-native';
import { Icon, Surface, Text, useTheme } from 'react-native-paper';

interface PosterImageProps {
  path?: string | null;
  height: number;
  iconName?: string;
  fallbackLabel?: string;
  style?: StyleProp<ImageStyle>;
}

import { ENV } from '../config/env';

const TMDB_IMAGE_BASE = `${ENV.API_URL}/image`;

export default function PosterImage({
  path,
  height,
  iconName = 'movie-outline',
  fallbackLabel = 'Görsel Yok',
  style,
}: PosterImageProps) {
  const theme = useTheme();

  if (!path) {
    return (
      <Surface
        elevation={0}
        style={[
          styles.fallback,
          { height, backgroundColor: theme.colors.surfaceVariant },
        ]}
      >
        <View style={styles.fallbackInner}>
          <Icon source={iconName} size={36} color={theme.colors.onSurfaceVariant} />
          <Text
            variant="labelSmall"
            style={{ color: theme.colors.onSurfaceVariant, marginTop: 6 }}
          >
            {fallbackLabel}
          </Text>
        </View>
      </Surface>
    );
  }

  return (
    <Image
      source={{ uri: `${TMDB_IMAGE_BASE}${path}` }}
      style={[styles.image, { height }, style]}
      resizeMode="cover"
    />
  );
}

const styles = StyleSheet.create({
  image: {
    width: '100%',
  },
  fallback: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fallbackInner: {
    alignItems: 'center',
  },
});
