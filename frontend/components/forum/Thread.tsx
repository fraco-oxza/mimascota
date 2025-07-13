import { Pressable, StyleSheet, Text, View } from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { COLORS, LIB, MISC } from '@/constants/styles';
import { getThreadLikeStatus, likeThread, unlikeThread } from '@/lib/api';
import { useAuthContext } from '@/contexts/AuthContext';
import { useFocusEffect } from 'expo-router';

interface Props {
  threadId: string;
  title: string;
  description: string;
  tag: string;
  createdAt: string;
  author: string;
  likes: number;
  replies: number;
  onPress: () => void;
}

const TAG_COLORS: Record<string, string> = {
  Ayuda: COLORS.helpFntClr,
  Adopcion: COLORS.adoptionFntClr,
  Salud: COLORS.healthFntClr,
  General: COLORS.generalFntClr,
  Perdidos: COLORS.lostFntClr,
  Entrenamiento: COLORS.trainingFntClr,
};

const TAG_TEXT_COLORS: Record<string, string> = {
  Ayuda: COLORS.helpTagClr,
  Adopcion: COLORS.adoptionTagClr,
  Salud: COLORS.healthTagClr,
  General: COLORS.generalTagClr,
  Perdidos: COLORS.lostTagClr,
  Entrenamiento: COLORS.trainingTagClr,
};

export default function Thread({
  threadId,
  title,
  description,
  tag,
  createdAt,
  author,
  likes,
  replies,
  onPress,
}: Props) {
  const { token, setToken } = useAuthContext();
  const [liked, setLiked] = useState<boolean>(false);
  const [likeCount, setLikeCount] = useState<number>(Number(likes));

  useEffect(() => {
    setLikeCount(Number(likes));
  }, [likes]);

  useFocusEffect(
    useCallback(() => {
      const fetchLiked = async () => {
        const { data, error, statusCode } = await getThreadLikeStatus(
          token,
          threadId,
        );

        if (statusCode === 401) {
          setToken('');
          return;
        }

        if (error || data == null) {
          console.error(error);
          return;
        }

        setLiked(data.isLiked);
      };

      fetchLiked();
    }, [threadId, token, setToken]),
  );

  const toggleLike = async (e: any) => {
    e.stopPropagation();

    const newLiked = !liked;
    setLiked(newLiked);
    setLikeCount(prev => (newLiked ? prev + 1 : prev - 1));

    const { error, statusCode } = newLiked
      ? await likeThread(token, threadId)
      : await unlikeThread(token, threadId);

    if (statusCode === 401) {
      setToken('');
      return;
    }

    if (error) {
      setLiked(!newLiked);
      console.error(error);
    }
  };

  return (
    <Pressable onPress={onPress} style={[styles.card, LIB.shadow]}>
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
        <Text style={styles.metaText}>👤 {author}</Text>
        <Text style={styles.metaText}>🕗 {createdAt}</Text>
      </View>

      <View style={styles.stats}>
        <Pressable onPress={toggleLike}>
          <Text style={[styles.stat, liked && { color: 'red' }]}>
            {liked ? '❤️' : '🤍'} {likeCount}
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
    flexDirection: 'row',
    marginBottom: 8,
    gap: 12,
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
    fontSize: 14,
    color: COLORS.gray,
  },
});
