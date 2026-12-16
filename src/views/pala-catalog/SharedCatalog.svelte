<script>
  // Public catalog behind a share link (/k/<token>): one price group, no login.
  // ?print=1 is the mode the server's headless Chrome prints to PDF: pages at full A4
  // size, no toolbar, and window.__catalogReady once every image and font has loaded.
  import { onMount, tick } from "svelte";
  import RestService from "$services/rest";
  import { lang } from "$services/store";
  import { Translate } from "$services/language";
  import { paginate, firstSectionPage } from "$services/catalogLayout";
  import { ensureUnitCatalog } from "$services/catalogFormat";
  import LangSwitch from "$components/LangSwitch.svelte";
  import Page from "./design/Page.svelte";
  import TocPage from "./design/TocPage.svelte";
  import CoverPage from "./design/CoverPage.svelte";

  export let token;

  const print = new URLSearchParams(window.location.search).has("print");
  let data = null;
  let notFound = false;
  let pdfState = "idle"; // idle | building | error
  let width = 0;

  $: scale = print ? 1 : Math.min(1, Math.max(0.3, (width - 24) / 793.7)); // 210mm = 793.7px
  $: intro = data?.covers?.intro || [];
  $: outro = data?.covers?.outro || [];
  $: layout = data
    ? paginate(data.catalogSections, { startPage: firstSectionPage(intro.length) })
    : { pages: [], toc: [] };
  // Everything in printed order, for the screen view.
  $: sheets = [
    ...intro.map((cover, i) => ({ key: "in" + i, cover })),
    { key: "toc" },
    ...layout.pages.map((page) => ({ key: "p" + page.pn, page })),
    ...outro.map((cover, i) => ({ key: "out" + i, cover })),
  ];
  $: sectionNo = new Map(layout.toc.map((t, i) => [t.section._id, i + 1]));

  const waitForImages = () =>
    Promise.all(
      [...document.images].map((img) =>
        img.complete
          ? null
          : new Promise((done) => {
              img.addEventListener("load", done, { once: true });
              img.addEventListener("error", done, { once: true });
            })
      )
    );

  onMount(async () => {
    const res = await RestService.getSharedCatalog(token, print);
    if (!res?.status) {
      notFound = true;
      return;
    }
    if (print || !localStorage.getItem("lang")) lang.set(res.share.lang);
    await ensureUnitCatalog();
    data = res;
    if (print) {
      await tick();
      await document.fonts.ready;
      await waitForImages();
      window.__catalogReady = true;
    }
  });

  const downloadPdf = async () => {
    pdfState = "building";
    const res = await RestService.buildSharedCatalogPdf(token);
    if (res?.status && res.url) {
      pdfState = "idle";
      window.location.href = res.url;
    } else pdfState = "error";
  };
</script>

<svelte:head>
  <title>Pala Export</title>
  <meta name="robots" content="noindex" />
</svelte:head>

{#if print}
  {#if data}
    <div class="print">
      {#each intro as cover}<CoverPage {cover} />{/each}
      <TocPage toc={layout.toc} />
      {#each layout.pages as page (page.pn)}
        <Page {page} membership={data.share.membership} sectionNo={sectionNo.get(page.section._id)} sectionCount={layout.toc.length} />
      {/each}
      {#each outro as cover}<CoverPage {cover} />{/each}
    </div>
  {/if}
{:else}
  <div class="min-h-screen bg-neutral-200" bind:clientWidth={width}>
    <header class="sticky top-0 z-20 bg-white border-b">
      <div class="max-w-4xl mx-auto flex items-center gap-4 px-4 py-2">
        <img src="/assets/img/logos/kochmaster.png" alt="Kochmaster" class="h-7" />
        <span class="font-semibold">{$Translate("share.title")}</span>
        <span class="ml-auto"><LangSwitch /></span>
        {#if data}
          <button
            class="px-3 py-1.5 rounded text-white text-sm bg-[#bc0d0d] disabled:opacity-60"
            disabled={pdfState === "building"}
            on:click={downloadPdf}>{pdfState === "building" ? $Translate("share.preparing") : $Translate("share.download")}</button
          >
        {/if}
      </div>
      {#if pdfState === "error"}
        <p class="max-w-4xl mx-auto px-4 pb-2 text-sm text-[#bc0d0d]">{$Translate("share.pdfError")}</p>
      {/if}
    </header>

    {#if notFound}
      <p class="max-w-md mx-auto p-8 text-center">{$Translate("share.notFound")}</p>
    {:else if data}
      <main class="flex flex-col items-center gap-4 py-4">
        {#each sheets as sheet (sheet.key)}
          <div class="relative shadow" style="width:{210 * scale}mm;height:{297 * scale}mm">
            <div class="absolute top-0 left-0 origin-top-left" style="transform:scale({scale})">
              {#if sheet.page}
                <Page page={sheet.page} membership={data.share.membership} sectionNo={sectionNo.get(sheet.page.section._id)} sectionCount={layout.toc.length} />
              {:else if sheet.cover}
                <CoverPage cover={sheet.cover} />
              {:else}
                <TocPage toc={layout.toc} />
              {/if}
            </div>
          </div>
        {/each}
      </main>
    {/if}
  </div>
{/if}

<style>
  @media print {
    @page {
      size: A4;
      margin: 0;
    }
  }
  .print :global(.page:not(:last-child)) {
    break-after: page;
  }
  :global(html, body) {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
</style>
