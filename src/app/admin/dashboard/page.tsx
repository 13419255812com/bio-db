"use client";
import { useEffect, useState } from "react";
import { Database, Link2, FolderOpen } from "lucide-react";

interface Stats {
  total: number;
  geo: number;
  tcga: number;
  other: number;
  recent: { id: string; title: string; source: string; createdAt: string }[];
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [url, setUrl] = useState("");
  const [classifying, setClassifying] = useState(false);
  const [classified, setClassified] = useState<{ source: string; category: string; title: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetch("/api/stats").then((r) => r.json()).then(setStats); }, []);

  const handleClassify = async () => {
    if (!url) return;
    setClassifying(true);
    setClassified(null);
    try {
      const res = await fetch("/api/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      setClassified(await res.json());
    } finally {
      setClassifying(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      if (res.ok) { setUrl(""); setClassified(null); const s = await fetch("/api/stats").then((r) => r.json()); setStats(s); }
    } finally {
      setSaving(false);
    }
  };

  const cards = [
    { label: "数据总数", value: stats?.total ?? "-", icon: Database, color: "text-blue-600 bg-blue-50" },
    { label: "GEO", value: stats?.geo ?? "-", icon: Link2, color: "text-green-600 bg-green-50" },
    { label: "TCGA", value: stats?.tcga ?? "-", icon: FolderOpen, color: "text-purple-600 bg-purple-50" },
    { label: "其他", value: stats?.other ?? "-", icon: FolderOpen, color: "text-orange-600 bg-orange-50" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-gray-800">管理面板</h1>

      <div className="grid grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-white border border-gray-200 rounded-lg p-4 flex items-center gap-3">
              <div className={`rounded-md p-2 ${c.color}`}><Icon className="w-5 h-5" /></div>
              <div><div className="text-xs text-gray-500">{c.label}</div><div className="text-xl font-bold">{c.value}</div></div>
            </div>
          );
        })}
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h2 className="font-semibold text-gray-700 mb-3">快捷添加链接</h2>
        <div className="flex gap-2">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="输入数据链接 (GEO/TCGA/其他)"
            className="flex-1 h-9 px-3 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button onClick={handleClassify} disabled={!url || classifying} className="h-9 px-4 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50">
            {classifying ? "识别中…" : "自动识别"}
          </button>
        </div>
        {classified && (
          <div className="mt-3 p-3 bg-gray-50 border border-gray-200 rounded-md text-sm space-y-1">
            <p><span className="text-gray-500">来源：</span><span className="font-medium">{classified.source}</span></p>
            <p><span className="text-gray-500">分类：</span><span className="font-medium">{classified.category}</span></p>
            <p><span className="text-gray-500">标题：</span><span>{classified.title}</span></p>
            <button onClick={handleSave} disabled={saving} className="mt-2 h-8 px-3 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 disabled:opacity-50">
              {saving ? "保存中…" : "确认添加"}
            </button>
          </div>
        )}
      </div>

      {stats?.recent && (
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h2 className="font-semibold text-gray-700 mb-3">最近添加</h2>
          <div className="space-y-1 text-sm">
            {stats.recent.map((r) => (
              <div key={r.id} className="flex justify-between py-1 border-b border-gray-100 last:border-0">
                <span className="truncate flex-1">{r.title}</span>
                <span className="text-gray-400 ml-4 shrink-0">{r.source} · {new Date(r.createdAt).toLocaleDateString("zh-CN")}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
