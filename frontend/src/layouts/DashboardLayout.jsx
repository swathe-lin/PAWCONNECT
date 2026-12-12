import React, { useState } from "react";
import {
  Heart,
  Menu,
  X,
  Bell,
  LogOut,
  ChevronRight,
  User,
} from "lucide-react";

export default function DashboardLayout({
  roleTitle,
  navItems = [],
  activeTab,
  onSelectTab,
  user,
  onLogout,
  notifications = [],
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const displayName =
    user?.fullName || user?.name || user?.username || "PawConnect Member";
  const activeNav =
    navItems.find((item) => item.id === activeTab) || navItems[0];

  const handleNavClick = (id) => {
    onSelectTab(id);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F4F7FC] text-[#1E293B] flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-68 transform bg-[#172554] text-white transition-transform duration-200 lg:static lg:translate-x-0 flex flex-col justify-between ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          <div className="flex items-center justify-between border-b border-blue-900/80 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB] text-white">
                <Heart className="h-5 w-5 fill-current" />
              </div>
              <div>
                <span className="block text-base font-bold tracking-tight">
                  PawConnect
                </span>
                <span className="block text-[11px] font-medium uppercase tracking-wider text-blue-200">
                  {roleTitle}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1 text-blue-200 hover:bg-blue-900 hover:text-white lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="mt-3 space-y-1 px-3 pb-4 overflow-y-auto max-h-[calc(100vh-150px)]">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === activeTab;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#2563EB] text-white shadow-sm"
                      : "text-blue-100 hover:bg-blue-900/70 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    {Icon && <Icon className="h-4 w-4 shrink-0" />}
                    <span>{item.label}</span>
                  </span>
                  {item.badge > 0 && (
                    <span className="rounded-full bg-white/15 px-2 py-0.5 text-xs font-semibold text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-blue-900/80 p-3">
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-blue-100 hover:bg-red-500/20 hover:text-red-200 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-1.5 text-sm">
              <span className="font-medium text-[#64748B]">{roleTitle}</span>
              <ChevronRight className="h-4 w-4 text-slate-400" />
              <span className="font-semibold text-[#172554]">
                {activeNav?.label || "Dashboard"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 hover:text-[#172554]"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {notifications.length > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#2563EB]" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-lg z-30">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Notifications
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-[#2563EB] hover:underline"
                    >
                      Close
                    </button>
                  </div>
                  <div className="mt-2 max-h-64 overflow-y-auto space-y-2">
                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-slate-500">
                        No new notifications.
                      </p>
                    ) : (
                      notifications.map((n, i) => (
                        <div
                          key={n.id || i}
                          className="rounded-lg bg-[#F4F7FC] p-2.5 text-xs"
                        >
                          <p className="font-medium text-[#1E293B]">{n.title}</p>
                          {n.detail && (
                            <p className="mt-0.5 text-[#64748B]">{n.detail}</p>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-[#F4F7FC] py-1 pl-2 pr-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2563EB]">
                <User className="h-4 w-4" />
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-semibold text-[#1E293B] leading-tight">
                  {displayName}
                </p>
                <p className="text-[11px] text-[#64748B] leading-tight">
                  {user?.role || roleTitle}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}