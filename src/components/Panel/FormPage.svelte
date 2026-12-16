<script>
  // Shared shell for the panel "add" pages: back link, title, sections in the
  // default slot and a sticky footer that says what is still missing.
  import { navigate } from "svelte-navigator";

  export let title = "";
  export let subtitle = "";
  export let backHref = "";
  export let backLabel = "Listeye dön";
  // Labels of required fields that are still empty; Save stays disabled until it is empty
  export let missing = [];
  export let saving = false;
  export let saveLabel = "Kaydet";
  // Optional second action, e.g. "Kaydet ve yeni ekle"
  export let saveAndNewLabel = "";
  export let onSave = () => {};
  export let onSaveAndNew = null;

  $: blocked = saving || missing.length > 0;
</script>

<div class="fp">
  <div class="fp-top">
    {#if backHref}
      <button type="button" class="fp-back" on:click={() => navigate(backHref)}>
        <i class="bi bi-arrow-left" />
        {backLabel}
      </button>
    {/if}
  </div>

  <form class="fp-card" on:submit|preventDefault={() => !blocked && onSave()}>
    <header class="fp-head">
      <div>
        <h1>{title}</h1>
        {#if subtitle}<p>{subtitle}</p>{/if}
      </div>
      <slot name="head" />
    </header>

    <div class="fp-body">
      <slot />
    </div>

    <footer class="fp-foot">
      <div class="fp-status">
        {#if missing.length}
          <i class="bi bi-info-circle" />
          <span>Eksik: <b>{missing.join(", ")}</b></span>
        {:else}
          <i class="bi bi-check-circle ok" />
          <span class="ok">Kaydetmeye hazır</span>
        {/if}
      </div>
      <div class="fp-actions">
        {#if saveAndNewLabel && onSaveAndNew}
          <button
            type="button"
            class="fp-btn ghost"
            disabled={blocked}
            on:click={() => onSaveAndNew()}>{saveAndNewLabel}</button
          >
        {/if}
        <button type="submit" class="fp-btn primary" disabled={blocked}>
          {saving ? "Kaydediliyor..." : saveLabel}
        </button>
      </div>
    </footer>
  </form>
</div>

<style>
  .fp {
    position: relative;
    z-index: 1;
    padding: 16px 8px 48px;
    max-width: 1180px;
  }
  @media (min-width: 1024px) {
    .fp {
      padding: 16px 16px 48px;
    }
  }
  .fp-top {
    min-height: 40px;
    margin-bottom: 12px;
  }
  .fp-back {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: rgba(255, 255, 255, 0.12);
    color: #fff;
    border: 1px solid rgba(255, 255, 255, 0.25);
    border-radius: 10px;
    padding: 8px 14px;
    font-size: 13px;
    font-weight: 600;
    backdrop-filter: blur(4px);
  }
  .fp-back:hover {
    background: rgba(255, 255, 255, 0.22);
  }
  .fp-card {
    background: #fff;
    border-radius: 16px;
    box-shadow: 0 1px 2px rgba(28, 26, 25, 0.06), 0 10px 30px rgba(28, 26, 25, 0.08);
  }
  .fp-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    padding: 22px 28px 18px;
    border-bottom: 1px solid #f0ece6;
  }
  .fp-head h1 {
    font-size: 20px;
    font-weight: 800;
    color: #1c1a19;
    letter-spacing: -0.01em;
  }
  .fp-head p {
    margin-top: 2px;
    font-size: 13px;
    color: #7a726d;
  }
  .fp-body {
    padding: 8px 28px 8px;
  }
  .fp-foot {
    position: sticky;
    bottom: 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
    padding: 14px 28px;
    background: rgba(255, 255, 255, 0.96);
    backdrop-filter: blur(6px);
    border-top: 1px solid #f0ece6;
    border-radius: 0 0 16px 16px;
    z-index: 5;
  }
  .fp-status {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: #9a5b00;
  }
  .fp-status .ok {
    color: #1e7a45;
  }
  .fp-actions {
    display: flex;
    gap: 10px;
  }
  .fp-btn {
    border-radius: 10px;
    padding: 10px 20px;
    font-size: 14px;
    font-weight: 700;
    transition: background 0.15s, opacity 0.15s;
  }
  .fp-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  .fp-btn.primary {
    background: #bc0d0d;
    color: #fff;
  }
  .fp-btn.primary:not(:disabled):hover {
    background: #9e0a0a;
  }
  .fp-btn.ghost {
    background: #fff;
    color: #1c1a19;
    border: 1px solid #ddd8d1;
  }
  .fp-btn.ghost:not(:disabled):hover {
    border-color: #1c1a19;
  }

  /* Shared input look for every add page */
  .fp :global(.pf-input) {
    width: 100%;
    border: 1px solid #ddd8d1;
    border-radius: 10px;
    padding: 9px 12px;
    font-size: 14px;
    color: #1c1a19;
    background: #fff;
    box-shadow: none;
  }
  .fp :global(.pf-input:focus) {
    outline: none;
    border-color: #bc0d0d;
    box-shadow: 0 0 0 3px rgba(188, 13, 13, 0.12);
  }
  .fp :global(.pf-input::placeholder) {
    color: #b3aca5;
  }
  .fp :global(.pf-input.invalid) {
    border-color: #e0a3a3;
    background: #fffafa;
  }
  .fp :global(textarea.pf-input) {
    min-height: 84px;
    resize: vertical;
  }
  .fp :global(.pf-grid) {
    display: grid;
    gap: 16px;
    grid-template-columns: repeat(12, minmax(0, 1fr));
  }
  .fp :global(.span-12) { grid-column: span 12; }
  .fp :global(.span-8) { grid-column: span 12; }
  .fp :global(.span-6) { grid-column: span 12; }
  .fp :global(.span-4) { grid-column: span 12; }
  .fp :global(.span-3) { grid-column: span 6; }
  .fp :global(.span-2) { grid-column: span 6; }
  @media (min-width: 900px) {
    .fp :global(.span-8) { grid-column: span 8; }
    .fp :global(.span-6) { grid-column: span 6; }
    .fp :global(.span-4) { grid-column: span 4; }
    .fp :global(.span-3) { grid-column: span 3; }
    .fp :global(.span-2) { grid-column: span 2; }
  }
</style>
