import React from 'react';
import { StyleSheet, View } from 'react-native';
import DefaultLayout from '@/components/ui/DefaultLayout';
import IndexHeader from '@/components/index/IndexHeader';
import FeedBlock from '@/components/index/FeedBlock';
import EventsBlock from '@/components/index/EventsBlock';
import QuickActions from '@/components/index/QuickActions';
import RecentActivity from '@/components/index/RecentActivity';
import { ScrollView } from 'react-native';

export default function HomeScreen() {
  return (
    <DefaultLayout>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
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
      </ScrollView>
    </DefaultLayout>
  );
}

const styles = StyleSheet.create({
  spacedBlock: {
    marginTop: 24,
  },
  linkContainer: {
    marginTop: 24,
    alignItems: 'center',
  },
});
