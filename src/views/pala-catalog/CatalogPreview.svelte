<script>
  // Preview of the block-based catalog (new CatalogSection model).
  // Read-only: nothing here is saved. The demo toggles only change what is drawn.
  import RestService from "$services/rest";
  import { paginate } from "$services/catalogLayout";
  import { lang } from "$services/store";
  import OneItem from "./CatalogItems/OneItem.svelte";

  let sections = [];
  let memberships = [];
  let membership = null;
  let loading = true;
  let error = "";

  let compact = false; // ignore page breaks -> shows the automatic reflow
  let showDemo = true; // inject sample title / text / image blocks into the first section
  let scale = 0.45;

  const load = async () => {
    const [sec, mem] = await Promise.all([
      RestService.getCatalogSections(true, "admin"),
      RestService.getMemberships(undefined, undefined),
    ]);
    if (!sec?.status) error = "Katalog yüklenemedi (panelde admin olarak giriş yapılmış olmalı).";
    sections = sec?.catalogSections || [];
    memberships = mem?.memberships || [];
    membership = memberships.find((m) => m.name === "DE")?._id || memberships[0]?._id;
    loading = false;
  };
  load();

  const demoBlocks = (section) => {
    const firstImage = section.blocks.find((b) => b.product?.images?.[0])?.product.images[0].image;
    return [
      { kind: "title", size: "row", text: "Yeni sezon", textDe: "Neue Saison" },
      {
        kind: "text",
        size: "row",
        text: "Örnek metin bloğu: kampanya, açıklama ya da duyuru buraya yazılır.",
        textDe: "Beispieltext: Aktion, Beschreibung oder Hinweis steht hier.",
      },
      ...(firstImage ? [{ kind: "image", size: "cell", image: firstImage }] : []),
    ];
  };

  $: drawn = sections.map((s, i) => {
    let blocks = s.blocks;
    if (compact) blocks = blocks.filter((b) => b.kind !== "pageBreak");
    if (showDemo && i === 0) {
      // put the samples just before the first product of the first section
      const at = Math.max(0, blocks.findIndex((b) => b.kind === "product"));
      blocks = [...blocks.slice(0, at), ...demoBlocks(s), ...blocks.slice(at)];
    }
    return { ...s, blocks };
  });
  $: layout = paginate(drawn);
  $: oldPageCount = sections.reduce((n, s) => n + (s.legacyPages?.length || 0), 0);

  const name = (section) =>
    ($lang === "de" && (section.titleDe || section.category?.nameDe)) ||
    section.title ||
    section.category?.name ||
    "";
  const txt = (b) => ($lang === "de" && b.textDe) || b.text || b.textDe || "";
</script>

<div class="not-printable sticky top-0 z-50 bg-white border-b shadow-sm">
  <div class="max-w-6xl mx-auto flex flex-wrap items-center gap-5 px-4 py-3 text-sm">
    <strong class="text-base">Yeni katalog önizleme</strong>
    <label class="flex items-center gap-2">
      Fiyat grubu
      <select bind:value={membership} class="border rounded px-2 py-1 text-sm">
        {#each memberships as m}<option value={m._id}>{m.name}</option>{/each}
      </select>
    </label>
    <label class="flex items-center gap-2">
      Dil
      <select bind:value={$lang} class="border rounded px-2 py-1 text-sm">
        <option value="de">Almanca</option><option value="tr">Türkçe</option>
      </select>
    </label>
    <label class="flex items-center gap-2"
      ><input type="checkbox" bind:checked={showDemo} /> Örnek başlık/metin/resim blokları</label
    >
    <label class="flex items-center gap-2"
      ><input type="checkbox" bind:checked={compact} /> Sayfa sonlarını kaldır (sıkıştır)</label
    >
    <label class="flex items-center gap-2">
      Boyut <input type="range" min="0.25" max="1" step="0.05" bind:value={scale} />
    </label>
    {#if !loading}
      <span class="ml-auto text-gray-600">
        {layout.pages.length} sayfa · eski katalog {oldPageCount} sayfa
      </span>
    {/if}
  </div>
</div>

{#if loading}
  <p class="p-10 text-center">Yükleniyor…</p>
{:else if error}
  <p class="p-10 text-center text-red-600">{error}</p>
{:else}
  <div class="bg-gray-200 min-h-screen py-6">
    <div class="max-w-6xl mx-auto px-4 mb-6 bg-white rounded p-4 text-sm">
      <strong>İçindekiler</strong>
      <div class="grid grid-cols-3 gap-x-6 mt-2">
        {#each layout.toc as t, i}
          <div class="flex justify-between border-b border-dotted">
            <span>{i + 1}. {name(t.section)}</span><span>{t.pageNo}</span>
          </div>
        {/each}
      </div>
    </div>

    <div class="flex flex-wrap justify-center gap-6 px-4">
      {#each layout.pages as page (page.pn)}
        <div style="width:{210 * scale}mm;height:{297 * scale}mm" class="relative">
          <div
            class="absolute top-0 left-0 bg-white shadow-lg origin-top-left text-black"
            style="width:210mm;height:297mm;transform:scale({scale})"
          >
            {#if page.items[0]?.span === 4}
              <img class="w-full h-full object-cover" src={page.items[0].block.image} alt="" />
            {:else}
              <div class="absolute top-6 left-4 opacity-40 italic font-semibold text-lg underline">
                {name(page.section)}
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
                      <img class="w-full h-full object-contain" src={item.block.image} alt="" />
                    {:else if item.block.kind === "title"}
                      <div class="h-full flex items-center justify-center">
                        <h2 class="text-5xl font-black uppercase tracking-tight">{txt(item.block)}</h2>
                      </div>
                    {:else if item.block.kind === "text"}
                      <div class="h-full flex items-center px-6">
                        <p class="text-2xl leading-relaxed text-gray-700">{txt(item.block)}</p>
                      </div>
                    {/if}
                  </div>
                {/each}
              </div>
            {/if}
            <div class="absolute bottom-2 left-3 opacity-40 italic font-semibold text-lg">
              {page.pn}
            </div>
          </div>
        </div>
      {/each}
    </div>
  </div>
{/if}
