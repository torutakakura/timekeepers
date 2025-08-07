'use client';

import { useEffect } from 'react';
import { Play, Pause, SkipForward, Check, Volume2, Users, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import useMeetingStore from '@/store/meetingStore';
import Timer from './Timer';
import { ttsService } from '@/services/tts';
import { AnnouncementService } from '@/services/announcements';

export default function MeetingView() {
  const {
    meeting,
    currentTopicElapsedTime,
    nextTopic,
    completeMeeting,
    pauseTimer,
    startTimer,
    timerInterval,
    resetMeeting,
    settings
  } = useMeetingStore();

  if (!meeting || meeting.status === 'setup') return null;

  const currentTopic = meeting.topics[meeting.currentTopicIndex];
  const isLastTopic = meeting.currentTopicIndex === meeting.topics.length - 1;
  const isPaused = !timerInterval;

  const handleNextAction = () => {
    if (isLastTopic) {
      completeMeeting();
    } else {
      nextTopic();
    }
  };

  const handleSpeakTopic = async () => {
    if (!currentTopic || !meeting) return;
    
    // 現在の議題の詳細アナウンス
    const topicAnnouncement = AnnouncementService.getTopicStartAnnouncement(
      currentTopic,
      meeting.currentTopicIndex + 1,
      meeting.topics.length
    );
    
    await ttsService.speak(topicAnnouncement, settings.voiceGender);
  };

  if (meeting.status === 'completed') {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-lg shadow-lg p-8 text-center"
        >
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            会議が完了しました！
          </h2>
          <p className="text-gray-600 mb-6">
            お疲れさまでした。議事録を生成しています...
          </p>
          
          {/* Meeting Summary */}
          <div className="bg-gray-50 rounded-lg p-6 mb-6 text-left">
            <h3 className="font-semibold text-gray-900 mb-4">会議サマリー</h3>
            <div className="space-y-2">
              {meeting.topics.map((topic, index) => (
                <div key={topic.id} className="flex justify-between items-center py-2 border-b border-gray-200 last:border-0">
                  <span className="text-gray-700">{index + 1}. {topic.title}</span>
                  <span className="text-sm text-gray-500">
                    {topic.actualDuration ? `${Math.floor(topic.actualDuration / 60)}分${topic.actualDuration % 60}秒` : '未実施'}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex justify-between">
                <span className="font-semibold text-gray-900">合計時間</span>
                <span className="text-gray-700">
                  {meeting.startTime && meeting.endTime
                    ? `${Math.floor((meeting.endTime.getTime() - meeting.startTime.getTime()) / 60000)}分`
                    : '計算中...'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-4 justify-center">
            <button
              onClick={() => console.log('Download meeting notes')}
              className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              議事録をダウンロード
            </button>
            <button
              onClick={resetMeeting}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            >
              新しい会議を開始
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{meeting.title}</h1>
            <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
              <span className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                {meeting.participants.length}名参加中
              </span>
              <span>
                議題 {meeting.currentTopicIndex + 1} / {meeting.topics.length}
              </span>
            </div>
          </div>
          <button
            onClick={resetMeeting}
            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            会議を終了
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Current Topic */}
          <motion.div
            key={currentTopic.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-lg shadow-lg p-6"
          >
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <div className="text-sm text-blue-600 font-medium mb-2">
                  現在の議題
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {currentTopic.title}
                </h2>
                <div className="text-sm text-gray-500">
                  制限時間: {currentTopic.timeLimit}分
                </div>
              </div>
              <button
                onClick={handleSpeakTopic}
                className="p-3 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                title="AIに話してもらう"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>

            {/* Timer */}
            <div className="flex justify-center mb-6">
              <Timer
                elapsedTime={currentTopicElapsedTime}
                totalTime={currentTopic.timeLimit}
              />
            </div>

            {/* Controls */}
            <div className="flex gap-3 justify-center">
              <button
                onClick={isPaused ? startTimer : pauseTimer}
                className="flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                {isPaused ? (
                  <>
                    <Play className="w-4 h-4" />
                    再開
                  </>
                ) : (
                  <>
                    <Pause className="w-4 h-4" />
                    一時停止
                  </>
                )}
              </button>
              <button
                onClick={handleNextAction}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-colors ${
                  isLastTopic
                    ? 'bg-green-500 text-white hover:bg-green-600'
                    : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
              >
                {isLastTopic ? (
                  <>
                    <Check className="w-4 h-4" />
                    会議を完了
                  </>
                ) : (
                  <>
                    <SkipForward className="w-4 h-4" />
                    次の議題へ
                  </>
                )}
              </button>
            </div>
          </motion.div>

          {/* Participants */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              参加者
            </h3>
            <div className="flex flex-wrap gap-2">
              {meeting.participants.map((participant) => (
                <div
                  key={participant.id}
                  className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm"
                >
                  {participant.name}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar - Topic List */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            アジェンダ
          </h3>
          <div className="space-y-2">
            {meeting.topics.map((topic, index) => {
              const isCurrent = index === meeting.currentTopicIndex;
              const isCompleted = index < meeting.currentTopicIndex;
              
              return (
                <motion.div
                  key={topic.id}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    isCurrent
                      ? 'border-blue-500 bg-blue-50'
                      : isCompleted
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 bg-gray-50'
                  }`}
                  animate={isCurrent ? { scale: [1, 1.02, 1] } : {}}
                  transition={{ duration: 2, repeat: isCurrent ? Infinity : 0 }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {isCompleted && (
                        <Check className="w-4 h-4 text-green-600" />
                      )}
                      {isCurrent && (
                        <ChevronRight className="w-4 h-4 text-blue-600" />
                      )}
                      <span className={`text-sm ${
                        isCurrent
                          ? 'font-semibold text-blue-900'
                          : isCompleted
                          ? 'text-green-700'
                          : 'text-gray-600'
                      }`}>
                        {index + 1}. {topic.title}
                      </span>
                    </div>
                    <span className={`text-xs ${
                      isCompleted ? 'text-green-600' : 'text-gray-500'
                    }`}>
                      {isCompleted && topic.actualDuration
                        ? `${Math.floor(topic.actualDuration / 60)}分`
                        : `${topic.timeLimit}分`}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}