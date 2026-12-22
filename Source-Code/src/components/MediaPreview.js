import React, { useEffect, useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useVideoPlayer, VideoView } from 'expo-video';
import { theme } from '../theme/theme';
import { formatFileSize, getFileNameFromUri, isLargeMediaFile } from '../utils/mediaUtils';

function formatSeconds(value) {
  if (!Number.isFinite(value) || value < 0) return '0:00';
  const total = Math.floor(value);
  const mins = Math.floor(total / 60);
  const secs = String(total % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

function AudioSamplePlayerInner({ uri, fileName, compact, onError }) {
  const player = useAudioPlayer({ uri });
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    if (status?.error) {
      onError();
    }
  }, [status?.error, onError]);

  const handleTogglePlay = () => {
    try {
      if (!player) {
        onError();
        return;
      }
      if (status?.playing) {
        player.pause();
      } else {
        if (
          Number.isFinite(status?.duration) &&
          status.duration > 0 &&
          status.currentTime >= status.duration - 0.3
        ) {
          player.seekTo(0);
        }
        player.play();
      }
    } catch (error) {
      console.warn('Audio playback error:', error);
      onError();
    }
  };

  const duration = status?.duration || 0;
  const currentTime = status?.currentTime || 0;
  const progress = duration > 0 ? Math.min(1, currentTime / duration) : 0;

  return (
    <View style={[styles.audioCard, compact && styles.audioCardCompact]}>
      <TouchableOpacity
        onPress={handleTogglePlay}
        style={styles.playButton}
        accessibilityRole="button"
        accessibilityLabel={status?.playing ? 'Pause audio' : 'Play audio'}
      >
        <Ionicons
          name={status?.playing ? 'pause' : 'play'}
          size={22}
          color={theme.colors.white}
        />
      </TouchableOpacity>

      <View style={styles.audioInfo}>
        <Text style={styles.audioFileName} numberOfLines={1}>
          {fileName || getFileNameFromUri(uri, 'Audio Recording')}
        </Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
        <View style={styles.timeRow}>
          <Text style={styles.timeText}>{formatSeconds(currentTime)}</Text>
          <Text style={styles.timeText}>{formatSeconds(duration)}</Text>
        </View>
      </View>
    </View>
  );
}

function AudioSamplePlayer({ uri, fileName, compact }) {
  const [playbackError, setPlaybackError] = useState(false);

  useEffect(() => {
    setPlaybackError(false);
  }, [uri]);

  if (!uri || playbackError) {
    return (
      <View style={[styles.fallbackBox, compact && styles.fallbackCompact]}>
        <Ionicons name="musical-note-outline" size={26} color={theme.colors.warning} />
        <Text style={styles.fallbackTitle}>
          {fileName || 'Audio sample unavailable'}
        </Text>
        <Text style={styles.fallbackSubtitle}>
          {uri
            ? 'Could not play this local audio file. It may have been moved or deleted.'
            : 'No audio file is attached to this entry.'}
        </Text>
      </View>
    );
  }

  return (
    <AudioSamplePlayerInner
      uri={uri}
      fileName={fileName}
      compact={compact}
      onError={() => setPlaybackError(true)}
    />
  );
}

function VideoSamplePlayerInner({ uri, height, onError }) {
  const player = useVideoPlayer(uri, (instance) => {
    try {
      instance.loop = false;
    } catch {
      // ignore configuration errors
    }
  });

  useEffect(() => {
    if (!player?.addListener) return undefined;
    const subscription = player.addListener('statusChange', (payload) => {
      if (payload?.status === 'error' || payload?.error) {
        onError();
      }
    });
    return () => {
      subscription?.remove?.();
    };
  }, [player, onError]);

  return (
    <View style={[styles.videoWrap, { height }]}>
      <VideoView
        player={player}
        style={styles.videoView}
        nativeControls
        allowsFullscreen
        contentFit="contain"
      />
    </View>
  );
}

function VideoSamplePlayer({ uri, fileName, height }) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [uri]);

  if (!uri || hasError) {
    return (
      <View style={[styles.fallbackBox, { height }]}>
        <Ionicons name="videocam-off-outline" size={28} color={theme.colors.warning} />
        <Text style={styles.fallbackTitle}>
          {fileName || 'Video sample unavailable'}
        </Text>
        <Text style={styles.fallbackSubtitle}>
          {uri
            ? 'This video file could not be loaded from device storage.'
            : 'No video file is attached to this entry.'}
        </Text>
      </View>
    );
  }

  return (
    <VideoSamplePlayerInner
      uri={uri}
      height={height}
      onError={() => setHasError(true)}
    />
  );
}

/**
 * Rich media preview supporting photo, video, and audio samples with graceful
 * fallbacks for missing or deleted local files. (Prompts 14, 20, 23 & 24)
 */
export function MediaPreview({
  mediaType = 'none',
  mediaUri = null,
  mediaFileName = null,
  mediaFileSize = null,
  height = 210,
  compact = false,
  style,
}) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [mediaUri]);

  if (!mediaType || mediaType === 'none') {
    return (
      <View style={[styles.noMediaBox, compact && styles.fallbackCompact, style]}>
        <Ionicons name="document-text-outline" size={22} color={theme.colors.mutedText} />
        <Text style={styles.noMediaText}>Notes-only practice session</Text>
      </View>
    );
  }

  const sizeLabel = formatFileSize(mediaFileSize);
  const showLargeWarning = isLargeMediaFile(mediaFileSize);

  return (
    <View style={style}>
      {mediaType === 'photo' ? (
        mediaUri && !imageError ? (
          <Image
            source={{ uri: mediaUri }}
            style={[styles.photo, { height }]}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <View style={[styles.fallbackBox, compact ? styles.fallbackCompact : { height }]}>
            <Ionicons name="image-outline" size={28} color={theme.colors.warning} />
            <Text style={styles.fallbackTitle} numberOfLines={1}>
              {mediaFileName || 'Photo sample unavailable'}
            </Text>
            <Text style={styles.fallbackSubtitle}>
              {mediaUri
                ? 'Local image could not be loaded (it may have been deleted or moved).'
                : 'Demonstration placeholder — no local photo attached.'}
            </Text>
          </View>
        )
      ) : mediaType === 'video' ? (
        <VideoSamplePlayer uri={mediaUri} fileName={mediaFileName} height={height} />
      ) : mediaType === 'audio' ? (
        <AudioSamplePlayer uri={mediaUri} fileName={mediaFileName} compact={compact} />
      ) : null}

      {sizeLabel || showLargeWarning ? (
        <View style={styles.fileMetaRow}>
          {sizeLabel ? (
            <Text style={styles.fileSizeText}>File size: {sizeLabel}</Text>
          ) : null}
          {showLargeWarning ? (
            <Text style={styles.largeWarningText}>
              Large file — playback may use extra memory
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  photo: {
    width: '100%',
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.cardAlt,
  },
  videoWrap: {
    width: '100%',
    borderRadius: theme.radius.md,
    overflow: 'hidden',
    backgroundColor: theme.colors.black,
  },
  videoView: {
    width: '100%',
    height: '100%',
  },
  audioCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.accentLight,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: '#FFD6C9',
  },
  audioCardCompact: {
    padding: theme.spacing.sm + 2,
  },
  playButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: theme.colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  audioInfo: {
    flex: 1,
  },
  audioFileName: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs + 2,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 122, 89, 0.25)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.accent,
    borderRadius: 3,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  timeText: {
    fontSize: 11,
    color: theme.colors.mutedText,
    fontWeight: theme.fontWeight.medium,
  },
  fallbackBox: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.cardAlt,
    borderRadius: theme.radius.md,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderStyle: 'dashed',
  },
  fallbackCompact: {
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
  },
  fallbackTitle: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginTop: theme.spacing.xs + 2,
    textAlign: 'center',
  },
  fallbackSubtitle: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.mutedText,
    textAlign: 'center',
    marginTop: 3,
    lineHeight: 16,
  },
  noMediaBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xs + 2,
    backgroundColor: theme.colors.inputBg,
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
  },
  noMediaText: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.mutedText,
    fontWeight: theme.fontWeight.medium,
  },
  fileMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: theme.spacing.xs,
    gap: theme.spacing.xs,
  },
  fileSizeText: {
    fontSize: 11,
    color: theme.colors.mutedText,
  },
  largeWarningText: {
    fontSize: 11,
    color: theme.colors.warning,
    fontWeight: theme.fontWeight.semibold,
  },
});

export default MediaPreview;
