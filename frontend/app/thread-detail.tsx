import DefaultLayout from '@/components/ui/DefaultLayout';
import { ScrollView, StyleSheet, Text, View, RefreshControl, Pressable } from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { COLORS, LIB, MISC } from '@/constants/styles';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { getThreadResponses, createThreadResponse, likeThread, unlikeThread, getThreadLikeStatus } from '@/lib/api';
import { ThreadResponse, THREAD_TYPES } from '@/constants/types';
import { useAuthContext } from '@/contexts/AuthContext';
import RouteHeader from '@/components/ui/RouteHeader';
import InputField from '@/components/ui/InputField';
import TextButton from '@/components/ui/TextButton';
import Comment from '@/components/forum/Comment';
import useFadingText from '@/hooks/useFadingText';
import FadingText from '@/components/ui/FadingText';

const TAG_COLORS: Record<string, string> = {
  'Ayuda': COLORS.accent,
  'Adopción': COLORS.rideContainer,
  'Salud': COLORS.healthContainer,
  'Entrenamiento': COLORS.ShowerContainer,
  'General': COLORS.primary,
  'Perdidos': COLORS.red,
};

const TAG_TEXT_COLORS: Record<string, string> = {
  'Ayuda': COLORS.base,
  'Adopción': COLORS.rideText,
  'Salud': COLORS.healthText,
  'Entrenamiento': COLORS.showerText,
  'General': COLORS.base,
  'Perdidos': COLORS.base,
};

export default function ThreadDetail() {
  const { token, setToken } = useAuthContext();
  const params = useLocalSearchParams();
  const threadId = params.threadId as string;
  const title = params.title as string;
  const description = params.description as string;
  const tag = params.tag as string;
  const author = params.author as string;
  const createdAt = params.createdAt as string;
  const likes = params.likes as string;
  
  const [responses, setResponses] = useState<ThreadResponse[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [currentLikes, setCurrentLikes] = useState(parseInt(likes || '0'));
  const { message, isVisible, showMessage } = useFadingText(3000);

  useFocusEffect(
    useCallback(() => {
      fetchResponses();
      fetchLikeStatus();
    }, [threadId])
  );

  const fetchLikeStatus = async () => {
    if (!threadId) return;
    
    try {
      const { data, statusCode } = await getThreadLikeStatus(token, parseInt(threadId));
      if (statusCode === 401 || statusCode === 403) {
        setToken('');
        return;
      }
      if (data) {
        setIsLiked(data.isLiked);
      }
    } catch (error) {
      console.error('Error fetching like status:', error);
    }
  };

  const fetchResponses = async () => {
    if (!threadId) return;
    
    try {
      const { data, error, statusCode } = await getThreadResponses(token, parseInt(threadId));
      if (statusCode === 401 || statusCode === 403) {
        setToken('');
        return;
      }
      if (error || data === null) {
        showMessage('Error al cargar los comentarios');
        return;
      }
      
      setResponses(data.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()));
    } catch (error) {
      showMessage('Error de conexión');
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchResponses();
    await fetchLikeStatus();
    setRefreshing(false);
  }, [threadId]);

  const handleLikeThread = async () => {
    if (!threadId) return;
    
    try {
      if (isLiked) {
        const { statusCode } = await unlikeThread(token, parseInt(threadId));
        if (statusCode === 401 || statusCode === 403) {
          setToken('');
          return;
        }
        setIsLiked(false);
        setCurrentLikes(prev => prev - 1);
      } else {
        const { statusCode } = await likeThread(token, parseInt(threadId));
        if (statusCode === 401 || statusCode === 403) {
          setToken('');
          return;
        }
        setIsLiked(true);
        setCurrentLikes(prev => prev + 1);
      }
    } catch (error) {
      showMessage('Error al dar like');
    }
  };

  const handleCreateResponse = async () => {
    if (!newComment.trim() || !threadId) return;
    
    setIsLoading(true);
    try {
      const { data, error, statusCode } = await createThreadResponse(token, parseInt(threadId), newComment.trim());
      
      if (statusCode === 401 || statusCode === 403) {
        setToken('');
        return;
      }
      
      if (error || data === null) {
        showMessage('Error al crear el comentario');
        setIsLoading(false);
        return;
      }
      
      setNewComment('');
      showMessage('Comentario creado exitosamente');
      await fetchResponses(); // Refresh responses
    } catch (error) {
      showMessage('Error de conexión');
    } finally {
      setIsLoading(false);
    }
  };

  const timeFormat = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();

    const seconds = Math.floor(diffMs / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) {
      return `Hace ${seconds} segundo${seconds !== 1 ? 's' : ''}`;
    } else if (minutes < 60) {
      return `Hace ${minutes} minuto${minutes !== 1 ? 's' : ''}`;
    } else if (hours < 24) {
      return `Hace ${hours} hora${hours !== 1 ? 's' : ''}`;
    } else {
      return `Hace ${days} día${days !== 1 ? 's' : ''}`;
    }
  };

  return (
    <DefaultLayout>
      <RouteHeader text="Detalle del Hilo" />
      
      <ScrollView 
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Thread Header */}
        <View style={[styles.threadContainer, LIB.shadow]}>
          <View
            style={[
              styles.tagContainer,
              { backgroundColor: TAG_COLORS[tag || ''] || COLORS.baseDk },
            ]}>
            <Text
              style={[
                styles.tagText,
                { color: TAG_TEXT_COLORS[tag || ''] || COLORS.gray },
              ]}>
              {tag}
            </Text>
          </View>
          
          <Text style={styles.threadTitle}>{title}</Text>
          <Text style={styles.threadDescription}>{description}</Text>
          
          <View style={styles.threadMeta}>
            <Text style={styles.metaText}>
              👤 {author}   🕗 {timeFormat(createdAt || '')}
            </Text>
            <View style={styles.likeContainer}>
              <Pressable style={styles.likeButton} onPress={handleLikeThread}>
                <Text style={[styles.likeText, isLiked && styles.likedText]}>
                  {isLiked ? '❤️' : '🤍'} {currentLikes}
                </Text>
              </Pressable>
              <Text style={styles.metaText}>
                💬 {responses.length}
              </Text>
            </View>
          </View>
        </View>

        {/* Separator */}
        <View style={styles.separator} />

        {/* Comments Section */}
        <View style={styles.commentsSection}>
          <Text style={styles.sectionTitle}>Comentarios ({responses.length})</Text>
          
          {responses.length === 0 ? (
            <View style={styles.noCommentsContainer}>
              <Text style={styles.noCommentsText}>
                No hay comentarios aún. ¡Sé el primero en comentar!
              </Text>
            </View>
          ) : (
            responses.map((response) => (
              <Comment 
                key={response.id} 
                response={response} 
                timeFormat={timeFormat}
              />
            ))
          )}
        </View>

        {/* New Comment Form */}
        <View style={[styles.newCommentContainer, LIB.shadow]}>
          <Text style={styles.newCommentTitle}>Agregar Comentario</Text>
          <View style={styles.inputContainer}>
            <InputField
              label=""
              placeholder="Escribe tu comentario..."
              value={newComment}
              setValue={setNewComment}
              large={true}
            />
          </View>
          <TextButton
            text={isLoading ? 'Enviando...' : 'Comentar'}
            onPress={(!newComment.trim() || isLoading) ? () => {} : handleCreateResponse}
            variant="primary"
            style={(!newComment.trim() || isLoading) ? styles.disabledButton : undefined}
          />
        </View>
      </ScrollView>
      
      <FadingText message={message} isVisible={isVisible} />
    </DefaultLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  threadContainer: {
    backgroundColor: COLORS.background,
    borderRadius: MISC.borderRadius,
    padding: 20,
    marginBottom: 16,
  },
  tagContainer: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 12,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
  },
  threadTitle: {
    fontSize: MISC.largerFontSize,
    fontWeight: '700',
    marginBottom: 12,
    color: COLORS.gray,
  },
  threadDescription: {
    fontSize: MISC.midFontSize,
    color: COLORS.gray,
    marginBottom: 16,
    lineHeight: 22,
  },
  threadMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    color: COLORS.gray,
  },
  likeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  likeButton: {
    padding: 4,
  },
  likeText: {
    fontSize: 12,
    color: COLORS.gray,
  },
  likedText: {
    color: COLORS.primary,
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.baseDk,
    marginVertical: 20,
  },
  commentsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: MISC.largeFontSize,
    fontWeight: '600',
    marginBottom: 16,
    color: COLORS.gray,
  },
  noCommentsContainer: {
    padding: 20,
    alignItems: 'center',
  },
  noCommentsText: {
    fontSize: MISC.midFontSize,
    color: COLORS.gray,
    textAlign: 'center',
  },
  newCommentContainer: {
    backgroundColor: COLORS.background,
    borderRadius: MISC.borderRadius,
    padding: 16,
    marginBottom: 20,
  },
  newCommentTitle: {
    fontSize: MISC.largeFontSize,
    fontWeight: '600',
    marginBottom: 16,
    color: COLORS.gray,
  },
  inputContainer: {
    marginBottom: 16,
  },
  disabledButton: {
    opacity: 0.6,
  },
});
