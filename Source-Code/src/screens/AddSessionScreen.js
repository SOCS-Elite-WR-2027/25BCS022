import React, { useMemo, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../theme/theme';
import { usePractice } from '../context/PracticeContext';
import { validateSessionForm } from '../utils/validation';
import { getTodayDateKey, toDateKey } from '../utils/progressUtils';
import {
  getFileNameFromUri,
  isLargeMediaFile,
  isSupportedMediaType,
} from '../utils/mediaUtils';
import { AppButton } from '../components/AppButton';
import { AppTextInput } from '../components/AppTextInput';
import { MediaPreview } from '../components/MediaPreview';

const SKILL_SUGGESTIONS = ['Guitar', 'Drawing', 'Photography', 'Singing', 'Dancing'];

/**
 * AddSessionScreen (Prompts 13, 14, 15, 16, 18 & 24)
 * Handles both Create and Edit modes with media picking/capture, permission
 * checks, unsupported file handling, duplicate-tap prevention, and preservation
 * of existing media when editing without selecting a replacement.
 */
export function AddSessionScreen({ navigation, route }) {
  const { addSession, updateSession, getSessionById } = usePractice();
  const sessionId = route?.params?.sessionId || null;
  const existingSession = useMemo(
    () => (sessionId ? getSessionById(sessionId) : null),
    [sessionId, getSessionById]
  );
  const isEditMode = Boolean(existingSession);

  const [skillName, setSkillName] = useState(existingSession?.skillName || '');
  const [sessionTitle, setSessionTitle] = useState(existingSession?.sessionTitle || '');
  const [duration, setDuration] = useState(
    existingSession?.duration !== undefined && existingSession?.duration !== null
      ? String(existingSession.duration)
      : ''
  );
  const [sessionDate, setSessionDate] = useState(
    existingSession?.sessionDate || getTodayDateKey()
  );
  const [notes, setNotes] = useState(existingSession?.notes || '');

  // Preserve existing media when editing unless user explicitly replaces/removes it.
  const [media, setMedia] = useState({
    mediaType: existingSession?.mediaType || 'none',
    mediaUri: existingSession?.mediaUri || null,
    mediaFileName: existingSession?.mediaFileName || null,
    mediaFileSize: existingSession?.mediaFileSize || null,
  });

  const [touched, setTouched] = useState({
    skillName: false,
    sessionTitle: false,
    duration: false,
    sessionDate: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mediaError, setMediaError] = useState('');
  const submittingRef = useRef(false);

  const validation = useMemo(
    () => validateSessionForm({ skillName, sessionTitle, duration, sessionDate }),
    [skillName, sessionTitle, duration, sessionDate]
  );

  const setPickedMedia = (next) => {
    setMediaError('');
    setMedia(next);
    if (isLargeMediaFile(next.mediaFileSize)) {
      Alert.alert(
        'Large Media File',
        'This file is larger than 25 MB. It can still be attached, though playback may use extra memory on older devices.'
      );
    }
  };

  const handlePickPhotoFromLibrary = async () => {
    setMediaError('');
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          'Permission Needed',
          'Please allow photo library access in your device settings to attach drawing or photography samples.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.85,
      });

      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      const fileName = asset.fileName || getFileNameFromUri(asset.uri, 'photo-sample.jpg');

      if (!isSupportedMediaType('photo', { mimeType: asset.mimeType, fileName, uri: asset.uri })) {
        setMediaError('Unsupported photo format. Please select a JPG, PNG, WebP, or HEIC image.');
        return;
      }

      setPickedMedia({
        mediaType: 'photo',
        mediaUri: asset.uri,
        mediaFileName: fileName,
        mediaFileSize: asset.fileSize || null,
      });
    } catch (error) {
      console.warn('Photo picker error:', error);
      setMediaError('Could not open your photo library. Please try again.');
    }
  };

  const handleCapturePhoto = async () => {
    setMediaError('');
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          'Camera Permission Needed',
          'Please enable camera permission in your device settings to capture a practice photo.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.85,
      });

      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      setPickedMedia({
        mediaType: 'photo',
        mediaUri: asset.uri,
        mediaFileName: asset.fileName || getFileNameFromUri(asset.uri, 'captured-photo.jpg'),
        mediaFileSize: asset.fileSize || null,
      });
    } catch (error) {
      console.warn('Camera photo error:', error);
      setMediaError('Camera capture is unavailable on this device.');
    }
  };

  const handlePickOrRecordVideo = async (useCamera = false) => {
    setMediaError('');
    try {
      const perm = useCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!perm.granted) {
        Alert.alert(
          'Permission Needed',
          useCamera
            ? 'Please enable camera permission to record a practice video.'
            : 'Please enable media library permission to select a practice video.'
        );
        return;
      }

      const options = {
        mediaTypes: ['videos'],
        videoMaxDuration: 180,
      };

      const result = useCamera
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);

      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      const fileName = asset.fileName || getFileNameFromUri(asset.uri, 'video-sample.mp4');

      if (!isSupportedMediaType('video', { mimeType: asset.mimeType, fileName, uri: asset.uri })) {
        setMediaError('Unsupported video format. Please select an MP4, MOV, or WebM video.');
        return;
      }

      setPickedMedia({
        mediaType: 'video',
        mediaUri: asset.uri,
        mediaFileName: fileName,
        mediaFileSize: asset.fileSize || null,
      });
    } catch (error) {
      console.warn('Video picker error:', error);
      setMediaError('Could not access video right now. Please try again.');
    }
  };

  const handlePickAudio = async () => {
    setMediaError('');
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'audio/*',
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      const fileName = asset.name || getFileNameFromUri(asset.uri, 'audio-sample.m4a');

      if (!isSupportedMediaType('audio', { mimeType: asset.mimeType, fileName, uri: asset.uri })) {
        setMediaError('Unsupported audio file. Please pick an MP3, M4A, WAV, AAC, or OGG file.');
        return;
      }

      setPickedMedia({
        mediaType: 'audio',
        mediaUri: asset.uri,
        mediaFileName: fileName,
        mediaFileSize: asset.size || null,
      });
    } catch (error) {
      console.warn('Audio picker error:', error);
      setMediaError('Could not open the document picker for audio.');
    }
  };

  const handleRemoveMedia = () => {
    setMedia({
      mediaType: 'none',
      mediaUri: null,
      mediaFileName: null,
      mediaFileSize: null,
    });
    setMediaError('');
  };

  const handleQuickDate = (daysAgo) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    setSessionDate(toDateKey(d));
    setTouched((prev) => ({ ...prev, sessionDate: true }));
  };

  const handleSave = () => {
    // Prompt 24: Prevent duplicate sessions caused by rapid repeated Save taps.
    if (submittingRef.current || isSubmitting) return;

    setTouched({
      skillName: true,
      sessionTitle: true,
      duration: true,
      sessionDate: true,
    });

    if (!validation.isValid) {
      Alert.alert(
        'Check Your Details',
        validation.errors.skillName ||
          validation.errors.sessionTitle ||
          validation.errors.duration ||
          validation.errors.sessionDate ||
          'Please complete the required fields.'
      );
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const payload = {
        skillName: skillName.trim(),
        sessionTitle: sessionTitle.trim(),
        duration: duration.trim() === '' ? 0 : Number(duration),
        sessionDate: sessionDate.trim() || getTodayDateKey(),
        notes: notes.trim(),
        mediaType: media.mediaType,
        mediaUri: media.mediaUri,
        mediaFileName: media.mediaFileName,
        mediaFileSize: media.mediaFileSize,
      };

      if (isEditMode) {
        updateSession(existingSession.id, payload);
      } else {
        addSession(payload);
      }

      navigation.goBack();
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <Text style={styles.cardHeading}>Session Details</Text>

            <AppTextInput
              label="Skill Name *"
              value={skillName}
              onChangeText={(text) => {
                setSkillName(text);
                if (!touched.skillName) setTouched((prev) => ({ ...prev, skillName: true }));
              }}
              placeholder="e.g. Guitar, Drawing, Photography"
              leftIcon="sparkles-outline"
              error={touched.skillName ? validation.errors.skillName : ''}
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.suggestionsRow}
            >
              {SKILL_SUGGESTIONS.map((item) => {
                const selected = skillName.trim().toLowerCase() === item.toLowerCase();
                return (
                  <TouchableOpacity
                    key={item}
                    onPress={() => {
                      setSkillName(item);
                      setTouched((prev) => ({ ...prev, skillName: true }));
                    }}
                    style={[styles.suggestionChip, selected && styles.suggestionChipActive]}
                  >
                    <Text
                      style={[
                        styles.suggestionText,
                        selected && styles.suggestionTextActive,
                      ]}
                    >
                      {item}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <AppTextInput
              label="Session Title *"
              value={sessionTitle}
              onChangeText={(text) => {
                setSessionTitle(text);
                if (!touched.sessionTitle) {
                  setTouched((prev) => ({ ...prev, sessionTitle: true }));
                }
              }}
              placeholder="e.g. Barre chord switching drill"
              leftIcon="bookmark-outline"
              error={touched.sessionTitle ? validation.errors.sessionTitle : ''}
            />

            <AppTextInput
              label="Practice Duration (minutes)"
              value={duration}
              onChangeText={(text) => {
                setDuration(text);
                if (!touched.duration) setTouched((prev) => ({ ...prev, duration: true }));
              }}
              placeholder="e.g. 30"
              leftIcon="time-outline"
              keyboardType="numeric"
              error={touched.duration ? validation.errors.duration : ''}
            />

            <AppTextInput
              label="Practice Date (YYYY-MM-DD)"
              value={sessionDate}
              onChangeText={(text) => {
                setSessionDate(text);
                if (!touched.sessionDate) {
                  setTouched((prev) => ({ ...prev, sessionDate: true }));
                }
              }}
              placeholder="YYYY-MM-DD"
              leftIcon="calendar-outline"
              autoCapitalize="none"
              error={touched.sessionDate ? validation.errors.sessionDate : ''}
            />

            <View style={styles.quickDateRow}>
              <TouchableOpacity
                style={styles.quickDateChip}
                onPress={() => handleQuickDate(0)}
              >
                <Text style={styles.quickDateText}>Today</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickDateChip}
                onPress={() => handleQuickDate(1)}
              >
                <Text style={styles.quickDateText}>Yesterday</Text>
              </TouchableOpacity>
            </View>

            <AppTextInput
              label="Practice Notes"
              value={notes}
              onChangeText={setNotes}
              placeholder="What did you practise? Any observations or tempo/settings?"
              multiline
              numberOfLines={4}
              leftIcon="document-text-outline"
            />
          </View>

          <View style={styles.card}>
            <Text style={styles.cardHeading}>Attach Practice Sample</Text>
            <Text style={styles.cardSubtext}>
              Keep samples local on this device. Replacing is optional when editing.
            </Text>

            {mediaError ? (
              <View style={styles.mediaErrorBox}>
                <Ionicons name="alert-circle" size={18} color={theme.colors.danger} />
                <Text style={styles.mediaErrorText}>{mediaError}</Text>
              </View>
            ) : null}

            <View style={styles.mediaButtonsGrid}>
              <TouchableOpacity
                style={styles.mediaActionBtn}
                onPress={handleCapturePhoto}
              >
                <Ionicons name="camera-outline" size={20} color={theme.colors.secondary} />
                <Text style={styles.mediaActionLabel}>Take Photo</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.mediaActionBtn}
                onPress={handlePickPhotoFromLibrary}
              >
                <Ionicons name="images-outline" size={20} color={theme.colors.secondary} />
                <Text style={styles.mediaActionLabel}>Pick Photo</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.mediaActionBtn}
                onPress={() => handlePickOrRecordVideo(false)}
              >
                <Ionicons name="videocam-outline" size={20} color={theme.colors.primary} />
                <Text style={styles.mediaActionLabel}>Pick Video</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.mediaActionBtn}
                onPress={() => handlePickOrRecordVideo(true)}
              >
                <Ionicons name="film-outline" size={20} color={theme.colors.primary} />
                <Text style={styles.mediaActionLabel}>Record Video</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.mediaActionBtn, styles.mediaActionWide]}
                onPress={handlePickAudio}
              >
                <Ionicons name="musical-notes-outline" size={20} color={theme.colors.accent} />
                <Text style={styles.mediaActionLabel}>Pick Audio Recording</Text>
              </TouchableOpacity>
            </View>

            {media.mediaType !== 'none' ? (
              <View style={styles.previewContainer}>
                <View style={styles.previewHeader}>
                  <Text style={styles.previewFileName} numberOfLines={1}>
                    {media.mediaFileName || `${media.mediaType.toUpperCase()} sample`}
                  </Text>
                  <TouchableOpacity
                    onPress={handleRemoveMedia}
                    style={styles.removeBtn}
                    accessibilityRole="button"
                    accessibilityLabel="Remove attached media sample"
                  >
                    <Ionicons name="trash-outline" size={16} color={theme.colors.danger} />
                    <Text style={styles.removeBtnText}>Remove</Text>
                  </TouchableOpacity>
                </View>

                <MediaPreview
                  mediaType={media.mediaType}
                  mediaUri={media.mediaUri}
                  mediaFileName={media.mediaFileName}
                  mediaFileSize={media.mediaFileSize}
                  height={190}
                />
              </View>
            ) : null}
          </View>

          <View style={styles.formButtonsRow}>
            <AppButton
              title="Cancel"
              variant="outline"
              onPress={() => navigation.goBack()}
              style={styles.halfBtn}
            />
            <AppButton
              title={isEditMode ? 'Update Session' : 'Save Session'}
              onPress={handleSave}
              loading={isSubmitting}
              disabled={isSubmitting}
              style={styles.halfBtn}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    ...theme.shadows.card,
  },
  cardHeading: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  cardSubtext: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.mutedText,
    marginBottom: theme.spacing.md,
    lineHeight: 18,
  },
  suggestionsRow: {
    marginTop: -theme.spacing.sm,
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  suggestionChip: {
    backgroundColor: theme.colors.inputBg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 6,
    borderRadius: theme.radius.full,
  },
  suggestionChipActive: {
    backgroundColor: theme.colors.primaryLight,
    borderColor: theme.colors.primary,
  },
  suggestionText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.textSecondary,
  },
  suggestionTextActive: {
    color: theme.colors.primary,
  },
  quickDateRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginTop: -theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  quickDateChip: {
    backgroundColor: theme.colors.secondaryLight,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 6,
    borderRadius: theme.radius.full,
  },
  quickDateText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.secondary,
  },
  mediaErrorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.dangerLight,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    marginBottom: theme.spacing.md,
  },
  mediaErrorText: {
    flex: 1,
    fontSize: theme.fontSize.xs,
    color: theme.colors.danger,
    fontWeight: theme.fontWeight.medium,
  },
  mediaButtonsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  mediaActionBtn: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xs + 2,
    backgroundColor: theme.colors.inputBg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.sm,
  },
  mediaActionWide: {
    width: '100%',
  },
  mediaActionLabel: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
  },
  previewContainer: {
    marginTop: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.divider,
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  previewFileName: {
    flex: 1,
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
  },
  removeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 6,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.dangerLight,
  },
  removeBtnText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.danger,
  },
  formButtonsRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  halfBtn: {
    flex: 1,
  },
});

export default AddSessionScreen;
