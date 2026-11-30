import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RecordFlowContainer } from '@/components/record/record-flow-container';

export default function RecordStandaloneScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#090D0A' }} edges={['top']}>
      <RecordFlowContainer />
    </SafeAreaView>
  );
}
