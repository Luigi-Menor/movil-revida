import { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../src/store/authStore';
import { useFamiliesStore } from '../../src/store/familiesStore';
import { useSyncStore } from '../../src/store/syncStore';
import { NetworkBadge } from '../../src/components/common/NetworkBadge';
import { COLORS } from '../../src/constants';

export default function DashboardScreen() {
    const router = useRouter();
    const { user, logout } = useAuthStore();
    const { families, loadLocalFamilies } = useFamiliesStore();
    const { lastSync, pendingCount } = useSyncStore();

    useEffect(() => { loadLocalFamilies(); }, []);

    const handleLogout = async () => {
        await logout();
        router.replace('/(auth)/login');
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.hero}>
                <Text style={styles.greeting}>Hola, {user?.firstName} 👋</Text>
                <Text style={styles.role}>{user?.role?.replace('_', ' ')}</Text>
                <NetworkBadge />
            </View>

            <View style={styles.row}>
                <View style={[styles.stat, { backgroundColor: COLORS.primaryMid }]}>
                    <Text style={styles.statNum}>{families.length}</Text>
                    <Text style={styles.statLabel}>Familias{'\n'}registradas</Text>
                </View>
                <View style={[styles.stat, { backgroundColor: COLORS.teal }]}>
                    <Text style={styles.statNum}>{pendingCount}</Text>
                    <Text style={styles.statLabel}>Pendientes{'\n'}de sync</Text>
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Acciones rápidas</Text>

                {[
                    { icon: '👨‍👩‍👧', title: 'Registrar Familia', sub: 'Nueva familia en campo', path: '/(app)/families/create' },
                    { icon: '📋', title: 'Ver Familias', sub: 'Lista completa local', path: '/(app)/families/' },
                ].map((item) => (
                    <TouchableOpacity key={item.path} style={styles.action} onPress={() => router.push(item.path as any)}>
                        <Text style={styles.actionIcon}>{item.icon}</Text>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.actionTitle}>{item.title}</Text>
                            <Text style={styles.actionSub}>{item.sub}</Text>
                        </View>
                        <Text style={styles.arrow}>›</Text>
                    </TouchableOpacity>
                ))}
            </View>

            {lastSync && (
                <Text style={styles.syncInfo}>
                    Última sync: {new Date(lastSync).toLocaleString('es-CO')}
                </Text>
            )}

            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                <Text style={styles.logoutText}>Cerrar sesión</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.gray },
    hero: { backgroundColor: COLORS.primary, padding: 24, paddingTop: 36 },
    greeting: { fontSize: 22, fontWeight: 'bold', color: COLORS.white },
    role: { fontSize: 13, color: '#9FD4B8', marginTop: 4, marginBottom: 10, textTransform: 'capitalize' },
    row: { flexDirection: 'row', padding: 16, gap: 12 },
    stat: { flex: 1, borderRadius: 12, padding: 16, alignItems: 'center' },
    statNum: { fontSize: 34, fontWeight: 'bold', color: COLORS.white },
    statLabel: { fontSize: 11, color: '#9FD4B8', textAlign: 'center', marginTop: 4 },
    section: { backgroundColor: COLORS.white, margin: 16, borderRadius: 12, padding: 16 },
    sectionTitle: { fontSize: 15, fontWeight: 'bold', color: COLORS.text, marginBottom: 12 },
    action: {
        flexDirection: 'row', alignItems: 'center', paddingVertical: 14,
        borderBottomWidth: 1, borderBottomColor: COLORS.gray, gap: 12
    },
    actionIcon: { fontSize: 26 },
    actionTitle: { fontSize: 14, fontWeight: '600', color: COLORS.text },
    actionSub: { fontSize: 12, color: COLORS.textMid },
    arrow: { fontSize: 22, color: COLORS.textMid },
    syncInfo: { textAlign: 'center', fontSize: 11, color: COLORS.textMid, marginVertical: 8 },
    logoutBtn: {
        margin: 16, padding: 14, borderRadius: 8, borderWidth: 1,
        borderColor: COLORS.danger, alignItems: 'center', marginBottom: 40
    },
    logoutText: { color: COLORS.danger, fontWeight: '600' },
});