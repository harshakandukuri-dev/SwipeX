import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from "lucide-react";
import { useToast, type ToastType } from "../context/ToastContext";

const STYLES: Record<ToastType, { icon: React.ComponentType<{ size?: number }>; classes: string }> = {
  success: { icon: CheckCircle2, classes: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" },
  error: { icon: XCircle, classes: "border-red-500/40 bg-red-500/10 text-red-300" },
  info: { icon: Info, classes: "border-[var(--color-accent)]/40 bg-[var(--color-accent)]/10 text-[var(--color-accent-light)]" },
  warning: { icon: AlertTriangle, classes: "border-amber-500/40 bg-amber-500/10 text-amber-300" },
};

export default function ToastContainer() {
  const { toasts, dismiss } = useToast();

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-full max-w-sm flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => {
          const { icon: Icon, classes } = STYLES[t.type];
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.2 }}
              className={`card-surface pointer-events-auto flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm shadow-lg ${classes}`}
            >
              <Icon size={18} />
              <p className="flex-1 leading-snug text-[var(--color-text)]">{t.message}</p>
              <button
                onClick={() => dismiss(t.id)}
                className="text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                aria-label="Dismiss"
              >
                <X size={14} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
