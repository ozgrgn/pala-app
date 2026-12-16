<script>
  import RestService from "$services/rest";
  import ToastService from "$services/toast";
  import { TranslateApiMessage } from "$services/language";
  import { suggestMembership } from "$services/utils";

  export let customer;
  export let memberships = [];
  export let onDone = () => {};
  export let onCancel = () => {};

  let membership =
    customer?.user?.membership ||
    suggestMembership(customer?.country, memberships)?._id ||
    null;
  let processing = false;

  const approve = async () => {
    if (!membership) {
      ToastService.error("Lütfen bir fiyat grubu seçin");
      return;
    }
    processing = true;
    const response = await RestService.approveCustomer(customer._id, membership);
    processing = false;
    if (response && response.status) {
      ToastService.success(
        `${customer.name} onaylandı (${response.membership})` +
          (response.mailSent ? ", müşteriye bilgi maili gönderildi" : "")
      );
      onDone();
    } else {
      ToastService.error($TranslateApiMessage(response?.message) || "Onay başarısız");
    }
  };
</script>

<div class="ap">
  <div class="ic"><i class="bi bi-shop-window" /></div>
  <h3>Firmayı onayla</h3>

  <dl>
    <dt>Firma</dt>
    <dd class="strong">{customer.name}</dd>
    <dt>Kullanıcı</dt>
    <dd>{customer.user?.fullName || "—"}<span>{customer.user?.email || ""}</span></dd>
    <dt>Ülke / şehir</dt>
    <dd>{(customer.country || "—").toUpperCase()} · {customer.city || "—"}</dd>
  </dl>

  {#if !customer.user}
    <p class="err"><i class="bi bi-exclamation-circle" /> Bu firmaya bağlı bir kullanıcı yok; onaylanamaz.</p>
  {:else}
    <label for="approve-membership">Fiyat grubu</label>
    <select id="approve-membership" bind:value={membership}>
      <option value={null} disabled>Fiyat grubu seçin</option>
      {#each memberships as m}
        <option value={m._id}>{m.name}</option>
      {/each}
    </select>
    <p class="hint">
      Onaylayınca firma ve kullanıcı birlikte aktif olur, fiyat grubu atanır ve müşteriye bilgi maili gider.
    </p>
  {/if}

  <div class="acts">
    <button type="button" class="ghost" on:click={() => onCancel()}>Vazgeç</button>
    <button type="button" class="primary" disabled={processing || !customer.user || !membership} on:click={() => approve()}>
      {processing ? "Onaylanıyor…" : "Onayla"}
    </button>
  </div>
</div>

<style>
  .ap {
    padding: 6px 4px 2px;
    font-size: 14px;
  }
  .ic {
    width: 44px;
    height: 44px;
    border-radius: 999px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #e7f5ec;
    color: #1e7a45;
    font-size: 20px;
    margin-bottom: 10px;
  }
  h3 {
    font-size: 18px;
    font-weight: 800;
    color: #1c1a19;
    margin-bottom: 12px;
  }
  dl {
    display: grid;
    grid-template-columns: 110px 1fr;
    gap: 8px 12px;
    padding: 12px 14px;
    border: 1px solid #ece9e4;
    border-radius: 12px;
    margin-bottom: 16px;
  }
  dt {
    color: #9a928c;
    font-size: 13px;
  }
  dd {
    color: #2b2725;
  }
  dd span {
    display: block;
    font-size: 12.5px;
    color: #9a928c;
  }
  .strong {
    font-weight: 700;
  }
  label {
    display: block;
    font-size: 12.5px;
    font-weight: 700;
    color: #4a4441;
    margin-bottom: 6px;
  }
  select {
    width: 100%;
    border: 1px solid #ddd8d1;
    border-radius: 10px;
    padding: 9px 12px;
    font-size: 14px;
  }
  select:focus {
    outline: none;
    border-color: #bc0d0d;
    box-shadow: 0 0 0 3px rgba(188, 13, 13, 0.12);
  }
  .hint {
    margin-top: 8px;
    font-size: 12.5px;
    color: #7a726d;
    line-height: 1.5;
  }
  .err {
    color: #a3141b;
    background: #fbeaea;
    border-radius: 10px;
    padding: 10px 12px;
  }
  .acts {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 18px;
  }
  button {
    border-radius: 10px;
    padding: 10px 18px;
    font-size: 14px;
    font-weight: 700;
  }
  .ghost {
    background: #fff;
    border: 1px solid #ddd8d1;
    color: #1c1a19;
  }
  .primary {
    background: #bc0d0d;
    color: #fff;
  }
  .primary:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
</style>
