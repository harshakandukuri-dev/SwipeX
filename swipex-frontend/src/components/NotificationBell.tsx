import { useEffect, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, CheckCheck, UserPlus, Repeat, Sparkles, Megaphone } from "lucide-react";
import { listNotifications, unreadCount, markRead, markAllRead } from "../services/notifications";
import type { Notification } from "../types";

const POLL_MS = 20000;

const TYPE_ICON: Record<Notification["type"], React.ComponentType<{ size?: number }>> = {
  NEW_APPLICANT: UserPlus,
  STATUS_CHANGE: Repeat,
  NEW_MATCH: Sparkles,
  SYSTEM: Megaphone,
};

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const refreshCount = useCallback(() => {
    unreadCount()
      .then((res) => setCount(res.data.unread))
      .catch(() => {});
  }, []);

  useEffect(() => {
    refreshCount();
    const id = window.setInterval(refreshCount, POLL_MS);
    return () => window.clearInterval(id);
  }, [refreshCount]);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function toggleOpen() {
    const next = !open;
    setOpen(next);
    if (next) {
      setLoading(true);
      listNotifications()
        .then((res) => setItems(res.data))
        .finally(() => setLoading(false));
    }
  }

  async function handleItemClick(n: Notification) {
    if (!n.is_read) {
      try {
        await markRead(n.id);
        setItems((prev) => prev.map((it) => (it.id === n.id ? { ...it, is_read: true } : it)));
        setCount((c) => Math.max(0, c - 1));
      } catch {
        // non-critical
      }
    }
    setOpen(false);
    if (n.link) navigate(n.link);
  }

  async function handleMarkAllRead() {
    try {
      await markAllRead();
      setItems((prev) => prev.map((it) => ({ ...it, is_read: true })));
      setCount(0);
    } catch {
      // non-critical
    }
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={toggleOpen}
        aria-label="Notifications"
        className="relative rounded-full p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)]"
      >
        <Bell size={20} />
        {count > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="card-surface absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-[var(--color-border)] shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-4 py-3">
              <p className="font-display text-sm font-semibold">Notifications</p>
              {count > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="flex items-center gap-1 text-xs font-medium text-[var(--color-accent-light)] hover:underline"
                >
                  <CheckCheck size={13} /> Mark all read
                </button>
              )}
            </div>

            <div className="max-h-96 overflow-y-auto">
              {loading && <p className="px-4 py-6 text-center text-xs text-[var(--color-text-muted)]">Loading...</p>}
              {!loading && items.length === 0 && (
                <p className="px-4 py-8 text-center text-sm text-[var(--color-text-muted)]">You're all caught up.</p>
              )}
              {!loading &&
                items.map((n) => {
                  const Icon = TYPE_ICON[n.type];
                  return (
                    <button
                      key={n.id}
                      onClick={() => handleItemClick(n)}
                      className={`flex w-full items-start gap-3 border-b border-[var(--color-border)] px-4 py-3 text-left text-sm transition-colors last:border-b-0 hover:bg-[var(--color-surface-2)] ${
                        n.is_read ? "" : "bg-[var(--color-accent)]/5"
                      }`}
                    >
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent)]/10 text-[var(--color-accent-light)]">
                        <Icon size={15} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate font-medium text-[var(--color-text)]">{n.title}</p>
                          {!n.is_read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-accent-light)]" />}
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-xs text-[var(--color-text-muted)]">{n.message}</p>
                        <p className="mt-1 text-[10px] uppercase tracking-wide text-[var(--color-text-muted)]/70">
                          {timeAgo(n.created_at)}
                        </p>
                      </div>
                    </button>
                  );
                })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
