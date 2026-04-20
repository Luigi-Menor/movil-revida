import { Redirect, Tabs } from 'expo-router';
import { useAuthStore } from '../../src/store/authStore';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../src/constants';

export default function AppLayout() {
    const { isAuthenticated } = useAuthStore();
    if (!isAuthenticated) return <Redirect href="/(auth)/login" />;

    return (
        <Tabs screenOptions={{
            tabBarActiveTintColor: COLORS.primary,
            tabBarInactiveTintColor: COLORS.textMid,
            headerStyle: { backgroundColor: COLORS.primary },
            headerTintColor: COLORS.white,
            headerTitleStyle: { fontWeight: 'bold' },
        }}>
            <Tabs.Screen name="index"
                options={{
                    title: 'Inicio',
                    tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />
                }} />
            <Tabs.Screen name="families/index"
                options={{
                    title: 'Familias',
                    tabBarIcon: ({ color, size }) => <Ionicons name="people" size={size} color={color} />
                }} />
            <Tabs.Screen name="families/create" options={{ href: null }} />
            <Tabs.Screen name="families/[id]" options={{ href: null }} />
            <Tabs.Screen name="surveys/[familyId]" options={{ href: null }} />
        </Tabs>
    );
}