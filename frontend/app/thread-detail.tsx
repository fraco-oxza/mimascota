import DefaultLayout from '@/components/ui/DefaultLayout';
import {
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, { useCallback, useState } from 'react';
import { COLORS, LIB, MISC } from '@/constants/styles';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import {
  createThreadResponse,
  getThreadById,
  getThreadLikeStatus,
  getThreadResponses,
  likeThread,
  unlikeThread,
} from '@/lib/api';
import { Thread, ThreadResponse, THREAD_TYPES } from '@/constants/types';
import { useAuthContext } from '@/contexts/AuthContext';
import InputField from '@/components/ui/InputField';
import TextButton from '@/components/ui/TextButton';
import Comment from '@/components/forum/Comment';
import useFadingText from '@/hooks/useFadingText';
import FadingText from '@/components/ui/FadingText';
import RouteHeader from '@/components/ui/RouteHeader';
import LoadingTextIndicator from '@/components/ui/LoadingTextIndicator';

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

export default function ThreadDetail() {
  const { token, setToken } = useAuthContext();
  const params = useLocalSearchParams();
  const threadId = params.threadId as string;

  const [thread, setThread] = useState<Thread | null>(null);
  const [responses, setResponses] = useState<ThreadResponse[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [currentLikes, setCurrentLikes] = useState(0);
  const { message, isVisible, showMessage } = useFadingText(3000);

  useFocusEffect(
    useCallback(() => {
      fetchThread();
      fetchResponses();
      fetchLikeStatus();
    }, [threadId]),
  );

  const fetchThread = async () => {
    if (!threadId) return;

    try {
      const { data, error, statusCode } = await getThreadById(token, threadId);
      if (statusCode === 401 || statusCode === 403) {
        setToken('');
        return;
      }
      if (error || data === null) {
        showMessage('Error al cargar el thread');
        return;
      }

      setThread(data);
      setCurrentLikes(Number(data.likeCount));
    } catch (error) {
      showMessage('Error de conexión');
    }
  };

  const fetchLikeStatus = async () => {
    if (!threadId) return;

    try {
      const { data, statusCode } = await getThreadLikeStatus(token, threadId);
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
      const { data, error, statusCode } = await getThreadResponses(
        token,
        threadId,
      );
      if (statusCode === 401 || statusCode === 403) {
        setToken('');
        return;
      }
      if (error || data === null) {
        showMessage('Error al cargar los comentarios');
        return;
      }

      setResponses(
        data.sort(
          (a: ThreadResponse, b: ThreadResponse) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
        ),
      );
    } catch (error) {
      showMessage('Error de conexión');
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchThread();
    await fetchResponses();
    await fetchLikeStatus();
    setRefreshing(false);
  }, [threadId]);

  const handleLikeThread = async (e: any) => {
    e.stopPropagation();

    const newLiked = !isLiked;
    setIsLiked(newLiked);
    setCurrentLikes(prev => (newLiked ? prev + 1 : prev - 1));

    const { error, statusCode } = newLiked
      ? await likeThread(token, threadId)
      : await unlikeThread(token, threadId);

    if (statusCode === 401) {
      setToken('');
      return;
    }

    if (error) {
      setIsLiked(!newLiked);
      console.error(error);
    }
  };

  const handleCreateResponse = async () => {
    if (!newComment.trim() || !threadId) return;

    setIsLoading(true);
    try {
      const { data, error, statusCode } = await createThreadResponse(
        token,
        threadId,
        newComment.trim(),
      );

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
    <DefaultLayout
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }>
      <RouteHeader text={'Volver al Foro'} />
      {/* Thread Header */}
      {thread ? (
        <View style={[styles.threadContainer, LIB.shadow]}>
          <View
            style={[
              styles.tagContainer,
              {
                backgroundColor:
                  TAG_COLORS[
                    THREAD_TYPES[
                      thread.threadType as unknown as keyof typeof THREAD_TYPES
                    ] || thread.threadType
                  ] || COLORS.baseDk,
              },
            ]}>
            <Text
              style={[
                styles.tagText,
                {
                  color:
                    TAG_TEXT_COLORS[
                      THREAD_TYPES[
                        thread.threadType as unknown as keyof typeof THREAD_TYPES
                      ] || thread.threadType
                    ] || COLORS.gray,
                },
              ]}>
              {THREAD_TYPES[
                thread.threadType as unknown as keyof typeof THREAD_TYPES
              ] || thread.threadType}
            </Text>
          </View>

          <Text style={styles.threadTitle}>{thread.title}</Text>
          <Text style={styles.threadDescription}>{thread.description}</Text>

          <View style={styles.threadMeta}>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Text style={styles.metaText}>👤 {thread.ownerName}</Text>
              <Text style={styles.metaText}>
                🕗 {timeFormat(thread.createdAt?.toString() || '')}
              </Text>
            </View>
            <View style={styles.likeContainer}>
              <Pressable style={styles.likeButton} onPress={handleLikeThread}>
                <Text style={[styles.likeText, isLiked && styles.likedText]}>
                  {isLiked ? '❤️' : '🤍'} {currentLikes}
                </Text>
              </Pressable>
              <Text style={styles.metaText}>💬 {responses.length}</Text>
            </View>
          </View>
          <View style={[styles.threadContainerBottomColor, { backgroundColor: TAG_COLORS[THREAD_TYPES[thread.threadType as unknown as keyof typeof THREAD_TYPES] || thread.threadType] || COLORS.baseDk }]} >
          </View>
        </View>
      ) : (
        <View style={[styles.threadContainer, LIB.shadow]}>
          <LoadingTextIndicator text={'Cargando hilo...'} />
        </View>
      )}

      {/* Separator */}
      <View style={styles.separator} />

      {/* Comments Section */}
      <View style={styles.commentsSection}>
        <Text style={styles.sectionTitle}>
          Comentarios ({responses.length})
        </Text>

        {responses.length === 0 ? (
          <View style={styles.noCommentsContainer}>
            <Text style={styles.noCommentsText}>
              No hay comentarios aún. ¡Sé el primero en comentar!
            </Text>
          </View>
        ) : (
          responses.map(response => (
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
          onPress={
            !newComment.trim() || isLoading ? () => {} : handleCreateResponse
          }
          variant="primary"
          disabled={!newComment.trim() || isLoading}
          isLoading={isLoading}
        />
      </View>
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
    marginTop: 10,
    paddingBottom: 35,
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
    fontSize: 14,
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
    fontSize: 14,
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
  loadingText: {
    fontSize: MISC.midFontSize,
    color: COLORS.gray,
    textAlign: 'center',
    padding: 20,
  },
  threadContainerBottomColor: {
    height: 20,
    borderBottomLeftRadius: MISC.borderRadius,
    borderBottomRightRadius: MISC.borderRadius,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  }
});
