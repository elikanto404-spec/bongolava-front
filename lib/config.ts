// lib/config.ts
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';
export const getStorageUrl = (path: string | null): string | null => {
    if (!path) return null;
    return `${API_BASE_URL}/storage/${path}`;
};