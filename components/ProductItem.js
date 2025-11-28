import React from 'react';
import { View, Text, Image, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { API_URL } from '../config';

const { width } = Dimensions.get('window');
const cardWidth = (width / 2) - 15;

const ProductItem = ({ item }) => {
    const navigation = useNavigation();

    // Calculate discount percentage
    const discount = item.old_price > item.new_price
        ? Math.round(((item.old_price - item.new_price) / item.old_price) * 100)
        : 0;

    return (
        <TouchableOpacity
            style={styles.container}
            onPress={() => navigation.navigate('ProductDetail', { product: item })}
        >
            <View style={styles.imageContainer}>
                {item.image ? (
                    <Image
                        source={{
                            uri: item.image.replace('http://localhost:4000', API_URL)
                        }}
                        style={styles.image}
                    />
                ) : (
                    <View style={[styles.image, styles.placeholder]} />
                )}
                {discount > 0 && (
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>-{discount}%</Text>
                    </View>
                )}
            </View>

            <View style={styles.info}>
                <Text style={styles.name} numberOfLines={2}>
                    {item.name}
                </Text>

                <View style={styles.priceContainer}>
                    <Text style={styles.newPrice}>
                        {item.new_price.toLocaleString()}đ
                    </Text>
                    {item.old_price > item.new_price && (
                        <Text style={styles.oldPrice}>
                            {item.old_price.toLocaleString()}đ
                        </Text>
                    )}
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        width: cardWidth,
        margin: 5,
        backgroundColor: '#fff',
        borderRadius: 12,
        overflow: 'hidden',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        marginBottom: 10,
    },
    imageContainer: {
        position: 'relative',
    },
    image: {
        width: '100%',
        height: 180,
        resizeMode: 'cover',
    },
    placeholder: {
        backgroundColor: '#f0f0f0',
    },
    badge: {
        position: 'absolute',
        top: 8,
        left: 8,
        backgroundColor: '#ff4d4f',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    badgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
    },
    info: {
        padding: 10,
    },
    name: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1f1f1f',
        marginBottom: 6,
        height: 40, // Fixed height for 2 lines
    },
    priceContainer: {
        flexDirection: 'row',
        alignItems: 'baseline',
        flexWrap: 'wrap',
    },
    newPrice: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#ff4d4f',
        marginRight: 6,
    },
    oldPrice: {
        fontSize: 12,
        color: '#8c8c8c',
        textDecorationLine: 'line-through',
    },
});

export default ProductItem;
