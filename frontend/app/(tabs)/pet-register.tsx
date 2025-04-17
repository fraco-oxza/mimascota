import {StyleSheet, Text, View} from 'react-native';
import React from "react";

export default function HomeScreen() {
    return (
        <View style={styles.container}>
            <Text>
                Registra tu mascota
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
        container: {
            padding: 20,
        }
    }
)