import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    InteractionManager,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../store';
import { COLORS } from '../../constants';
import type { RootStackParamList } from '../../navigation/AppNavigator';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'Main'>;

export default function ProfileScreen() {
    const navigation = useNavigation<NavProp>();
    const queryClient = useQueryClient();
    const user = useAuthStore((s) => s.user);
    const logout = useAuthStore((s) => s.logout);

    const handleLogout = () => {
        queryClient.clear();
        // Run after touch/gesture handling completes (fixes mobile redirect)
        InteractionManager.runAfterInteractions(() => {
            logout();
        });
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.card}>
                <Text style={styles.title}>Profile</Text>
                <View style={styles.row}>
                    <Text style={styles.label}>Name</Text>
                    <Text style={styles.value}>{user?.name ?? '—'}</Text>
                </View>
                <View style={styles.row}>
                    <Text style={styles.label}>Email</Text>
                    <Text style={styles.value}>{user?.email ?? '—'}</Text>
                </View>
                <View style={styles.row}>
                    <Text style={styles.label}>Mobile</Text>
                    <Text style={styles.value}>{user?.mobile ?? '—'}</Text>
                </View>
            </View>

            <TouchableOpacity
                style={styles.addrBtn}
                onPress={() => navigation.getParent()?.navigate('Addresses' as never)}
            >
                <Text style={styles.addrBtnText}>My Addresses</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>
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
    },
    card: {
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        padding: 20,
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 20,
    },
    row: {
        marginBottom: 16,
    },
    label: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginBottom: 4,
    },
    value: {
        fontSize: 16,
        fontWeight: '500',
        color: COLORS.text,
    },
    addrBtn: {
        backgroundColor: COLORS.primaryLight,
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        marginBottom: 16,
    },
    addrBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    logoutBtn: {
        backgroundColor: COLORS.error,
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
    },
    logoutText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
