import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Image, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { API_URL } from '../config';

const CartScreen = () => {
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [totalAmount, setTotalAmount] = useState(0);
    const navigation = useNavigation();

    // Fetch all products and cart data
    const fetchData = async () => {
        setLoading(true);
        try {
            const token = await AsyncStorage.getItem('auth-token');
            if (!token) {
                Alert.alert('Error', 'Please login to view cart');
                navigation.navigate('Login');
                return;
            }

            // 1. Fetch all products to get details
            const productsResponse = await fetch(`${API_URL}/getallproducts`);
            const products = await productsResponse.json();

            // 2. Fetch cart data
            const cartResponse = await fetch(`${API_URL}/getcart`, {
                method: 'POST',
                headers: {
                    'auth-token': token,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({}), // Some backends might expect a body
            });
            const cartData = await cartResponse.json();

            // 3. Merge data
            const items = [];
            let total = 0;

            // cartData is likely an object { itemId: quantity }
            for (const productId in cartData) {
                if (cartData[productId] > 0) {
                    const product = products.find(p => p.id === Number(productId) || p.id === productId);
                    if (product) {
                        items.push({ ...product, quantity: cartData[productId] });
                        total += product.new_price * cartData[productId];
                    }
                }
            }

            setCartItems(items);
            setTotalAmount(total);

        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to load cart');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const removeFromCart = async (itemId) => {
        try {
            const token = await AsyncStorage.getItem('auth-token');
            await fetch(`${API_URL}/removefromcart`, {
                method: 'POST',
                headers: {
                    'auth-token': token,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ itemId }),
            });
            // Refresh data
            fetchData();
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to remove item');
        }
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#e91e63" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {cartItems.length === 0 ? (
                <View style={styles.center}>
                    <Text>Your cart is empty</Text>
                </View>
            ) : (
                <>
                    <FlatList
                        data={cartItems}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={({ item }) => (
                            <View style={styles.itemContainer}>
                                <Image
                                    source={{ uri: item.image.replace('http://localhost:4000', API_URL) }}
                                    style={styles.image}
                                />
                                <View style={styles.info}>
                                    <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                                    <Text style={styles.price}>{item.new_price.toLocaleString()}đ</Text>
                                    <Text style={styles.quantity}>Quantity: {item.quantity}</Text>
                                </View>
                                <TouchableOpacity
                                    style={styles.removeButton}
                                    onPress={() => removeFromCart(item.id)}
                                >
                                    <Text style={styles.removeText}>Remove</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    />
                    <View style={styles.footer}>
                        <Text style={styles.totalText}>Total: {totalAmount.toLocaleString()}đ</Text>
                        <TouchableOpacity style={styles.checkoutButton}>
                            <Text style={styles.checkoutText}>Checkout</Text>
                        </TouchableOpacity>
                    </View>
                </>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    itemContainer: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        padding: 10,
        marginVertical: 5,
        marginHorizontal: 10,
        borderRadius: 8,
        alignItems: 'center',
    },
    image: {
        width: 80,
        height: 80,
        borderRadius: 4,
        resizeMode: 'cover',
    },
    info: {
        flex: 1,
        marginLeft: 10,
    },
    name: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    price: {
        color: '#e91e63',
        fontWeight: 'bold',
        marginTop: 4,
    },
    quantity: {
        color: '#666',
        marginTop: 4,
    },
    removeButton: {
        padding: 8,
    },
    removeText: {
        color: 'red',
        fontSize: 12,
    },
    footer: {
        padding: 20,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#ddd',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    totalText: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    checkoutButton: {
        backgroundColor: '#e91e63',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
    },
    checkoutText: {
        color: '#fff',
        fontWeight: 'bold',
    },
});

export default CartScreen;
