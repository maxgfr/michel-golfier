import { useEffect, useRef, type ReactElement, type ReactNode } from "react";
import { CloseIcon } from "./icons";
import styles from "./dialog.module.css";

type Props = {
  label: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
};

/**
 * Modal shown as long as it is mounted. The native element keeps the focus inside,
 * closes on Escape and gives the focus back to the control that opened it.
 */
export function Dialog({
  label,
  onClose,
  children,
  className = "",
}: Props): ReactElement {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`${styles.dialog} ${className}`}
      onClose={onClose}
      onClick={(event) => {
        // The dialog itself is only hit outside its content
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      {children}
      <button
        type="button"
        className={styles.close}
        aria-label="Fermer"
        onClick={() => ref.current?.close()}
      >
        <CloseIcon />
      </button>
    </dialog>
  );
}
