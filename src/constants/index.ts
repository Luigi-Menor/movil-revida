// ⚠️ IMPORTANTE: Reemplaza con tu IP local real
// En PowerShell escribe: ipconfig
// Busca "Dirección IPv4" en el adaptador Wi-Fi
export const API_BASE_URL = 'https://five-comics-sip.loca.lt/api/v1';

export const DB_NAME = 'revida_offline.db';

export const SYNC_BATCH_SIZE = 50;

export const TOKEN_KEYS = {
    ACCESS: 'revida_access_token',
    USER: 'revida_user',
} as const;

export const OPERATION_TYPES = {
    CREATE_FAMILY: 'CREATE_FAMILY',
    UPDATE_FAMILY: 'UPDATE_FAMILY',
    ADD_MEMBER: 'ADD_MEMBER',
    CREATE_SURVEY: 'CREATE_SURVEY',
    UPDATE_SURVEY: 'UPDATE_SURVEY',
} as const;

export const COLORS = {
    primary: '#0D4A2A',
    primaryMid: '#1B6B3A',
    primaryLight: '#E8F5EC',
    teal: '#0D6E56',
    white: '#FFFFFF',
    gray: '#F0F4F0',
    danger: '#D32F2F',
    warning: '#F57C00',
    success: '#388E3C',
    text: '#2C2C2C',
    textMid: '#5A6A7A',
} as const;