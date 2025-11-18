# Chatbot Design — Campus Concierge (LINE)

## 主題
校園/生活小幫手「Campus Concierge」，提供課表提醒、行程整理、Q&A 與建議，支援上下文記憶與友善補充說明。

## 功能列表
- 文字問答：依據上下文回答生活/課業/行程相關問題
- 快捷說明：對於不支援的行為（如多媒體、貼圖）回覆降級提示
- 脈絡記憶：保留最近 10 則訊息，讓回覆更連續
- 資料持久化：全量對話寫入 MongoDB，含時間戳與平台/使用者資訊
- 管理後台：瀏覽、篩選對話（訊息關鍵字、使用者 ID），即時輪詢更新
- 錯誤處理：LLM 或外部異常時提供友善中文訊息

## 對話腳本（示例）
- 開場：
  - User: 你好
  - Bot: 嗨，我是 Campus Concierge，可以幫你整理行程、解答課業或生活問題，今天想聊什麼？
- 提問：
  - User: 幫我規劃明天在台北的半日行程
  - Bot: （使用 Gemini 生成）先給 3~4 個行程提案，標註時間與提醒，字數 < 120 字
- 不支援事件：
  - User 傳貼圖/圖片
  - Bot: 目前僅支援文字訊息，歡迎直接輸入問題！
- 錯誤/降級：
  - 若 LLM 失敗/429：
  - Bot: 抱歉，系統暫時忙碌或 LLM 配額不足，請稍後再試。

## 對話脈絡策略
- 使用 `source.type:userId` 作為會話 ID，維持每位使用者獨立脈絡
- 儲存完整訊息歷程於 MongoDB，回應時取最近 10 則作為 context
- 若取得歷程失敗，仍回覆但不帶歷史，並提示使用者可重試

## LLM Prompt Template
- 系統指令（`lib/gemini.ts`）：
  - 人設：友善簡潔的校園/生活管家
  - 語言：永遠使用繁體中文
  - 節制：回覆 < 120 字，避免重複用戶內容
  - 行為：無法處理的需求要說明限制並提供可行替代
- 用戶訊息：直送最新 user text
- 歷史：轉換為 Gemini `contents`，assistant → `model`，僅取最後 10 則

## 回應設計
- 基本回覆：`text` message 形式，短句 + 可行建議
- 降級回覆：當驗證錯誤/LLM 失敗 → 中文提示 `抱歉，系統暫時忙碌或 LLM 配額不足，請稍後再試。`
- 不支援類型：貼圖/圖片等 → `目前僅支援文字訊息，歡迎直接輸入問題！`

## 系統流程
1) LINE Webhook 收到事件 → 簽章驗證失敗即回 401
2) 僅處理 text message；其他事件以降級文字回覆
3) 讀取 MongoDB 對話紀錄（最近 10 則）
4) 呼叫 Gemini 產生回答；錯誤則回降級訊息
5) 回覆 LINE 使用者；雙向訊息寫入 MongoDB（含時間戳）
6) 後台 `/` 透過 API `/api/conversations` 做輪詢，顯示與篩選

## 資料 Schema（MongoDB）
```
Conversation
- userId (string) // source.type:userId
- platform ("line")
- messages: [{ role: user|assistant|system, content, timestamp }]
- lastMessageAt
- metadata (optional)
```

## 基礎管理後台
- 路徑：`/`，由 React + SWR 輪詢 4 秒
- 功能：
  - 會話列表（依 lastMessageAt desc）
  - 篩選：訊息關鍵字、使用者 ID 片段
  - 詳細視圖：完整訊息序列與時間
- 即時更新：SWR `refreshInterval`=4000ms + 手動刷新鈕

## 錯誤處理與限流
- LINE 簽章錯誤 → 401，不進一步處理
- Gemini 429/其他錯誤 → 友善中文降級訊息
- MongoDB 連線錯誤 → 伺服器 log，回覆降級文字
