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
  const LANG = { de: "Almanca", tr: "Türkçe" };

  $: active = shares.filter((s) => !s.revokedAt);
  $: revoked = shares.filter((s) => s.revokedAt);
  $: totalViews = active.reduce((n, s) => n + (s.views || 0), 0);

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

  // Share the PDF as an attachment (WhatsApp, Mail …) through the device's share menu.
  // Two clicks on purpose: the first prepares the file, the second opens the menu. Browsers
  // (Safari above all) only open it straight from a click, not after a few seconds of waiting.
  let prepared = {};

  const download = (file) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    ToastService.success("PDF indirildi; WhatsApp'a sürükleyip bırakabilirsiniz");
  };

  const preparePdf = async (share) => {
    pdfBusy = share._id;
    try {
      const res = await fetch(RestService.sharedCatalogPdfFileUrl(share.token));
      if (!res.ok) throw new Error(String(res.status));
      const name =
        /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") || "")?.[1] || "Pala-Export-Katalog.pdf";
      const file = new File([await res.blob()], name, { type: "application/pdf" });
      if (navigator.canShare?.({ files: [file] })) prepared = { ...prepared, [share._id]: file };
      else download(file); // no share menu in this browser
    } catch (e) {
      ToastService.error("PDF hazırlanamadı");
    }
    pdfBusy = null;
  };

  const sharePrepared = async (share) => {
    const file = prepared[share._id];
    const { [share._id]: _, ...rest } = prepared;
    prepared = rest;
    try {
      await navigator.share({ files: [file], text: textOf(share) });
    } catch (e) {
      // AbortError = the user closed the menu. Anything else (e.g. blocked by the browser): download instead.
      if (e.name !== "AbortError") {
        console.warn("PDF share failed, downloading instead:", e.name, e.message);
        download(file);
      }
    }
  };

  const openPdf = async (share) => {
    pdfBusy = share._id;
    const res = await RestService.buildSharedCatalogPdf(share.token);
    pdfBusy = null;
    if (res?.status && res.url) window.open(res.url, "_blank", "noopener");
    else ToastService.error("PDF hazırlanamadı");
  };
</script>

<div class="shares">
  <header class="card head">
    <div>
      <p class="eyebrow">Katalog</p>
      <h1>Paylaşım linkleri</h1>
      <p class="muted">
        Her link bir fiyat grubunun fiyatlarını gösterir. Müşteri giriş yapmadan açar, isterse PDF indirir.
      </p>
    </div>
    <div class="stats">
      <div><b>{active.length}</b><span>aktif link</span></div>
      <div><b>{totalViews}</b><span>toplam açılma</span></div>
    </div>
  </header>

  <form class="card create" on:submit|preventDefault={create}>
    <h2><i class="bi bi-plus-circle" /> Yeni link</h2>
    <div class="fields">
      <label class="grow">Fiyat grubu
        <select bind:value={form.membership}>
          <option value="">Seçin…</option>
          {#each memberships as m}<option value={m._id}>{m.name}</option>{/each}
        </select>
      </label>
      <label>Dil
        <select bind:value={form.lang}>
          <option value="de">Almanca</option><option value="tr">Türkçe</option>
        </select>
      </label>
      <label class="grow">Not
        <input bind:value={form.title} placeholder="Yalnız sizin için, ör. NL müşterileri Aralık" />
      </label>
      <button class="btn primary" type="submit" disabled={creating}>
        {creating ? "Oluşturuluyor…" : "Link oluştur"}
      </button>
    </div>
  </form>

  {#each active as share (share._id)}
    <article class="card link">
      <div class="who">
        <div class="group">
          {share.membership?.name || "—"}
          <span class="lang">{share.lang}</span>
        </div>
        {#if share.title}<p class="note">{share.title}</p>{/if}
        <p class="meta">{LANG[share.lang]} · oluşturma {date(share.createdAt)}</p>
      </div>

      <div class="views">
        <b>{share.views || 0}</b>
        <span>açılma</span>
        {#if share.lastViewedAt}<small>son {date(share.lastViewedAt)}</small>{/if}
      </div>

      <div class="url">
        <a href={linkOf(share)} target="_blank" rel="noopener" title={linkOf(share)}>
          <i class="bi bi-link-45deg" /> …/k/{share.token.slice(0, 8)}…
        </a>
        <button class="icon" title="Linki kopyala" on:click={() => copy(share)}><i class="bi bi-clipboard" /></button>
      </div>

      <div class="actions">
        <a class="btn whatsapp" target="_blank" rel="noopener"
          href={`https://wa.me/?text=${encodeURIComponent(textOf(share))}`}><i class="bi bi-whatsapp" /> WhatsApp</a>
        {#if prepared[share._id]}
          <button class="btn ready" on:click={() => sharePrepared(share)}><i class="bi bi-send" /> Şimdi paylaş</button>
        {:else}
          <button class="btn primary" disabled={!!pdfBusy} on:click={() => preparePdf(share)}
            title="PDF'i ek olarak gönder (WhatsApp, e-posta …)">
            <i class="bi bi-file-earmark-pdf" /> {pdfBusy === share._id ? "Hazırlanıyor…" : "PDF paylaş"}
          </button>
        {/if}
        <div class="quiet">
          <a href={`mailto:?subject=${encodeURIComponent("Pala Export – Katalog")}&body=${encodeURIComponent(textOf(share))}`}
            ><i class="bi bi-envelope" /> E-posta</a>
          <button disabled={!!pdfBusy} on:click={() => openPdf(share)}><i class="bi bi-eye" /> PDF aç</button>
          {#if confirmRevoke === share._id}
            <button class="danger strong" on:click={() => revoke(share)}>Evet, iptal et</button>
            <button on:click={() => (confirmRevoke = null)}>Vazgeç</button>
          {:else}
            <button class="danger" on:click={() => (confirmRevoke = share._id)}><i class="bi bi-x-circle" /> İptal et</button>
          {/if}
        </div>
      </div>
    </article>
  {:else}
    <div class="card empty">
      <i class="bi bi-share" />
      <p>Henüz link yok. Yukarıdan bir fiyat grubu seçip ilk linki oluşturun.</p>
    </div>
  {/each}

  {#if revoked.length}
    <details class="revoked">
      <summary>İptal edilmiş linkler ({revoked.length})</summary>
      {#each revoked as share (share._id)}
        <div class="row">
          <span>{share.membership?.name || "—"} · {share.lang.toUpperCase()}{share.title ? ` · ${share.title}` : ""}</span>
          <span>{share.views || 0} açılma · iptal {date(share.revokedAt)}</span>
        </div>
      {/each}
    </details>
  {/if}
</div>

<style>
  .shares {
    position: relative;
    margin: 16px 0 48px;
    padding: 0 16px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    font-size: 14px;
    color: #1c1a19;
  }
  .card {
    background: #fff;
    border: 1px solid #e4e2dd;
    border-radius: 10px;
    box-shadow: 0 6px 18px rgba(28, 26, 25, 0.06);
  }
  .head {
    border-top: 5px solid #bc0d0d;
    padding: 22px 26px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 24px;
    flex-wrap: wrap;
  }
  .eyebrow {
    margin: 0;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #bc0d0d;
  }
  h1 {
    margin: 2px 0 6px;
    font-size: 24px;
    font-weight: 700;
  }
  .muted {
    margin: 0;
    color: #6b6764;
    max-width: 560px;
  }
  .stats {
    display: flex;
    gap: 12px;
  }
  .stats div {
    min-width: 110px;
    padding: 10px 16px;
    border-radius: 8px;
    background: #f4f3f0;
    display: flex;
    flex-direction: column;
  }
  .stats b {
    font-size: 26px;
    line-height: 1.1;
    color: #bc0d0d;
  }
  .stats span {
    font-size: 12px;
    color: #6b6764;
  }

  .create {
    padding: 18px 26px 22px;
  }
  .create h2 {
    margin: 0 0 12px;
    font-size: 15px;
    font-weight: 700;
  }
  .create h2 i {
    color: #bc0d0d;
  }
  .fields {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 12px;
  }
  .fields label {
    display: flex;
    flex-direction: column;
    gap: 5px;
    font-size: 12px;
    font-weight: 600;
    color: #4a4744;
  }
  .fields label.grow {
    flex: 1;
    min-width: 200px;
  }
  .fields select,
  .fields input {
    border: 1px solid #d4d2cc;
    border-radius: 6px;
    padding: 8px 32px 8px 10px;
    font-size: 14px;
    background-color: #fff;
  }
  .fields input {
    padding-right: 10px;
  }
  .fields select:focus,
  .fields input:focus {
    border-color: #bc0d0d;
    box-shadow: 0 0 0 3px rgba(188, 13, 13, 0.15);
    outline: none;
  }

  .btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    border-radius: 6px;
    font-weight: 600;
    font-size: 13px;
    white-space: nowrap;
    transition: background-color 0.15s;
  }
  .btn.primary {
    background: #bc0d0d;
    color: #fff;
  }
  .btn.primary:hover:not(:disabled) {
    background: #9e0b0b;
  }
  .btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  .btn.whatsapp {
    background: #1db656;
    color: #fff;
  }
  .btn.whatsapp:hover {
    background: #179a48;
  }
  .btn.ready {
    background: #1c1a19;
    color: #fff;
    animation: pulse 1.4s ease-in-out 2;
  }
  @keyframes pulse {
    50% {
      box-shadow: 0 0 0 5px rgba(28, 26, 25, 0.18);
    }
  }

  .link {
    padding: 16px 20px;
    display: grid;
    grid-template-columns: minmax(150px, 1.2fr) 90px minmax(110px, 1fr) auto;
    align-items: center;
    gap: 18px;
    border-left: 4px solid #bc0d0d;
  }
  .group {
    font-size: 18px;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .lang {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    padding: 2px 7px;
    border-radius: 4px;
    background: #1c1a19;
    color: #fff;
  }
  .note {
    margin: 2px 0 0;
    color: #1c1a19;
  }
  .meta {
    margin: 2px 0 0;
    font-size: 12px;
    color: #8a8580;
  }
  .views {
    display: flex;
    flex-direction: column;
  }
  .views b {
    font-size: 24px;
    line-height: 1.1;
  }
  .views span {
    font-size: 12px;
    color: #6b6764;
  }
  .views small {
    font-size: 11px;
    color: #8a8580;
  }
  .url {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }
  .url a {
    color: #1d4ed8;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .url a:hover {
    text-decoration: underline;
  }
  .icon {
    padding: 4px 7px;
    border-radius: 6px;
    color: #4a4744;
  }
  .icon:hover {
    background: #f4f3f0;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: 8px 10px;
    max-width: 300px;
  }
  .actions > .btn {
    min-width: 124px;
    justify-content: center;
  }
  .quiet {
    display: flex;
    gap: 14px;
    font-size: 12px;
  }
  .quiet a,
  .quiet button {
    color: #4a4744;
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .quiet a:hover,
  .quiet button:hover:not(:disabled) {
    color: #1c1a19;
    text-decoration: underline;
  }
  .quiet .danger {
    color: #bc0d0d;
  }
  .quiet .danger.strong {
    font-weight: 700;
  }

  .empty {
    padding: 36px;
    text-align: center;
    color: #6b6764;
  }
  .empty i {
    font-size: 28px;
    color: #bc0d0d;
  }
  .revoked {
    padding: 4px 4px;
    color: #6b6764;
  }
  .revoked summary {
    cursor: pointer;
    font-weight: 600;
    padding: 6px 0;
  }
  .revoked .row {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 12px;
    border-bottom: 1px solid #e4e2dd;
    font-size: 13px;
  }

  /* The panel sidebar takes ~290px, so the card is much narrower than the window. */
  @media (max-width: 1440px) {
    .link {
      grid-template-columns: 1fr auto;
      gap: 12px 18px;
    }
    .views {
      text-align: right;
    }
    .url,
    .actions {
      grid-column: 1 / -1;
    }
    .actions {
      max-width: none;
      justify-content: flex-start;
    }
    .quiet {
      margin-left: 8px;
    }
  }
</style>
