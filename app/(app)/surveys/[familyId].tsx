import { useEffect, useState } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    ActivityIndicator, Alert
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { surveysService } from '../../../src/services/surveys.service';
import { useNetwork } from '../../../src/hooks/useNetwork';
import { COLORS } from '../../../src/constants';
import { SurveyFormNative } from '../../../src/components/common/SurveyFormNative';

export default function SurveyScreen() {
    const { familyId } = useLocalSearchParams<{ familyId: string }>();
    const router = useRouter();
    const { isOnline } = useNetwork();

    const [templates, setTemplates] = useState<any[]>([]);
    const [selected, setSelected] = useState<any>(null);
    const [answers, setAnswers] = useState<Record<string, any>>({});
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        (async () => {
            setIsLoading(true);
            try {
                if (isOnline) await surveysService.fetchAndCacheTemplates();
                const local = await surveysService.getLocalTemplates();
                setTemplates(local);
            } catch (e) {
                console.warn('No se pudieron cargar los templates');
            } finally {
                setIsLoading(false);
            }
        })();
    }, []);

    const handleAnswer = (fieldId: string, value: any) => {
        setAnswers((p) => ({ ...p, [fieldId]: value }));
    };

    const handleSubmit = async (status: 'draft' | 'completed') => {
        if (!selected) return;
        setIsLoading(true);
        try {
            await surveysService.createResponse({
                familyId: familyId!,
                templateId: selected.id,
                templateName: selected.name,
                answers,
                status,
            }, isOnline);

            Alert.alert(
                status === 'completed' ? '✅ Encuesta completada' : '💾 Borrador guardado',
                isOnline ? 'Guardado en el servidor' : 'Se sincronizará al recuperar red',
                [{ text: 'OK', onPress: () => router.back() }],
            );
        } catch (e: any) {
            Alert.alert('Error', e?.message || 'No se pudo guardar la encuesta');
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return <View style={styles.center}><ActivityIndicator size="large" color={COLORS.primary} /></View>;
    }

    // ── Seleccionar template ──────────────────────────────────
    if (!selected) {
        return (
            <ScrollView style={styles.container}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Text style={styles.backText}>← Volver</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Seleccionar encuesta</Text>

                {templates.length === 0
                    ? <Text style={styles.empty}>
                        Sin templates disponibles.{'\n'}
                        {isOnline ? 'Intenta de nuevo' : 'Conéctate para descargar templates'}
                    </Text>
                    : templates.map((t) => (
                        <TouchableOpacity key={t.id} style={styles.templateCard} onPress={() => setSelected(t)}>
                            <Text style={styles.templateName}>{t.name}</Text>
                            <Text style={styles.templateSub}>v{t.version} · {t.fields.length} campos</Text>
                        </TouchableOpacity>
                    ))}
            </ScrollView>
        );
    }

    // ── Formulario de respuesta ───────────────────────────────
    return (
        <ScrollView style={styles.container}>
            <TouchableOpacity onPress={() => setSelected(null)} style={styles.backBtn}>
                <Text style={styles.backText}>← Cambiar encuesta</Text>
            </TouchableOpacity>

            <Text style={styles.title}>{selected.name}</Text>

            {!isOnline && (
                <View style={styles.offlineNote}>
                    <Text style={styles.offlineText}>📴 Offline — se guardará localmente</Text>
                </View>
            )}

            <View style={styles.formCard}>
                <SurveyFormNative fields={selected.fields} answers={answers} onChange={handleAnswer} />
            </View>

            <View style={styles.actions}>
                <TouchableOpacity style={[styles.btn, styles.btnOutline]} onPress={() => handleSubmit('draft')}>
                    <Text style={styles.btnOutlineText}>💾 Guardar borrador</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.btn} onPress={() => handleSubmit('completed')}>
                    <Text style={styles.btnText}>✅ Completar encuesta</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.gray, padding: 16 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    backBtn: { marginBottom: 12 },
    backText: { color: COLORS.primary, fontSize: 15, fontWeight: '600' },
    title: { fontSize: 20, fontWeight: 'bold', color: COLORS.text, marginBottom: 16 },
    empty: { textAlign: 'center', color: COLORS.textMid, marginTop: 40, lineHeight: 24 },
    templateCard: {
        backgroundColor: COLORS.white, borderRadius: 10, padding: 16,
        marginBottom: 10, elevation: 2
    },
    templateName: { fontSize: 15, fontWeight: '600', color: COLORS.text },
    templateSub: { fontSize: 12, color: COLORS.textMid, marginTop: 4 },
    offlineNote: {
        backgroundColor: '#FFF3E0', borderRadius: 8, padding: 10, marginBottom: 12,
        borderLeftWidth: 4, borderLeftColor: COLORS.warning
    },
    offlineText: { color: COLORS.warning, fontSize: 13 },
    formCard: { backgroundColor: COLORS.white, borderRadius: 12, padding: 16, marginBottom: 16 },
    actions: { gap: 10, marginBottom: 40 },
    btn: { backgroundColor: COLORS.primary, borderRadius: 8, padding: 16, alignItems: 'center' },
    btnText: { color: COLORS.white, fontWeight: 'bold', fontSize: 15 },
    btnOutline: { backgroundColor: COLORS.white, borderWidth: 2, borderColor: COLORS.primary },
    btnOutlineText: { color: COLORS.primary, fontWeight: 'bold', fontSize: 15 },
});