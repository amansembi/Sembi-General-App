import React from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { orderAPI } from '../../api/client';
import { COLORS } from '../../constants';
import type { RootStackParamList } from '../../navigation/AppNavigator';
import type { Order } from '../../types';

type RouteProps = RouteProp<RootStackParamList, 'OrderDetail'>;

const statusLabels: Record<string, string> = {
    PENDING: 'Pending',
    CONFIRMED: 'Confirmed',
    PACKED: 'Packed',
    OUT_FOR_DELIVERY: 'Out for Delivery',
    DELIVERED: 'Delivered',
    CANCELLED: 'Cancelled',
};

export default function OrderDetailScreen() {
    const { params } = useRoute<RouteProps>();

    const { data: order, isLoading } = useQuery({
        queryKey: ['order', params.orderId],
        queryFn: async () => {
            const res = await orderAPI.getOrderById(params.orderId);
            return res.data?.data ?? res.data;
        },
    });

    if (isLoading || !order) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    const o = order as Order;

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Order #{o.id.substring(0, 8)}</Text>
                <Text
                    style={[
                        styles.status,
                        o.status === 'DELIVERED' && styles.statusDelivered,
                        o.status === 'CANCELLED' && styles.statusCancelled,
                    ]}
                >
                    {statusLabels[o.status] ?? o.status}
                </Text>
                <Text style={styles.date}>
                    Placed on {new Date(o.placedAt).toLocaleString()}
                </Text>
            </View>

            {o.address && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Delivery Address</Text>
                    <Text style={styles.addrLine}>{o.address.addressLine1}</Text>
                    {o.address.addressLine2 ? (
                        <Text style={styles.addrLine}>{o.address.addressLine2}</Text>
                    ) : null}
                    <Text style={styles.addrCity}>
                        {o.address.city}, {o.address.pincode}
                    </Text>
                </View>
            )}

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Items</Text>
                {o.orderItems?.map((item) => (
                    <View key={item.id} style={styles.itemRow}>
                        <Text style={styles.itemName}>{item.product?.name ?? 'Product'}</Text>
                        <Text style={styles.itemQty}>
                            {item.quantity} × ₹{Number(item.unitPrice).toFixed(2)}
                        </Text>
                    </View>
                ))}
            </View>

            <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>₹{Number(o.totalAmount).toFixed(2)}</Text>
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
        padding: 20,
        paddingBottom: 40,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 8,
    },
    status: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.primary,
        marginBottom: 4,
    },
    statusDelivered: {
        color: COLORS.success,
    },
    statusCancelled: {
        color: COLORS.error,
    },
    date: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },
    addrLine: {
        fontSize: 14,
        color: COLORS.text,
        marginBottom: 2,
    },
    addrCity: {
        fontSize: 14,
        color: COLORS.textSecondary,
    },
    itemRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    itemName: {
        fontSize: 14,
        color: COLORS.text,
    },
    itemQty: {
        fontSize: 14,
        color: COLORS.textSecondary,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 16,
        paddingTop: 16,
        borderTopWidth: 2,
        borderTopColor: COLORS.border,
    },
    totalLabel: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.text,
    },
    totalValue: {
        fontSize: 22,
        fontWeight: '700',
        color: COLORS.primary,
    },
});
