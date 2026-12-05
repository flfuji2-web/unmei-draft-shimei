# 運命のドラフト指名

名前を入力すると、架空のチームからドラフト何位で指名されるかが発表されるエンターテインメントゲームです。
ブラウザの音声読み上げによる指名アナウンス、結果カードの共有・画像保存、端末内履歴（最新30件）に対応しています。

## GitHub Pages での公開手順

このゲームは `index.html` と `assets/` フォルダだけで動く静的ページです。
すべてのパスが相対指定なので、`https://アカウント名.github.io/リポジトリ名/` のような
サブパス公開でもそのまま動作します。

1. GitHub で新しいリポジトリを作成する（Public）。
2. 以下のファイルをリポジトリ直下にアップロードする。
   - `index.html`
   - `assets/` フォルダ（`icon-180.png` / `icon-192.png` / `icon-512.png` / `manifest.webmanifest`）
   - `.nojekyll`（Jekyll 処理を無効化し、ファイルをそのまま配信するための空ファイル）
   - `README.md`（このファイル。無くても動作します）
3. リポジトリの **Settings → Pages** を開き、Build and deployment の Source で
   **Deploy from a branch** を選び、Branch を `main` / `/ (root)` にして Save。
4. 数分後、公開URLが表示されます。
   例：`https://flfuji2-web.github.io/<リポジトリ名>/`

更新は GitHub 上で `index.html` を差し替えるだけで、数分で自動反映されます。

## 公開後の次のステップ

- **広告（Google AdSense）**：公開URLを AdSense に「サイト」として追加し、審査を受ける。
  審査通過後に発行されるパブリッシャーID と広告ユニットID を、`index.html` 内の
  `CONFIG.adClient` / `CONFIG.adSlots` に設定すると、入力画面・結果画面の広告枠に実広告が表示されます。
- **Google Play へのアプリ化（TWA）**：公開URLを土台にパッケージを作成します。
  Google Play 開発者登録（初回 25 ドル）が必要です。

## 注意

本アプリはエンターテインメントを目的とした非公式のゲームです。
指名結果は実際の能力や評価とは一切関係ありません。登場するチームはすべて架空のものです。
入力した名前などは端末内（localStorage）でのみ使われ、外部に送信されることはありません。
