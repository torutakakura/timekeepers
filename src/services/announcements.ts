import { Meeting, Topic } from '@/types/meeting';

export class AnnouncementService {
  // 会議開始時のアナウンス
  static getMeetingStartAnnouncement(meeting: Meeting): string {
    const topicsList = meeting.topics.map((topic, index) => 
      `${index + 1}番目、${topic.title}`
    ).join('、');
    
    const participantsList = meeting.participants.map(p => p.name).join('、');
    
    return `会議を始めます！本日の参加者は${participantsList}の${meeting.participants.length}名です。本日の議題は${meeting.topics.length}つあります。${topicsList}。それでは最初の議題から始めましょう。`;
  }

  // 議題開始時のアナウンス
  static getTopicStartAnnouncement(topic: Topic, topicNumber: number, totalTopics: number): string {
    return `${topicNumber}番目の議題、${topic.title}を開始します。制限時間は${topic.timeLimit}分です。`;
  }

  // 議題終了時のアナウンス
  static getTopicEndAnnouncement(topic: Topic, actualMinutes: number, isLastTopic: boolean): string {
    const timeUsed = actualMinutes > 0 ? `実際の所要時間は${actualMinutes}分でした。` : '';
    
    if (isLastTopic) {
      return `${topic.title}が終了しました！${timeUsed}これで本日の議題はすべて完了です。お疲れさまでした！`;
    }
    
    return `${topic.title}が終了しました！${timeUsed}次の議題に進みましょう！`;
  }

  // 時間警告のアナウンス
  static getTimeWarningAnnouncement(remainingMinutes: number): string {
    if (remainingMinutes === 1) {
      return '残り時間1分です。まとめに入りましょう。';
    }
    return `残り時間${remainingMinutes}分です。`;
  }

  // 時間切れのアナウンス
  static getTimeUpAnnouncement(): string {
    return '時間です。次の議題に移りましょう。';
  }

  // 会議完了時のアナウンス  
  static getMeetingCompleteAnnouncement(meeting: Meeting): string {
    const totalMinutes = meeting.startTime && meeting.endTime
      ? Math.floor((meeting.endTime.getTime() - meeting.startTime.getTime()) / 60000)
      : 0;
      
    return `本日の会議が完了しました！合計${totalMinutes}分の会議でした。みなさん、お疲れさまでした！素晴らしい議論でした。`;
  }

  // 励ましの一言（ランダム）
  static getEncouragementMessage(): string {
    const messages = [
      '良い議論ができていますね！',
      '素晴らしい進行です！',
      '活発な意見交換ができました！',
      'みなさん、集中して取り組めています！',
      '効率的に進められています！',
      '建設的な議論でした！',
      'チームワークが素晴らしいです！'
    ];
    
    return messages[Math.floor(Math.random() * messages.length)];
  }
}