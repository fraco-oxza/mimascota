import {Text} from "react-native";
import {Link} from "expo-router";
import React from "react";
import DefaultLayout from "@/components/ui/DefaultLayout";

export default function LoginScreen() {
    return (
        <DefaultLayout>
            <Text>
                Login
            </Text>
            <Link href={'/'}>Ir al inicio</Link>

        </DefaultLayout>
    )
}

