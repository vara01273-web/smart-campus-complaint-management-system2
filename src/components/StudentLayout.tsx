import React, { useState } from "react";
import {
  School,
  LayoutDashboard,
  Plus,
  HelpCircle,
  LogOut,
  Menu,
  X,
  PlusCircle,
  BookOpen
} from "lucide-react";
import { User, Notification } from "../types";
import NotificationsPopover from "./NotificationsPopover";

interface Props {
  user: User;
  onLogout: () => void;
  currentPage: string;
  setCurrentPage: (page: string) => void;
  notifications: Notification[];
  onMarkAllAsRead: () => void;
  children: React.ReactNode;
}

export default function StudentLayout({
  user,
  onLogout,
  currentPage,
  setCurrentPage,
  notifications,
  onMarkAllAsRead,
  children
}: Props) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navItems = [
    { id: "student-dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "my-complaints", label: "My Complaints", icon: BookOpen },
    { id: "submit-complaint", label: "Submit Complaint", icon: PlusCircle },
  ];

  return (
    <div className="min-h-screen bg-background text-on-surface font-sans flex flex-col">
      {/* Top Header Navbar */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-6 md:px-10 h-16 bg-white border-b border-slate-200 shadow-sm shrink-0">
        <div className="flex items-center gap-4">
          {/* Mobile menu toggle */}
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-1.5 rounded-lg md:hidden text-slate-500 hover:bg-slate-50 transition-colors focus:ring-2 focus:ring-blue-500/20"
            aria-label="Open menu"
            id="mobile-sidebar-toggle"
          >
            <Menu className="w-6 h-6" />
          </button>

          <span 
            onClick={() => setCurrentPage("student-dashboard")}
            className="text-xl font-bold text-slate-800 tracking-tight uppercase cursor-pointer hover:opacity-90 select-none font-sans"
            id="logo-brand-header"
          >
            SmartCampus
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-600 font-mono text-[10px] font-semibold uppercase tracking-wider">
            STUDENT
          </span>
        </div>

        {/* Topbar Right Operations */}
        <div className="flex items-center gap-3 md:gap-5">
          {/* Header search is responsive */}
          <div className="hidden lg:flex relative">
            <input
              type="text"
              placeholder="Search resource guides..."
              className="pl-4 pr-10 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs w-64 focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all outline-none"
            />
          </div>

          <NotificationsPopover
            notifications={notifications}
            onMarkAllAsRead={onMarkAllAsRead}
          />

          <button
            onClick={() => alert("SmartCampus Guide: For standard queries, view shortcuts or submit a detailed ticket. For emergency safety hazards, contact Campus Security at 911.")}
            className="p-2 text-slate-400 hover:bg-slate-50 hover:text-blue-600 rounded-full transition-all focus:outline-none"
            aria-label="Help"
            id="help-guide-btn"
          >
            <HelpCircle className="w-5.5 h-5.5" />
          </button>

          <div className="h-8 w-[1px] bg-slate-200 hidden sm:block"></div>

          {/* User profile photo column */}
          <div className="flex items-center gap-2">
            <img
              alt="Student avatar"
              className="w-8.5 h-8.5 rounded-full object-cover border border-slate-200 select-none shadow-sm"
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=2563eb&color=ffffff&bold=true`}
            />
            <div className="hidden lg:block text-left">
              <span className="block text-xs font-semibold text-slate-800 leading-tight font-sans">{user.name}</span>
              <span className="block text-[10px] text-slate-500 font-mono tracking-wider">{user.email}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Body with Sidebar Drawer */}
      <div className="flex flex-1 pt-16 relative">
        {/* Sidebar container - desktop fixed, mobile sliding drawer */}
        <aside
          className={`fixed md:sticky top-16 left-0 h-[calc(100vh-64px)] w-[280px] bg-slate-900 border-r border-slate-800 text-[#f3f4f6] flex flex-col justify-between py-6 z-40 shadow-xl transition-transform duration-300 ${
            isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
          }`}
          id="student-sidebar"
        >
          {/* Back curtains on mobile */}
          {isSidebarOpen && (
            <div
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-slate-950/40 z-[-1] md:hidden"
            />
          )}

          <div className="flex flex-col flex-1">
            {/* Header section on Sidebar */}
            <div className="px-6 mb-6">
              <div className="flex items-center gap-3 py-3 border-b border-slate-800">
                <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center select-none text-white font-bold shrink-0">
                  <School className="w-4.5 h-4.5 stroke-[2]" />
                </div>
                <div>
                  <p className="text-white font-semibold font-sans text-sm tracking-tight">SmartCampus</p>
                  <p className="text-slate-500 text-[10px] font-mono tracking-wider uppercase">Student Portal</p>
                </div>
              </div>
            </div>

            {/* Nav Menu */}
            <nav className="flex-1 space-y-1.5 px-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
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
                    id={`nav-${item.id}`}
                  >
                    <Icon className="w-5 h-5 stroke-[2] shrink-0" />
                    <span className="font-sans text-xs font-semibold">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Quick submit complaint trigger */}
            <div className="px-6 mt-6">
              <button
                onClick={() => {
                  setCurrentPage("submit-complaint");
                  setIsSidebarOpen(false);
                }}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-sans text-xs font-medium py-3 px-4 rounded-lg flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 active:scale-95 transition-all outline-none border border-transparent"
                id="sidebar-quick-submit-btn"
              >
                <Plus className="w-4 h-4 text-white" />
                Submit New Complaint
              </button>
            </div>
          </div>

          {/* Footer menu */}
          <div className="px-4 space-y-1 mt-auto border-t border-slate-800 pt-4">
            <button
              onClick={() => {
                alert("Campus Support Hotline:\n📧 support@smartcampus.edu\n📞 Ext: 4402 (Admin Block)");
              }}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all text-left"
              id="sidebar-support-btn"
            >
              <HelpCircle className="w-5 h-5 opacity-80" />
              <span className="font-sans text-xs font-semibold">Tech Support</span>
            </button>
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-all text-left"
              id="sidebar-signout-btn"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-sans text-xs font-semibold">Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Content Container Body */}
        <main className="flex-1 min-h-[calc(100vh-64px)] px-4 py-6 md:p-8 bg-slate-50 overflow-x-hidden">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      {/* Sticky Bottom Footer */}
      <footer className="w-full border-t border-slate-200 py-4 bg-white px-4 md:px-10 flex flex-col sm:flex-row justify-between items-center gap-3 font-sans mt-auto text-xs text-slate-500">
        <div>
          <span>© 2026 SmartCampus Governance. All rights reserved.</span>
        </div>
        <div className="flex gap-4 md:gap-6">
          <a href="#" onClick={(e) => e.preventDefault()} className="hover:underline">Support Center</a>
          <a href="#" onClick={(e) => e.preventDefault()} className="hover:underline">Privacy Charter</a>
          <a href="#" onClick={(e) => e.preventDefault()} className="hover:underline flex items-center gap-1">University Terms of Use</a>
        </div>
      </footer>
    </div>
  );
}
