/**
 * Converts a relative image path to a full URL
 * @param imagePath - Relative path like "/uploads/filename.jpg"
 * @returns Full URL like "http://localhost:5000/uploads/filename.jpg"
 */
export const getImageUrl = (imagePath: string | null | undefined): string => {
  if (!imagePath) {
    return '/placeholder.jpg';
  }

  // If it's already a full URL, return as is
  if (imagePath.startsWith('http')) {
    return imagePath;
  }

  // If it's a relative path starting with /, prepend base URL (without /api)
  if (imagePath.startsWith('/')) {
    const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
    // Remove /api suffix if present to get base URL
    const baseUrl = apiUrl.replace(/\/api\/?$/, '');
    return `${baseUrl}${imagePath}`;
  }

  // Fallback
  return `/placeholder.jpg`;
};

/**
 * Formats file size in human readable format
 * @param bytes - File size in bytes
 * @returns Formatted string like "2.5 MB"
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Validates image file
 * @param file - File object
 * @returns { valid: boolean, error: string | null }
 */
export const validateImageFile = (file: File | null): { valid: boolean; error: string | null } => {
  if (!file) {
    return { valid: false, error: 'No file selected' };
  }

  const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (!validTypes.includes(file.type)) {
    return { valid: false, error: 'Invalid file type. Allowed: JPEG, PNG, GIF, WebP' };
  }

  const maxSize = 5 * 1024 * 1024; // 5MB
  if (file.size > maxSize) {
    return { valid: false, error: `File too large. Maximum: 5MB, Got: ${formatFileSize(file.size)}` };
  }

  return { valid: true, error: null };
};
