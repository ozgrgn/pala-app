<script>
  import { link } from "svelte-navigator";
  import { Translate, LocalizedProductName } from "$services/language";
  import { firstImage, isSoldOut } from "$services/cart";
  import BuyBox from "$components/Store/BuyBox.svelte";

  export let product;

  $: image = firstImage(product);
</script>

<article class="card" class:soldout={isSoldOut(product)}>
  <a use:link href="/store/product/{product._id}" class="pic">
    <img src={image || "/assets/img/gorsel.jpeg"} alt={$LocalizedProductName(product)} loading="lazy" />
    {#if product.campaign}<span class="badge">{$Translate("side.campaignBadge")}</span>{/if}
  </a>
  <div class="body">
    <a use:link href="/store/product/{product._id}" class="title">
      <span class="no">{product.no}</span>
      <h3>{$LocalizedProductName(product)}</h3>
    </a>
    <div class="buy"><BuyBox {product} /></div>
  </div>
</article>

<style>
  .soldout .pic img {
    opacity: 0.55;
    filter: grayscale(0.6);
  }
  .card {
    display: flex;
    flex-direction: column;
    height: 100%;
    background: #fff;
    border: 1px solid #ece9e4;
    border-radius: 16px;
    overflow: hidden;
    transition: box-shadow 0.2s, border-color 0.2s;
  }
  .card:hover {
    border-color: #ddd8d1;
    box-shadow: 0 10px 30px rgba(28, 26, 25, 0.08);
  }
  .pic {
    position: relative;
    overflow: hidden;
    display: block;
    aspect-ratio: 5 / 4;
    background: #fff;
    border-bottom: 1px solid #f1eee9;
  }
  .pic img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
    padding: 12px;
    transition: transform 0.3s;
  }
  .card:hover .pic img {
    transform: scale(1.04);
  }
  .badge {
    position: absolute;
    top: 10px;
    left: 10px;
    background: #bc0d0d;
    color: #fff;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    padding: 3px 8px;
    border-radius: 6px;
  }
  .body {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px 12px 12px;
  }
  .buy {
    margin-top: auto;
  }
  .no {
    display: block;
    font-size: 11.5px;
    font-weight: 700;
    color: #9a928c;
    letter-spacing: 0.03em;
  }
  h3 {
    margin-top: 2px;
    font-size: 14px;
    font-weight: 600;
    line-height: 1.35;
    color: #1c1a19;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    min-height: calc(2 * 1.35em);
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .title:hover h3 {
    color: #bc0d0d;
  }
</style>
