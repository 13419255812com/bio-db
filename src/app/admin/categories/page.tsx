"use client";
import { useEffect, useState } from "react";
import { Pencil, Check, X } from "lucide-react";

interface CatNode {
  id: string;
  name: string;
  source: string;
  count: number;
  children: CatNode[];
}

export default function AdminCategoriesPage() {
  const [tree, setTree] = useState<CatNode[]>([]);
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const load = async () => {
    const res = await fetch("/api/categories");
    setTree(await res.json());
  };

  useEffect(() => { load(); }, []);

  const handleRename = async (id: string) => {
    if (!editName.trim()) return;
    await fetch("/api/categories", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, name: editName.trim() }),
    });
    setEditId(null);
    load();
  };

  const renderNode = (node: CatNode, depth: number) => (
    <div key={node.id}>
      <div className="flex items-center gap-2 py-1.5 px-3 hover:bg-gray-50 rounded group" style={{ paddingLeft: `${12 + depth * 20}px` }}>
        {editId === node.id ? (
          <>
            <input value={editName} onChange={(e) => setEditName(e.target.value)} className="h-7 px-2 border border-gray-300 rounded text-sm w-40" autoFocus />
            <button onClick={() => handleRename(node.id)} className="p-1 text-green-600"><Check className="w-3.5 h-3.5" /></button>
            <button onClick={() => setEditId(null)} className="p-1 text-gray-400"><X className="w-3.5 h-3.5" /></button>
          </>
        ) : (
          <>
            <span className="text-sm font-medium">{node.name}</span>
            <span className="text-xs text-gray-400">({node.count})</span>
            <span className="text-xs text-gray-300 ml-1">{node.source}</span>
            <button onClick={() => { setEditId(node.id); setEditName(node.name); }} className="p-1 text-gray-300 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity ml-auto">
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>
      {node.children?.map((child) => renderNode(child, depth + 1))}
    </div>
  );

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-800">分类管理</h1>
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        {tree.map((node) => renderNode(node, 0))}
        {tree.length === 0 && <p className="text-sm text-gray-400 text-center py-8">暂无分类数据</p>}
      </div>
    </div>
  );
}
