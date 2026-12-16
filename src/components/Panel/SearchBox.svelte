<script>
  // Search input that reports the term after the user stops typing,
  // so a list is not reloaded on every keystroke
  import { createEventDispatcher, onDestroy } from "svelte";

  export let value = "";
  export let placeholder = "Ara";
  export let delay = 350;

  const dispatch = createEventDispatcher();
  let text = value || "";
  let timer;
  // Follow outside changes, e.g. a "clear filters" button
  let seen = value;
  $: if (value !== seen) {
    seen = value;
    text = value || "";
  }

  const emit = () => {
    clearTimeout(timer);
    const term = text.trim();
    if (term === (value || "")) return;
    value = term;
    dispatch("search", term);
  };
  const onInput = () => {
    clearTimeout(timer);
    timer = setTimeout(emit, delay);
  };
  const clear = () => {
    text = "";
    emit();
  };
  onDestroy(() => clearTimeout(timer));
</script>

<label class="sb">
  <i class="bi bi-search" />
  <input
    type="search"
    bind:value={text}
    {placeholder}
    on:input={onInput}
    on:keydown={(e) => e.key === "Enter" && (e.preventDefault(), emit())}
  />
  {#if text}
    <button type="button" title="Temizle" on:click={clear}><i class="bi bi-x-lg" /></button>
  {/if}
</label>

<style>
  .sb {
    position: relative;
    display: flex;
    align-items: center;
    min-width: min(240px, 100%);
    flex: 1;
    max-width: 360px;
  }
  .sb > i {
    position: absolute;
    left: 12px;
    color: #9a928c;
    font-size: 14px;
    pointer-events: none;
  }
  input {
    width: 100%;
    border: 1px solid #ddd8d1;
    border-radius: 10px;
    padding: 8px 34px 8px 36px;
    font-size: 14px;
    color: #1c1a19;
    background: #fff;
  }
  input::-webkit-search-cancel-button {
    display: none;
  }
  input:focus {
    outline: none;
    border-color: #bc0d0d;
    box-shadow: 0 0 0 3px rgba(188, 13, 13, 0.12);
  }
  button {
    position: absolute;
    right: 8px;
    width: 24px;
    height: 24px;
    border-radius: 6px;
    color: #9a928c;
    font-size: 12px;
  }
  button:hover {
    background: #f3f0ec;
    color: #1c1a19;
  }
</style>
