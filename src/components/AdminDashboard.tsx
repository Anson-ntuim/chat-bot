"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";

import type { Conversation } from "@/models/Conversation";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

function formatTime(date: Date | string) {
  const d = typeof date === "string" ? new Date(date) : date;
  return Intl.DateTimeFormat("zh-TW", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export default function AdminDashboard() {
  const [search, setSearch] = useState("");
  const [userId, setUserId] = useState("");

  const query = new URLSearchParams();
  if (search) query.set("q", search);
  if (userId) query.set("userId", userId);

  const { data, isLoading, error, mutate } = useSWR(
    `/api/conversations?${query.toString()}`,
    fetcher,
    { refreshInterval: 4000 }
  );

  const conversations = useMemo<Conversation[]>(() => data?.conversations || [], [data]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedConversation = useMemo(() => {
    if (selectedId) return conversations.find((c) => c.userId === selectedId) || null;
    return conversations[0] || null;
  }, [conversations, selectedId]);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <section className="lg:col-span-2 space-y-4">
        <header className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold text-slate-900">LINE Chatbot 後台</h1>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              實況更新
            </span>
          </div>
          <p className="text-sm text-slate-600">
            左側清單顯示最近的會話，點擊可查看對話內容。支援以使用者 ID 或訊息文字篩選。
          </p>
          <div className="flex flex-wrap gap-3">
            <input
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 sm:w-56"
              placeholder="以訊息內容搜尋"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <input
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 sm:w-52"
              placeholder="以使用者 ID 搜尋"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
            />
            <button
              className="inline-flex items-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
              onClick={() => mutate()}
            >
              重新整理
            </button>
          </div>
          {error && <p className="text-sm text-red-600">載入失敗，請稍後再試</p>}
        </header>

        <div className="rounded-xl border border-slate-200/80 bg-white shadow-sm">
          <div className="grid grid-cols-1 gap-0 divide-y divide-slate-100 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
            <div className="max-h-[520px] overflow-auto lg:col-span-1">
              <ul className="divide-y divide-slate-100">
                {isLoading && conversations.length === 0 ? (
                  <li className="p-4 text-sm text-slate-500">Loading conversations...</li>
                ) : conversations.length === 0 ? (
                  <li className="p-4 text-sm text-slate-500">尚無會話資料</li>
                ) : (
                  conversations.map((conv) => {
                    const last = conv.messages[conv.messages.length - 1];
                    return (
                      <li
                        key={conv.userId}
                        role="button"
                        onClick={() => setSelectedId(conv.userId)}
                        className={`cursor-pointer p-4 transition hover:bg-slate-50 ${
                          selectedConversation?.userId === conv.userId ? "bg-slate-50" : ""
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{conv.userId}</p>
                            <p className="text-xs text-slate-500">{formatTime(conv.lastMessageAt)}</p>
                          </div>
                          <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-700">
                            {conv.platform}
                          </span>
                        </div>
                        {last && (
                          <p className="mt-2 line-clamp-2 text-sm text-slate-600">{last.content}</p>
                        )}
                      </li>
                    );
                  })
                )}
              </ul>
            </div>

            <div className="lg:col-span-2">
              <div className="flex h-full flex-col">
                <div className="border-b border-slate-100 px-5 py-4">
                  {selectedConversation ? (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {selectedConversation.userId}
                        </p>
                        <p className="text-xs text-slate-500">
                          最近更新：{formatTime(selectedConversation.lastMessageAt)}
                        </p>
                      </div>
                      <span className="text-xs text-slate-500">
                        共 {selectedConversation.messages.length} 則訊息
                      </span>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">請選擇左側的會話</p>
                  )}
                </div>
                <div className="flex-1 overflow-auto px-5 py-4">
                  {selectedConversation ? (
                    <div className="space-y-3">
                      {selectedConversation.messages.map((m, idx) => (
                        <div
                          key={`${selectedConversation.userId}-${idx}`}
                          className={`max-w-xl rounded-lg px-4 py-3 text-sm shadow-sm ${
                            m.role === "assistant"
                              ? "ml-auto bg-emerald-50 text-slate-900"
                              : "bg-white border border-slate-100 text-slate-800"
                          }`}
                        >
                          <div className="mb-1 flex items-center justify-between gap-3 text-xs text-slate-500">
                            <span>{m.role === "assistant" ? "Bot" : "User"}</span>
                            <span>{formatTime(m.timestamp)}</span>
                          </div>
                          <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">尚未選擇任何會話</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <aside className="space-y-4">
        <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">快速檢視</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            <li>• 整合 LINE Webhook → Gemini → MongoDB</li>
            <li>• 近端輪詢 4 秒，模擬即時更新</li>
            <li>• 斷路器：LLM 失敗時回覆友善降級訊息</li>
            <li>• 可依訊息與使用者 ID 篩選會話</li>
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">操作提示</h2>
          <ol className="mt-3 space-y-2 text-sm text-slate-700">
            <li>1. 在 LINE Developers 設定 Webhook 指向 /api/webhook</li>
            <li>2. 設定環境變數：LINE、Gemini、MongoDB</li>
            <li>3. 透過 LINE 傳訊息，即可在此看到對話</li>
          </ol>
        </div>
      </aside>
    </div>
  );
}
