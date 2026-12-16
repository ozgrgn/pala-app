<script>
  // Store side column: search, categories, campaign filter and the cart
  import { Translate, LocalizedName } from "$services/language";
  import { link, navigate, useLocation } from "svelte-navigator";
  import { search, campaign, cats } from "$services/store";
  import RestService from "$services/rest";
  import CartPanel from "$components/Store/CartPanel.svelte";

  export let catid = undefined;

  const location = useLocation();
  let term = $search || "";

  if (!$cats) {
    RestService.getCats(undefined, undefined, true).then((r) => cats.set(r?.cats || []));
  }

  const submit = () => {
    search.set(term.trim() || null);
    if (!$location.pathname.startsWith("/store/category")) navigate("/store/category/all");
  };
  const clear = () => {
    term = "";
    submit();
  };
</script>

<div class="side">
  <form class="box search desk" on:submit|preventDefault={submit}>
    <i class="bi bi-search" />
    <input type="search" bind:value={term} placeholder={$Translate("search.placeholder")} />
    {#if term}
      <button type="button" class="clr" on:click={clear} title="×"><i class="bi bi-x-lg" /></button>
    {/if}
    <button type="submit" class="go">{$Translate("search.button")}</button>
  </form>

  <nav class="box cats desk">
    <h2>{$Translate("side.categories")}</h2>
    <a use:link href="/store/category/all" class:on={catid === "all" || (!catid && $location.pathname.includes("/category"))}>
      {$Translate("common.all")}
    </a>
    {#each $cats || [] as cat (cat._id)}
      <a use:link href="/store/category/{cat._id}" class:on={cat._id === catid}>{$LocalizedName(cat)}</a>
    {/each}
    <label class="camp">
      <input type="checkbox" checked={$campaign} on:change={(e) => campaign.set(e.target.checked)} />
      <span>{$Translate("side.campaign")}</span>
    </label>
  </nav>

  <div class="sticky"><CartPanel /></div>
</div>

<style>
  .side {
    display: flex;
    flex-direction: column;
    gap: 14px;
    height: 100%;
  }
  @media (max-width: 899px) {
    .desk {
      display: none !important;
    }
  }
  .box {
    background: #fff;
    border: 1px solid #ece9e4;
    border-radius: 16px;
  }
  .search {
    position: relative;
    display: flex;
    align-items: center;
    padding: 6px;
    gap: 6px;
  }
  .search > i {
    position: absolute;
    left: 16px;
    color: #9a928c;
  }
  .search input {
    flex: 1;
    min-width: 0;
    border: 0;
    padding: 8px 8px 8px 32px;
    font-size: 14px;
    background: transparent;
  }
  .search input:focus {
    outline: none;
    box-shadow: none;
  }
  .search input::-webkit-search-cancel-button {
    display: none;
  }
  .clr {
    width: 26px;
    height: 26px;
    border-radius: 7px;
    color: #9a928c;
    font-size: 12px;
  }
  .go {
    background: #1c1a19;
    color: #fff;
    border-radius: 10px;
    padding: 7px 12px;
    font-size: 13px;
    font-weight: 700;
  }
  .go:hover {
    background: #bc0d0d;
  }
  .cats {
    display: flex;
    flex-direction: column;
    padding: 14px 8px 12px;
  }
  h2 {
    padding: 0 10px 8px;
    font-size: 11.5px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #9a928c;
  }
  .cats a {
    padding: 7px 10px;
    border-radius: 9px;
    font-size: 14px;
    color: #3a3533;
  }
  .cats a:hover {
    background: #f6f4f1;
    color: #1c1a19;
  }
  .cats a.on {
    background: #fbeaea;
    color: #bc0d0d;
    font-weight: 700;
  }
  .camp {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 8px 10px 0;
    padding-top: 10px;
    border-top: 1px solid #f1eee9;
    font-size: 14px;
    color: #3a3533;
    cursor: pointer;
  }
  .camp input {
    width: 16px;
    height: 16px;
    border-radius: 4px;
    color: #bc0d0d;
  }
  .sticky {
    position: sticky;
    top: 84px;
  }
</style>
