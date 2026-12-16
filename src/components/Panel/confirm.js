// Opens the shared confirm modal and runs onYes only after the user agrees
import { bind } from "svelte-simple-modal";
import Alert from "$components/Alert.svelte";
import { modal } from "$services/store";

export const askConfirm = (message, onYes) =>
  modal.set(
    bind(Alert, {
      message,
      answer: (yes) => {
        modal.set(null);
        if (yes) onYes();
      },
    })
  );
