import { useEffect, useState } from "react";
import { CheckCircle, AlertCircle, X } from "lucide-react";
import { setToastListener } from "./toastStore";

type ToastType = "success" | "error" | "info";

interface ToastMessage {
  id: number;
  message: string;
  type: ToastType;
}

let toastId = 0;
export function ToastHost() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    setToastListener((message, type = "info") => {
      const id = ++toastId;
      setToasts((current) => [...current, { id, message, type }]);
      window.setTimeout(() => {
        setToasts((current) => current.filter((toast) => toast.id !== id));
      }, 4000);
    });

    return () => {
      setToastListener(null);
    };
  }, []);

  const removeToast = (id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  };

  return (
    <div
      aria-live="polite"
      aria-label="Pemberitahuan"
      style={{
        position: "fixed",
        left: "50%",
        bottom: 24,
        transform: "translateX(-50%)",
        zIndex: 1000,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        width: "min(420px, calc(100vw - 32px))",
      }}
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            minHeight: 52,
            padding: "12px 14px",
            borderRadius: 12,
            backgroundColor: "#E88BA8",
            color: "#FFFFFF",
            border: "1px solid rgba(255,255,255,0.45)",
            boxShadow: "0 10px 30px rgba(41,35,42,0.24)",
            fontFamily: '"Poppins", system-ui, sans-serif',
            fontSize: "0.88rem",
            fontWeight: 600,
          }}
        >
          {toast.type === "success"
            ? <CheckCircle size={19} />
            : toast.type === "error"
              ? <AlertCircle size={19} />
              : <AlertCircle size={19} />}
          <span style={{ flex: 1 }}>{toast.message}</span>
          <button
            type="button"
            onClick={() => removeToast(toast.id)}
            aria-label="Tutup pemberitahuan"
            style={{
              width: 28,
              height: 28,
              border: "none",
              borderRadius: "50%",
              background: "rgba(255,255,255,0.18)",
              color: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
