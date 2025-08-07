import { VoiceGender } from '@/types/meeting';

export interface TTSService {
  speak: (text: string, gender?: VoiceGender) => Promise<void>;
  stop: () => void;
}

class BrowserTTSService implements TTSService {
  private utterance: SpeechSynthesisUtterance | null = null;

  async speak(text: string, gender: VoiceGender = 'female'): Promise<void> {
    if (!('speechSynthesis' in window)) {
      console.warn('Speech synthesis not supported');
      return;
    }

    // 既存の音声を停止
    this.stop();

    return new Promise((resolve, reject) => {
      this.utterance = new SpeechSynthesisUtterance(text);
      this.utterance.lang = 'ja-JP';
      this.utterance.rate = 1.0;
      this.utterance.pitch = gender === 'female' ? 1.2 : 0.9;
      this.utterance.volume = 1.0;

      // 利用可能な音声を取得
      const voices = speechSynthesis.getVoices();
      const japaneseVoices = voices.filter(voice => voice.lang.includes('ja'));
      
      if (japaneseVoices.length > 0) {
        // 性別に応じて音声を選択（可能な場合）
        const preferredVoice = japaneseVoices.find(voice => 
          gender === 'female' ? voice.name.includes('Female') || voice.name.includes('女') : 
                               voice.name.includes('Male') || voice.name.includes('男')
        );
        this.utterance.voice = preferredVoice || japaneseVoices[0];
      }

      this.utterance.onend = () => resolve();
      this.utterance.onerror = (event) => reject(event);

      speechSynthesis.speak(this.utterance);
    });
  }

  stop(): void {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
    }
    this.utterance = null;
  }
}

// シングルトンインスタンス
export const ttsService = new BrowserTTSService();