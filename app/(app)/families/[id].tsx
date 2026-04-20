import { useEffect, useState } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    ActivityIndicator, Alert, TextInput, Modal
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFamiliesStore } from '../../../src/store/familiesStore';
import { useNetwork } from '../../../src/hooks/useNetwork';
import { COLORS } from '../../../src/constants';

export default function FamilyDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const { isOnline } = useNetwork();
    const { currentFamily, members, isLoading, loadFamilyById, loadMembers, addMember } = useFamiliesStore();

    const [showAddMember, setShowAddMember] = useState(false);
    const [memberForm, setMemberForm] = useState({ fullName: '', cedula: '', relationship: '', age: '' });

    useEffect(() => {
        if (id) { loadFamilyById(id); loadMembers(id); }
    }, [id]);

    const handleAddMember = async () => {
        if (!memberForm.fullName || !memberForm.cedula || !memberForm.relationship) {
            Alert.alert('Campos requeridos', 'Nombre, cédula y parentesco son obligatorios');
            return;
        }
        const result = await addMember(id!, {
            fullName: memberForm.fullName,
            cedula: memberForm.cedula,
            relationship: memberForm.relationship,
            age: memberForm.age ? parseInt(memberForm.age) : undefined,
        }, isOnline);

        if (result) {
            setShowAddMember(false);
            setMemberForm({ fullName: '', cedula: '', relationship: '', age: '' });
            Alert.alert('✅ Miembro agregado', isOnline ? 'Registrado en el servidor' : 'Guardado offline');
        }
    };

    if (isLoading || !currentFamily) {
        return <View style={styles.center}><ActivityIndicator size="large" color={COLORS.primary} /></View>;
    }

    return (
        <ScrollView style={styles.container}>
            {/* Encabezado */}
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                <Text style={styles.backText}>← Volver</Text>
            </TouchableOpacity>

            <View style={styles.card}>
                <Text style={styles.code}>{currentFamily.familyCode}</Text>
                <Text style={styles.name}>{currentFamily.headOfFamily}</Text>
                <Text style={styles.location}>📍 {currentFamily.municipio}</Text>

                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Estado:</Text>
                    <Text style={styles.infoValue}>{currentFamily.isActive ? '✅ Activa' : '❌ Inactiva'}</Text>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Sync:</Text>
                    <Text style={[styles.infoValue, {
                        color: currentFamily.syncStatus === 'synced' ? COLORS.success
                            : currentFamily.syncStatus === 'pending' ? COLORS.warning : COLORS.danger
                    }]}>
                        {currentFamily.syncStatus === 'synced' ? '✅ Sincronizada'
                            : currentFamily.syncStatus === 'pending' ? '⏳ Pendiente' : '❌ Error'}
                    </Text>
                </View>
            </View>

            {/* Miembros */}
            <View style={styles.card}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>👥 Miembros ({members.length})</Text>
                    <TouchableOpacity style={styles.addBtn} onPress={() => setShowAddMember(true)}>
                        <Text style={styles.addBtnText}>+ Agregar</Text>
                    </TouchableOpacity>
                </View>

                {members.length === 0
                    ? <Text style={styles.empty}>Sin miembros registrados</Text>
                    : members.map((m) => (
                        <View key={m.id} style={styles.memberRow}>
                            <Text style={styles.memberName}>{m.fullName}</Text>
                            <Text style={styles.memberSub}>{m.relationship}{m.age ? ` · ${m.age} años` : ''}</Text>
                        </View>
                    ))}
            </View>

            {/* Encuesta */}
            <TouchableOpacity
                style={styles.surveyBtn}
                onPress={() => router.push(`/(app)/surveys/${id}`)}
            >
                <Text style={styles.surveyBtnText}>📋 Aplicar Encuesta de Diagnóstico</Text>
            </TouchableOpacity>

            {/* Modal agregar miembro */}
            <Modal visible={showAddMember} animationType="slide" presentationStyle="pageSheet">
                <ScrollView style={styles.modal}>
                    <Text style={styles.modalTitle}>Agregar Miembro</Text>

                    {[
                        { label: 'Nombre completo *', key: 'fullName', placeholder: 'Juan Pérez' },
                        { label: 'Cédula *', key: 'cedula', placeholder: '12345678' },
                        { label: 'Parentesco *', key: 'relationship', placeholder: 'Esposa, Hijo, Padre...' },
                        { label: 'Edad', key: 'age', placeholder: '35' },
                    ].map((f) => (
                        <View key={f.key}>
                            <Text style={styles.label}>{f.label}</Text>
                            <TextInput
                                style={styles.input}
                                value={(memberForm as any)[f.key]}
                                onChangeText={(v) => setMemberForm((p) => ({ ...p, [f.key]: v }))}
                                placeholder={f.placeholder}
                                keyboardType={f.key === 'age' ? 'numeric' : 'default'}
                                placeholderTextColor={COLORS.textMid}
                            />
                        </View>
                    ))}

                    <TouchableOpacity style={styles.btn} onPress={handleAddMember}>
                        <Text style={styles.btnText}>Agregar Miembro</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowAddMember(false)}>
                        <Text style={styles.cancelText}>Cancelar</Text>
                    </TouchableOpacity>
                </ScrollView>
            </Modal>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.gray, padding: 16 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    backBtn: { marginBottom: 12 },
    backText: { color: COLORS.primary, fontSize: 15, fontWeight: '600' },
    card: { backgroundColor: COLORS.white, borderRadius: 12, padding: 16, marginBottom: 14 },
    code: { fontSize: 18, fontWeight: 'bold', color: COLORS.primary },
    name: { fontSize: 20, fontWeight: '600', color: COLORS.text, marginTop: 4 },
    location: { fontSize: 14, color: COLORS.textMid, marginTop: 6, marginBottom: 12 },
    infoRow: { flexDirection: 'row', marginTop: 6, gap: 8 },
    infoLabel: { fontSize: 13, color: COLORS.textMid, fontWeight: '600' },
    infoValue: { fontSize: 13, color: COLORS.text },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    sectionTitle: { fontSize: 15, fontWeight: 'bold', color: COLORS.text },
    addBtn: { backgroundColor: COLORS.primaryLight, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
    addBtnText: { color: COLORS.primary, fontWeight: '600', fontSize: 13 },
    memberRow: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.gray },
    memberName: { fontSize: 14, fontWeight: '600', color: COLORS.text },
    memberSub: { fontSize: 12, color: COLORS.textMid, marginTop: 2 },
    empty: { fontSize: 13, color: COLORS.textMid, textAlign: 'center', paddingVertical: 12 },
    surveyBtn: {
        backgroundColor: COLORS.teal, borderRadius: 10, padding: 16,
        alignItems: 'center', marginBottom: 32
    },
    surveyBtnText: { color: COLORS.white, fontWeight: 'bold', fontSize: 15 },
    modal: { flex: 1, padding: 24, backgroundColor: COLORS.white },
    modalTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.primary, marginBottom: 16, marginTop: 24 },
    label: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginTop: 14, marginBottom: 6 },
    input: {
        borderWidth: 1, borderColor: '#DDD', borderRadius: 8, padding: 13,
        fontSize: 15, color: COLORS.text, backgroundColor: '#FAFAFA'
    },
    btn: { backgroundColor: COLORS.primary, borderRadius: 8, padding: 16, alignItems: 'center', marginTop: 24 },
    btnText: { color: COLORS.white, fontWeight: 'bold', fontSize: 16 },
    cancelBtn: { padding: 14, alignItems: 'center' },
    cancelText: { color: COLORS.textMid, fontSize: 15 },
});