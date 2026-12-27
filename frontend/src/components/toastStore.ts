type ToastType = "success" | "error" | "info";

let showToastListener: ((message: string, type?: ToastType) => void) | null = null;

export function setToastListener(
  listener: ((message: string, type?: ToastType) => void) | null,
) {
  showToastListener = listener;
}

export function showToast(message: string, type: ToastType = "info") {
  showToastListener?.(message, type);
}
