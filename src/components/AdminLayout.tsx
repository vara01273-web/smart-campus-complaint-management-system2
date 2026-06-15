import React, { useState } from "react";
import {
  ShieldAlert,
  LayoutDashboard,
  ClipboardList,
  FolderTree,
  LogOut,
  Menu,
  HelpCircle,
  Bell,
  Search,
  Plus
} from "lucide-react";
import { User } from "../types";

interface Props {
  user: User;
  onLogout: () => void;
  currentPage: string;
  setCurrentPage: (page: string) => void;
  children: React.ReactNode;
}

export default function AdminLayout({
  user,
  onLogout,
  currentPage,
  setCurrentPage,
  children
}: Props) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navItems = [
    { id: "admin-dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "admin-complaints", label: "Complaints", icon: ClipboardList },
  ];

  return (
    <div className="min-h-screen bg-background text-on-surface font-sans flex flex-col">
      {/* Top Header Navbar */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-6 md:px-10 h-16 bg-white border-b border-slate-200 shadow-sm shrink-0">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-1.5 rounded-lg md:hidden text-slate-500 hover:bg-slate-50 transition-colors focus:ring-2 focus:ring-blue-500/20"
            aria-label="Open split menu"
            id="mobile-admin-sidebar-toggle"
          >
            <Menu className="w-6 h-6" />
          </button>

          <span 
            onClick={() => setCurrentPage("admin-dashboard")}
            className="text-xl font-bold text-slate-800 tracking-tight uppercase cursor-pointer hover:opacity-90 select-none font-sans"
            id="admin-logo"
          >
            SmartCampus
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-600 font-mono text-[10px] font-semibold uppercase tracking-wider border border-rose-100">
            COORDINATOR
          </span>
        </div>

        {/* Header Right Content */}
        <div className="flex items-center gap-3 md:gap-5">
          <div className="hidden lg:flex relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Query complaint database..."
              className="pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs w-72 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all"
            />
          </div>

          <button
            onClick={() => alert("Notification Center: All student actions are synchronized directly. Trigger notifications automatically when you change ticket state keys.")}
            className="p-2 text-slate-400 hover:bg-slate-50 rounded-full transition-colors relative"
            aria-label="Admin alerts"
            id="admin-alerts"
          >
            <Bell className="w-5.5 h-5.5 text-slate-400" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border border-white"></span>
          </button>

          <div className="h-8 w-[1px] bg-slate-200 hidden sm:block"></div>

          {/* User Profile */}
          <div className="flex items-center gap-2">
            <img
              alt="Admin Profile photo"
              className="w-8.5 h-8.5 rounded-full object-cover border border-slate-200 select-none shadow-sm"
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=0f172a&color=ffffff&bold=true`}
            />
            <div className="hidden lg:block text-left">
              <span className="block text-xs font-semibold text-slate-800 leading-tight font-sans">{user.name}</span>
              <span className="block text-[10px] text-slate-500 font-mono tracking-wider">System Coordinator</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main content body with Sidebar Drawer */}
      <div className="flex flex-1 pt-16 relative">
        {/* Dynamic Admin Sidebar */}
        <aside
          className={`fixed md:sticky top-16 left-0 h-[calc(100vh-64px)] w-[280px] bg-slate-900 border-r border-slate-800 text-[#f3f4f6] flex flex-col justify-between py-6 z-40 shadow-xl transition-transform duration-300 ${
            isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
          }`}
          id="admin-sidebar"
        >
          {isSidebarOpen && (
            <div
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-slate-950/40 z-[-1] md:hidden"
            />
          )}

          <div className="flex flex-col flex-1">
            {/* Admin Header */}
            <div className="px-6 mb-6">
              <div className="flex items-center gap-3 py-3 border-b border-slate-800">
                <div className="w-8 h-8 rounded-lg bg-rose-500 flex items-center justify-center select-none text-white font-bold shrink-0">
                  <ShieldAlert className="w-4.5 h-4.5 stroke-[2]" />
                </div>
                <div>
                  <p className="text-white font-semibold font-sans text-sm tracking-tight">Admin Console</p>
                  <p className="text-slate-500 text-[10px] font-mono tracking-wider uppercase">Smart Campus Ops</p>
                </div>
              </div>
            </div>

            {/* Nav Menu Items */}
            <nav className="flex-1 space-y-1.5 px-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id || (item.id === "admin-complaints" && currentPage === "admin-complaint-details");
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setCurrentPage(item.id);
                      setIsSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 mx-0 rounded-xl transition-all duration-200 group text-left border ${
                      isActive
                        ? "bg-blue-600/10 text-blue-400 border-blue-500/20 font-medium"
                        : "text-slate-400 border-transparent hover:text-white hover:bg-slate-800/50"
                    }`}
                    id={`admin-nav-${item.id}`}
                  >
                    <Icon className="w-5 h-5 stroke-[2] shrink-0" />
                    <span className="font-sans text-xs font-semibold">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Footer controls for Admin */}
          <div className="px-4 space-y-1 mt-auto border-t border-slate-800 pt-4">
            <button
              onClick={() => {
                alert("SmartCampus Administrator Support System:\n📧 security-governance@smartcampus.edu\n📞 Priority Dial: Exp 9911");
              }}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all text-left"
              id="admin-support-btn"
            >
              <HelpCircle className="w-5 h-5 opacity-80" />
              <span className="font-sans text-xs font-semibold">Admin Help</span>
            </button>
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-all text-left"
              id="admin-signout-btn"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-sans text-xs font-semibold">Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Content panel */}
        <main className="flex-1 min-h-[calc(100vh-64px)] px-4 py-6 md:p-8 bg-slate-50 overflow-x-hidden">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      {/* Sticky Bottom Footer */}
      <footer className="w-full border-t border-slate-200 py-4 bg-white px-4 md:px-10 flex flex-col sm:flex-row justify-between items-center gap-3 font-sans mt-auto text-xs text-slate-500">
        <div>
          <span>© 2026 SmartCampus Governance — Admin Portal Console.</span>
        </div>
        <div className="flex gap-4 md:gap-6">
          <a href="#" onClick={(e) => e.preventDefault()} className="hover:underline">Governance Manual</a>
          <a href="#" onClick={(e) => e.preventDefault()} className="hover:underline">System Logs</a>
          <a href="#" onClick={(e) => e.preventDefault()} className="hover:underline">Security Protocols</a>
        </div>
      </footer>
    </div>
  );
}
