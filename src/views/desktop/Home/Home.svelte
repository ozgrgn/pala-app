<script>
  import { link } from "svelte-navigator";
  import { Translate, LocalizedName } from "$services/language";
  import { cats } from "$services/store";
  import RestService from "$services/rest";
  import HomeSlider from "./HomeSlider.svelte";

  if (!$cats) RestService.getCats(undefined, undefined, true).then((r) => cats.set(r?.cats || []));

  const cover = (cat) => (cat?.images || []).find((i) => i?.image)?.image || "/assets/img/gorsel.jpeg";
</script>

<div class="home">
  <HomeSlider />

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
