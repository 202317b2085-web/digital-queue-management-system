import React from "react";
import "./HoldConfirmationDialog.css";

const HoldConfirmationDialog = ({ isOpen, token, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div
      className="dqms-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dqms-modal-title"
    >
      <div className="dqms-modal-backdrop" onClick={onCancel} />
      <div className="dqms-modal-content" role="document">
        <header className="dqms-modal-header">
          <div className="dqms-modal-icon">⚠️</div>
          <h3 id="dqms-modal-title" className="dqms-modal-title">
            Hold Token Confirmation
          </h3>
        </header>

        <div className="dqms-modal-body">
          <p className="dqms-modal-text">
            Token: <strong>{token?.tokenNumber || token?.id}</strong> will be
            put on hold.
          </p>
          <p className="dqms-modal-sub">
            This customer can finish their transaction later and will not lose
            their place in queue.
          </p>
        </div>

        <footer className="dqms-modal-footer">
          <button
            className="dqms-modal-btn dqms-modal-btn-cancel"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="dqms-modal-btn dqms-modal-btn-confirm"
            onClick={onConfirm}
          >
            Confirm
          </button>
        </footer>
      </div>
    </div>
  );
};

export default HoldConfirmationDialog;
