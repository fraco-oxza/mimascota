import { Pressable, StyleSheet, Text, View } from 'react-native';
import React, { useState } from 'react';
import { COLORS, LIB, MISC } from '@/constants/styles';

interface Props {
  title: string;
  description: string;
  tag: string;
  createdAt: string;
  author: string;
  likes: number;
  replies: number;
  onPress: () => void;
  onLike: () => void;
  liked?: boolean;
}

const TAG_COLORS: Record<string, string> = {
  Ayuda: '#ffe6ee',
  Adopcion: '#e6ffe6',
  Salud: '#ffe6e6',
  General: '#e6e6ff',
  Perdidos: '#fff0cc',
  Entrenamiento: '#f0f8ff',
};

const TAG_TEXT_COLORS: Record<string, string> = {
  Ayuda: '#d63384',
  Adopcion: '#28a745',
  Salud: '#dc3545',
  General: '#6c63ff',
  Perdidos: '#e69500',
  Entrenamiento: '#007bff',
};

export default function Thread({
  title,
  description,
  tag,
  createdAt,
  author,
  likes,
  replies,
  onPress,
  onLike,
  liked = false,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, LIB.shadow]}>
      <View
        style={[
          styles.tagContainer,
          { backgroundColor: TAG_COLORS[tag] || COLORS.baseDk },
        ]}>
        <Text
          style={[
            styles.tagText,
            { color: TAG_TEXT_COLORS[tag] || COLORS.gray },
          ]}>
          {tag}
        </Text>
      </View>

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description} numberOfLines={2}>
        {description}
      </Text>

      <View style={styles.meta}>
        <Text style={styles.metaText}>
          👤 {author}   🕗 {createdAt}
        </Text>
      </View>

      <View style={styles.stats}>
        <Pressable
          onPress={e => {
            e.stopPropagation();
            onLike();
          }}>
          <Text style={[styles.stat, liked && { color: 'red' }]}>
            {liked ? '❤️' : '🤍'} {likes}
          </Text>
        </Pressable>
        <Text style={styles.stat}>💬 {replies}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.background,
    borderRadius: MISC.borderRadius,
    padding: 16,
    margin: 8,
  },
  tagContainer: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: MISC.borderRadius,
    marginBottom: 8,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    fontSize: MISC.largeFontSize,
    fontWeight: '700',
    marginBottom: 4,
  },
  description: {
    fontSize: MISC.smallFontSize,
    color: COLORS.gray,
    marginBottom: 12,
  },
  meta: {
    flexDirection: 'column',
    marginBottom: 8,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.gray,
  },
  stats: {
    flexDirection: 'row',
    gap: 16,
  },
  stat: {
    fontSize: 12,
    color: COLORS.gray,
  },
});
