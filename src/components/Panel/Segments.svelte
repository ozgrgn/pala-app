<script>
  // Small segmented filter, e.g. Tümü / Aktif / Pasif with optional counts
  import { createEventDispatcher } from "svelte";

  export let options = []; // [{ label, value, count? }]
  export let value = undefined;
  export let label = "";

  const dispatch = createEventDispatcher();
  const pick = (v) => {
    if (v === value) return;
    value = v;
    dispatch("change", v);
  };
</script>

<div class="seg" role="group" aria-label={label}>
  {#if label}<span class="lbl">{label}</span>{/if}
  {#each options as o}
    <button type="button" class:on={o.value === value} on:click={() => pick(o.value)}>
      {o.label}
      {#if o.count !== undefined && o.count !== null}<small>{o.count}</small>{/if}
    </button>
  {/each}
</div>

<style>
  .seg {
    max-width: 100%;
    overflow-x: auto;
    scrollbar-width: none;
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 3px;
    background: #f3f0ec;
    border-radius: 10px;
  }
  .lbl {
    padding: 0 8px 0 6px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: #9a928c;
  }
  button {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 12px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    color: #5f5853;
    white-space: nowrap;
  }
  button:hover {
    color: #1c1a19;
  }
  button.on {
    background: #fff;
    color: #1c1a19;
    box-shadow: 0 1px 2px rgba(28, 26, 25, 0.12);
  }
  small {
    font-size: 11px;
    font-weight: 700;
    color: #9a928c;
  }
  button.on small {
    color: #bc0d0d;
  }
</style>
