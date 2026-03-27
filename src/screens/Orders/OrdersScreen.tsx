import React from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import { orderAPI } from '../../api/client';
import { COLORS } from '../../constants';
import type { RootStackParamList } from '../../navigation/AppNavigator';
import type { Order } from '../../types';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'Main'>;

const statusLabels: Record<string, string> = {
    PENDING: 'Pending',
    CONFIRMED: 'Confirmed',
    PACKED: 'Packed',
    OUT_FOR_DELIVERY: 'Out for Delivery',
    DELIVERED: 'Delivered',
    CANCELLED: 'Cancelled',
};

export default function OrdersScreen() {
    const navigation = useNavigation<NavProp>();

    const { data: ordersData, isLoading } = useQuery({
        queryKey: ['orders'],
        queryFn: async () => {
            const res = await orderAPI.getMyOrders();
            return res.data?.data ?? res.data ?? [];
        },
    });

    const orders: Order[] = Array.isArray(ordersData) ? ordersData : [];

    if (isLoading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    if (orders.length === 0) {
        return (
            <View style={styles.empty}>
                <Text style={styles.emptyText}>No orders yet</Text>
                <Text style={styles.emptySub}>Your orders will appear here</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={orders}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.orderCard}
                        onPress={() =>
                            (navigation as any).navigate('OrderDetail', { orderId: item.id })
                        }
                    >
                        <View style={styles.orderHeader}>
                            <Text style={styles.orderId}>#{item.id.substring(0, 8)}</Text>
                            <Text
                                style={[
                                    styles.status,
                                    item.status === 'DELIVERED' && styles.statusDelivered,
                                    item.status === 'CANCELLED' && styles.statusCancelled,
                                ]}
                            >
                                {statusLabels[item.status] ?? item.status}
                            </Text>
                        </View>
                        <Text style={styles.orderTotal}>
                            ₹{Number(item.totalAmount).toFixed(2)}
                        </Text>
                        <Text style={styles.orderDate}>
                            {new Date(item.placedAt).toLocaleDateString()}
                        </Text>
                    </TouchableOpacity>
                )}
            />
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
    },
    orderCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    orderId: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
    },
    status: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.primary,
        paddingHorizontal: 8,
        paddingVertical: 4,
        backgroundColor: `${COLORS.primary}20`,
        borderRadius: 6,
    },
    statusDelivered: {
        color: COLORS.success,
        backgroundColor: `${COLORS.success}20`,
    },
    statusCancelled: {
        color: COLORS.error,
        backgroundColor: `${COLORS.error}20`,
    },
    orderTotal: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.primary,
        marginBottom: 4,
    },
    orderDate: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },
});
