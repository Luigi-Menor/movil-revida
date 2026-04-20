import { View, Text, StyleSheet } from 'react-native';
import { useNetwork } from '../../hooks/useNetwork';
import { useSyncStore } from '../../store/syncStore';
import { COLORS } from '../../constants';

export const NetworkBadge = () => {
    const { isOnline } = useNetwork();
    const { isSyncing, pendingCount } = useSyncStore();

    const label = isSyncing
        ? '🔄 Sincronizando...'
        : isOnline
            ? pendingCount > 0
                ? `🌐 En línea · ${pendingCount} pendiente(s)`
                : '🌐 En línea'
            : `📴 Offline${pendingCount > 0 ? ` · ${pendingCount} pendiente(s)` : ''}`;

    return (
        <View style={[styles.badge, { backgroundColor: isOnline ? COLORS.success : COLORS.danger }]}>
            <Text style={styles.text}>{label}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    badge: {
        alignSelf: 'center',
        paddingHorizontal: 14,
        paddingVertical: 5,
        borderRadius: 20,
        marginVertical: 8,
    },
    text: { color: COLORS.white, fontSize: 12, fontWeight: '600' },
});