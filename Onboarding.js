import React, { useState, useRef } from "react";
import { View, Text, StyleSheet, FlatList, Animated, TouchableOpacity } from "react-native";

import OnboardingItem from "./OnboardingItem";
import slides from './slides'
import Paginator from "./Paginator";
import { LinearGradient } from "expo-linear-gradient";

import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Onboarding({ onFinish }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const scrollX = useRef(new Animated.Value(0)).current;
    const slidesRef = useRef(null);

    const viewableItemsChanged = useRef(({ viewableItems }) => {
        setCurrentIndex(viewableItems[0].index);
    }).current;

    const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

    // Move to next slide
    const handleNext = async () => {
        if (currentIndex < slides.length - 1) {
            slidesRef.current.scrollToIndex({ index: currentIndex + 1 });
        }
        else {
            try {
                await AsyncStorage.setItem('@viewedOnboarding', 'true');
                if (onFinish) onFinish(); // Call the callback to show sign-in
            }
            catch (err) {
                console.log('Error @setItem', err)
            }
        }
    };

    // Skip to last slide
    const handleSkip = () => {
        slidesRef.current.scrollToIndex({ index: slides.length - 1 });
    };


    return (
        <View style={styles.container}>
            <View style={{ flex: 3 }}>

                <FlatList
                    data={slides}
                    renderItem={({ item }) => <OnboardingItem item={item} />}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    pagingEnabled
                    bounces={false}
                    keyExtractor={(item) => item.id}
                    onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
                        useNativeDriver: false,
                    })}
                    scrollEventThrottle={32}
                    onViewableItemsChanged={viewableItemsChanged}
                    viewabilityConfig={viewConfig}
                    ref={slidesRef}
                />

            </View>
            <Paginator data={slides} scrollX={scrollX} />
            <View style={styles.buttonRow}>
             <TouchableOpacity style={styles.test} onPress={handleNext}>
                    <LinearGradient
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.button} colors={["#a37866", '#7A5547']}>
                        <Text style={styles.buttonText}>Skip</Text>
                    </LinearGradient>

                </TouchableOpacity>

                <TouchableOpacity style={styles.test} onPress={handleNext}>
                    <LinearGradient
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.button} colors={["#a37866", '#7A5547']}>
                        <Text style={styles.buttonText}>Next</Text>
                    </LinearGradient>

                </TouchableOpacity>


            </View>
        </View >
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: 'center',
        backgroundColor: '#FFF9F5',

    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '80%',
        marginBottom: 40,
        marginTop: 10,
    },
    button: {
        backgroundColor: '#7A5547',
        paddingVertical: 12,
        paddingHorizontal: 32,
        borderRadius: 20,

        elevation: 1,
    },
    test: {
        shadowColor: "#000000ff",
        shadowOpacity: .4,
        shadowOffset: {
            width: 1,
            height: 3,

        },
    },
    buttonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
})