import React, { useState } from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    ScrollView,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import { productAPI, cartAPI } from '../../api/client';
import { COLORS, getImageUrl } from '../../constants';
import type { RootStackParamList } from '../../navigation/AppNavigator';
import type { Product } from '../../types';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'ProductDetail'>;
type RouteProps = RouteProp<RootStackParamList, 'ProductDetail'>;

export default function ProductDetailScreen() {
    const { params } = useRoute<RouteProps>();
    const navigation = useNavigation<NavProp>();
    const queryClient = useQueryClient();
    const [quantity, setQuantity] = useState(1);

    const { data: product, isLoading } = useQuery({
        queryKey: ['product', params.productId],
        queryFn: async () => {
            const res = await productAPI.getById(params.productId);
            return res.data?.data ?? res.data;
        },
    });

    const addToCartMutation = useMutation({
        mutationFn: () => cartAPI.addItem(params.productId, quantity),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cart'] });
            Toast.show({ type: 'success', text1: 'Added to cart' });
            navigation.goBack();
        },
        onError: (err: unknown) => {
            const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to add to cart';
            Toast.show({ type: 'error', text1: msg });
        },
    });

    if (isLoading || !product) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    const p = product as Product;
    const stock = p.inventory?.quantity ?? 0;
    const canAdd = stock >= quantity && quantity > 0;

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.imageWrap}>
                {p.imageUrl ? (
                    <Image source={{ uri: getImageUrl(p.imageUrl) ?? '' }} style={styles.image} resizeMode="cover" />
                ) : (
                    <View style={styles.placeholder}>
                        <Text style={styles.placeholderText}>📦</Text>
                    </View>
                )}
            </View>
            <View style={styles.details}>
                <Text style={styles.name}>{p.name}</Text>
                {p.description ? (
                    <Text style={styles.desc}>{p.description}</Text>
                ) : null}
                <Text style={styles.price}>₹{Number(p.price).toFixed(2)}</Text>
                <Text style={styles.stock}>In stock: {stock}</Text>

                <View style={styles.qtyRow}>
                    <Text style={styles.qtyLabel}>Quantity:</Text>
                    <View style={styles.qtyControls}>
                        <TouchableOpacity
                            style={styles.qtyBtn}
                            onPress={() => setQuantity((q) => Math.max(1, q - 1))}
                        >
                            <Text style={styles.qtyBtnText}>−</Text>
                        </TouchableOpacity>
                        <Text style={styles.qtyValue}>{quantity}</Text>
                        <TouchableOpacity
                            style={styles.qtyBtn}
                            onPress={() => setQuantity((q) => Math.min(stock, q + 1))}
                        >
                            <Text style={styles.qtyBtnText}>+</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <TouchableOpacity
                    style={[styles.addBtn, (!canAdd || addToCartMutation.isPending) && styles.addBtnDisabled]}
                    onPress={() => addToCartMutation.mutate()}
                    disabled={!canAdd || addToCartMutation.isPending}
                >
                    {addToCartMutation.isPending ? (
                        <ActivityIndicator color="#fff" size="small" />
                    ) : (
                        <Text style={styles.addBtnText}>Add to Cart</Text>
                    )}
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        paddingBottom: 32,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    imageWrap: {
        width: '100%',
        aspectRatio: 1,
        backgroundColor: COLORS.border,
    },
    image: {
        width: '100%',
        height: '100%',
    },
    placeholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderText: {
        fontSize: 80,
    },
    details: {
        padding: 20,
    },
    name: {
        fontSize: 22,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 8,
    },
    desc: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginBottom: 12,
    },
    price: {
        fontSize: 24,
        fontWeight: '700',
        color: COLORS.primary,
        marginBottom: 8,
    },
    stock: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginBottom: 20,
    },
    qtyRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    qtyLabel: {
        fontSize: 16,
        marginRight: 16,
    },
    qtyControls: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    qtyBtn: {
        width: 36,
        height: 36,
        borderRadius: 8,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    qtyBtnText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '600',
    },
    qtyValue: {
        fontSize: 18,
        fontWeight: '600',
        minWidth: 24,
        textAlign: 'center',
    },
    addBtn: {
        backgroundColor: COLORS.primary,
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
    },
    addBtnDisabled: {
        opacity: 0.6,
    },
    addBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
