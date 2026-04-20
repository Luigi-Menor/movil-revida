import React from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS } from '../../constants';

interface Field {
    id: string; label: string; type: string;
    required: boolean; options?: string[];
    conditionalOn?: string; conditionalValue?: string;
}

interface Props {
    fields: Field[];
    answers: Record<string, any>;
    onChange: (fieldId: string, value: any) => void;
}

export const SurveyFormNative = ({ fields, answers, onChange }: Props) => {
    const shouldShow = (f: Field) => {
        if (!f.conditionalOn) return true;
        return answers[f.conditionalOn] === f.conditionalValue;
    };

    return (
        <View>
            {fields.map((field) => {
                if (!shouldShow(field)) return null;

                return (
                    <View key={field.id} style={styles.fieldContainer}>
                        <Text style={styles.label}>
                            {field.label}
                            {field.required && <Text style={{ color: COLORS.danger }}> *</Text>}
                        </Text>

                        {field.type === 'text' && (
                            <TextInput
                                style={styles.input}
                                value={answers[field.id] ?? ''}
                                onChangeText={(v) => onChange(field.id, v)}
                                keyboardType="default"
                                placeholder={field.label}
                                placeholderTextColor={COLORS.textMid}
                            />
                        )}

                        {field.type === 'number' && (
                            <TextInput
                                style={styles.input}
                                value={answers[field.id] != null ? String(answers[field.id]) : ''}
                                onChangeText={(v) => {
                                    const parsed = parseFloat(v);
                                    onChange(field.id, isNaN(parsed) ? v : parsed);
                                }}
                                keyboardType="numeric"
                                placeholder={field.label}
                                placeholderTextColor={COLORS.textMid}
                            />
                        )}

                        {field.type === 'textarea' && (
                            <TextInput
                                style={[styles.input, { height: 90, textAlignVertical: 'top' }]}
                                value={answers[field.id] || ''}
                                onChangeText={(v) => onChange(field.id, v)}
                                multiline
                                placeholder={field.label}
                                placeholderTextColor={COLORS.textMid}
                            />
                        )}

                        {field.type === 'date' && (
                            <TextInput
                                style={styles.input}
                                value={answers[field.id] || ''}
                                onChangeText={(v) => onChange(field.id, v)}
                                placeholder="AAAA-MM-DD"
                                placeholderTextColor={COLORS.textMid}
                            />
                        )}

                        {(field.type === 'select' || field.type === 'radio') &&
                            field.options?.map((opt) => (
                                <TouchableOpacity
                                    key={opt}
                                    style={[styles.option, answers[field.id] === opt && styles.optionSelected]}
                                    onPress={() => onChange(field.id, opt)}
                                >
                                    <View style={[styles.radio, answers[field.id] === opt && styles.radioSelected]} />
                                    <Text style={[styles.optionText, answers[field.id] === opt && { color: COLORS.primary }]}>
                                        {opt}
                                    </Text>
                                </TouchableOpacity>
                            ))}

                        {field.type === 'checkbox' &&
                            field.options?.map((opt) => {
                                const selected = Array.isArray(answers[field.id]) && answers[field.id].includes(opt);
                                return (
                                    <TouchableOpacity
                                        key={opt}
                                        style={[styles.option, selected && styles.optionSelected]}
                                        onPress={() => {
                                            const curr = Array.isArray(answers[field.id]) ? answers[field.id] : [];
                                            onChange(field.id, selected ? curr.filter((v: string) => v !== opt) : [...curr, opt]);
                                        }}
                                    >
                                        <View style={[styles.checkbox, selected && styles.checkboxSelected]}>
                                            {selected && <Text style={{ color: COLORS.white, fontSize: 12 }}>✓</Text>}
                                        </View>
                                        <Text style={[styles.optionText, selected && { color: COLORS.primary }]}>{opt}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                    </View>
                );
            })}
        </View>
    );
};

const styles = StyleSheet.create({
    fieldContainer: { marginBottom: 20 },
    label: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: 8 },
    input: {
        borderWidth: 1, borderColor: '#DDD', borderRadius: 8, padding: 12,
        fontSize: 15, color: COLORS.text, backgroundColor: '#FAFAFA'
    },
    option: {
        flexDirection: 'row', alignItems: 'center', padding: 12,
        borderWidth: 1, borderColor: '#DDD', borderRadius: 8,
        marginBottom: 6, backgroundColor: '#FAFAFA'
    },
    optionSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
    optionText: { fontSize: 14, color: COLORS.text, marginLeft: 10 },
    radio: {
        width: 18, height: 18, borderRadius: 9, borderWidth: 2,
        borderColor: '#CCC', backgroundColor: COLORS.white
    },
    radioSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.primary },
    checkbox: {
        width: 18, height: 18, borderRadius: 4, borderWidth: 2,
        borderColor: '#CCC', backgroundColor: COLORS.white,
        alignItems: 'center', justifyContent: 'center'
    },
    checkboxSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.primary },
});