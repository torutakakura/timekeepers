'use client';

import { useState } from 'react';
import { Plus, Trash2, Clock, Users, Mic, MicOff } from 'lucide-react';
import useMeetingStore from '@/store/meetingStore';
import { Participant, Topic } from '@/types/meeting';

export default function SetupForm() {
  const { setMeetingTitle, setParticipants, setTopics, startMeeting, settings, setVoiceGender } = useMeetingStore();
  
  const [title, setTitle] = useState('定例会議');
  const [participantsText, setParticipantsText] = useState('');
  const [topics, setTopicsState] = useState<Topic[]>([
    { id: '1', title: '', timeLimit: 10 }
  ]);

  const handleAddTopic = () => {
    setTopicsState([
      ...topics,
      { id: Date.now().toString(), title: '', timeLimit: 10 }
    ]);
  };

  const handleRemoveTopic = (id: string) => {
    setTopicsState(topics.filter(topic => topic.id !== id));
  };

  const handleTopicChange = (id: string, field: 'title' | 'timeLimit', value: string | number) => {
    setTopicsState(topics.map(topic =>
      topic.id === id ? { ...topic, [field]: value } : topic
    ));
  };

  const handleStartMeeting = () => {
    // Parse participants
    const participantsList: Participant[] = participantsText
      .split(/[,\n]/)
      .filter(name => name.trim())
      .map((name, index) => ({
        id: index.toString(),
        name: name.trim()
      }));

    // Filter out empty topics
    const validTopics = topics.filter(topic => topic.title.trim());

    if (participantsList.length === 0 || validTopics.length === 0) {
      alert('参加者と議題を入力してください');
      return;
    }

    setMeetingTitle(title);
    setParticipants(participantsList);
    setTopics(validTopics);
    startMeeting();
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          ⏰ Timekeepers
        </h1>
        <p className="text-gray-600">
          時間の守護者たちが、あなたの会議を守る
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6 space-y-6">
        {/* Meeting Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            会議名
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="例: 週次定例会議"
          />
        </div>

        {/* Participants */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Users className="inline w-4 h-4 mr-1" />
            参加者（カンマ区切りまたは改行）
          </label>
          <textarea
            value={participantsText}
            onChange={(e) => setParticipantsText(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows={3}
            placeholder="例: 田中太郎, 佐藤花子, 山田次郎"
          />
        </div>

        {/* Topics */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Clock className="inline w-4 h-4 mr-1" />
            議題と制限時間
          </label>
          <div className="space-y-3">
            {topics.map((topic, index) => (
              <div key={topic.id} className="flex gap-3 items-center">
                <span className="text-sm text-gray-500 w-8">{index + 1}.</span>
                <input
                  type="text"
                  value={topic.title}
                  onChange={(e) => handleTopicChange(topic.id, 'title', e.target.value)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="議題を入力"
                />
                <input
                  type="number"
                  value={topic.timeLimit}
                  onChange={(e) => handleTopicChange(topic.id, 'timeLimit', parseInt(e.target.value) || 0)}
                  className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center"
                  min="1"
                />
                <span className="text-sm text-gray-500">分</span>
                {topics.length > 1 && (
                  <button
                    onClick={() => handleRemoveTopic(topic.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            onClick={handleAddTopic}
            className="mt-3 flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            議題を追加
          </button>
        </div>

        {/* Voice Settings */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            音声設定
          </label>
          <div className="flex gap-4">
            <button
              onClick={() => setVoiceGender('female')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                settings.voiceGender === 'female'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Mic className="w-4 h-4" />
              女性
            </button>
            <button
              onClick={() => setVoiceGender('male')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                settings.voiceGender === 'male'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <MicOff className="w-4 h-4" />
              男性
            </button>
          </div>
        </div>

        {/* Start Button */}
        <button
          onClick={handleStartMeeting}
          className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all transform hover:scale-[1.02]"
        >
          会議を開始する
        </button>
      </div>
    </div>
  );
}