<script>
  import { useParams, link } from "svelte-navigator";
  import { search, campaign, cats } from "$services/store";
  import { Translate, LocalizedName } from "$services/language";
  import { salesItems } from "$services/store";
  import { money, cartTotals } from "$services/cart";
  import RestService from "$services/rest";
  import Card from "./Card.svelte";
  import ProductsSide from "../ProductsSide.svelte";

  const params = useParams();
  const LIMIT = 24;
  const SORTS = ["no", "name", "newest"];
  const SORT_KEY = "store:sort";

  // The customer's sort choice is remembered on this device
  let sort = SORTS.includes(localStorage.getItem(SORT_KEY)) ? localStorage.getItem(SORT_KEY) : "no";
  $: localStorage.setItem(SORT_KEY, sort);

  let products = null;
  let total = 0;
  let skip = 0;
  let loading = false;
  let seq = 0;
  let lastKey = "";

  const load = async () => {
    const mine = ++seq;
    loading = true;
    const cat = $params.catid && $params.catid !== "all" ? $params.catid : undefined;
    const res = await RestService.getProducts(
      LIMIT,
      skip,
      true,
      cat,
      undefined,
      $search || undefined,
      $campaign || undefined,
      undefined,
      sort
    );
    if (mine !== seq) return;
    products = res?.status ? res.products || [] : [];
    total = res?.status ? res.count || 0 : 0;
    loading = false;
  };

  // A new category, search or campaign filter starts from the first page
  $: key = `${$params.catid}|${$search || ""}|${$campaign}|${sort}`;
  $: if (key !== lastKey) {
    lastKey = key;
    skip = 0;
    load();
  }

  const go = (p) => {
    skip = p * LIMIT;
    window.scrollTo({ top: 0, behavior: "smooth" });
    load();
  };

  $: page = Math.floor(skip / LIMIT);
  $: pageCount = Math.max(1, Math.ceil(total / LIMIT));
  $: catName = $params.catid && $params.catid !== "all"
    ? $LocalizedName(($cats || []).find((c) => c._id === $params.catid))
    : $Translate("common.allProducts");
  $: totals = cartTotals($salesItems);

  // Phones get the search box and a row of category chips above the grid
  let term = $search || "";
  const submitSearch = () => search.set(term.trim() || null);
</script>

<div class="wrap">
  <aside><ProductsSide catid={$params.catid} /></aside>

  <main>
    <div class="mbar">
      <form class="msearch" on:submit|preventDefault={submitSearch}>
        <i class="bi bi-search" />
        <input type="search" bind:value={term} placeholder={$Translate("search.placeholder")} />
        <button type="submit">{$Translate("search.button")}</button>
      </form>
      <div class="chips">
        <a use:link href="/store/category/all" class:on={!$params.catid || $params.catid === "all"}>{$Translate("common.all")}</a>
        {#each $cats || [] as c (c._id)}
          <a use:link href="/store/category/{c._id}" class:on={c._id === $params.catid}>{$LocalizedName(c)}</a>
        {/each}
        <button type="button" class:on={$campaign} on:click={() => campaign.set(!$campaign)}>
          <i class="bi bi-tag" /> {$Translate("side.campaignBadge")}
        </button>
      </div>
    </div>

    <div class="head">
      <div>
        <h1>{catName || "…"}</h1>
        <p>
          {#if $search}
            “{$search}” · {total} {$Translate("list.results")}
          {:else}
            {total} {$Translate("list.products")}
          {/if}
          {#if $campaign}· {$Translate("side.campaign")}{/if}
        </p>
      </div>
      <div class="tools">
        {#if $search}
          <button type="button" class="chip" on:click={() => search.set(null)}>
            {$Translate("list.clearSearch")} <i class="bi bi-x" />
          </button>
        {/if}
        <label class="sort">
          <i class="bi bi-sort-down" />
          <select bind:value={sort} aria-label={$Translate("sort.label")}>
            {#each SORTS as s}<option value={s}>{$Translate("sort." + s)}</option>{/each}
          </select>
        </label>
      </div>
    </div>

    {#if products === null}
      <div class="grid">
        {#each Array(8) as _}<div class="ghost" />{/each}
      </div>
    {:else if !products.length}
      <div class="none">
        <i class="bi bi-search" />
        <b>{$Translate("list.empty")}</b>
        <span>{$Translate("list.emptyHint")}</span>
      </div>
    {:else}
      <div class="grid" class:dim={loading}>
        {#each products as product (product._id)}
          <Card {product} />
        {/each}
      </div>

      {#if pageCount > 1}
        <nav class="pager">
          <button type="button" disabled={page === 0} on:click={() => go(page - 1)}><i class="bi bi-chevron-left" /></button>
          {#each Array(pageCount) as _, i}
            {#if i === 0 || i === pageCount - 1 || Math.abs(i - page) <= 2}
              <button type="button" class:on={i === page} on:click={() => go(i)}>{i + 1}</button>
            {:else if Math.abs(i - page) === 3}
              <span>…</span>
            {/if}
          {/each}
          <button type="button" disabled={page >= pageCount - 1} on:click={() => go(page + 1)}><i class="bi bi-chevron-right" /></button>
        </nav>
      {/if}
    {/if}
  </main>
</div>

{#if totals.count}
  <a href="#cart" class="fab">
    <i class="bi bi-bag" /> {totals.count} · {money(totals.net)}
  </a>
{/if}

<style>
  .wrap {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
    max-width: 1320px;
    margin: 0 auto;
    padding: 20px 12px 48px;
  }
  @media (min-width: 900px) {
    .wrap {
      grid-template-columns: 290px minmax(0, 1fr);
    }
  }
  aside {
    order: 2;
  }
  @media (min-width: 900px) {
    aside {
      order: 0;
    }
  }
  .head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-end;
    gap: 12px;
    margin-bottom: 14px;
  }
  h1 {
    font-size: 24px;
    font-weight: 800;
    color: #1c1a19;
    letter-spacing: -0.01em;
  }
  .head p {
    font-size: 13.5px;
    color: #8a827c;
  }
  .tools {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    justify-content: flex-end;
  }
  .sort {
    position: relative;
    display: inline-flex;
    align-items: center;
  }
  .sort i {
    position: absolute;
    left: 11px;
    color: #7a726d;
    pointer-events: none;
  }
  .sort select {
    border: 1px solid #ddd8d1;
    border-radius: 10px;
    padding: 7px 30px 7px 32px;
    font-size: 13px;
    color: #1c1a19;
    background-color: #fff;
  }
  .sort select:focus {
    outline: none;
    border-color: #bc0d0d;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 6px 12px;
    border: 1px solid #ddd8d1;
    border-radius: 999px;
    font-size: 13px;
    background: #fff;
  }
  .mbar {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 14px;
  }
  @media (min-width: 900px) {
    .mbar {
      display: none;
    }
  }
  .msearch {
    position: relative;
    display: flex;
    gap: 6px;
    padding: 5px;
    background: #fff;
    border: 1px solid #ece9e4;
    border-radius: 14px;
  }
  .msearch i {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    color: #9a928c;
  }
  .msearch input {
    flex: 1;
    min-width: 0;
    border: 0;
    padding: 8px 8px 8px 32px;
    font-size: 16px;
  }
  .msearch input:focus {
    outline: none;
    box-shadow: none;
  }
  .msearch button {
    background: #1c1a19;
    color: #fff;
    border-radius: 10px;
    padding: 0 14px;
    font-weight: 700;
    font-size: 14px;
  }
  .chips {
    display: flex;
    gap: 6px;
    overflow-x: auto;
    padding-bottom: 4px;
    margin: 0 -12px;
    padding-left: 12px;
    padding-right: 12px;
    scrollbar-width: none;
  }
  .chips::-webkit-scrollbar {
    display: none;
  }
  .chips a,
  .chips button {
    flex: 0 0 auto;
    padding: 7px 12px;
    border-radius: 999px;
    border: 1px solid #ece9e4;
    background: #fff;
    font-size: 13px;
    font-weight: 600;
    color: #3a3533;
    white-space: nowrap;
  }
  .chips .on {
    background: #bc0d0d;
    border-color: #bc0d0d;
    color: #fff;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
  @media (min-width: 600px) {
    .grid {
      grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
      gap: 14px;
    }
  }
  .grid {
    transition: opacity 0.15s;
  }
  .grid.dim {
    opacity: 0.5;
  }
  .ghost {
    height: 400px;
    border-radius: 16px;
    background: linear-gradient(90deg, #f3f0ec, #faf8f5, #f3f0ec);
    background-size: 200% 100%;
    animation: shimmer 1.2s infinite;
  }
  @keyframes shimmer {
    to {
      background-position: -200% 0;
    }
  }
  .none {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 64px 16px;
    background: #fff;
    border: 1px solid #ece9e4;
    border-radius: 16px;
    color: #8a827c;
    text-align: center;
  }
  .none i {
    font-size: 28px;
    color: #c9c2bb;
  }
  .none b {
    color: #1c1a19;
  }
  .pager {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 4px;
    margin-top: 24px;
  }
  .pager button {
    min-width: 38px;
    height: 38px;
    padding: 0 10px;
    border-radius: 10px;
    border: 1px solid #ece9e4;
    background: #fff;
    font-weight: 700;
    color: #3a3533;
  }
  .pager button.on {
    background: #1c1a19;
    border-color: #1c1a19;
    color: #fff;
  }
  .pager button:disabled {
    opacity: 0.4;
  }
  .fab {
    position: fixed;
    right: 16px;
    bottom: 16px;
    z-index: 30;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 12px 18px;
    border-radius: 999px;
    background: #bc0d0d;
    color: #fff;
    font-weight: 800;
    font-size: 14px;
    box-shadow: 0 10px 24px rgba(188, 13, 13, 0.35);
  }
  @media (min-width: 900px) {
    .fab {
      display: none;
    }
  }
</style>
