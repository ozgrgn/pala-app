<script>
  // Catalog share links: one link per price group and language. The customer opens it
  // without logging in and sees only that group's prices; the PDF is built from the same page.
  import RestService from "$services/rest";
  import ToastService from "$services/toast";

  let shares = [];
  let memberships = [];
  let form = { membership: "", lang: "de", title: "" };
  let creating = false;
  let confirmRevoke = null;
  let pdfBusy = null;

  const MESSAGE = {
    de: "Unser aktueller Produktkatalog mit Ihren Preisen:",
    tr: "Size özel fiyatlarla güncel ürün kataloğumuz:",
  };

  const load = async () => {
    const [s, m] = await Promise.all([RestService.getCatalogShares(), RestService.getMemberships()]);
    shares = s?.shares || [];
    memberships = m?.memberships || [];
  };
  load();

  const linkOf = (share) => `${window.location.origin}/k/${share.token}`;
  const textOf = (share) => `${MESSAGE[share.lang] || MESSAGE.de} ${linkOf(share)}`;
  const date = (d) => (d ? new Date(d).toLocaleDateString("tr-TR") : "—");

  const create = async () => {
    if (!form.membership) return ToastService.error("Fiyat grubu seçin");
    creating = true;
    const res = await RestService.createCatalogShare(form);
    creating = false;
    if (!res?.status) return ToastService.error(res?.message || "Link oluşturulamadı");
    form = { membership: "", lang: form.lang, title: "" };
    await load();
    ToastService.success("Link oluşturuldu");
  };

  const copy = async (share) => {
    try {
      await navigator.clipboard.writeText(linkOf(share));
      ToastService.success("Link kopyalandı");
    } catch (e) {
      ToastService.error("Kopyalanamadı, linki elle seçin");
    }
  };

  const revoke = async (share) => {
    const res = await RestService.revokeCatalogShare(share._id);
    confirmRevoke = null;
    if (!res?.status) return ToastService.error("Link iptal edilemedi");
    await load();
    ToastService.success("Link iptal edildi");
  };

  const openPdf = async (share) => {
    pdfBusy = share._id;
    const res = await RestService.buildSharedCatalogPdf(share.token);
    pdfBusy = null;
    if (res?.status && res.url) window.open(res.url, "_blank", "noopener");
    else ToastService.error("PDF hazırlanamadı");
  };
</script>

<div class="relative mt-4 px-2 lg:px-4 mb-12 flex flex-col gap-4 text-sm">
  <div class="bg-white rounded border p-4">
    <h2 class="text-lg font-semibold mb-1">Katalog paylaşım linkleri</h2>
    <p class="text-gray-600 mb-3">
      Her link bir fiyat grubunun fiyatlarını gösterir. Müşteri giriş yapmadan açar ve PDF indirebilir.
    </p>
    <div class="flex flex-wrap items-end gap-3">
      <label class="flex flex-col gap-1">Fiyat grubu
        <select bind:value={form.membership} class="border rounded pl-2 pr-8 py-1 min-w-[14rem]">
          <option value="">Seçin…</option>
          {#each memberships as m}<option value={m._id}>{m.name}</option>{/each}
        </select>
      </label>
      <label class="flex flex-col gap-1">Dil
        <select bind:value={form.lang} class="border rounded pl-2 pr-8 py-1">
          <option value="de">Almanca</option><option value="tr">Türkçe</option>
        </select>
      </label>
      <label class="flex flex-col gap-1 flex-1 min-w-[12rem]">Not (sadece sizin için)
        <input bind:value={form.title} class="border rounded px-2 py-1" placeholder="ör. NL müşterileri Aralık" />
      </label>
      <button class="px-4 py-1.5 rounded bg-blue-600 text-white disabled:opacity-60" disabled={creating} on:click={create}>
        Link oluştur
      </button>
    </div>
  </div>

  <div class="bg-white rounded border overflow-x-auto">
    <table class="w-full">
      <thead class="bg-gray-50 text-left text-gray-600">
        <tr>
          <th class="p-2">Fiyat grubu</th><th class="p-2">Dil</th><th class="p-2">Not</th>
          <th class="p-2">Oluşturma</th><th class="p-2">Açılma</th><th class="p-2">Link</th><th class="p-2" />
        </tr>
      </thead>
      <tbody>
        {#each shares as share (share._id)}
          <tr class="border-t {share.revokedAt ? 'text-gray-400' : ''}">
            <td class="p-2 font-semibold">{share.membership?.name || "—"}</td>
            <td class="p-2 uppercase">{share.lang}</td>
            <td class="p-2">{share.title || ""}</td>
            <td class="p-2">{date(share.createdAt)}</td>
            <td class="p-2">{share.views || 0}{share.lastViewedAt ? ` (son ${date(share.lastViewedAt)})` : ""}</td>
            <td class="p-2">
              {#if share.revokedAt}
                İptal edildi ({date(share.revokedAt)})
              {:else}
                <a class="text-blue-700 underline break-all" href={linkOf(share)} target="_blank" rel="noopener">{linkOf(share)}</a>
              {/if}
            </td>
            <td class="p-2">
              {#if !share.revokedAt}
                <div class="flex flex-wrap gap-1 justify-end">
                  <button class="px-2 py-1 border rounded" on:click={() => copy(share)}>Kopyala</button>
                  <a class="px-2 py-1 border rounded" target="_blank" rel="noopener"
                    href={`https://wa.me/?text=${encodeURIComponent(textOf(share))}`}>WhatsApp</a>
                  <a class="px-2 py-1 border rounded"
                    href={`mailto:?subject=${encodeURIComponent("Pala Export – Katalog")}&body=${encodeURIComponent(textOf(share))}`}>E-posta</a>
                  <button class="px-2 py-1 border rounded" disabled={pdfBusy === share._id} on:click={() => openPdf(share)}>
                    {pdfBusy === share._id ? "Hazırlanıyor…" : "PDF"}
                  </button>
                  {#if confirmRevoke === share._id}
                    <button class="px-2 py-1 rounded bg-red-600 text-white" on:click={() => revoke(share)}>Evet, iptal et</button>
                    <button class="px-2 py-1 border rounded" on:click={() => (confirmRevoke = null)}>Vazgeç</button>
                  {:else}
                    <button class="px-2 py-1 border rounded text-red-700" on:click={() => (confirmRevoke = share._id)}>İptal et</button>
                  {/if}
                </div>
              {/if}
            </td>
          </tr>
        {:else}
          <tr><td class="p-4 text-gray-500" colspan="7">Henüz link yok. Yukarıdan bir fiyat grubu seçip oluşturun.</td></tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>
