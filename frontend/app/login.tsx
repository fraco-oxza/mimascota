import {Text, View, StyleSheet} from "react-native";
import {Link} from "expo-router";
import React from "react";

export default function LoginScreen() {
    return (
        <View style={styles.container}>
            <Text>
                Login
            </Text>
            <Link href={'/'}>Ir al inicio</Link>

        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
    }
    }
)