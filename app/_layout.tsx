import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '../src/store/authStore';
import { useSync } from '../src/hooks/useSync';

export default function RootLayout() {
    const { loadStoredUser } = useAuthStore();
    useSync();

    useEffect(() => { loadStoredUser(); }, []);

    return (
        <>
            <StatusBar style="light" backgroundColor="#0D4A2A" />
            <Stack screenOptions={{ headerShown: false }} />
        </>
    );
}