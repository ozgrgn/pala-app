<script>
  import { link, navigate } from "svelte-navigator";
  import moment from "moment";
  import { Translate, LocalizedName } from "$services/language";
  import { cats, campaign } from "$services/store";
  import RestService from "$services/rest";
  import { money } from "$services/cart";
  import { reorder } from "$services/reorder";
  import Card from "../Products-Page/Card.svelte";
  import HomeSlider from "./HomeSlider.svelte";

  const TONES = { order: "blue", prepared: "amber", cargo: "violet", delivered: "green", cancel: "red" };

  let last = null;
  let deals = [];
  let busy = false;

  // The newest order (the API lists newest first) for a quick reorder
  RestService.getTransactionsByUserId().then((r) => (last = r?.status ? r.transactions?.[0] || null : null));
  // Campaign products; the section stays hidden while there are none
  RestService.getProducts(8, 0, true, undefined, undefined, undefined, true).then(
    (r) => (deals = r?.status ? r.products || [] : [])
  );

  $: phase = last && TONES[last.phase] ? last.phase : "order";

  const again = async () => {
    busy = true;
    await reorder(last);
    busy = false;
  };
  const allDeals = () => {
    campaign.set(true);
    navigate("/store/category/all");
  };

  if (!$cats) RestService.getCats(undefined, undefined, true).then((r) => cats.set(r?.cats || []));

  const cover = (cat) => (cat?.images || []).find((i) => i?.image)?.image || "/assets/img/gorsel.jpeg";
</script>

<div class="home">
  <HomeSlider />

  {#if last}
    <div class="last">
      <div class="li">
        <span class="ico"><i class="bi bi-receipt" /></span>
        <div>
          <small>{$Translate("home.lastOrder")}</small>
          <p>
            <b>#{last.no}</b>
            <span>{moment(last.createdAt || new Date(last.date)).format("DD.MM.YYYY")}</span>
            <span class="pill {TONES[phase]}">{$Translate("phase." + phase)}</span>
            <b>{money(Number(last.total) + Number(last.kdv || 0))}</b>
          </p>
        </div>
      </div>
      <div class="la">
        <a use:link href="/store/history" class="ghostbtn">{$Translate("header.orders")}</a>
        <button type="button" class="primary" disabled={busy} on:click={again}>
          <i class="bi bi-arrow-repeat" /> {$Translate("history.reorder")}
        </button>
      </div>
    </div>
  {/if}

  {#if deals.length}
    <div class="head">
      <h2>{$Translate("home.campaign")}</h2>
      <button type="button" class="all" on:click={allDeals}>
        {$Translate("detail.seeAll")} <i class="bi bi-arrow-right" />
      </button>
    </div>
    <div class="deals">
      {#each deals.slice(0, 4) as p (p._id)}<Card product={p} />{/each}
    </div>
  {/if}

  <div class="head">
    <h1>{$Translate("home.categories")}</h1>
    <a use:link href="/store/category/all" class="all">
      {$Translate("common.allProducts")} <i class="bi bi-arrow-right" />
    </a>
  </div>

  <div class="grid">
    {#each $cats || [] as cat (cat._id)}
      <a use:link href="/store/category/{cat._id}" class="cat">
        <div class="pic"><img src={cover(cat)} alt="" loading="lazy" /></div>
        <div class="name">
          <span>{$LocalizedName(cat)}</span>
          <i class="bi bi-arrow-right" />
        </div>
      </a>
    {/each}
  </div>
</div>

<style>
  .home {
    max-width: 1320px;
    margin: 0 auto;
    padding: 20px 12px 56px;
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin: 32px 0 14px;
  }
  h1 {
    font-size: 24px;
    font-weight: 800;
    color: #1c1a19;
    letter-spacing: -0.01em;
  }
  h2 {
    font-size: 22px;
    font-weight: 800;
    color: #1c1a19;
  }
  .last {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px 20px;
    margin-top: 16px;
    padding: 14px 18px;
    background: #fff;
    border: 1px solid #ece9e4;
    border-radius: 16px;
  }
  .li {
    display: flex;
    align-items: center;
    gap: 14px;
    min-width: 0;
  }
  .ico {
    display: grid;
    place-items: center;
    flex: 0 0 auto;
    width: 42px;
    height: 42px;
    border-radius: 12px;
    background: #fbeaea;
    color: #bc0d0d;
    font-size: 18px;
  }
  .li small {
    font-size: 12px;
    font-weight: 700;
    color: #8a827c;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  .li p {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 12px;
    font-size: 14.5px;
    color: #5f5853;
  }
  .li p b {
    color: #1c1a19;
    font-variant-numeric: tabular-nums;
  }
  .pill {
    padding: 2px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
  }
  .blue { background: #e8f0fb; color: #1d4f91; }
  .amber { background: #fff4e5; color: #9a5b00; }
  .violet { background: #f1ecfb; color: #5b3a9a; }
  .green { background: #e7f5ec; color: #1e7a45; }
  .red { background: #fbeaea; color: #a3141b; }
  .la {
    display: flex;
    gap: 8px;
  }
  .ghostbtn,
  .primary {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 9px 14px;
    border-radius: 10px;
    font-size: 13.5px;
    font-weight: 700;
    white-space: nowrap;
  }
  .ghostbtn {
    border: 1px solid #ddd8d1;
    color: #1c1a19;
  }
  .ghostbtn:hover {
    border-color: #bc0d0d;
    color: #bc0d0d;
  }
  .primary {
    background: #bc0d0d;
    color: #fff;
  }
  .primary:hover:not(:disabled) {
    background: #9e0a0a;
  }
  .primary:disabled {
    opacity: 0.5;
  }
  @media (max-width: 599px) {
    .la {
      width: 100%;
    }
    .ghostbtn,
    .primary {
      flex: 1;
      justify-content: center;
    }
    h2 {
      font-size: 19px;
    }
  }
  .deals {
    display: grid;
    gap: 14px;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  @media (min-width: 700px) {
    .deals {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
  .all {
    font-size: 14px;
    font-weight: 700;
    color: #bc0d0d;
    display: inline-flex;
    gap: 6px;
    align-items: center;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
  @media (min-width: 600px) {
    .grid {
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 14px;
    }
  }
  @media (max-width: 599px) {
    .name {
      font-size: 13px;
      padding: 10px;
    }
    h1 {
      font-size: 20px;
    }
  }
  .cat {
    display: flex;
    flex-direction: column;
    background: #fff;
    border: 1px solid #ece9e4;
    border-radius: 16px;
    overflow: hidden;
    transition: box-shadow 0.2s, border-color 0.2s;
  }
  .cat:hover {
    border-color: #ddd8d1;
    box-shadow: 0 10px 30px rgba(28, 26, 25, 0.08);
  }
  .pic {
    position: relative;
    overflow: hidden;
    aspect-ratio: 4 / 3;
    background: #fff;
  }
  .pic img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
    padding: 16px;
    transition: transform 0.3s;
  }
  .cat:hover .pic img {
    transform: scale(1.05);
  }
  .name {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    padding: 12px 14px;
    border-top: 1px solid #f1eee9;
    font-size: 14.5px;
    font-weight: 700;
    color: #1c1a19;
  }
  .name i {
    color: #c9c2bb;
    transition: transform 0.2s, color 0.2s;
  }
  .cat:hover .name i {
    color: #bc0d0d;
    transform: translateX(3px);
  }
</style>
