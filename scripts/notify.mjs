// 新着の本数をiPhoneへ通知する。宛先と鍵はGitHubのSecretsから受け取る。
import fs from "node:fs";
import * as webpush from "web-push";
const { VAPID_PRIVATE_KEY, PUSH_SUBSCRIPTION, GITHUB_REPOSITORY, NEW_IDS, TEST, STOPPED, UPDATE_RESULT } = process.env;
const ids = JSON.parse(NEW_IDS || "[]");
const stopped = STOPPED || (UPDATE_RESULT === "failure" ? "原因はGitHubの記録で確認できます。" : "");
if (!ids.length && !stopped && TEST !== "true") { console.log("新着がないため通知しません。"); process.exit(0); }
if (!VAPID_PRIVATE_KEY || !PUSH_SUBSCRIPTION) { console.log("通知の設定がまだのため、送信しません。"); process.exit(0); }
const pub = JSON.parse(fs.readFileSync("site/push-key.json", "utf8")).publicKey;
const papers = JSON.parse(fs.readFileSync("site/papers.json", "utf8")).papers;
const first = papers.find((p) => p.id === ids[0]);
const payload = JSON.stringify(ids.length
  ? { ids, title: `新着論文 ${ids.length}本${stopped ? "（更新は途中で停止）" : ""}`, body: stopped || (first ? `${first.j}：${first.ja}` : "") }
  : stopped ? { ids: [], title: "朝の更新が止まりました", body: stopped }
  : { ids: [], title: "通知テスト", body: "通知は正しく設定されています。" });
const [owner, repo] = GITHUB_REPOSITORY.split("/");
webpush.setVapidDetails(`https://${owner.toLowerCase()}.github.io/${repo}/`, pub, VAPID_PRIVATE_KEY);
const subs = [JSON.parse(PUSH_SUBSCRIPTION)].flat();
let failed = 0;
for (const s of subs) {
  try { await webpush.sendNotification(s, payload, { TTL: 86400 }); console.log("通知を送信しました。"); }
  catch (e) { failed++; console.error(`送信できませんでした（${e.statusCode || e.code || "不明"}）${[404, 410].includes(e.statusCode) ? "。アプリの「通知設定」で登録し直してください。" : ""}`); }
}
process.exit(failed ? 1 : 0);
