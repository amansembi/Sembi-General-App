// Android emulator: 10.0.2.2 | iOS/Web: localhost | Real device: use your machine's IP
import { Platform } from 'react-native';
export const API_BASE_URL =
    Platform.OS === 'android'
        ? 'http://10.0.2.2:3000/api/v1'
        : 'http://localhost:3000/api/v1';

// Backend server root (for images) - strip /api/v1
export const API_IMAGE_BASE = API_BASE_URL.replace(/\/api\/v1\/?$/, '') || 'http://localhost:3000';

export function getImageUrl(url?: string | null): string | null {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    const path = url.startsWith('/') ? url : `/${url}`;
    return `${API_IMAGE_BASE}${path}`;
}

export const COLORS = {
    primary: '#2E7D32',
    primaryLight: '#4CAF50',
    primaryDark: '#1B5E20',
    secondary: '#FF6F00',
    background: '#F5F5F5',
    surface: '#FFFFFF',
    error: '#D32F2F',
    text: '#212121',
    textSecondary: '#757575',
    border: '#E0E0E0',
    success: '#388E3C',
};

export const FONTS = {
    regular: 'System',
    medium: 'System',
    bold: 'System',
};
