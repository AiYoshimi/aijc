# 新着論文

小児血液腫瘍に関わる新着論文を毎朝PubMedで調べ、日本語の解説を付けて表示するウェブアプリです。

- `site/`：公開される画面と論文データ
- `scripts/update.mjs`：検索、選別、解説の作成（Claude APIを使用）
- `scripts/notify.mjs`：iPhoneへの通知
- `.github/workflows/update.yml`：毎日の自動実行と公開

抄録の原文は保存せず、表示するときにPubMedから読み込みます。解説はAIが抄録だけから作成したもので、誤りを含むことがあります。

## 必要なSecrets

| 名前 | 内容 |
|---|---|
| `ANTHROPIC_API_KEY` | Claude APIの鍵 |
| `VAPID_PRIVATE_KEY` | 通知の署名に使う鍵 |
| `PUSH_SUBSCRIPTION` | アプリの「通知設定」でコピーした登録コード |
