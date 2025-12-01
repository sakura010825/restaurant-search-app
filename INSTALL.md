# インストール手順

## 1. 依存関係のインストール

プロジェクトのルートディレクトリ（`shopsearch`）で以下のコマンドを実行してください：

```bash
npm install
```

## 2. 環境変数の設定

プロジェクトのルートディレクトリに `.env.local` ファイルを作成し、以下の内容を追加してください：

```
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_api_key_here
```

`your_api_key_here` を実際のGoogle Maps APIキーに置き換えてください。

### Google Maps APIキーの取得方法

1. [Google Cloud Console](https://console.cloud.google.com/) にアクセス
2. 新しいプロジェクトを作成するか、既存のプロジェクトを選択
3. 「APIとサービス」>「ライブラリ」に移動
4. 以下のAPIを有効化：
   - **Places API** (必須)
5. 「認証情報」に移動してAPIキーを作成
6. APIキーの制限を設定（推奨）：
   - アプリケーションの制限: HTTPリファラー（ウェブサイト）
   - APIの制限: Places API

## 3. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開いてアプリを確認できます。

## 4. ビルド（本番環境用）

```bash
npm run build
npm start
```

## トラブルシューティング

### APIキーエラーが発生する場合

- `.env.local` ファイルが正しく作成されているか確認
- APIキーが正しく設定されているか確認
- Places APIが有効化されているか確認
- APIキーの制限設定を確認（開発環境では制限を緩和するか、localhostを許可リストに追加）

### 検索結果が表示されない場合

- エリア名が正しく入力されているか確認
- 指定した時間に営業している店舗が存在するか確認
- ブラウザのコンソールでエラーメッセージを確認

