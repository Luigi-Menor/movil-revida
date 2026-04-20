import { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity, StyleSheet,
    ScrollView, ActivityIndicator, Alert, KeyboardAvoidingView, Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFamiliesStore } from '../../../src/store/familiesStore';
import { useNetwork } from '../../../src/hooks/useNetwork';
import { NetworkBadge } from '../../../src/components/common/NetworkBadge';
import { COLORS } from '../../../src/constants';

export default function CreateFamilyScreen() {
    const router = useRouter();
    const { isOnline } = useNetwork();
    const { createFamily, isLoading, error } = useFamiliesStore();
    const [form, setForm] = useState({ headOfFamily: '', municipio: '', latitude: '', longitude: '' });

    const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

    const handleSubmit = async () => {
        if (!form.headOfFamily.trim() || !form.municipio.trim()) {
            Alert.alert('Campos requeridos', 'El jefe de familia y el municipio son obligatorios');
            return;
        }
        const family = await createFamily({
            headOfFamily: form.headOfFamily.trim(),
            municipio: form.municipio.trim(),
            latitude: form.latitude ? parseFloat(form.latitude) : undefined,
            longitude: form.longitude ? parseFloat(form.longitude) : undefined,
        }, isOnline);

        if (family) {
            Alert.alert(
                isOnline ? '✅ Familia registrada' : '💾 Guardado offline',
                isOnline
                    ? `Código: ${family.familyCode}`
                    : `Se sincronizará al recuperar red.\nCódigo temporal: ${family.familyCode}`,
                [{ text: 'OK', onPress: () => router.back() }],
            );
        }
    };

    return (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <ScrollView style={styles.container}>
                <NetworkBadge />

                {!isOnline && (
                    <View style={styles.offlineNote}>
                        <Text style={styles.offlineText}>
                            📴 Sin conexión — se guardará localmente y sincronizará al recuperar red
                        </Text>
                    </View>
                )}

                <View style={styles.card}>
                    {[
                        { label: 'Jefe de familia *', key: 'headOfFamily', placeholder: 'Nombre completo', keyboard: 'default' },
                        { label: 'Municipio *', key: 'municipio', placeholder: 'Ej: Bogotá, Medellín...', keyboard: 'default' },
                        { label: 'Latitud GPS', key: 'latitude', placeholder: 'Ej: 4.7110', keyboard: 'decimal-pad' },
                        { label: 'Longitud GPS', key: 'longitude', placeholder: 'Ej: -74.0721', keyboard: 'decimal-pad' },
                    ].map((f) => (
                        <View key={f.key}>
                            <Text style={styles.label}>{f.label}</Text>
                            <TextInput
                                style={styles.input}
                                value={(form as any)[f.key]}
                                onChangeText={(v) => set(f.key, v)}
                                placeholder={f.placeholder}
                                keyboardType={f.keyboard as any}
                                placeholderTextColor={COLORS.textMid}
                            />
                        </View>
                    ))}

                    {error && (
                        <View style={styles.errorBox}>
                            <Text style={styles.errorText}>{error}</Text>
                        </View>
                    )}

                    <TouchableOpacity
                        style={[styles.btn, isLoading && { opacity: 0.7 }]}
                        onPress={handleSubmit} disabled={isLoading}
                    >
                        {isLoading
                            ? <ActivityIndicator color={COLORS.white} />
                            : <Text style={styles.btnText}>{isOnline ? 'Registrar Familia' : '💾 Guardar Offline'}</Text>}
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
                        <Text style={styles.cancelText}>Cancelar</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.gray, padding: 16 },
    offlineNote: {
        backgroundColor: '#FFF3E0', borderRadius: 8, padding: 12, marginBottom: 12,
        borderLeftWidth: 4, borderLeftColor: COLORS.warning
    },
    offlineText: { color: COLORS.warning, fontSize: 13 },
    card: { backgroundColor: COLORS.white, borderRadius: 12, padding: 20 },
    label: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginTop: 16, marginBottom: 6 },
    input: {
        borderWidth: 1, borderColor: '#DDD', borderRadius: 8, padding: 13,
        fontSize: 15, color: COLORS.text, backgroundColor: '#FAFAFA'
    },
    errorBox: { backgroundColor: '#FFEBEE', borderRadius: 8, padding: 12, marginTop: 14 },
    errorText: { color: COLORS.danger, fontSize: 13 },
    btn: {
        backgroundColor: COLORS.primary, borderRadius: 8, padding: 16,
        alignItems: 'center', marginTop: 24
    },
    btnText: { color: COLORS.white, fontWeight: 'bold', fontSize: 16 },
    cancelBtn: { padding: 14, alignItems: 'center' },
    cancelText: { color: COLORS.textMid, fontSize: 15 },
});