import AdminDashboard from "@/components/AdminDashboard";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <header className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
            Campus Concierge
          </p>
          <h1 className="text-3xl font-bold text-slate-900">LINE AI Chatbot 管理後台</h1>
          <p className="max-w-3xl text-sm text-slate-600">
            這裡可以監控 chatbot 對話紀錄、即時查看訊息內容並進行基本篩選。部署到
            Vercel 後，設定 LINE Webhook 指向 /api/webhook 即可開始使用。
          </p>
        </header>

        <AdminDashboard />
      </div>
    </div>
  );
}
