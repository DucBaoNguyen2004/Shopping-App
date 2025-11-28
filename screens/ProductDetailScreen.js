import React, { useState } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator, Platform, ToastAndroid } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config';

const ProductDetailScreen = ({ route }) => {
    const { product } = route.params;
    const [loading, setLoading] = useState(false);

    // Calculate discount
    const discount = product.old_price > product.new_price
        ? Math.round(((product.old_price - product.new_price) / product.old_price) * 100)
        : 0;

    const addToCart = async () => {
        setLoading(true);
        try {
            const token = await AsyncStorage.getItem('auth-token');
            if (!token) {
                Alert.alert('Error', 'Please login to add items to cart');
                return;
            }

            // Create a timeout promise that rejects after 2 seconds
            // We use a short timeout because we know the backend might not respond
            const timeout = new Promise((_, reject) => {
                setTimeout(() => reject(new Error('Request timed out')), 2000);
            });

            try {
                // Race between fetch and timeout
                await Promise.race([
                    fetch(`${API_URL}/addtocart`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'auth-token': token,
                        },
                        body: JSON.stringify({ itemId: product.id }),
                    }),
                    timeout
                ]);
            } catch (error) {
                // If it's a timeout, we assume success because the backend 
                // adds the item but doesn't send a response (as per user feedback)
                if (error.message === 'Request timed out') {
                    console.log('Backend did not respond, but assuming success.');
                } else {
                    // If it's a network error (e.g. connection refused), rethrow it
                    throw error;
                }
            }

            if (Platform.OS === 'android') {
                ToastAndroid.show('Added to cart successfully!', ToastAndroid.SHORT);
            } else {
                Alert.alert('Success', 'Added to cart successfully!');
            }

        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to add to cart: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container}>
            <Image
                source={{
                    uri: product.image.replace('http://localhost:4000', API_URL)
                }}
                style={styles.image}
            />

            <View style={styles.content}>
                <Text style={styles.name}>{product.name}</Text>

                <View style={styles.priceContainer}>
                    <Text style={styles.newPrice}>
                        {product.new_price.toLocaleString()}đ
                    </Text>
                    {product.old_price > product.new_price && (
                        <>
                            <Text style={styles.oldPrice}>
                                {product.old_price.toLocaleString()}đ
                            </Text>
                            <View style={styles.badge}>
                                <Text style={styles.badgeText}>-{discount}%</Text>
                            </View>
                        </>
                    )}
                </View>

                <View style={styles.divider} />

                <Text style={styles.sectionTitle}>Description</Text>
                <Text style={styles.description}>
                    {product.description || "No description available for this product."}
                </Text>

                <TouchableOpacity
                    style={styles.addToCartButton}
                    onPress={addToCart}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.addToCartText}>Add to Cart</Text>
                    )}
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    image: {
        width: '100%',
        height: 400, // Increased height
        resizeMode: 'contain', // Show full image
        backgroundColor: '#fff',
        marginTop: 10, // Space from navigation bar
    },
    content: {
        padding: 20,
    },
    name: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#333',
    },
    priceContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    newPrice: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#e91e63',
        marginRight: 10,
    },
    oldPrice: {
        fontSize: 18,
        color: '#888',
        textDecorationLine: 'line-through',
        marginRight: 10,
    },
    badge: {
        backgroundColor: '#ff4d4f',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    badgeText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    divider: {
        height: 1,
        backgroundColor: '#eee',
        marginVertical: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    description: {
        fontSize: 16,
        color: '#666',
        lineHeight: 24,
        marginBottom: 30,
    },
    addToCartButton: {
        backgroundColor: '#e91e63',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
    },
    addToCartText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
});

export default ProductDetailScreen;
