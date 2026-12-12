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

<div class="p-4 text-sm">
  <h3 class="text-lg font-bold mb-3">Müşteriyi onayla</h3>

  <dl class="grid grid-cols-3 gap-y-1 mb-4">
    <dt class="text-blueGray-500">Firma</dt>
    <dd class="col-span-2 font-semibold">{customer.name}</dd>
    <dt class="text-blueGray-500">Kullanıcı</dt>
    <dd class="col-span-2">{customer.user?.fullName || "-"} · {customer.user?.email || "-"}</dd>
    <dt class="text-blueGray-500">Ülke / şehir</dt>
    <dd class="col-span-2 uppercase">{customer.country || "-"} · {customer.city || "-"}</dd>
  </dl>

  {#if !customer.user}
    <p class="text-red-600 mb-4">Bu firmaya bağlı bir kullanıcı yok; onaylanamaz.</p>
  {:else}
    <label for="approve-membership" class="block font-semibold mb-1">Fiyat grubu</label>
    <select
      id="approve-membership"
      bind:value={membership}
      class="w-full border rounded px-2 py-2 mb-2"
    >
      <option value={null} disabled>Fiyat grubu seçin</option>
      {#each memberships as m}
        <option value={m._id}>{m.name}</option>
      {/each}
    </select>
    <p class="text-blueGray-500 mb-4">
      Onaylayınca firma ve kullanıcı birlikte aktif olur, fiyat grubu atanır ve müşteriye bilgi maili gider.
    </p>
  {/if}

  <div class="flex justify-end gap-2">
    <button
      type="button"
      class="bg-red-500 hover:bg-red-600 text-white font-bold text-xs px-4 py-2 rounded"
      on:click={() => onCancel()}
    >
      İptal
    </button>
    <button
      type="button"
      class="bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white font-bold text-xs px-4 py-2 rounded"
      disabled={processing || !customer.user}
      on:click={() => approve()}
    >
      {processing ? "Onaylanıyor…" : "Onayla"}
    </button>
  </div>
</div>
