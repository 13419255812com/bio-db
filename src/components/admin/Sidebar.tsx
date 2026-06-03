"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Link2, Tags, LogOut, Database } from "lucide-react";

const navItems = [
  { href: "/admin/dashboard", label: "面板", icon: LayoutDashboard },
  { href: "/admin/links", label: "数据管理", icon: Link2 },
  { href: "/admin/categories", label: "分类管理", icon: Tags },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 min-h-screen bg-gray-900 text-gray-300 flex flex-col">
      <div className="h-14 flex items-center gap-2 px-4 border-b border-gray-800">
        <Database className="w-5 h-5 text-blue-400" />
        <span className="font-bold text-white">Bio DB Admin</span>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                active ? "bg-gray-800 text-white" : "hover:bg-gray-800 hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t border-gray-800">
        <form action="/api/auth/logout" method="POST">
          <button
            type="submit"
            className="flex items-center gap-3 px-3 py-2 rounded-md text-sm hover:bg-gray-800 hover:text-white w-full transition-colors"
          >
            <LogOut className="w-4 h-4" />
            退出登录
          </button>
        </form>
      </div>
    </aside>
  );
}
