"use client";
import { useEffect, useState, useCallback } from "react";
import { Pencil, Trash2, ExternalLink, Search } from "lucide-react";

interface LinkItem {
  id: string;
  title: string;
  description: string | null;
  url: string;
  source: string;
  category: string;
  tags: string;
  status: string;
  clickCount: number;
  shareCount: number;
  createdAt: string;
}

export default function AdminLinksPage() {
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<LinkItem>>({});

  const loadLinks = useCallback(async () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    const res = await fetch(`/api/links?${params}`);
    const data = await res.json();
    setLinks(data.items);
  }, [search]);

  useEffect(() => { loadLinks(); }, [loadLinks]);

  const handleDelete = async (id: string) => {
    if (!confirm("确定要禁用此数据？")) return;
    await fetch(`/api/links/${id}`, { method: "DELETE" });
    loadLinks();
  };

  const handleToggle = async (id: string, current: string) => {
    const newStatus = current === "active" ? "disabled" : "active";
    await fetch(`/api/links/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    loadLinks();
  };

  const handleEdit = (link: LinkItem) => {
    setEditId(link.id);
    setEditForm({ title: link.title, description: link.description, source: link.source, category: link.category, url: link.url });
  };

  const handleSaveEdit = async () => {
    if (!editId) return;
    await fetch(`/api/links/${editId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    });
    setEditId(null);
    loadLinks();
  };

  const sourceBadge: Record<string, string> = { GEO: "bg-blue-100 text-blue-700", TCGA: "bg-green-100 text-green-700" };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-800">数据管理</h1>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            placeholder="搜索标题…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 w-60 pl-8 pr-3 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-2 text-left font-medium text-gray-600">标题</th>
              <th className="px-4 py-2 text-left font-medium text-gray-600">来源</th>
              <th className="px-4 py-2 text-left font-medium text-gray-600">分类</th>
              <th className="px-4 py-2 text-left font-medium text-gray-600">状态</th>
              <th className="px-4 py-2 text-left font-medium text-gray-600">统计</th>
              <th className="px-4 py-2 text-right font-medium text-gray-600">操作</th>
            </tr>
          </thead>
          <tbody>
            {links.map((link) => (
              <tr key={link.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="px-4 py-2.5 max-w-xs">
                  {editId === link.id ? (
                    <input value={editForm.title || ""} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} className="w-full h-7 px-2 border border-gray-300 rounded text-sm" />
                  ) : (
                    <div>
                      <div className="font-medium truncate">{link.title}</div>
                      <div className="text-xs text-gray-400 mt-0.5">{new Date(link.createdAt).toLocaleDateString("zh-CN")}</div>
                    </div>
                  )}
                </td>
                <td className="px-4 py-2.5">
                  {editId === link.id ? (
                    <select value={editForm.source || ""} onChange={(e) => setEditForm({ ...editForm, source: e.target.value })} className="h-7 px-2 border border-gray-300 rounded text-sm">
                      <option value="GEO">GEO</option><option value="TCGA">TCGA</option><option value="SRA">SRA</option><option value="其他">其他</option>
                    </select>
                  ) : (
                    <span className={`text-xs px-2 py-0.5 rounded-full ${sourceBadge[link.source] || "bg-gray-100 text-gray-600"}`}>{link.source}</span>
                  )}
                </td>
                <td className="px-4 py-2.5 text-xs text-gray-500">
                  {editId === link.id ? (
                    <input value={editForm.category || ""} onChange={(e) => setEditForm({ ...editForm, category: e.target.value })} className="w-full h-7 px-2 border border-gray-300 rounded text-sm" />
                  ) : link.category}
                </td>
                <td className="px-4 py-2.5">
                  <button onClick={() => handleToggle(link.id, link.status)} className={`text-xs px-2 py-1 rounded-full ${link.status === "active" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                    {link.status === "active" ? "启用" : "禁用"}
                  </button>
                </td>
                <td className="px-4 py-2.5 text-xs text-gray-500">
                  <div>点击 {link.clickCount}</div>
                  <div>分享 {link.shareCount}</div>
                </td>
                <td className="px-4 py-2.5">
                  <div className="flex items-center justify-end gap-1">
                    <a href={link.url} target="_blank" rel="noopener noreferrer" className="p-1.5 text-gray-400 hover:text-blue-600 rounded" title="打开原始链接"><ExternalLink className="w-4 h-4" /></a>
                    {editId === link.id ? (
                      <button onClick={handleSaveEdit} className="p-1.5 text-green-600 hover:text-green-700 rounded" title="保存"><Pencil className="w-4 h-4" /></button>
                    ) : (
                      <button onClick={() => handleEdit(link)} className="p-1.5 text-gray-400 hover:text-blue-600 rounded" title="编辑"><Pencil className="w-4 h-4" /></button>
                    )}
                    <button onClick={() => handleDelete(link.id)} className="p-1.5 text-gray-400 hover:text-red-600 rounded" title="删除"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {links.length === 0 && <div className="p-8 text-center text-sm text-gray-400">暂无数据</div>}
      </div>
    </div>
  );
}
