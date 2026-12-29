// constants/config.ts
// Set EXPO_PUBLIC_API_BASE_URL in apps/.env.local. For a physical device this
// must be your computer's LAN address or a deployed HTTPS endpoint.
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://10.0.2.2:8000';
