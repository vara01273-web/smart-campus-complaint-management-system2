import React, { useState } from "react";
import { Bell, CheckCheck, MessageSquare, Info } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Notification } from "../types";

interface Props {
  notifications: Notification[];
  onMarkAllAsRead: () => void;
}

export default function NotificationsPopover({ notifications, onMarkAllAsRead }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="relative">
      {/* Bell Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2.5 text-on-surface-variant hover:bg-surface-container-high hover:text-primary rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary"
        aria-label="Toggle notifications"
        id="notification-bell"
      >
        <Bell className="w-5.5 h-5.5" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-error text-[10px] font-bold text-white ring-2 ring-surface-container-lowest animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Popover Menu */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop click to close */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 mt-2 w-80 sm:w-96 bg-surface-container-lowest border border-outline-variant shadow-xl rounded-xl z-50 overflow-hidden"
              id="notifications-popover-panel"
            >
              {/* Header */}
              <div className="p-4 border-b border-outline-variant flex items-center justify-between bg-surface-container-low">
                <div>
                  <h3 className="font-sans font-bold text-body-sm text-on-surface">Notifications</h3>
                  <p className="text-[11px] text-on-surface-variant/70 font-mono">
                    {unreadCount} unread message{unreadCount !== 1 && "s"}
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={() => {
                      onMarkAllAsRead();
                    }}
                    className="flex items-center gap-1.5 text-xs text-primary font-bold hover:underline"
                    id="mark-all-read-btn"
                  >
                    <CheckCheck className="w-4 h-4" />
                    Mark all read
                  </button>
                )}
              </div>

              {/* List Container */}
              <div className="max-h-96 overflow-y-auto divide-y divide-outline-variant/50">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-on-surface-variant flex flex-col items-center justify-center">
                    <Info className="w-8 h-8 text-outline mb-2 stroke-[1.5]" />
                    <p className="text-body-sm font-medium">No complaints history yet</p>
                    <p className="text-xs text-on-surface-variant/70 mt-1">Updates on your tickets will appear here.</p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-4 hover:bg-surface-container-low transition-colors duration-150 flex gap-3 ${
                        !n.read ? "bg-primary-container/5 font-medium border-l-2 border-primary" : ""
                      }`}
                    >
                      <div className="mt-0.5">
                        <div className={`p-1.5 rounded-lg ${
                          !n.read ? "bg-primary/10 text-primary" : "bg-surface-container-high text-on-surface-variant"
                        }`}>
                          <MessageSquare className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs text-on-surface leading-normal ${!n.read ? "font-semibold" : "font-normal"}`}>
                          {n.message}
                        </p>
                        <p className="text-[10px] text-outline font-mono mt-1.5">
                          {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(n.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
