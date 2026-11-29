"use client";

import { useRef } from "react";
import styles from "@/components/admin/admin.module.css";
import { reviewInitiativeAction } from "@/app/actions/admin";

export function RejectMsg({ id, name }: { id: string; name: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = `reject-title-${id}`;

  async function handleSubmit(formData: FormData) {
    await reviewInitiativeAction(formData);
    ref.current?.close();
  }

  return (
    <>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => ref.current?.showModal()}
      >
        Reject
        <span className="visually-hidden"> {name}</span>
      </button>

      <dialog ref={ref} aria-labelledby={titleId} className={styles.dialog}>
        <form action={handleSubmit} className="stack">
          <h3 id={titleId}>Reject {name}</h3>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="decision" value="reject" />

          <label htmlFor={`reason-${id}`}>Reason (sent to the proposer)</label>
          <textarea
            id={`reason-${id}`}
            name="reason"
            required
            maxLength={1000}
            rows={5}
          />

          <div>
            <button type="submit" className="btn btn-primary btn-sm">
              Confirm
            </button>

            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => ref.current?.close()}
            >
              Cancel
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
