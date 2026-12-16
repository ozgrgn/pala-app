<script>
  // Preview of the block-based catalog (new CatalogSection model).
  // Read-only: nothing here is saved. The demo toggles only change what is drawn.
  import RestService from "$services/rest";
  import { paginate, firstSectionPage } from "$services/catalogLayout";
  import { lang } from "$services/store";
  import CatalogPageView from "./CatalogPageView.svelte";
  import TocPage from "./design/TocPage.svelte";

  let sections = [];
  let memberships = [];
  let membership = null;
  let loading = true;
  let error = "";

  let compact = false; // ignore page breaks -> shows the automatic reflow
  let showDemo = true; // inject sample title / text / image blocks into the first section
  let scale = 0.45;
  let design = "v2";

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
  // Same page numbers as the PDF: opening images and the contents page come first.
  let introCount = 0;
  RestService.getCatalogImages().then((r) => (introCount = (r?.catalogImages || []).filter((c) => c.place === "Giriş").length));
  $: layout = paginate(drawn, { startPage: firstSectionPage(introCount) });
  $: sectionNo = new Map(layout.toc.map((t, i) => [t.section._id, i + 1]));
  $: oldPageCount = sections.reduce((n, s) => n + (s.legacyPages?.length || 0), 0);

  const name = (section) =>
    ($lang === "de" && (section.titleDe || section.category?.nameDe)) ||
    section.title ||
    section.category?.name ||
    "";
</script>

<div class="not-printable sticky top-0 z-50 bg-white border-b shadow-sm">
  <div class="max-w-6xl mx-auto flex flex-wrap items-center gap-5 px-4 py-3 text-sm">
    <strong class="text-base">Yeni katalog önizleme</strong>
    <label class="flex items-center gap-2">
      Fiyat grubu
      <select bind:value={membership} class="border rounded pl-2 pr-8 py-1 text-sm">
        {#each memberships as m}<option value={m._id}>{m.name}</option>{/each}
      </select>
    </label>
    <label class="flex items-center gap-2">
      Dil
      <select bind:value={$lang} class="border rounded pl-2 pr-8 py-1 text-sm">
        <option value="de">Almanca</option><option value="tr">Türkçe</option>
      </select>
    </label>
    <label class="flex items-center gap-2">
      Tasarım
      <select bind:value={design} class="border rounded pl-2 pr-8 py-1 text-sm">
        <option value="v2">Yeni</option><option value="classic">Eski</option>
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
      {#if design === "v2"}
        <div style="width:{210 * scale}mm;height:{297 * scale}mm" class="relative shrink-0">
          <div class="absolute top-0 left-0 shadow-lg origin-top-left" style="transform:scale({scale})">
            <TocPage toc={layout.toc} />
          </div>
        </div>
      {/if}
      {#each layout.pages as page (page.pn)}
        <CatalogPageView
          {page}
          {membership}
          {scale}
          {design}
          sectionNo={sectionNo.get(page.section._id)}
          sectionCount={layout.toc.length}
        />
      {/each}
    </div>
  </div>
{/if}
