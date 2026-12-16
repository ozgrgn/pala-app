<script>
  import "./fonts.css";
  // A printed A4 page of the catalog (design v2).
  // The one bold device is the red thumb-index tab on the right edge: its height
  // position follows the section number, like the tabs of a printed price list,
  // so flipping through the PDF shows at a glance where each category starts.
  import { lang } from "$services/store";
  import { Translate } from "$services/language";
  import { ensureUnitCatalog } from "$services/catalogFormat";
  import ProductCell from "./ProductCell.svelte";

  export let page;
  export let membership;
  export let sectionNo = 1;
  export let sectionCount = 1;

  ensureUnitCatalog();

  const TAB_TOP = 34; // mm
  const TAB_AREA = 297 - TAB_TOP - 30;
  $: tabHeight = Math.min(18, TAB_AREA / Math.max(sectionCount, 1));
  $: tabTop = TAB_TOP + (sectionNo - 1) * tabHeight;

  $: fullPage = page.items[0]?.span === 4;
  $: title =
    ($lang === "de" && (page.section.titleDe || page.section.category?.nameDe)) ||
    page.section.title ||
    page.section.category?.name ||
    "";
  const txt = (b, l) => (l === "de" && b.textDe) || b.text || b.textDe || "";

  // Grid rows: a band is as tall as its text, product rows share the rest equally.
  // A page always has room for two product rows, so a half-full last page keeps
  // the same product size as the others.
  const rowsOf = (items) => {
    const rows = [];
    let cells = 0;
    let productRows = 0;
    for (const item of items) {
      if (item.span === 0) {
        rows.push("auto");
        continue;
      }
      if (cells % 2 === 0) {
        rows.push("1fr");
        productRows += 1;
      }
      cells += item.span;
    }
    for (; productRows < 2; productRows += 1) rows.push("1fr");
    return rows.join(" ");
  };
  $: gridRows = rowsOf(page.items);
</script>

<div class="page">
  {#if fullPage}
    <img class="bleed" src={page.items[0].block.variants?.lg || page.items[0].block.image} alt="" />
  {:else}
    <header>
      <h2>{title.trim()}</h2>
      <img class="logo" src="/assets/img/logos/kochmaster.png" alt="Kochmaster" />
    </header>

    <div class="grid" style="grid-template-rows:{gridRows}">
      {#each page.items as item}
        <div class="slot" class:row={item.span === 2} class:band={item.span === 0}>
          {#if !item.block}
            <div />
          {:else if item.block.kind === "product"}
            <ProductCell item={item.block.product} {membership} wide={item.span === 2} />
          {:else if item.block.kind === "image"}
            <img class="free" src={item.block.variants?.md || item.block.image} alt="" />
          {:else if item.block.kind === "title"}
            <h3 class="block-title">{txt(item.block, $lang)}</h3>
          {:else if item.block.kind === "text"}
            <p class="block-text">{txt(item.block, $lang)}</p>
          {/if}
        </div>
      {/each}
    </div>

    <footer>
      <span>{$Translate("catalog.company")}</span>
      <span>{$Translate("catalog.priceNote")}</span>
      <span class="pn">{page.pn}</span>
    </footer>
  {/if}

  {#if !fullPage}
    <div class="tab" style="top:{tabTop}mm;height:{tabHeight}mm">{sectionNo}</div>
  {/if}
</div>

<style>
  .page {
    position: relative;
    width: 210mm;
    height: 297mm;
    background: #fff;
    color: #000;
    font-family: "Barlow", sans-serif;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    padding: 0 20mm 0 14mm; /* wider right margin leaves room for the tab */
    box-sizing: border-box;
  }
  .bleed {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  header {
    height: 26mm;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 6mm;
    padding-bottom: 3mm;
    border-bottom: 0.7mm solid #bc0d0d;
  }
  h2 {
    margin: 0;
    font-family: "Barlow Condensed", sans-serif;
    font-weight: 600;
    font-size: 24pt;
    line-height: 1;
  }
  .logo {
    height: 9mm;
    width: auto;
  }
  .grid {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-template-rows: 1fr 1fr;
    gap: 9mm 10mm;
    padding: 8mm 0 6mm;
  }
  .slot {
    min-height: 0;
    min-width: 0;
  }
  .slot.row {
    grid-column: span 2;
  }
  .free {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  .slot.band {
    grid-column: span 2;
    margin-bottom: -5mm; /* bands sit close to what follows them */
  }
  /* Bands sit close to the products they introduce: the grid gap above them is enough. */
  .block-title {
    margin: 0;
    display: flex;
    align-items: center;
    gap: 3mm;
    font-family: "Barlow Condensed", sans-serif;
    font-weight: 600;
    font-size: 17pt;
    line-height: 1.1;
    text-transform: uppercase;
    letter-spacing: 0.02em;
  }
  .block-title::before {
    content: "";
    flex: none;
    width: 1.6mm;
    height: 6mm;
    background: #bc0d0d;
  }
  .block-text {
    margin: 0;
    font-size: 10.5pt;
    line-height: 1.45;
    color: #3a3734;
    white-space: pre-line;
    display: -webkit-box;
    -webkit-line-clamp: 6;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  footer {
    height: 14mm;
    display: flex;
    align-items: center;
    gap: 6mm;
    font-size: 8pt;
    color: #6b6764;
    border-top: 0.3mm solid #e2dfdb;
  }
  footer .pn {
    margin-left: auto;
    font-family: "Barlow Condensed", sans-serif;
    font-weight: 600;
    font-size: 12pt;
    color: #000;
  }
  .tab {
    position: absolute;
    right: 0;
    width: 9mm;
    background: #bc0d0d;
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: "Barlow Condensed", sans-serif;
    font-weight: 600;
    font-size: 12pt;
    border-bottom: 0.4mm solid #fff;
  }
</style>
