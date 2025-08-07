# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

**TimekeepersE（AIファシリテーター）** - 社内定例会議の時間管理と進行を自動化するNext.jsアプリケーション

### 主な目的
- 1〜5名の定例会議での自動進行とタイムキープ
- ElevenLabs音声合成による議題読み上げと時間通知
- GPT-4oによる議事録自動生成とMarkdownダウンロード

## 開発コマンド

```bash
# 開発サーバー起動（Turbopack使用）
npm run dev

# プロダクションビルド
npm run build

# プロダクションサーバー起動
npm run start

# Lintチェック
npm run lint
```

## アーキテクチャ概要

### 技術スタック
- **フレームワーク**: Next.js 15.4.6 (App Router)
- **言語**: TypeScript (strict mode)
- **スタイリング**: Tailwind CSS v4
- **音声合成**: ElevenLabs TTS API（日本語対応）
- **AI**: OpenAI GPT-4o (議事録生成)

### ディレクトリ構造
- `/src/app/` - App Routerのページとレイアウト
- `/docs/` - プロジェクト仕様書（PRD、アイデア文書）
- `/public/` - 静的アセット

### 設定
- **TypeScript**: `@/*`エイリアスが`./src/*`を参照
- **ESLint**: Next.js推奨設定（core-web-vitals）を使用

## 実装予定の主要機能

### MVP機能要件（PRDより）
1. **参加者・議題登録**: 事前入力フォームでの設定
2. **音声発話制御**: ボタントリガーによるTTS発話（男女声切替可）
3. **タイムキープ**: 議題ごとの制限時間管理と音声通知
4. **議事録生成**: 会議終了後のMarkdownファイル自動生成・ダウンロード
5. **ゲスト参加**: 認証なしのURL共有アクセス

### パフォーマンス要件
- ボタン押下から音声開始まで1.5秒以内
- 最大5名同時接続対応
- ローカルホスト環境での動作

## 環境変数設定（必要時）

```env
# OpenAI API（議事録生成）
OPENAI_API_KEY=

# ElevenLabs API（音声合成）
ELEVENLABS_API_KEY=
```

## 注意事項

- データはセッション終了後に保存しない（プライバシー重視）
- ローカルホスト環境での使用を前提（インターネット公開なし）
- APIキーは環境変数で管理し、コミットしないこと

## 参考
@docs/prd.md
@docs/idea.md