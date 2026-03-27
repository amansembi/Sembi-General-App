import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    TextInput,
    StyleSheet,
    ActivityIndicator,
    ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import { cartAPI, orderAPI, userAPI } from '../../api/client';
import { COLORS } from '../../constants';
import type { RootStackParamList } from '../../navigation/AppNavigator';
import type { Address } from '../../types';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'Checkout'>;

const initialAddressForm = {
    label: 'Home',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: true,
};

export default function CheckoutScreen() {
    const navigation = useNavigation<NavProp>();
    const queryClient = useQueryClient();
    const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
    const [showAddAddress, setShowAddAddress] = useState(false);
    const [addressForm, setAddressForm] = useState(initialAddressForm);

    const { data: cartData, isLoading: cartLoading } = useQuery({
        queryKey: ['cart'],
        queryFn: async () => {
            const res = await cartAPI.getCart();
            return res.data?.data ?? res.data;
        },
    });

    const { data: addressesData, isLoading: addrLoading } = useQuery({
        queryKey: ['addresses'],
        queryFn: async () => {
            const res = await userAPI.getAddresses();
            return res.data?.data ?? res.data ?? [];
        },
    });

    const addAddressMutation = useMutation({
        mutationFn: (data: typeof addressForm) => userAPI.addAddress(data),
        onSuccess: (res) => {
            const newAddr = res?.data?.data ?? res?.data;
            if (newAddr?.id) setSelectedAddressId(newAddr.id);
            queryClient.invalidateQueries({ queryKey: ['addresses'] });
            setShowAddAddress(false);
            setAddressForm(initialAddressForm);
            Toast.show({ type: 'success', text1: 'Address added. You can place your order now.' });
        },
        onError: (err: unknown) => {
            const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to add address';
            Toast.show({ type: 'error', text1: msg });
        },
    });

    const placeOrderMutation = useMutation({
        mutationFn: (addressId: string) => orderAPI.placeOrder(addressId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cart'] });
            queryClient.invalidateQueries({ queryKey: ['orders'] });
            Toast.show({ type: 'success', text1: 'Order placed successfully!' });
            (navigation as any).navigate('Main', { screen: 'Orders' });
        },
        onError: (err: unknown) => {
            const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to place order';
            Toast.show({ type: 'error', text1: msg });
        },
    });

    const addresses: Address[] = Array.isArray(addressesData) ? addressesData : [];
    const cartItems = cartData?.cartItems ?? [];
    const total = cartItems.reduce(
        (sum: number, item: { quantity: number; product?: { price?: unknown } }) =>
            sum + item.quantity * Number(item.product?.price ?? 0),
        0
    );

    const defaultAddr = addresses.find((a) => a.isDefault);
    const addrId = selectedAddressId ?? defaultAddr?.id ?? addresses[0]?.id;

    const handleAddAddress = () => {
        if (!addressForm.addressLine1.trim() || !addressForm.city.trim() || !addressForm.state.trim() || !addressForm.pincode.trim()) {
            Toast.show({ type: 'error', text1: 'Please fill all required fields' });
            return;
        }
        addAddressMutation.mutate(addressForm);
    };

    const handlePlaceOrder = () => {
        if (!addrId) {
            if (addresses.length === 0) {
                setShowAddAddress(true);
                Toast.show({ type: 'info', text1: 'Add a delivery address to continue' });
            } else {
                Toast.show({ type: 'error', text1: 'Please select an address' });
            }
            return;
        }
        if (cartItems.length === 0) {
            Toast.show({ type: 'error', text1: 'Cart is empty' });
            return;
        }
        placeOrderMutation.mutate(addrId);
    };

    if (cartLoading || addrLoading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    if (cartItems.length === 0) {
        return (
            <View style={styles.center}>
                <Text style={styles.errorText}>Your cart is empty</Text>
                <Text style={styles.errorSub}>Add items from the Home screen first.</Text>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Text style={styles.backBtnText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
            {addresses.length === 0 || showAddAddress ? (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        {addresses.length === 0 ? 'Add Delivery Address' : 'Add New Address'}
                    </Text>
                    <Text style={styles.sectionSub}>
                        {addresses.length === 0
                            ? 'No address found. Add one to deliver your order.'
                            : 'Add an address to use for this order.'}
                    </Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Label (e.g. Home, Office)"
                        value={addressForm.label}
                        onChangeText={(t) => setAddressForm((f) => ({ ...f, label: t }))}
                        placeholderTextColor={COLORS.textSecondary}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Address Line 1 *"
                        value={addressForm.addressLine1}
                        onChangeText={(t) => setAddressForm((f) => ({ ...f, addressLine1: t }))}
                        placeholderTextColor={COLORS.textSecondary}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Address Line 2 (optional)"
                        value={addressForm.addressLine2}
                        onChangeText={(t) => setAddressForm((f) => ({ ...f, addressLine2: t }))}
                        placeholderTextColor={COLORS.textSecondary}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="City *"
                        value={addressForm.city}
                        onChangeText={(t) => setAddressForm((f) => ({ ...f, city: t }))}
                        placeholderTextColor={COLORS.textSecondary}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="State *"
                        value={addressForm.state}
                        onChangeText={(t) => setAddressForm((f) => ({ ...f, state: t }))}
                        placeholderTextColor={COLORS.textSecondary}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Pincode *"
                        value={addressForm.pincode}
                        onChangeText={(t) => setAddressForm((f) => ({ ...f, pincode: t }))}
                        keyboardType="number-pad"
                        maxLength={6}
                        placeholderTextColor={COLORS.textSecondary}
                    />
                    <View style={styles.addAddrRow}>
                        {addresses.length > 0 && (
                            <TouchableOpacity
                                style={styles.cancelAddrBtn}
                                onPress={() => {
                                    setShowAddAddress(false);
                                    setAddressForm(initialAddressForm);
                                }}
                            >
                                <Text style={styles.cancelAddrText}>Cancel</Text>
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity
                            style={[styles.saveAddrBtn, addAddressMutation.isPending && styles.btnDisabled]}
                            onPress={handleAddAddress}
                            disabled={addAddressMutation.isPending}
                        >
                            {addAddressMutation.isPending ? (
                                <ActivityIndicator color="#fff" size="small" />
                            ) : (
                                <Text style={styles.saveAddrText}>Save Address</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            ) : (
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Select Address</Text>
                        <TouchableOpacity onPress={() => setShowAddAddress(true)}>
                            <Text style={styles.addNewLink}>+ Add new</Text>
                        </TouchableOpacity>
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.addrScroll}>
                        {addresses.map((item) => (
                            <TouchableOpacity
                                key={item.id}
                                style={[
                                    styles.addrCard,
                                    addrId === item.id && styles.addrCardSelected,
                                ]}
                                onPress={() => setSelectedAddressId(item.id)}
                            >
                                <Text style={styles.addrLabel}>{item.label}</Text>
                                <Text style={styles.addrLine}>{item.addressLine1}</Text>
                                <Text style={styles.addrCity}>
                                    {item.city}, {item.pincode}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            )}

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Order Total</Text>
                <Text style={styles.total}>₹{total.toFixed(2)}</Text>
            </View>

            <TouchableOpacity
                style={[styles.placeBtn, placeOrderMutation.isPending && styles.placeBtnDisabled]}
                onPress={handlePlaceOrder}
                disabled={placeOrderMutation.isPending}
            >
                {placeOrderMutation.isPending ? (
                    <ActivityIndicator color="#fff" size="small" />
                ) : (
                    <Text style={styles.placeBtnText}>Place Order</Text>
                )}
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 40,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    errorText: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 8,
    },
    errorSub: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginBottom: 24,
    },
    backBtn: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 10,
    },
    backBtnText: {
        color: '#fff',
        fontWeight: '600',
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 12,
    },
    sectionSub: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginBottom: 16,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    addNewLink: {
        fontSize: 14,
        color: COLORS.primary,
        fontWeight: '600',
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
    addAddrRow: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 8,
    },
    cancelAddrBtn: {
        flex: 1,
        padding: 14,
        borderRadius: 10,
        backgroundColor: COLORS.border,
        alignItems: 'center',
    },
    cancelAddrText: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
    },
    saveAddrBtn: {
        flex: 1,
        padding: 14,
        borderRadius: 10,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
    },
    saveAddrText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
    },
    btnDisabled: {
        opacity: 0.7,
    },
    addrScroll: {
        marginHorizontal: -20,
    },
    addrCard: {
        width: 200,
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        padding: 16,
        marginRight: 12,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    addrCardSelected: {
        borderColor: COLORS.primary,
    },
    addrLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 4,
    },
    addrLine: {
        fontSize: 13,
        color: COLORS.textSecondary,
        marginBottom: 4,
    },
    addrCity: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },
    total: {
        fontSize: 24,
        fontWeight: '700',
        color: COLORS.primary,
    },
    placeBtn: {
        backgroundColor: COLORS.primary,
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        marginTop: 'auto',
    },
    placeBtnDisabled: {
        opacity: 0.7,
    },
    placeBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
