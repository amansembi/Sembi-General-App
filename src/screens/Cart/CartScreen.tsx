import React from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    Image,
    ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import { cartAPI } from '../../api/client';
import { COLORS, getImageUrl } from '../../constants';
import type { RootStackParamList } from '../../navigation/AppNavigator';
import type { CartItem } from '../../types';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'Main'>;

export default function CartScreen() {
    const navigation = useNavigation<NavProp>();
    const queryClient = useQueryClient();

    const { data: cartData, isLoading } = useQuery({
        queryKey: ['cart'],
        queryFn: async () => {
            const res = await cartAPI.getCart();
            return res.data?.data ?? res.data;
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ itemId, quantity }: { itemId: string; quantity: number }) =>
            cartAPI.updateItem(itemId, quantity),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
        onError: (err: unknown) => {
            const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to update';
            Toast.show({ type: 'error', text1: msg });
        },
    });

    const removeMutation = useMutation({
        mutationFn: (itemId: string) => cartAPI.removeItem(itemId),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
        onError: (err: unknown) => {
            const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to remove';
            Toast.show({ type: 'error', text1: msg });
        },
    });

    const cartItems: CartItem[] = cartData?.cartItems ?? [];
    const total = cartItems.reduce(
        (sum, item) => sum + item.quantity * Number(item.product?.price ?? 0),
        0
    );

    if (isLoading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    if (cartItems.length === 0) {
        return (
            <View style={styles.empty}>
                <Text style={styles.emptyText}>Your cart is empty</Text>
                <Text style={styles.emptySub}>Add items from the Home screen</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={cartItems}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                renderItem={({ item }) => (
                    <View style={styles.item}>
                        <View style={styles.itemImage}>
                            {item.product?.imageUrl ? (
                                <Image
                                    source={{ uri: getImageUrl(item.product.imageUrl) ?? '' }}
                                    style={styles.img}
                                    resizeMode="cover"
                                />
                            ) : (
                                <Text style={styles.placeholderImg}>📦</Text>
                            )}
                        </View>
                        <View style={styles.itemInfo}>
                            <Text style={styles.itemName} numberOfLines={2}>
                                {item.product?.name ?? 'Product'}
                            </Text>
                            <Text style={styles.itemPrice}>
                                ₹{Number(item.product?.price ?? 0).toFixed(2)} × {item.quantity}
                            </Text>
                            <View style={styles.qtyRow}>
                                <TouchableOpacity
                                    style={styles.qtyBtn}
                                    onPress={() =>
                                        updateMutation.mutate({
                                            itemId: item.id,
                                            quantity: Math.max(1, item.quantity - 1),
                                        })
                                    }
                                    disabled={updateMutation.isPending}
                                >
                                    <Text style={styles.qtyBtnText}>−</Text>
                                </TouchableOpacity>
                                <Text style={styles.qtyVal}>{item.quantity}</Text>
                                <TouchableOpacity
                                    style={styles.qtyBtn}
                                    onPress={() =>
                                        updateMutation.mutate({
                                            itemId: item.id,
                                            quantity: item.quantity + 1,
                                        })
                                    }
                                    disabled={updateMutation.isPending}
                                >
                                    <Text style={styles.qtyBtnText}>+</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={styles.removeBtn}
                                    onPress={() => removeMutation.mutate(item.id)}
                                    disabled={removeMutation.isPending}
                                >
                                    <Text style={styles.removeText}>Remove</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                )}
            />
            <View style={styles.footer}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>₹{total.toFixed(2)}</Text>
                <TouchableOpacity
                    style={styles.checkoutBtn}
                    onPress={() => navigation.navigate('Checkout')}
                >
                    <Text style={styles.checkoutText}>Proceed to Checkout</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    empty: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 8,
    },
    emptySub: {
        fontSize: 14,
        color: COLORS.textSecondary,
    },
    list: {
        padding: 16,
        paddingBottom: 120,
    },
    item: {
        flexDirection: 'row',
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    itemImage: {
        width: 80,
        height: 80,
        backgroundColor: COLORS.border,
        borderRadius: 8,
        overflow: 'hidden',
    },
    img: {
        width: '100%',
        height: '100%',
    },
    placeholderImg: {
        fontSize: 32,
        textAlign: 'center',
        lineHeight: 80,
    },
    itemInfo: {
        flex: 1,
        marginLeft: 12,
    },
    itemName: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 4,
    },
    itemPrice: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginBottom: 8,
    },
    qtyRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    qtyBtn: {
        width: 28,
        height: 28,
        borderRadius: 6,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    qtyBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    qtyVal: {
        fontSize: 14,
        fontWeight: '600',
        minWidth: 20,
        textAlign: 'center',
    },
    removeBtn: {
        marginLeft: 8,
        paddingVertical: 4,
        paddingHorizontal: 8,
    },
    removeText: {
        fontSize: 12,
        color: COLORS.error,
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: COLORS.surface,
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    totalLabel: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginBottom: 4,
    },
    totalValue: {
        fontSize: 24,
        fontWeight: '700',
        color: COLORS.primary,
        marginBottom: 16,
    },
    checkoutBtn: {
        backgroundColor: COLORS.primary,
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
    },
    checkoutText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
