'use client';

import { useEffect } from 'react';
import SetupForm from '@/components/SetupForm';
import MeetingView from '@/components/MeetingView';
import useMeetingStore from '@/store/meetingStore';

export default function Home() {
  const meeting = useMeetingStore((state) => state.meeting);
  
  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      const { pauseTimer } = useMeetingStore.getState();
      pauseTimer();
    };
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      {!meeting || meeting.status === 'setup' ? (
        <SetupForm />
      ) : (
        <MeetingView />
      )}
    </main>
  );
}