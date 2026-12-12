'use client';

import { useEffect } from 'react';

export default function ConfirmModal({
  isOpen,
  title = 'Potwierdź operację',
  message = 'Czy na pewno chcesz kontynuować?',
  confirmLabel = 'Potwierdź',
  cancelLabel = 'Anuluj',
  isConfirming = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isConfirming) {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isConfirming, onCancel]);

  if (!isOpen) {
    return null;
  }

  return (
    <>
      <div className="modal-backdrop fade show" />
      <div
        className="modal fade show d-block"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        onClick={(event) => {
          if (event.target === event.currentTarget && !isConfirming) {
            onCancel();
          }
        }}
        data-testid="confirm-modal"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content shadow">
            <div className="modal-header">
              <h5 className="modal-title" id="confirm-modal-title">
                {title}
              </h5>
              <button
                type="button"
                className="btn-close"
                aria-label="Zamknij"
                disabled={isConfirming}
                onClick={onCancel}
                data-testid="confirm-modal-close"
              />
            </div>

            <div className="modal-body">
              <p className="mb-0" data-testid="confirm-modal-message">
                {message}
              </p>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={isConfirming}
                onClick={onCancel}
                data-testid="confirm-modal-cancel"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                className="btn btn-danger"
                disabled={isConfirming}
                onClick={onConfirm}
                data-testid="confirm-modal-confirm"
              >
                {isConfirming ? 'Usuwanie...' : confirmLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
