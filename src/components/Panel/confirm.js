// Opens the panel confirm dialog and runs onYes only after the user agrees.
// opts: { title, confirmLabel, danger }
import { bind } from "svelte-simple-modal";
import Confirm from "./Confirm.svelte";
import { modal } from "$services/store";

export const askConfirm = (message, onYes, opts = {}) =>
  modal.set(
    bind(Confirm, {
      message,
      ...opts,
      answer: (yes) => {
        modal.set(null);
        if (yes) onYes();
      },
    })
  );

// Shortcut for deletes: red icon and a "Sil" button
export const askDelete = (message, onYes) =>
  askConfirm(message, onYes, { title: "Silinsin mi?", confirmLabel: "Sil", danger: true });
