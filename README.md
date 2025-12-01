# 飲食店検索アプリ

Google Maps Places APIを使用した飲食店検索WebアプリのMVPです。

## 機能

- エリアと時間を指定して飲食店を検索
- 指定時間に営業中の店舗のみを表示
- 評価（Rating）の高い順にソート
- 店舗情報（写真、評価、住所）を表示

## 技術スタック

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **UI**: Tailwind CSS, Lucide React
- **API**: Google Maps Places API (Server-side)

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 環境変数の設定

`.env.local.example` を `.env.local` にコピーして、Google Maps APIキーを設定してください。

```bash
cp .env.local.example .env.local
```

`.env.local` ファイルを編集して、実際のAPIキーを設定：

```
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_api_key_here
```

### 3. Google Maps APIキーの取得

1. [Google Cloud Console](https://console.cloud.google.com/) にアクセス
2. プロジェクトを作成または選択
3. 「APIとサービス」>「ライブラリ」から以下のAPIを有効化：
   - **Places API** (必須)
   - **Places API (New)** (オプション、より新しいAPI)
4. 「認証情報」からAPIキーを作成
5. APIキーの制限を設定（推奨）：
   - アプリケーションの制限: HTTPリファラー（ウェブサイト）
   - APIの制限: Places API

### 4. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開いてアプリを確認できます。

## プロジェクト構造

```
shopsearch/
├── app/
│   ├── api/
│   │   └── places/
│   │       └── route.ts          # Places API統合
│   ├── globals.css               # グローバルスタイル
│   ├── layout.tsx                # ルートレイアウト
│   └── page.tsx                  # メインページ
├── components/
│   ├── SearchForm.tsx            # 検索フォーム
│   └── RestaurantList.tsx        # 検索結果リスト
├── lib/
│   └── openingHours.ts           # 営業時間判定ロジック
├── types/
│   └── places.ts                 # 型定義
├── .env.local.example            # 環境変数テンプレート
├── package.json
├── tsconfig.json
└── tailwind.config.ts
```

## 主要な機能の説明

### 営業時間判定ロジック

`lib/openingHours.ts` に実装されている営業時間判定ロジックは、以下のケースに対応しています：

- 通常の営業時間（例: 09:00-22:00）
- 深夜営業（例: 22:00-02:00、翌日にまたがる）
- 曜日をまたぐ営業時間（例: 土曜22:00-日曜02:00）
- 24時間営業

### APIルート

`/api/places` エンドポイントは以下のパラメータを受け取ります：

- `area` (必須): 検索エリア（例: "浦安"、"新宿"）
- `time` (必須): 検索時間（"HH:MM"形式、例: "12:00"）
- `genre` (オプション): ジャンル（例: "ランチ"、"カフェ"）

## 注意事項

- Google Maps Places APIには使用制限があります。無料枠では月間のリクエスト数に制限があります。
- APIキーはクライアント側に露出しないよう、Server-side APIを使用しています。
- 営業時間情報が取得できない店舗は、安全側に倒して「営業外」として扱います。

## ライセンス

このプロジェクトはMITライセンスの下で公開されています。

