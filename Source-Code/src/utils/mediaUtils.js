/**
 * Media validation, formatting, and safe local URI helpers.
 * (Prompts 14 & 24)
 *
 * NOTE: Local file URIs stored in AsyncStorage are prototype-level storage.
 * On real devices, cached/picked files can be moved or deleted by the OS or user.
 */

export const SUPPORTED_MEDIA_EXTENSIONS = {
  photo: ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif', 'gif'],
  video: ['mp4', 'mov', 'm4v', 'webm', '3gp'],
  audio: ['mp3', 'm4a', 'wav', 'aac', 'ogg', 'flac', 'opus', 'caf'],
};

export const SUPPORTED_MIME_PREFIXES = {
  photo: 'image/',
  video: 'video/',
  audio: 'audio/',
};

// Soft warning threshold (25 MB) to keep mobile memory & playback responsive.
export const LARGE_MEDIA_WARNING_BYTES = 25 * 1024 * 1024;

export function getFileExtension(nameOrUri = '') {
  if (typeof nameOrUri !== 'string') return '';
  const cleaned = nameOrUri.split('?')[0].split('#')[0];
  const lastDot = cleaned.lastIndexOf('.');
  if (lastDot === -1 || lastDot === cleaned.length - 1) return '';
  return cleaned.slice(lastDot + 1).toLowerCase();
}

export function getFileNameFromUri(uri = '', fallback = 'practice-sample') {
  if (typeof uri !== 'string' || !uri.trim()) return fallback;
  const cleaned = uri.split('?')[0].split('#')[0];
  const parts = cleaned.split('/');
  const last = parts[parts.length - 1];
  try {
    return decodeURIComponent(last || fallback);
  } catch {
    return last || fallback;
  }
}

export function isSupportedMediaType(expectedType, { mimeType = '', fileName = '', uri = '' } = {}) {
  const allowedExts = SUPPORTED_MEDIA_EXTENSIONS[expectedType];
  const mimePrefix = SUPPORTED_MIME_PREFIXES[expectedType];
  if (!allowedExts || !mimePrefix) return false;

  if (typeof mimeType === 'string' && mimeType.toLowerCase().startsWith(mimePrefix)) {
    return true;
  }

  const ext = getFileExtension(fileName) || getFileExtension(uri);
  if (ext && allowedExts.includes(ext)) {
    return true;
  }

  return false;
}

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function isLargeMediaFile(bytes) {
  return Number.isFinite(bytes) && bytes >= LARGE_MEDIA_WARNING_BYTES;
}

export function getMediaTypeMeta(mediaType) {
  switch (mediaType) {
    case 'photo':
      return { label: 'Photo', icon: 'image-outline', color: '#0B7675', bg: '#E6F7F7' };
    case 'video':
      return { label: 'Video', icon: 'videocam-outline', color: '#4335C7', bg: '#ECEAFF' };
    case 'audio':
      return { label: 'Audio', icon: 'musical-note-outline', color: '#C84B2A', bg: '#FFF0EC' };
    default:
      return { label: 'No Media', icon: 'document-text-outline', color: '#76718C', bg: '#F1EDE6' };
  }
}
