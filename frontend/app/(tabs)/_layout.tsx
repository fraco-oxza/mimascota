import {Tabs} from 'expo-router';
import React from 'react';
import TabBar from "@/components/ui/TabBar";

export default function TabLayout() {
    return (
        <Tabs
            tabBar={(props) => <TabBar {...props}/>}
            screenOptions={{
                headerShown: false,
                tabBarHideOnKeyboard: true,
                tabBarPosition: 'bottom',
            }}
        >
            <Tabs.Screen
                name="index"
            />
            <Tabs.Screen
                name="profile"
            />
        </Tabs>
    );
}
