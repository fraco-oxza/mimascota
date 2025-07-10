import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { COLORS, LIB, MISC } from '@/constants/styles';
import { ThreadResponse } from '@/constants/types';

interface Props {
  response: ThreadResponse;
  timeFormat: (dateString: string) => string;
}

export default function Comment({ response, timeFormat }: Props) {
  return (
    <View style={[styles.commentCard, LIB.shadow]}>
      <Text style={styles.commentText}>{response.text}</Text>
      <View style={styles.commentMeta}>
        <Text style={styles.commentMetaText}>
          👤 Usuario #{response.ownerId}   🕗 {timeFormat(response.createdAt.toString())}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  commentCard: {
    backgroundColor: COLORS.background,
    borderRadius: MISC.borderRadius,
    padding: 16,
    marginBottom: 12,
  },
  commentText: {
    fontSize: MISC.midFontSize,
    color: COLORS.gray,
    marginBottom: 8,
    lineHeight: 22,
  },
  commentMeta: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  commentMetaText: {
    fontSize: 11,
    color: COLORS.gray,
  },
});
