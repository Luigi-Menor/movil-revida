import { useEffect } from 'react';
import {
    View, Text, FlatList, StyleSheet, TouchableOpacity,
    ActivityIndicator, RefreshControl
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFamiliesStore } from '../../../src/store/familiesStore';
import { NetworkBadge } from '../../../src/components/common/NetworkBadge';
import { COLORS } from '../../../src/constants';

export default function FamiliesScreen() {
    const router = useRouter();
    const { families, isLoading, loadLocalFamilies } = useFamiliesStore();

    useEffect(() => { loadLocalFamilies(); }, []);

    const syncColor = (s: string) =>
        s === 'synced' ? '#C8E6C9' : s === 'pending' ? '#FFF9C4' : '#FFCDD2';
    const syncText = (s: string) =>
        s === 'synced' ? '✅ Sync' : s === 'pending' ? '⏳ Pendiente' : '❌ Error';
    const syncTextColor = (s: string) =>
        s === 'synced' ? COLORS.success : s === 'pending' ? COLORS.warning : COLORS.danger;

    const renderItem = ({ item }: any) => (
        <TouchableOpacity style={styles.card} onPress={() => router.push(`/(app)/families/${item.id}`)}>
            <View style={{ flex: 1 }}>
                <Text style={styles.code}>{item.familyCode}</Text>
                <Text style={styles.name}>{item.headOfFamily}</Text>
                <Text style={styles.loc}>📍 {item.municipio}</Text>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <View style={[styles.badge, { backgroundColor: syncColor(item.syncStatus) }]}>
                    <Text style={{ fontSize: 11, color: syncTextColor(item.syncStatus), fontWeight: '600' }}>
                        {syncText(item.syncStatus)}
                    </Text>
                </View>
                <Text style={{ fontSize: 20, color: COLORS.textMid }}>›</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <NetworkBadge />
            <TouchableOpacity style={styles.createBtn} onPress={() => router.push('/(app)/families/create')}>
                <Text style={styles.createBtnText}>+ Nueva Familia</Text>
            </TouchableOpacity>

            {isLoading
                ? <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
                : families.length === 0
                    ? <View style={styles.empty}>
                        <Text style={styles.emptyIcon}>👨‍👩‍👧</Text>
                        <Text style={styles.emptyText}>Sin familias registradas</Text>
                        <Text style={styles.emptySub}>Registra la primera familia en campo</Text>
                    </View>
                    : <FlatList data={families} renderItem={renderItem} keyExtractor={(i) => i.id}
                        contentContainerStyle={{ paddingBottom: 24 }}
                        refreshControl={<RefreshControl refreshing={isLoading}
                            onRefresh={loadLocalFamilies} colors={[COLORS.primary]} />} />}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.gray, padding: 16 },
    createBtn: {
        backgroundColor: COLORS.primary, borderRadius: 8, padding: 14,
        alignItems: 'center', marginBottom: 12
    },
    createBtnText: { color: COLORS.white, fontWeight: 'bold', fontSize: 15 },
    card: {
        backgroundColor: COLORS.white, borderRadius: 10, padding: 16,
        marginBottom: 10, flexDirection: 'row', alignItems: 'center',
        elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1, shadowRadius: 2
    },
    code: { fontSize: 12, fontWeight: 'bold', color: COLORS.primary },
    name: { fontSize: 15, fontWeight: '600', color: COLORS.text, marginTop: 2 },
    loc: { fontSize: 12, color: COLORS.textMid, marginTop: 4 },
    badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
    empty: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 80 },
    emptyIcon: { fontSize: 48, marginBottom: 12 },
    emptyText: { fontSize: 16, fontWeight: '600', color: COLORS.textMid },
    emptySub: { fontSize: 13, color: COLORS.textMid, marginTop: 6, textAlign: 'center' },
});