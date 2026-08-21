import { Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import Sidebar from "./Sidebar";
import ThemeToggle from "./ThemeToggle";
import NotificationBell from "./NotificationBell";
import type { RootState } from "../store/store";

export default function PortalLayout({ title }: { title: string }) {
  const { role, username } = useSelector((s: RootState) => s.auth);

  return (
    <div className="flex h-screen bg-[var(--color-bg)]">
      <Sidebar role={role || "job_seeker"} username={username} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] px-8 py-4">
          <h1 className="font-display text-lg font-semibold">{title}</h1>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <NotificationBell />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto px-8 py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
