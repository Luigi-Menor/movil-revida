import { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    StyleSheet, ActivityIndicator, KeyboardAvoidingView,
    Platform, Alert, ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../src/store/authStore';
import { COLORS } from '../../src/constants';

export default function LoginScreen() {
    const router = useRouter();
    const { login, isLoading, error, clearError } = useAuthStore();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Campos requeridos', 'Ingresa tu correo y contraseña');
            return;
        }
        clearError();
        const ok = await login(email.trim(), password);
        if (ok) router.replace('/(app)');
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView contentContainerStyle={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.logo}>🌿</Text>
                    <Text style={styles.title}>ReViDa</Text>
                    <Text style={styles.subtitle}>Restitución y Vida</Text>
                </View>

                <View style={styles.card}>
                    {error && (
                        <View style={styles.errorBox}>
                            <Text style={styles.errorText}>{error}</Text>
                        </View>
                    )}

                    <Text style={styles.label}>Correo electrónico</Text>
                    <TextInput
                        style={styles.input}
                        value={email}
                        onChangeText={setEmail}
                        placeholder="tu@correo.com"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        placeholderTextColor={COLORS.textMid}
                    />

                    <Text style={styles.label}>Contraseña</Text>
                    <TextInput
                        style={styles.input}
                        value={password}
                        onChangeText={setPassword}
                        placeholder="••••••••"
                        secureTextEntry
                        placeholderTextColor={COLORS.textMid}
                    />

                    <TouchableOpacity
                        style={[styles.button, isLoading && { opacity: 0.7 }]}
                        onPress={handleLogin}
                        disabled={isLoading}
                    >
                        {isLoading
                            ? <ActivityIndicator color={COLORS.white} />
                            : <Text style={styles.buttonText}>Ingresar</Text>}
                    </TouchableOpacity>
                </View>

                <Text style={styles.footer}>
                    Sistema de Gestión de Familias Víctimas del Desplazamiento Forzado
                </Text>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flexGrow: 1, backgroundColor: COLORS.primary, justifyContent: 'center', padding: 24 },
    header: { alignItems: 'center', marginBottom: 32 },
    logo: { fontSize: 56 },
    title: { fontSize: 36, fontWeight: 'bold', color: COLORS.white, marginTop: 8 },
    subtitle: { fontSize: 14, color: '#9FD4B8', marginTop: 4 },
    card: { backgroundColor: COLORS.white, borderRadius: 16, padding: 24 },
    errorBox: { backgroundColor: '#FFEBEE', borderRadius: 8, padding: 12, marginBottom: 12 },
    errorText: { color: COLORS.danger, fontSize: 13 },
    label: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginTop: 14, marginBottom: 6 },
    input: {
        borderWidth: 1, borderColor: '#DDD', borderRadius: 8, padding: 13,
        fontSize: 15, color: COLORS.text, backgroundColor: '#FAFAFA'
    },
    button: {
        backgroundColor: COLORS.primary, borderRadius: 8, padding: 16,
        alignItems: 'center', marginTop: 24
    },
    buttonText: { color: COLORS.white, fontWeight: 'bold', fontSize: 16 },
    footer: { color: '#9FD4B8', textAlign: 'center', marginTop: 28, fontSize: 11 },
});