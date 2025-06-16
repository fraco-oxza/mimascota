import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Link } from 'expo-router';
import DefaultLayout from '@/components/ui/DefaultLayout';
import IndexHeader from '@/components/index/IndexHeader';
import FeedBlock from '@/components/index/FeedBlock';
import EventsBlock from '@/components/index/EventsBlock';
import QuickActions from '@/components/index/QuickActions';
import RecentActivity from '@/components/index/RecentActivity';

export default function HomeScreen() {
  return (
    <DefaultLayout>
      <IndexHeader />

      <FeedBlock />

      <View style={styles.spacedBlock}>
        <EventsBlock />
      </View>

      <View style={styles.spacedBlock}>
        <QuickActions />
      </View>

      <View style={styles.spacedBlock}>
        <RecentActivity />
      </View>
      {/*
<View style={styles.linkContainer}>
  <Link href={'/login'}>Ir a login</Link>
</View>
*/}

    </DefaultLayout>
  );

}

const styles = StyleSheet.create({
  spacedBlock: {
    marginTop: 16,
  },
  linkContainer: {
    marginTop: 24,
    alignItems: 'center',
  },
});
