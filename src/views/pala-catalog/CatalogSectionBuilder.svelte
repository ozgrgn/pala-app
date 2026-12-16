<script>
  // Builder for the block-based catalog (CatalogSection model).
  // Left: sections (one per category, drag to reorder). Middle: blocks of the selected
  // section (drag to reorder, add / edit / remove). Right: live preview of its pages.
  // Block edits stay local until "Kaydet"; section order and add / delete save at once.
  import { onDestroy } from "svelte";
  import RestService from "$services/rest";
  import ToastService from "$services/toast";
  import { lang } from "$services/store";
  import { paginate, firstSectionPage } from "$services/catalogLayout";
  import Image from "$components/Form/Image.svelte";
  import CatalogPageView from "./CatalogPageView.svelte";

  let sections = [];
  let cats = [];
  let memberships = [];
  let products = [];
  let membership = null;
  let selectedId = null;
  // Serialized saved state per section id; a section is dirty when it differs.
  let saved = {};
  let saving = false;
  let loading = true;
  let pickerOpen = false;
  let pickerSearch = "";
  let confirmDelete = false;
  let newSectionCat = "";
  let previewScale = 0.36;

  const SIZE_LABELS = { cell: "1 kutu", row: "Tam satır", page: "Tam sayfa" };
  const SIZES_BY_KIND = {
    product: ["cell", "row"],
    image: ["cell", "row", "page"],
    // Title and text are full-width bands as tall as their text: no size to pick.
  };
  const KIND_LABELS = { product: "Ürün", image: "Resim", title: "Başlık", text: "Metin" };

  const load = async () => {
    const [sec, catRes, mem, prod] = await Promise.all([
      RestService.getCatalogSections(false, "admin"),
      RestService.getCats(),
      RestService.getMemberships(),
      RestService.getProducts(2000, undefined, true),
    ]);
    sections = sec?.catalogSections || [];
    cats = catRes?.cats || [];
    memberships = mem?.memberships || [];
    products = prod?.products || [];
    membership = memberships.find((m) => m.name === "DE")?._id || memberships[0]?._id;
    sections.forEach(remember);
    selectedId = sections[0]?._id || null;
    loading = false;
  };
  load();

  // Edits go through sections[selIdx] so Svelte invalidates `sections` (bindings included).
  $: selIdx = sections.findIndex((s) => s._id === selectedId);
  $: selected = sections[selIdx];

  const serialize = (s) =>
    JSON.stringify({
      isActive: s.isActive !== false,
      title: s.title || "",
      titleDe: s.titleDe || "",
      blocks: s.blocks.map((b) => [b.kind, b.size, b.product?._id || b.product || "", b.image || "", b.text || "", b.textDe || ""]),
    });
  const remember = (s) => (saved[s._id] = serialize(s));
  $: dirty = new Set(sections.filter((s) => serialize(s) !== saved[s._id]).map((s) => s._id));

  // ---- preview (same rules as the printed catalog) ----
  const isHidden = (p) => !p || !p.isActive || p.catalogActive === false;
  $: printable = sections
    .filter((s) => s.isActive !== false)
    .map((s) => ({
      ...s,
      blocks: s.blocks.filter((b) => b.kind !== "product" || !isHidden(b.product)),
    }));
  // Same page numbers as the PDF: opening images and the contents page come first.
  let introCount = 0;
  RestService.getCatalogImages().then((r) => (introCount = (r?.catalogImages || []).filter((c) => c.place === "Giriş").length));
  $: layout = paginate(printable, { startPage: firstSectionPage(introCount) });
  $: selectedPages = layout.pages.filter((p) => p.section._id === selectedId);
  $: sectionNo = new Map(layout.toc.map((t, i) => [t.section._id, i + 1]));
  $: totalPages = layout.pages.length;

  // ---- product picker ----
  $: usedIds = new Set(
    sections.flatMap((s) => s.blocks.filter((b) => b.product).map((b) => b.product._id || b.product))
  );
  $: missingInCategory = selected
    ? products.filter(
        (p) =>
          String(p.cat?._id || p.cat) === String(selected.category?._id) &&
          !usedIds.has(p._id) &&
          p.catalogActive !== false
      )
    : [];
  $: searchResults =
    pickerSearch.trim().length < 2
      ? []
      : products
          .filter((p) =>
            `${p.no} ${p.name} ${p.catalogName || ""}`.toLowerCase().includes(pickerSearch.trim().toLowerCase())
          )
          .slice(0, 40);

  const addBlock = (block) => {
    sections[selIdx].blocks = [...sections[selIdx].blocks, block];
  };
  const addProduct = (product) => addBlock({ kind: "product", size: "cell", product });
  const removeBlock = (i) => {
    sections[selIdx].blocks = sections[selIdx].blocks.filter((_, x) => x !== i);
  };
  const moveBlock = (from, to) => {
    if (to < 0 || to >= sections[selIdx].blocks.length || from === to) return;
    const blocks = [...sections[selIdx].blocks];
    const [b] = blocks.splice(from, 1);
    blocks.splice(to, 0, b);
    sections[selIdx].blocks = blocks;
  };
  const removePageBreaks = () => {
    sections[selIdx].blocks = sections[selIdx].blocks.filter((b) => b.kind !== "pageBreak");
  };

  // ---- native drag & drop (blocks and sections) ----
  let dragBlock = null;
  let overBlock = null;
  let dragSection = null;
  let overSection = null;

  const dropSection = async (to) => {
    const from = sections.findIndex((s) => s._id === dragSection);
    dragSection = overSection = null;
    if (from < 0 || from === to) return;
    const list = [...sections];
    const [s] = list.splice(from, 1);
    list.splice(to, 0, s);
    sections = list;
    const res = await RestService.reorderCatalogSections(sections.map((s) => s._id));
    res?.status ? ToastService.success("Bölüm sırası kaydedildi") : ToastService.error("Sıra kaydedilemedi");
  };

  // ---- save / add / delete ----
  const save = async () => {
    saving = true;
    let failed = 0;
    for (const id of [...dirty]) {
      const s = sections.find((x) => x._id === id);
      if (!s) continue;
      const res = await RestService.updateCatalogSection(id, {
        blocks: s.blocks,
        isActive: s.isActive !== false,
        title: s.title || "",
        titleDe: s.titleDe || "",
      });
      if (!res?.status) {
        failed++;
        ToastService.error(`${s.category?.name}: ${res?.message || "kaydedilemedi"}`);
        continue;
      }
      // reload populated version (the update answer only holds product ids)
      const fresh = await RestService.getCatalogSection(id);
      if (fresh?.status) {
        remember(fresh.catalogSection);
        sections = sections.map((x) => (x._id === id ? fresh.catalogSection : x));
      }
    }
    saving = false;
    if (!failed) ToastService.success("Katalog kaydedildi");
  };

  $: freeCats = cats.filter((c) => !sections.some((s) => String(s.category?._id) === String(c._id)));
  const addSection = async () => {
    if (!newSectionCat) return;
    const res = await RestService.addCatalogSection({ category: newSectionCat, blocks: [] });
    if (!res?.status) return ToastService.error(res?.message || "Bölüm eklenemedi");
    const fresh = await RestService.getCatalogSection(res.catalogSection._id);
    remember(fresh.catalogSection);
    sections = [...sections, fresh.catalogSection];
    selectedId = fresh.catalogSection._id;
    newSectionCat = "";
  };
  const deleteSection = async () => {
    const res = await RestService.deleteCatalogSection(selectedId);
    if (!res?.status) return ToastService.error("Bölüm silinemedi");
    sections = sections.filter((s) => s._id !== selectedId);
    selectedId = sections[0]?._id || null;
    confirmDelete = false;
  };

  const beforeUnload = (e) => {
    if (dirty.size) {
      e.preventDefault();
      e.returnValue = "";
    }
  };
  window.addEventListener("beforeunload", beforeUnload);
  onDestroy(() => window.removeEventListener("beforeunload", beforeUnload));

  const productCount = (s) => s.blocks.filter((b) => b.kind === "product").length;
  const hiddenCount = (s) => s.blocks.filter((b) => b.kind === "product" && isHidden(b.product)).length;
  const catName = (s) => (s.category?.name || "?").trim();
</script>

<div class="h-screen flex flex-col bg-gray-100 text-sm text-gray-800">
  <!-- top bar -->
  <div class="flex items-center gap-4 px-4 py-2 bg-white border-b shadow-sm">
    <a href="/panel/dashboard" class="text-gray-500 hover:text-black"><i class="bi bi-arrow-left" /> Panel</a>
    <strong class="text-base">Katalog oluşturucu</strong>
    <label class="flex items-center gap-2"
      >Fiyat grubu
      <select bind:value={membership} class="border rounded pl-2 pr-8 py-1">
        {#each memberships as m}<option value={m._id}>{m.name}</option>{/each}
      </select>
    </label>
    <label class="flex items-center gap-2"
      >Dil
      <select bind:value={$lang} class="border rounded pl-2 pr-8 py-1">
        <option value="de">Almanca</option><option value="tr">Türkçe</option>
      </select>
    </label>
    <a href="/catalog/preview" target="_blank" class="text-blue-700 underline">Tüm katalog önizleme</a>
    <span class="ml-auto text-gray-500">Toplam {totalPages} sayfa</span>
    <button
      class="px-4 py-1.5 rounded text-white {dirty.size ? 'bg-orange-500 hover:bg-orange-600' : 'bg-gray-400'}"
      disabled={!dirty.size || saving}
      on:click={save}
      >{saving ? "Kaydediliyor…" : dirty.size ? `Kaydet (${dirty.size} bölüm)` : "Kaydedildi"}</button
    >
  </div>

  {#if loading}
    <p class="p-10 text-center">Yükleniyor…</p>
  {:else}
    <div class="flex flex-1 min-h-0">
      <!-- sections -->
      <aside class="w-64 bg-white border-r flex flex-col min-h-0">
        <div class="px-3 py-2 font-semibold border-b">Bölümler <span class="font-normal text-gray-500">(sürükle: sırala)</span></div>
        <div class="flex-1 overflow-y-auto">
          {#each sections as s, i (s._id)}
            <div
              draggable="true"
              on:dragstart={() => (dragSection = s._id)}
              on:dragover|preventDefault={() => (overSection = i)}
              on:drop|preventDefault={() => dropSection(i)}
              on:dragend={() => (dragSection = overSection = null)}
              on:click={() => {
                selectedId = s._id;
                confirmDelete = false;
                pickerOpen = false;
              }}
              class="px-3 py-2 border-b cursor-pointer flex items-center gap-2
                {s._id === selectedId ? 'bg-blue-50 border-l-4 border-l-blue-600' : 'hover:bg-gray-50'}
                {overSection === i && dragSection ? 'border-t-2 border-t-blue-500' : ''}
                {s.isActive === false ? 'opacity-50' : ''}"
            >
              <i class="bi bi-grip-vertical text-gray-400" />
              <div class="flex-1 min-w-0">
                <div class="truncate">{i + 1}. {catName(s)}</div>
                <div class="text-xs text-gray-500">
                  {productCount(s)} ürün{hiddenCount(s) ? ` · ${hiddenCount(s)} gizli` : ""}{dirty.has(s._id) ? " · kaydedilmedi" : ""}
                </div>
              </div>
            </div>
          {/each}
        </div>
        {#if freeCats.length}
          <div class="p-3 border-t flex flex-col gap-2">
            <select bind:value={newSectionCat} class="border rounded pl-2 pr-8 py-1">
              <option value="">Kategori seç…</option>
              {#each freeCats as c}<option value={c._id}>{c.name}</option>{/each}
            </select>
            <button class="border rounded py-1 hover:bg-gray-50" disabled={!newSectionCat} on:click={addSection}
              >+ Bölüm ekle</button
            >
          </div>
        {/if}
      </aside>

      <!-- blocks of the selected section -->
      <main class="flex-1 overflow-y-auto p-4 min-w-0">
        {#if selected}
          <div class="flex flex-wrap items-center gap-3 mb-3">
            <h2 class="text-lg font-semibold">{catName(selected)}</h2>
            <label class="flex items-center gap-1">
              <input type="checkbox" checked={selected.isActive !== false}
                on:change={(e) => (sections[selIdx].isActive = e.target.checked)} />
              Katalogda göster
            </label>
            <span class="ml-auto" />
            {#if confirmDelete}
              <span class="text-red-700">Bölüm silinsin mi? Ürünler silinmez, sadece katalogdan çıkar.</span>
              <button class="px-2 py-1 rounded bg-red-600 text-white" on:click={deleteSection}>Evet, sil</button>
              <button class="px-2 py-1 rounded border" on:click={() => (confirmDelete = false)}>Vazgeç</button>
            {:else}
              <button class="px-2 py-1 rounded border text-red-700" on:click={() => (confirmDelete = true)}>Bölümü sil</button>
            {/if}
          </div>

          <div class="grid grid-cols-2 gap-2 mb-3">
            <label>Başlık (boşsa kategori adı)
              <input class="w-full border rounded px-2 py-1" bind:value={sections[selIdx].title}
                placeholder={selected.category?.name} /></label>
            <label>Almanca başlık
              <input class="w-full border rounded px-2 py-1" bind:value={sections[selIdx].titleDe}
                placeholder={selected.category?.nameDe || "—"} /></label>
          </div>

          <!-- add toolbar -->
          <div class="flex flex-wrap gap-2 mb-3 sticky top-0 bg-gray-100 py-2 z-10">
            <button class="px-3 py-1 rounded bg-blue-600 text-white" on:click={() => (pickerOpen = !pickerOpen)}>+ Ürün</button>
            <button class="px-3 py-1 rounded border bg-white" on:click={() => addBlock({ kind: "title", size: "row", text: "", textDe: "" })}>+ Başlık</button>
            <button class="px-3 py-1 rounded border bg-white" on:click={() => addBlock({ kind: "text", size: "row", text: "", textDe: "" })}>+ Metin</button>
            <button class="px-3 py-1 rounded border bg-white" on:click={() => addBlock({ kind: "image", size: "cell", image: "" })}>+ Resim</button>
            <button class="px-3 py-1 rounded border bg-white" on:click={() => addBlock({ kind: "pageBreak", size: "cell" })}>+ Sayfa sonu</button>
            {#if selected.blocks.some((b) => b.kind === "pageBreak")}
              <button class="px-3 py-1 rounded border bg-white ml-auto" on:click={removePageBreaks}
                title="Ürünler boşlukları doldurur, sayfa sayısı azalır">Sayfa sonlarını kaldır</button>
            {/if}
          </div>

          {#if pickerOpen}
            <div class="bg-white border rounded p-3 mb-3">
              <input class="w-full border rounded px-2 py-1 mb-2" bind:value={pickerSearch}
                placeholder="Ürün ara (kod ya da ad, en az 2 harf)" />
              {#if !pickerSearch && missingInCategory.length}
                <div class="text-xs text-gray-500 mb-1">Bu kategoride olup katalogda olmayan ürünler</div>
              {/if}
              <div class="grid grid-cols-2 gap-1 max-h-72 overflow-y-auto">
                {#each pickerSearch ? searchResults : missingInCategory as p (p._id)}
                  <button class="flex items-center gap-2 text-left p-1 rounded hover:bg-blue-50" on:click={() => addProduct(p)}>
                    <img class="w-10 h-10 object-contain" src={p.images?.[0]?.image} alt="" />
                    <span class="min-w-0">
                      <span class="block font-semibold">{p.no}</span>
                      <span class="block truncate text-xs">{p.catalogName || p.name}</span>
                      {#if usedIds.has(p._id)}<span class="text-xs text-orange-600">katalogda var</span>{/if}
                    </span>
                  </button>
                {:else}
                  <div class="text-gray-500 col-span-2">{pickerSearch ? "Sonuç yok" : "Bu kategorinin bütün ürünleri katalogda."}</div>
                {/each}
              </div>
            </div>
          {/if}

          <!-- blocks -->
          <div class="flex flex-col gap-1">
            {#each sections[selIdx].blocks as b, i (b._id || b)}
              <div
                draggable="true"
                on:dragstart={() => (dragBlock = i)}
                on:dragover|preventDefault={() => (overBlock = i)}
                on:drop|preventDefault={() => { moveBlock(dragBlock, i); dragBlock = overBlock = null; }}
                on:dragend={() => (dragBlock = overBlock = null)}
                class="bg-white rounded border flex items-center gap-2 px-2
                  {b.kind === 'pageBreak' ? 'py-0.5 border-dashed bg-gray-50' : 'py-1.5'}
                  {overBlock === i && dragBlock !== null ? 'ring-2 ring-blue-400' : ''}"
              >
                <i class="bi bi-grip-vertical text-gray-400 cursor-grab" />
                {#if b.kind === "pageBreak"}
                  <span class="flex-1 text-center text-xs text-gray-500">— sayfa sonu —</span>
                {:else if b.kind === "product"}
                  <img class="w-10 h-10 object-contain {isHidden(b.product) ? 'opacity-40' : ''}" src={b.product?.images?.[0]?.image} alt="" />
                  <div class="flex-1 min-w-0 {isHidden(b.product) ? 'text-gray-400' : ''}">
                    <div class="font-semibold">{b.product?.no || "?"}
                      {#if isHidden(b.product)}<span class="ml-2 text-xs text-orange-700 font-normal">gizli: ürün kapalı ya da katalogda gösterilmiyor</span>{/if}
                    </div>
                    <div class="truncate text-xs">{b.product?.catalogName || b.product?.name || "Ürün bulunamadı"}</div>
                  </div>
                {:else if b.kind === "image"}
                  <div class="flex-1 flex items-center gap-2 min-w-0">
                    <span class="text-xs font-semibold w-12">Resim</span>
                    <div class="w-56 max-h-20 overflow-hidden"><Image bind:value={b.image} /></div>
                    <input class="flex-1 border rounded px-2 py-1 text-xs" bind:value={b.image}
                      placeholder="ya da resim adresi (https://…)" />
                  </div>
                {:else}
                  <div class="flex-1 grid grid-cols-2 gap-2 items-start">
                    <span class="col-span-2 text-xs font-semibold">{KIND_LABELS[b.kind]}</span>
                    {#if b.kind === "title"}
                      <input class="border rounded px-2 py-1" bind:value={b.text} placeholder="Türkçe" />
                      <input class="border rounded px-2 py-1" bind:value={b.textDe} placeholder="Almanca" />
                    {:else}
                      <textarea rows="2" class="border rounded px-2 py-1" bind:value={b.text} placeholder="Türkçe" />
                      <textarea rows="2" class="border rounded px-2 py-1" bind:value={b.textDe} placeholder="Almanca" />
                    {/if}
                  </div>
                {/if}
                {#if SIZES_BY_KIND[b.kind]}
                  <select class="border rounded pl-2 pr-7 py-0.5 text-xs" bind:value={b.size}>
                    {#each SIZES_BY_KIND[b.kind] as size}<option value={size}>{SIZE_LABELS[size]}</option>{/each}
                  </select>
                {/if}
                <button class="px-1 text-gray-500 hover:text-black" title="Yukarı" on:click={() => moveBlock(i, i - 1)}><i class="bi bi-arrow-up" /></button>
                <button class="px-1 text-gray-500 hover:text-black" title="Aşağı" on:click={() => moveBlock(i, i + 1)}><i class="bi bi-arrow-down" /></button>
                <button class="px-1 text-red-500 hover:text-red-700" title="Kaldır" on:click={() => removeBlock(i)}><i class="bi bi-x-lg" /></button>
              </div>
            {:else}
              <p class="text-gray-500 p-6 text-center bg-white rounded border">Bu bölüm boş. Yukarıdan ürün ya da blok ekle.</p>
            {/each}
          </div>
        {:else}
          <p class="text-gray-500 p-6">Soldan bir bölüm seç ya da yeni bölüm ekle.</p>
        {/if}
      </main>

      <!-- live preview of the selected section -->
      <aside class="w-[330px] border-l bg-gray-200 overflow-y-auto p-3 flex flex-col items-center gap-3">
        <div class="text-xs text-gray-600 self-start">
          Önizleme · {selectedPages.length} sayfa
          {#if selected?.isActive === false}<span class="text-orange-700">(katalogda gösterilmiyor)</span>{/if}
        </div>
        {#each selectedPages as page (page.pn)}
          <CatalogPageView {page} {membership} scale={previewScale}
            sectionNo={sectionNo.get(page.section._id)} sectionCount={layout.toc.length} />
        {/each}
      </aside>
    </div>
  {/if}
</div>
