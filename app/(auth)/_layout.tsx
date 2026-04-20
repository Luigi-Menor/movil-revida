import { Redirect, Stack } from 'expo-router';
import { useAuthStore } from '../../src/store/authStore';
import { COLORS } from '../../src/constants';

export default function AuthLayout() {
    const { isAuthenticated } = useAuthStore();
    if (isAuthenticated) return <Redirect href="/(app)" />;

    return (
        <Stack screenOptions={{
            headerStyle: { backgroundColor: COLORS.primary },
            headerTintColor: COLORS.white,
        }} />
    );
}