<script>
  // One printed A4 catalog page of the block-based catalog (output of catalogLayout.paginate).
  // Shared by the preview, the builder and (later) the PDF so they always look the same.
  import { lang } from "$services/store";
  import OneItem from "./CatalogItems/OneItem.svelte";
  import Page from "./design/Page.svelte";

  export let page;
  export let membership;
  export let scale = 1;
  // "v2" = new design (design/Page.svelte), "classic" = the old look, kept for comparison.
  export let design = "v2";
  export let sectionNo = 1;
  export let sectionCount = 1;

  const sectionName = (section, $lang) =>
    ($lang === "de" && (section.titleDe || section.category?.nameDe)) ||
    section.title ||
    section.category?.name ||
    "";
  const txt = (b, $lang) => ($lang === "de" && b.textDe) || b.text || b.textDe || "";
</script>

<div style="width:{210 * scale}mm;height:{297 * scale}mm" class="relative shrink-0">
  <div
    class="absolute top-0 left-0 bg-white shadow-lg origin-top-left text-black overflow-hidden"
    style="width:210mm;height:297mm;transform:scale({scale})"
  >
    {#if design === "v2"}
      <Page {page} {membership} {sectionNo} {sectionCount} />
    {:else if page.items[0]?.span === 4}
      <img class="w-full h-full object-cover" src={page.items[0].block.variants?.lg || page.items[0].block.image} alt="" />
    {:else}
      <div class="absolute top-6 left-4 opacity-40 italic font-semibold text-lg underline">
        {sectionName(page.section, $lang)}
      </div>
      <div
        class="absolute top-0 right-4 h-28 w-40 p-3 pt-5 flex justify-center items-center shadow-xl bg-white"
      >
        <img src="/assets/img/logos/kochmaster.png" alt="" />
      </div>
      <div class="grid grid-cols-2 grid-rows-2 gap-8 h-full p-10 pt-32 pb-20">
        {#each page.items as item}
          <div class={item.span === 2 ? "col-span-2" : ""}>
            {#if !item.block}
              <div />
            {:else if item.block.kind === "product"}
              {#key membership}
                <OneItem {membership} item={item.block.product} />
              {/key}
            {:else if item.block.kind === "image"}
              <img class="w-full h-full object-contain" src={item.block.variants?.md || item.block.image} alt="" />
            {:else if item.block.kind === "title"}
              <div class="h-full flex items-center justify-center text-center">
                <h2 class="text-5xl font-black uppercase tracking-tight">{txt(item.block, $lang)}</h2>
              </div>
            {:else if item.block.kind === "text"}
              <div class="h-full flex items-center px-6">
                <p class="text-2xl leading-relaxed text-gray-700 whitespace-pre-line">
                  {txt(item.block, $lang)}
                </p>
              </div>
            {/if}
          </div>
        {/each}
      </div>
    {/if}
    {#if design !== "v2"}
      <div class="absolute bottom-2 left-3 opacity-40 italic font-semibold text-lg">{page.pn}</div>
    {/if}
  </div>
</div>
