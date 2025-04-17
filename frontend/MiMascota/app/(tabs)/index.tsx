import {StyleSheet, Text, View} from 'react-native';
import React from "react";
import {Link} from "expo-router";

export default function HomeScreen() {
    return (
        <View style={styles.container}>
            <Text>
                Inicio
            </Text>
            <Link href={'/login'}>Ir a login</Link>
            <Link href={'/pet-register'}>Añadir mascota</Link>
        </View>
    );
}

const styles = StyleSheet.create({
        container: {
            padding: 20,
        }
    }
)