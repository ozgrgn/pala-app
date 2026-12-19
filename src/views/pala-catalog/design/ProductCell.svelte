<script>
  // One product in the catalog grid. Code and price are the two things a retailer
  // orders by, so they share one strong line; name and details sit quietly below.
  import { Translate, LocalizedUnitName, LocalizedProductName } from "$services/language";
  import { formatPrice, priceFor, topPriceFor, cartonOf } from "$services/catalogFormat";

  export let item;
  export let membership;
  export let wide = false; // full-row cell: picture left, text right

  $: price = priceFor(item, membership);
  $: topPrice = topPriceFor(item, membership);
  $: carton = cartonOf(item);
  $: image = item?.imageVariants?.md || item?.images?.[0]?.image;
  $: name = $LocalizedProductName(item, true);
</script>

{#if item}
  <article class="cell" class:wide>
    <div class="pic">
      {#if image}<img src={image} alt={name} />{/if}
    </div>
    <div class="info">
      <div class="line">
        <span class="code">{item.no || ""}</span>
        {#if price}
          {#if topPrice}<s class="was">{formatPrice(topPrice)}</s>{/if}
          <span class="price">{formatPrice(price)}</span>
        {:else}
          <span class="soldout">{$Translate("catalog.soldOut")}</span>
        {/if}
      </div>
      <h3 class="name">{name}</h3>
      {#if item.catalogDesc1 || item.catalogDesc2}
        <p class="desc">
          {item.catalogDesc1 || ""}{#if item.catalogDesc1 && item.catalogDesc2}<span class="sep" />{/if}{item.catalogDesc2 || ""}
        </p>
      {/if}
      {#if carton}
        <p class="pack">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 5l6-3 6 3v6l-6 3-6-3z M2 5l6 3 6-3 M8 8v6" /></svg>
          {$LocalizedUnitName(carton._id, carton.name)} {carton.number} {$Translate("catalog.pieces")}
        </p>
      {/if}
    </div>
  </article>
{/if}

<style>
  /* one framed unit: picture on white, details on the grey band, same outline */
  .cell {
    height: 100%;
    box-sizing: border-box;
    border: 0.35mm solid #d9d9d5;
    display: flex;
    flex-direction: column;
    font-family: "Barlow", sans-serif;
    color: #000;
  }
  .pic {
    flex: 1;
    min-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 4mm 5mm;
  }
  .pic img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
  }
  .info {
    background: #f2f2f0;
    padding: 2.5mm 3mm 2.5mm;
  }
  .line {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 3mm;
    font-family: "Barlow Condensed", sans-serif;
    font-variant-numeric: tabular-nums;
  }
  .code {
    font-weight: 600;
    font-size: 13pt;
    letter-spacing: 0.02em;
  }
  /* price tag: brand red with a notched left edge, like a shelf label */
  .price {
    font-weight: 700;
    font-size: 19pt;
    line-height: 1;
    color: #fff;
    background: #bc0d0d;
    padding: 1.2mm 2.6mm 1.2mm 4mm;
    clip-path: polygon(2.2mm 0, 100% 0, 100% 100%, 2.2mm 100%, 0 50%);
    align-self: center;
    margin-right: -3mm; /* runs to the frame */
  }
  /* highest group price, struck through, just left of the price tag */
  .was {
    margin-left: auto;
    margin-right: -1mm;
    align-self: center;
    font-size: 10.5pt;
    font-weight: 500;
    color: #6b6764;
    white-space: nowrap;
  }
  .soldout {
    font-weight: 600;
    font-size: 13pt;
    color: #bc0d0d;
  }
  .name {
    margin: 1.5mm 0 0;
    font-weight: 500;
    font-size: 11pt;
    line-height: 1.25;
    min-height: 2.5em; /* always two lines, so neighbouring cells line up */
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .desc,
  .pack {
    margin: 1mm 0 0;
    font-size: 9pt;
    color: #6b6764;
  }
  .sep::before {
    content: ", ";
  }
  .pack {
    display: flex;
    align-items: center;
    gap: 1.5mm;
  }
  .pack svg {
    width: 3.6mm;
    height: 3.6mm;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.2;
    stroke-linejoin: round;
  }
  .wide {
    flex-direction: row;
    gap: 6mm;
  }
  .wide .pic {
    flex: 1.3;
  }
  .wide .info {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
  }
</style>
