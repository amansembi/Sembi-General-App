import React, { useState } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    Image,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import { categoryAPI, productAPI } from '../../api/client';
import { COLORS, getImageUrl } from '../../constants';
import type { RootStackParamList } from '../../navigation/AppNavigator';
import type { Category, Product } from '../../types';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'Main'>;

export default function HomeScreen() {
    const navigation = useNavigation<NavProp>();
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

    const { data: categoriesData, isLoading: catLoading, refetch: refetchCat } = useQuery({
        queryKey: ['categories'],
        queryFn: async () => {
            const res = await categoryAPI.getAll();
            return res.data?.data ?? res.data ?? [];
        },
    });

    const categories: Category[] = Array.isArray(categoriesData) ? categoriesData : [];

    const { data: productsData, isLoading: prodLoading, refetch: refetchProd } = useQuery({
        queryKey: ['products', selectedCategory],
        queryFn: async () => {
            const res = await productAPI.getAll(
                selectedCategory ? { categoryId: selectedCategory } : undefined
            );
            const d = res.data?.data ?? res.data;
            return Array.isArray(d) ? d : (d?.products ?? []) as Product[];
        },
    });

    const products: Product[] = Array.isArray(productsData) ? productsData : (productsData?.products ?? []) as Product[];

    const onRefresh = () => {
        refetchCat();
        refetchProd();
    };

    const loading = catLoading || prodLoading;

    return (
        <View style={styles.container}>
            <View style={styles.sidebar}>
                <TouchableOpacity
                    style={[styles.catItem, !selectedCategory && styles.catItemActive]}
                    onPress={() => setSelectedCategory(null)}
                >
                    <Text style={[styles.catText, !selectedCategory && styles.catTextActive]}>
                        All
                    </Text>
                </TouchableOpacity>
                {categories.map((cat) => (
                    <TouchableOpacity
                        key={cat.id}
                        style={[
                            styles.catItem,
                            selectedCategory === cat.id && styles.catItemActive,
                        ]}
                        onPress={() => setSelectedCategory(cat.id)}
                    >
                        <Text
                            style={[
                                styles.catText,
                                selectedCategory === cat.id && styles.catTextActive,
                            ]}
                            numberOfLines={2}
                        >
                            {cat.name}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            <View style={styles.productArea}>
                {loading ? (
                    <View style={styles.center}>
                        <ActivityIndicator size="large" color={COLORS.primary} />
                    </View>
                ) : (
                    <FlatList
                        data={products}
                        keyExtractor={(item) => item.id}
                        numColumns={2}
                        columnWrapperStyle={styles.row}
                        contentContainerStyle={styles.listContent}
                        refreshControl={
                            <RefreshControl
                                refreshing={false}
                                onRefresh={onRefresh}
                            />
                        }
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={styles.productCard}
                                onPress={() =>
                                    navigation.navigate('ProductDetail', {
                                        productId: item.id,
                                    })
                                }
                            >
                                <View style={styles.productImage}>
                                    {item.imageUrl ? (
                                        <Image
                                            source={{ uri: getImageUrl(item.imageUrl) ?? '' }}
                                            style={styles.img}
                                            resizeMode="cover"
                                        />
                                    ) : (
                                        <Text style={styles.placeholderImg}>📦</Text>
                                    )}
                                </View>
                                <Text style={styles.productName} numberOfLines={2}>
                                    {item.name}
                                </Text>
                                <Text style={styles.productPrice}>
                                    ₹{Number(item.price).toFixed(2)}
                                </Text>
                            </TouchableOpacity>
                        )}
                    />
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'row',
        backgroundColor: COLORS.background,
    },
    sidebar: {
        width: 100,
        backgroundColor: COLORS.surface,
        borderRightWidth: 1,
        borderRightColor: COLORS.border,
        paddingVertical: 12,
    },
    catItem: {
        padding: 12,
        marginHorizontal: 8,
        marginVertical: 4,
        borderRadius: 8,
    },
    catItemActive: {
        backgroundColor: `${COLORS.primary}20`,
    },
    catText: {
        fontSize: 12,
        color: COLORS.textSecondary,
        textAlign: 'center',
    },
    catTextActive: {
        color: COLORS.primary,
        fontWeight: '600',
    },
    productArea: {
        flex: 1,
        padding: 12,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        paddingBottom: 24,
    },
    row: {
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    productCard: {
        width: '48%',
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        padding: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    productImage: {
        width: '100%',
        aspectRatio: 1,
        backgroundColor: COLORS.border,
        borderRadius: 8,
        overflow: 'hidden',
        marginBottom: 8,
    },
    img: {
        width: '100%',
        height: '100%',
    },
    placeholderImg: {
        fontSize: 40,
        textAlign: 'center',
        lineHeight: 80,
    },
    productName: {
        fontSize: 14,
        fontWeight: '500',
        color: COLORS.text,
        marginBottom: 4,
    },
    productPrice: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.primary,
    },
});
