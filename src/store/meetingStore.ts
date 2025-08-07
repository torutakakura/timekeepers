import { create } from 'zustand';
import { Meeting, Participant, Topic, Settings, VoiceGender } from '@/types/meeting';
import { ttsService } from '@/services/tts';
import { AnnouncementService } from '@/services/announcements';

interface MeetingStore {
  meeting: Meeting | null;
  settings: Settings;
  timerInterval: NodeJS.Timeout | null;
  currentTopicElapsedTime: number; // in seconds

  // Setup actions
  setParticipants: (participants: Participant[]) => void;
  setTopics: (topics: Topic[]) => void;
  setMeetingTitle: (title: string) => void;
  
  // Meeting control actions
  startMeeting: () => void;
  nextTopic: () => void;
  previousTopic: () => void;
  completeMeeting: () => void;
  
  // Timer actions
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  
  // Settings actions
  setVoiceGender: (gender: VoiceGender) => void;
  setWarningTime: (minutes: number) => void;

  // Reset
  resetMeeting: () => void;
}

const useMeetingStore = create<MeetingStore>((set, get) => ({
  meeting: null,
  settings: {
    voiceGender: 'female',
    warningBeforeEnd: 1,
  },
  timerInterval: null,
  currentTopicElapsedTime: 0,

  setParticipants: (participants) => {
    set((state) => ({
      meeting: state.meeting
        ? { ...state.meeting, participants }
        : {
            id: Date.now().toString(),
            title: '定例会議',
            participants,
            topics: [],
            currentTopicIndex: 0,
            status: 'setup',
          },
    }));
  },

  setTopics: (topics) => {
    set((state) => ({
      meeting: state.meeting
        ? { ...state.meeting, topics }
        : {
            id: Date.now().toString(),
            title: '定例会議',
            participants: [],
            topics,
            currentTopicIndex: 0,
            status: 'setup',
          },
    }));
  },

  setMeetingTitle: (title) => {
    set((state) => ({
      meeting: state.meeting
        ? { ...state.meeting, title }
        : {
            id: Date.now().toString(),
            title,
            participants: [],
            topics: [],
            currentTopicIndex: 0,
            status: 'setup',
          },
    }));
  },

  startMeeting: async () => {
    const state = get();
    set((state) => ({
      meeting: state.meeting
        ? {
            ...state.meeting,
            status: 'in-progress',
            startTime: new Date(),
            currentTopicIndex: 0,
          }
        : null,
      currentTopicElapsedTime: 0,
    }));
    
    // 会議開始アナウンス
    const meeting = get().meeting;
    if (meeting) {
      const announcement = AnnouncementService.getMeetingStartAnnouncement(meeting);
      await ttsService.speak(announcement, state.settings.voiceGender);
      
      // 最初の議題のアナウンス
      if (meeting.topics.length > 0) {
        const firstTopicAnnouncement = AnnouncementService.getTopicStartAnnouncement(
          meeting.topics[0], 
          1, 
          meeting.topics.length
        );
        await ttsService.speak(firstTopicAnnouncement, state.settings.voiceGender);
      }
    }
    
    get().startTimer();
  },

  nextTopic: async () => {
    const state = get();
    const { meeting } = state;
    if (!meeting) return;

    const currentTopic = meeting.topics[meeting.currentTopicIndex];
    const actualMinutes = Math.floor(state.currentTopicElapsedTime / 60);
    const isLastTopic = meeting.currentTopicIndex === meeting.topics.length - 1;
    
    // 現在の議題の終了アナウンス
    if (currentTopic) {
      currentTopic.endTime = new Date();
      currentTopic.actualDuration = state.currentTopicElapsedTime;
      
      const endAnnouncement = AnnouncementService.getTopicEndAnnouncement(
        currentTopic,
        actualMinutes,
        isLastTopic
      );
      await ttsService.speak(endAnnouncement, state.settings.voiceGender);
      
      // 励ましの一言を追加（ランダムで）
      if (Math.random() > 0.5) {
        const encouragement = AnnouncementService.getEncouragementMessage();
        await ttsService.speak(encouragement, state.settings.voiceGender);
      }
    }

    if (!isLastTopic) {
      set((state) => ({
        meeting: state.meeting
          ? {
              ...state.meeting,
              currentTopicIndex: state.meeting.currentTopicIndex + 1,
              topics: state.meeting.topics.map((topic, index) =>
                index === state.meeting!.currentTopicIndex
                  ? { ...topic, endTime: new Date(), actualDuration: state.currentTopicElapsedTime }
                  : index === state.meeting!.currentTopicIndex + 1
                  ? { ...topic, startTime: new Date() }
                  : topic
              ),
            }
          : null,
        currentTopicElapsedTime: 0,
      }));
      
      // 次の議題のアナウンス
      const nextMeeting = get().meeting;
      if (nextMeeting) {
        const nextTopic = nextMeeting.topics[nextMeeting.currentTopicIndex];
        const topicAnnouncement = AnnouncementService.getTopicStartAnnouncement(
          nextTopic,
          nextMeeting.currentTopicIndex + 1,
          nextMeeting.topics.length
        );
        await ttsService.speak(topicAnnouncement, state.settings.voiceGender);
      }
    } else {
      get().completeMeeting();
    }
  },

  previousTopic: () => {
    set((state) => ({
      meeting: state.meeting
        ? {
            ...state.meeting,
            currentTopicIndex: Math.max(0, state.meeting.currentTopicIndex - 1),
          }
        : null,
      currentTopicElapsedTime: 0,
    }));
  },

  completeMeeting: async () => {
    const state = get();
    get().pauseTimer();
    set((state) => ({
      meeting: state.meeting
        ? {
            ...state.meeting,
            status: 'completed',
            endTime: new Date(),
            topics: state.meeting.topics.map((topic, index) =>
              index === state.meeting!.currentTopicIndex
                ? { ...topic, endTime: new Date(), actualDuration: state.currentTopicElapsedTime }
                : topic
            ),
          }
        : null,
    }));
    
    // 会議完了アナウンス
    const completedMeeting = get().meeting;
    if (completedMeeting) {
      const completeAnnouncement = AnnouncementService.getMeetingCompleteAnnouncement(completedMeeting);
      await ttsService.speak(completeAnnouncement, state.settings.voiceGender);
    }
  },

  startTimer: () => {
    const { timerInterval } = get();
    if (timerInterval) clearInterval(timerInterval);

    const interval = setInterval(async () => {
      const state = get();
      const newElapsedTime = state.currentTopicElapsedTime + 1;
      
      set({ currentTopicElapsedTime: newElapsedTime });
      
      // 時間警告チェック
      if (state.meeting && state.meeting.status === 'in-progress') {
        const currentTopic = state.meeting.topics[state.meeting.currentTopicIndex];
        if (currentTopic) {
          const timeLimitSeconds = currentTopic.timeLimit * 60;
          const remainingSeconds = timeLimitSeconds - newElapsedTime;
          const warningTimeSeconds = state.settings.warningBeforeEnd * 60;
          
          // 警告時間になったらアナウンス
          if (remainingSeconds === warningTimeSeconds) {
            const warningAnnouncement = AnnouncementService.getTimeWarningAnnouncement(
              state.settings.warningBeforeEnd
            );
            await ttsService.speak(warningAnnouncement, state.settings.voiceGender);
          }
          
          // 時間切れアナウンス
          if (remainingSeconds === 0) {
            const timeUpAnnouncement = AnnouncementService.getTimeUpAnnouncement();
            await ttsService.speak(timeUpAnnouncement, state.settings.voiceGender);
          }
        }
      }
    }, 1000);

    set({ timerInterval: interval });
  },

  pauseTimer: () => {
    const { timerInterval } = get();
    if (timerInterval) {
      clearInterval(timerInterval);
      set({ timerInterval: null });
    }
  },

  resetTimer: () => {
    get().pauseTimer();
    set({ currentTopicElapsedTime: 0 });
  },

  setVoiceGender: (gender) => {
    set((state) => ({
      settings: { ...state.settings, voiceGender: gender },
    }));
  },

  setWarningTime: (minutes) => {
    set((state) => ({
      settings: { ...state.settings, warningBeforeEnd: minutes },
    }));
  },

  resetMeeting: () => {
    get().pauseTimer();
    set({
      meeting: null,
      currentTopicElapsedTime: 0,
      timerInterval: null,
    });
  },
}));

export default useMeetingStore;