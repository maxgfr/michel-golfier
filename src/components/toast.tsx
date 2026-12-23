import { useEffect, type ReactElement } from "react";
import { CloseIcon } from "./icons";
import styles from "./toast.module.css";

export type ToastMessage = { title: string; description: string };

const DURATION_MS = 5000;

type Props = {
  message: ToastMessage | null;
  onClose: () => void;
};

export function Toast({ message, onClose }: Props): ReactElement {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onClose, DURATION_MS);
    return () => clearTimeout(timer);
    // A new message starts a new delay; a new callback does not
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message]);

  // The live region is always there: screen readers only announce what enters it
  return (
    <div role="status" className={styles.region}>
      {message && (
        <div className={styles.toast}>
          <div>
            <p className={styles.title}>{message.title}</p>
            <p className={styles.description}>{message.description}</p>
          </div>
          <button
            type="button"
            className={styles.close}
            aria-label="Fermer"
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </div>
      )}
    </div>
  );
}
