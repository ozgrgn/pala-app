<script>
  // Shared shell for the panel list pages: title, add button, a toolbar slot
  // for search/filters, the table in the default slot, empty/loading states
  // and a pager. Pages keep their own data loading and pass the state in.
  import { createEventDispatcher } from "svelte";
  import { navigate } from "svelte-navigator";

  export let title = "";
  export let subtitle = "";
  export let addHref = "";
  export let addLabel = "Yeni ekle";
  export let loading = false;
  // Rows on the current page; 0 shows the empty state
  export let rows = 0;
  export let emptyText = "Henüz kayıt yok.";
  // Shown instead of emptyText when a search or filter is active
  export let filtered = false;
  // Paging; leave total at null for lists that load everything at once
  export let total = null;
  export let limit = 20;
  export let skip = 0;
  export let limits = [20, 50, 100];

  const dispatch = createEventDispatcher();

  $: pageCount = total ? Math.max(1, Math.ceil(total / limit)) : 1;
  $: page = Math.floor(skip / limit);
  $: from = total ? skip + 1 : 0;
  $: to = Math.min(skip + limit, total || 0);
  $: showPager = total !== null && (total > limits[0] || skip > 0);

  // Up to 7 page buttons around the current page, with first/last kept
  $: pageButtons = (() => {
    if (pageCount <= 7) return [...Array(pageCount).keys()];
    const out = new Set([0, pageCount - 1]);
    for (let i = page - 2; i <= page + 2; i++) if (i > 0 && i < pageCount - 1) out.add(i);
    const list = [...out].sort((a, b) => a - b);
    const withGaps = [];
    list.forEach((p, i) => {
      if (i && p - list[i - 1] > 1) withGaps.push(null);
      withGaps.push(p);
    });
    return withGaps;
  })();

  const go = (p) => {
    if (p < 0 || p >= pageCount || p === page) return;
    dispatch("page", p * limit);
  };
  const setLimit = (e) => dispatch("limit", Number(e.target.value));
</script>

<div class="lp">
  <div class="lp-top">
    <div class="lp-title">
      <h1>{title}</h1>
      {#if subtitle}<p>{subtitle}</p>{/if}
    </div>
    <div class="lp-top-actions">
      <slot name="actions" />
      {#if addHref}
        <button type="button" class="lp-add" on:click={() => navigate(addHref)}>
          <i class="bi bi-plus-lg" />
          {addLabel}
        </button>
      {/if}
    </div>
  </div>

  <div class="lp-card">
    {#if $$slots.tools}
      <div class="lp-tools"><slot name="tools" /></div>
    {/if}

    <div class="lp-body" class:dim={loading && rows > 0}>
      {#if loading && !rows}
        <div class="lp-state"><i class="bi bi-arrow-repeat spin" /> Yükleniyor...</div>
      {:else if !rows}
        <div class="lp-state">
          <i class="bi {filtered ? 'bi-search' : 'bi-inbox'} big" />
          <b>{filtered ? "Aramaya uyan kayıt yok." : emptyText}</b>
          {#if filtered}<span>Aramayı ya da filtreleri değiştirip tekrar dene.</span>{/if}
          {#if !filtered && addHref}
            <button type="button" class="lp-link" on:click={() => navigate(addHref)}>{addLabel}</button>
          {/if}
        </div>
      {:else}
        <div class="lp-scroll"><slot /></div>
      {/if}
    </div>

    {#if showPager && rows}
      <footer class="lp-foot">
        <span class="lp-range"><b>{from}–{to}</b> / {total}</span>
        <div class="lp-pages">
          <button type="button" class="pg" disabled={page === 0} on:click={() => go(page - 1)} title="Önceki">
            <i class="bi bi-chevron-left" />
          </button>
          {#each pageButtons as p}
            {#if p === null}
              <span class="gap">…</span>
            {:else}
              <button type="button" class="pg" class:on={p === page} on:click={() => go(p)}>{p + 1}</button>
            {/if}
          {/each}
          <button
            type="button"
            class="pg"
            disabled={page >= pageCount - 1}
            on:click={() => go(page + 1)}
            title="Sonraki"
          >
            <i class="bi bi-chevron-right" />
          </button>
        </div>
        <label class="lp-limit">
          Sayfada
          <select value={limit} on:change={setLimit}>
            {#each limits as l}<option value={l}>{l}</option>{/each}
          </select>
        </label>
      </footer>
    {/if}
  </div>
</div>

<style>
  .lp {
    position: relative;
    z-index: 1;
    padding: 16px 8px 48px;
  }
  @media (min-width: 1024px) {
    .lp {
      padding: 16px 16px 48px;
    }
  }
  .lp-top {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
    min-height: 52px;
    margin-bottom: 14px;
    color: #fff;
  }
  .lp-title h1 {
    font-size: 22px;
    font-weight: 800;
    letter-spacing: -0.01em;
  }
  .lp-title p {
    margin-top: 2px;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.72);
  }
  .lp-top-actions {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .lp-add {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: #fff;
    color: #bc0d0d;
    border-radius: 10px;
    padding: 9px 16px;
    font-size: 13px;
    font-weight: 700;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.18);
    transition: background 0.15s, color 0.15s;
  }
  .lp-add:hover {
    background: #bc0d0d;
    color: #fff;
  }
  .lp-card {
    background: #fff;
    border-radius: 16px;
    box-shadow: 0 1px 2px rgba(28, 26, 25, 0.06), 0 10px 30px rgba(28, 26, 25, 0.08);
    overflow: hidden;
  }
  @media (max-width: 600px) {
    .lp-tools,
    .lp-foot {
      padding-left: 12px;
      padding-right: 12px;
    }
    .lp-title h1 {
      font-size: 19px;
    }
  }
  .lp-tools {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    padding: 14px 18px;
    border-bottom: 1px solid #f0ece6;
  }
  .lp-body {
    transition: opacity 0.15s;
  }
  .lp-body.dim {
    opacity: 0.55;
    pointer-events: none;
  }
  .lp-scroll {
    overflow-x: auto;
  }
  .lp-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 56px 16px;
    color: #7a726d;
    font-size: 14px;
    text-align: center;
  }
  .lp-state b {
    color: #3a3533;
  }
  .lp-state span {
    font-size: 13px;
  }
  .lp-state .big {
    font-size: 28px;
    color: #c9c2bb;
  }
  .lp-link {
    margin-top: 6px;
    color: #bc0d0d;
    font-weight: 700;
    font-size: 13px;
  }
  .lp-link:hover {
    text-decoration: underline;
  }
  .lp-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    padding: 12px 18px;
    border-top: 1px solid #f0ece6;
    font-size: 13px;
    color: #7a726d;
  }
  .lp-range b {
    color: #1c1a19;
  }
  .lp-pages {
    display: flex;
    gap: 4px;
    align-items: center;
  }
  .pg {
    min-width: 32px;
    height: 32px;
    padding: 0 8px;
    border-radius: 8px;
    border: 1px solid #ece9e4;
    background: #fff;
    color: #3a3533;
    font-weight: 600;
  }
  .pg:hover:not(:disabled):not(.on) {
    border-color: #1c1a19;
  }
  .pg.on {
    background: #1c1a19;
    border-color: #1c1a19;
    color: #fff;
  }
  .pg:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  .gap {
    padding: 0 4px;
  }
  .lp-limit {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .lp-limit select {
    border: 1px solid #ddd8d1;
    border-radius: 8px;
    padding: 4px 28px 4px 10px;
    font-size: 13px;
    color: #1c1a19;
  }
  .spin {
    display: inline-block;
    animation: lpspin 1s linear infinite;
  }
  @keyframes lpspin {
    to {
      transform: rotate(360deg);
    }
  }

  /* Shared table look for every list page */
  .lp :global(.lp-table) {
    width: 100%;
    border-collapse: collapse;
  }
  .lp :global(.lp-table th) {
    text-align: left;
    padding: 10px 14px !important;
    white-space: nowrap;
  }
  .lp :global(.lp-table td) {
    padding: 12px 14px !important;
    vertical-align: middle;
    font-size: 13.5px;
    color: #2b2725;
  }
  .lp :global(.lp-table tbody tr.link) {
    cursor: pointer;
  }
  @media (max-width: 600px) {
    .lp :global(.lp-table .hide-sm) {
      display: none;
    }
  }
  .lp :global(.lp-table .r) {
    text-align: right;
  }
  .lp :global(.lp-table .c) {
    text-align: center;
  }
  .lp :global(.lp-table .nw) {
    white-space: nowrap;
  }
  .lp :global(.lp-table .strong) {
    font-weight: 700;
    color: #1c1a19;
  }
  .lp :global(.lp-table .muted) {
    color: #9a928c;
  }
  .lp :global(.lp-table .sub) {
    display: block;
    font-size: 12px;
    color: #9a928c;
    font-weight: 500;
  }
  .lp :global(.lp-table .mono) {
    font-variant-numeric: tabular-nums;
  }
  .lp :global(.lp-table .thumb) {
    width: 44px;
    height: 44px;
    object-fit: cover;
    border-radius: 8px;
    background: #f3f0ec;
    border: 1px solid #ece9e4;
  }
  .lp :global(.lp-table .thumb.wide) {
    width: 120px;
    height: 48px;
  }
  .lp :global(.lp-table .thumb.empty) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #c9c2bb;
  }
  /* Status pills; a <button class="pill"> toggles on click */
  .lp :global(.pill) {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    white-space: nowrap;
    border: 1px solid transparent;
  }
  .lp :global(button.pill:hover) {
    border-color: currentColor;
  }
  .lp :global(.pill.green) { background: #e7f5ec; color: #1e7a45; }
  .lp :global(.pill.red) { background: #fbeaea; color: #a3141b; }
  .lp :global(.pill.gray) { background: #f3f0ec; color: #7a726d; }
  .lp :global(.pill.amber) { background: #fff4e5; color: #9a5b00; }
  .lp :global(.pill.blue) { background: #e8f0fb; color: #1d4f91; }
  .lp :global(.pill.violet) { background: #f1ecfb; color: #5b3a9a; }
  /* Row actions */
  .lp :global(.acts) {
    display: flex;
    justify-content: flex-end;
    gap: 6px;
    white-space: nowrap;
  }
  .lp :global(.rb) {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 32px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid #ddd8d1;
    background: #fff;
    color: #3a3533;
    font-size: 12.5px;
    font-weight: 700;
  }
  .lp :global(.rb:hover) {
    border-color: #1c1a19;
    color: #1c1a19;
  }
  .lp :global(.rb.icon) {
    width: 32px;
    padding: 0;
    justify-content: center;
  }
  .lp :global(.rb.danger) {
    color: #a3141b;
    border-color: #f0d4d4;
  }
  .lp :global(.rb.danger:hover) {
    background: #bc0d0d;
    border-color: #bc0d0d;
    color: #fff;
  }
  .lp :global(.rb.primary) {
    background: #bc0d0d;
    border-color: #bc0d0d;
    color: #fff;
  }
  .lp :global(.rb.primary:hover) {
    background: #9e0a0a;
  }
  /* Toolbar selects */
  .lp :global(.lp-select) {
    border: 1px solid #ddd8d1;
    border-radius: 10px;
    padding: 7px 32px 7px 12px;
    font-size: 13.5px;
    color: #1c1a19;
    background-color: #fff;
  }
  .lp :global(.lp-select:focus) {
    outline: none;
    border-color: #bc0d0d;
    box-shadow: 0 0 0 3px rgba(188, 13, 13, 0.12);
  }
  .lp :global(.lp-spacer) {
    flex: 1;
  }
</style>
