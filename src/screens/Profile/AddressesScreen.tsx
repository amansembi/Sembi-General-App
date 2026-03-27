import React, { useState } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    TextInput,
    StyleSheet,
    ActivityIndicator,
    Modal,
} from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import { userAPI } from '../../api/client';
import { COLORS } from '../../constants';
import type { Address } from '../../types';

export default function AddressesScreen() {
    const queryClient = useQueryClient();
    const [modalVisible, setModalVisible] = useState(false);
    const [form, setForm] = useState({
        label: 'Home',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        pincode: '',
        isDefault: true,
    });

    const { data: addressesData, isLoading } = useQuery({
        queryKey: ['addresses'],
        queryFn: async () => {
            const res = await userAPI.getAddresses();
            return res.data?.data ?? res.data ?? [];
        },
    });

    const addMutation = useMutation({
        mutationFn: (data: typeof form) => userAPI.addAddress(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['addresses'] });
            setModalVisible(false);
            setForm({
                label: 'Home',
                addressLine1: '',
                addressLine2: '',
                city: '',
                state: '',
                pincode: '',
                isDefault: true,
            });
            Toast.show({ type: 'success', text1: 'Address added' });
        },
        onError: (err: unknown) => {
            const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to add address';
            Toast.show({ type: 'error', text1: msg });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => userAPI.deleteAddress(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['addresses'] });
            Toast.show({ type: 'success', text1: 'Address deleted' });
        },
        onError: (err: unknown) => {
            const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to delete';
            Toast.show({ type: 'error', text1: msg });
        },
    });

    const addresses: Address[] = Array.isArray(addressesData) ? addressesData : [];

    const handleAdd = () => {
        if (!form.addressLine1.trim() || !form.city.trim() || !form.state.trim() || !form.pincode.trim()) {
            Toast.show({ type: 'error', text1: 'Please fill all required fields' });
            return;
        }
        addMutation.mutate(form);
    };

    return (
        <View style={styles.container}>
            <TouchableOpacity
                style={styles.addBtn}
                onPress={() => setModalVisible(true)}
            >
                <Text style={styles.addBtnText}>+ Add Address</Text>
            </TouchableOpacity>

            {isLoading ? (
                <ActivityIndicator style={styles.loader} color={COLORS.primary} />
            ) : addresses.length === 0 ? (
                <Text style={styles.empty}>No addresses. Add one to checkout.</Text>
            ) : (
                <FlatList
                    data={addresses}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <View style={styles.card}>
                            <Text style={styles.label}>{item.label}</Text>
                            <Text style={styles.line}>{item.addressLine1}</Text>
                            {item.addressLine2 ? (
                                <Text style={styles.line}>{item.addressLine2}</Text>
                            ) : null}
                            <Text style={styles.city}>
                                {item.city}, {item.state} - {item.pincode}
                            </Text>
                            <TouchableOpacity
                                style={styles.delBtn}
                                onPress={() => deleteMutation.mutate(item.id)}
                            >
                                <Text style={styles.delText}>Delete</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                />
            )}

            <Modal visible={modalVisible} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Add Address</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Label (e.g. Home)"
                            value={form.label}
                            onChangeText={(t) => setForm((f) => ({ ...f, label: t }))}
                            placeholderTextColor={COLORS.textSecondary}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Address Line 1 *"
                            value={form.addressLine1}
                            onChangeText={(t) => setForm((f) => ({ ...f, addressLine1: t }))}
                            placeholderTextColor={COLORS.textSecondary}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Address Line 2"
                            value={form.addressLine2}
                            onChangeText={(t) => setForm((f) => ({ ...f, addressLine2: t }))}
                            placeholderTextColor={COLORS.textSecondary}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="City *"
                            value={form.city}
                            onChangeText={(t) => setForm((f) => ({ ...f, city: t }))}
                            placeholderTextColor={COLORS.textSecondary}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="State *"
                            value={form.state}
                            onChangeText={(t) => setForm((f) => ({ ...f, state: t }))}
                            placeholderTextColor={COLORS.textSecondary}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Pincode *"
                            value={form.pincode}
                            onChangeText={(t) => setForm((f) => ({ ...f, pincode: t }))}
                            keyboardType="number-pad"
                            maxLength={6}
                            placeholderTextColor={COLORS.textSecondary}
                        />
                        <View style={styles.modalBtns}>
                            <TouchableOpacity
                                style={styles.cancelBtn}
                                onPress={() => setModalVisible(false)}
                            >
                                <Text style={styles.cancelText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.saveBtn, addMutation.isPending && styles.saveBtnDisabled]}
                                onPress={handleAdd}
                                disabled={addMutation.isPending}
                            >
                                {addMutation.isPending ? (
                                    <ActivityIndicator color="#fff" size="small" />
                                ) : (
                                    <Text style={styles.saveText}>Save</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        padding: 20,
    },
    addBtn: {
        backgroundColor: COLORS.primary,
        borderRadius: 10,
        padding: 14,
        alignItems: 'center',
        marginBottom: 20,
    },
    addBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    loader: {
        marginTop: 40,
    },
    empty: {
        fontSize: 14,
        color: COLORS.textSecondary,
        textAlign: 'center',
        marginTop: 40,
    },
    card: {
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 4,
    },
    line: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginBottom: 2,
    },
    city: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginBottom: 8,
    },
    delBtn: {
        alignSelf: 'flex-start',
    },
    delText: {
        fontSize: 12,
        color: COLORS.error,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        padding: 24,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 20,
    },
    input: {
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        padding: 12,
        fontSize: 16,
        marginBottom: 12,
        color: COLORS.text,
    },
    modalBtns: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 20,
    },
    cancelBtn: {
        flex: 1,
        padding: 14,
        borderRadius: 10,
        backgroundColor: COLORS.border,
        alignItems: 'center',
    },
    cancelText: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
    },
    saveBtn: {
        flex: 1,
        padding: 14,
        borderRadius: 10,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
    },
    saveBtnDisabled: {
        opacity: 0.7,
    },
    saveText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
    },
});
