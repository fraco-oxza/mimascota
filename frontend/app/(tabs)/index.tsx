import {Text} from 'react-native';
import React from "react";
import {Link} from "expo-router";
import DefaultLayout from "@/components/ui/DefaultLayout";

export default function HomeScreen() {
    return (
        <DefaultLayout>
            <Text>
                Inicio
            </Text>
            <Link href={'/login'}>Ir a login</Link>
            <Link href={'/pet-register'}>Añadir mascota</Link>
        </DefaultLayout>
    );
}
