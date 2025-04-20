import React from "react";
import {Link} from "expo-router";
import DefaultLayout from "@/components/ui/DefaultLayout";
import IndexHeader from "@/components/index/IndexHeader";

export default function HomeScreen() {

    return (
        <DefaultLayout>
            <IndexHeader/>

            <Link href={'/login'}>Ir a login</Link>
        </DefaultLayout>
    );
}