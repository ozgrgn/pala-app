<script>
  // "Send the store link" for the panel: one general link to the store login
  // page (which also leads to sign-up), with a short message in German or Turkish.
  import ToastService from "$services/toast";

  let open = false;
  let lang = "de";

  const url = `${window.location.origin}/auth/login`;
  const TEXTS = {
    de: (u) =>
      `Guten Tag,\n\nüber unseren Online-Shop können Sie Ihre Bestellungen direkt aufgeben:\n${u}\n\nNoch kein Konto? Auf derselben Seite können Sie sich registrieren.\n\nPala Export GmbH`,
    tr: (u) =>
      `Merhaba,\n\nsiparişlerinizi online mağazamızdan doğrudan verebilirsiniz:\n${u}\n\nHesabınız yoksa aynı sayfadan kayıt olabilirsiniz.\n\nPala Export GmbH`,
  };
  const SUBJECTS = { de: "Pala Export – Online-Shop", tr: "Pala Export – Online mağaza" };
  $: text = TEXTS[lang](url);

  const copy = async (value, what) => {
    try {
      await navigator.clipboard.writeText(value);
      ToastService.success(`${what} kopyalandı`);
    } catch (e) {
      ToastService.error("Kopyalanamadı; metni elle seçip kopyalayın.");
    }
  };
</script>

<div class="sl">
  <button type="button" class="sl-btn" on:click={() => (open = !open)} aria-expanded={open}>
    <i class="bi bi-send" /> Mağaza linkini gönder
  </button>

  {#if open}
    <div class="sl-pop" role="dialog" aria-label="Mağaza linki">
      <div class="sl-head">
        <b>Mağaza linki</b>
        <div class="sl-lang">
          <button type="button" class:on={lang === "de"} on:click={() => (lang = "de")}>Almanca</button>
          <button type="button" class:on={lang === "tr"} on:click={() => (lang = "tr")}>Türkçe</button>
        </div>
        <button type="button" class="sl-x" aria-label="Kapat" on:click={() => (open = false)}>
          <i class="bi bi-x-lg" />
        </button>
      </div>

      <div class="sl-url">
        <code>{url}</code>
        <button type="button" title="Linki kopyala" on:click={() => copy(url, "Link")}>
          <i class="bi bi-clipboard" />
        </button>
      </div>

      <pre class="sl-text">{text}</pre>

      <div class="sl-actions">
        <a class="wa" target="_blank" rel="noopener" href={`https://wa.me/?text=${encodeURIComponent(text)}`}>
          <i class="bi bi-whatsapp" /> WhatsApp
        </a>
        <a href={`mailto:?subject=${encodeURIComponent(SUBJECTS[lang])}&body=${encodeURIComponent(text)}`}>
          <i class="bi bi-envelope" /> E-posta
        </a>
        <button type="button" on:click={() => copy(text, "Mesaj")}><i class="bi bi-clipboard" /> Mesajı kopyala</button>
      </div>
      <p class="sl-hint">Link herkes için aynı: bayi giriş yapar, hesabı yoksa aynı sayfadan kayıt olur.</p>
    </div>
  {/if}
</div>

<style>
  .sl {
    position: relative;
  }
  .sl-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    border: 1px solid #1c1a19;
    border-radius: 10px;
    padding: 9px 14px;
    font-size: 13px;
    font-weight: 700;
    color: #1c1a19;
    background: #fff;
    white-space: nowrap;
  }
  .sl-btn:hover {
    background: #1c1a19;
    color: #fff;
  }
  .sl-pop {
    position: absolute;
    right: 0;
    top: calc(100% + 8px);
    z-index: 40;
    width: min(420px, 90vw);
    padding: 16px;
    border: 1px solid #ece8e2;
    border-radius: 14px;
    background: #fff;
    color: #1c1a19;
    text-align: left;
    box-shadow: 0 18px 40px rgba(28, 26, 25, 0.16);
  }
  .sl-head {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 12px;
  }
  .sl-head b {
    font-size: 14px;
  }
  .sl-lang {
    display: flex;
    margin-left: auto;
    border: 1px solid #ece8e2;
    border-radius: 9px;
    overflow: hidden;
  }
  .sl-lang button {
    padding: 5px 10px;
    font-size: 12px;
    color: #5a534e;
    background: #fff;
  }
  .sl-lang button.on {
    background: #1c1a19;
    color: #fff;
  }
  .sl-x {
    color: #7a726d;
    padding: 4px;
  }
  .sl-url {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 10px;
    border-radius: 10px;
    background: #fbfaf8;
    border: 1px solid #ece8e2;
  }
  .sl-url code {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 12.5px;
    color: #3a3533;
  }
  .sl-text {
    margin: 12px 0;
    padding: 10px 12px;
    max-height: 180px;
    overflow: auto;
    white-space: pre-wrap;
    font-family: inherit;
    font-size: 12.5px;
    line-height: 1.5;
    color: #3a3533;
    border-left: 3px solid #bc0d0d;
    background: #fbfaf8;
    border-radius: 0 8px 8px 0;
  }
  .sl-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .sl-actions a,
  .sl-actions button {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 12px;
    border: 1px solid #ddd8d1;
    border-radius: 10px;
    font-size: 12.5px;
    font-weight: 700;
    color: #1c1a19;
    background: #fff;
  }
  .sl-actions .wa {
    border-color: #1f9d55;
    color: #fff;
    background: #1f9d55;
  }
  .sl-hint {
    margin: 10px 0 0;
    font-size: 11.5px;
    color: #7a726d;
  }
</style>
