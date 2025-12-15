# 勤怠チェック Chrome拡張機能

勤怠管理システム（MITERAS勤怠）で打刻画面を表示した際に、未入力の勤怠がある場合にユーザーに通知を表示し、勤怠入力漏れを防止するChrome拡張機能です。

## 機能

- 📊 勤怠状況ページで自動的にデータを収集
- ⚠️ 設定した日数以上の未入力がある場合に警告を表示
- ⚙️ 通知する日数のしきい値を設定可能（デフォルト: 3日）
- 🔔 通知形式を選択可能（バナー / アラート）

## 対応システム

- [MITERAS勤怠](https://kintai.miteras.jp) 専用

## インストール方法

### 方法1: ビルド済みファイルを使用（推奨）

1. このリポジトリをクローンまたはダウンロード
   ```bash
   git clone https://github.com/t-kudo-ppt/miteras-tool.git
   ```

2. Chromeで `chrome://extensions/` を開く

3. 右上の「デベロッパーモード」を有効にする

4. 「パッケージ化されていない拡張機能を読み込む」をクリック

5. ダウンロードしたフォルダを選択

### 方法2: ソースからビルド

1. 依存関係をインストール
   ```bash
   npm install
   ```

2. ビルド実行
   ```bash
   npm run build
   ```

3. 上記「方法1」の手順2〜5を実行

## 使い方

1. MITERAS勤怠にログイン

2. 「就業状況」ページにアクセス（データが自動収集されます）

3. 打刻画面（cico）に移動すると、未入力日数が設定したしきい値以上の場合に通知が表示されます

4. 設定を変更するには、拡張機能アイコンをクリックしてポップアップを開きます

## 未入力の判定条件

| 勤務種別 | 未入力と判定される条件 |
|----------|------------------------|
| 休日・全休 | 申請状況が「申請済」または「承認済」でない |
| 通常勤務 | 申請状況が「申請済」または「承認済」でない、またはプロジェクト工数合計が00:00 |

## 開発

### ファイル構成

```
kintai-check2/
├── manifest.json          # Chrome拡張マニフェスト (Manifest V3)
├── package.json           # npm設定
├── tsconfig.json          # TypeScript設定
├── src/                   # ソースコード
│   ├── workCondition.ts   # 勤怠データ収集
│   ├── cico.ts            # 通知表示
│   ├── popup.html/ts/css  # 設定UI
│   └── styles.css         # 通知スタイル
├── dist/                  # ビルド出力
└── docs/                  # ドキュメント
```

### ビルドコマンド

```bash
# ビルド（Windows）
npm run build

# ビルド（Unix/Mac）
npm run build:unix

# ウォッチモード
npm run watch
```

## 技術仕様

- **言語**: TypeScript
- **マニフェスト**: Manifest V3
- **ストレージ**: chrome.storage.local / sync

## ライセンス

MIT License

## 作者

個人利用目的で作成
