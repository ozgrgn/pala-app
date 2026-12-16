<script>
  import { listBack } from "$components/Panel/listUtils.js";
  import RestService from "$services/rest.js";
  import ToastService from "$services/toast";
  import { Translate, TranslateApiMessage } from "$services/language.js";
  import { navigate } from "svelte-navigator";
  import FormPage from "$components/Panel/FormPage.svelte";
  import Section from "$components/Panel/Section.svelte";
  import Field from "$components/Panel/Field.svelte";

  const PHASES = [
    { step: "order", name: "Sipariş" },
    { step: "prepared", name: "Hazırlanıyor" },
    { step: "cargo", name: "Yola çıktı" },
    { step: "delivered", name: "Teslim edildi" },
  ];

  let customers = [];
  let products = [];
  let groupNames = {};
  let customerSearch = "";
  let customerId = "";
  let productSearch = "";
  let pick = null; // product being added
  let pickUnit = "";
  let pickQty = "1";
  let lines = []; // { product, unit, quantity, no, name, unitName, unitNumber, price }
  let phase = "order";
  let date = new Date().toISOString().slice(0, 10);
  let note = "";
  let saving = false;

  Promise.all([
    RestService.getCustomers(1000, 0, true),
    RestService.getProducts(2000, 0, true),
    RestService.getMemberships(undefined, undefined),
  ]).then(([c, p, m]) => {
    customers = c?.customers || [];
    products = p?.products || [];
    groupNames = Object.fromEntries((m?.memberships || []).map((g) => [g._id, g.name]));
  });

  const idOf = (v) => (v && typeof v === "object" ? v._id : v) || "";
  const money = (n) => (Number(n) || 0).toFixed(2).replace(".", ",") + " €";

  $: customer = customers.find((c) => c._id === customerId);
  $: groupId = idOf(customer?.user?.membership);
  $: customerOptions = customers
    .filter((c) => {
      const q = customerSearch.trim().toLowerCase();
      return !q || `${c.name || ""} ${c.surname || ""} ${c.no || ""} ${c.city || ""}`.toLowerCase().includes(q);
    })
    .slice(0, 60);

  const priceOf = (product) => {
    const p = (product?.prices || []).find((x) => idOf(x._id) == groupId);
    const n = Number(p?.price);
    return Number.isFinite(n) && n > 0 ? n : null;
  };
  const unitsOf = (product) =>
    (product?.units || []).filter((u) => Number(u.number) > 0);

  $: productHits =
    productSearch.trim().length < 2
      ? []
      : products
          .filter((p) =>
            `${p.no || ""} ${p.name || ""}`.toLowerCase().includes(productSearch.trim().toLowerCase())
          )
          .slice(0, 8);

  const choose = (p) => {
    pick = p;
    productSearch = "";
    const us = unitsOf(p);
    // Default to the carton-like unit (largest), the usual wholesale order unit
    pickUnit = us.length ? idOf(us.reduce((a, b) => (Number(b.number) > Number(a.number) ? b : a))._id) : "";
    pickQty = "1";
  };

  // Changing the company changes the prices, so the lines start over
  let lastCustomer = "";
  $: if (customerId !== lastCustomer) {
    if (lastCustomer && lines.length) {
      lines = [];
      ToastService.error("Firma değişti; fiyatlar farklı olabileceği için satırlar temizlendi.");
    }
    lastCustomer = customerId;
  }

  const addLine = () => {
    const qty = Number(pickQty);
    const unit = unitsOf(pick).find((u) => idOf(u._id) == pickUnit);
    const price = priceOf(pick);
    if (!unit) return ToastService.error("Birim seçin.");
    if (!Number.isInteger(qty) || qty <= 0) return ToastService.error("Adet 0'dan büyük tam sayı olmalı.");
    if (price === null) return ToastService.error("Bu ürünün firmanın fiyat grubunda fiyatı yok.");
    const same = lines.findIndex((l) => l.product === pick._id && l.unit === idOf(unit._id));
    if (same >= 0) {
      lines[same].quantity = (Number(lines[same].quantity) || 0) + qty;
      lines = lines;
    } else {
      lines = [
        ...lines,
        {
          product: pick._id,
          unit: idOf(unit._id),
          quantity: qty,
          no: pick.no,
          name: pick.name,
          unitName: unit.name,
          unitNumber: Number(unit.number),
          price,
        },
      ];
    }
    pick = null;
  };

  const lineTotal = (l) => Number((l.quantity * l.unitNumber * l.price).toFixed(2));
  $: net = Number(lines.reduce((a, l) => a + lineTotal(l), 0).toFixed(2));
  $: kdv = customer?.country === "de" ? Number((net * 0.19).toFixed(2)) : 0;
  $: badQty = lines.some((l) => !Number.isInteger(Number(l.quantity)) || Number(l.quantity) <= 0);

  $: missing = [
    !customer && "Firma",
    customer && !groupId && "Firmanın fiyat grubu yok",
    !lines.length && "En az bir ürün",
    badQty && "Geçersiz adet",
    !date && "Tarih",
  ].filter(Boolean);

  const save = async () => {
    if (saving || missing.length) return;
    saving = true;
    const response = await RestService.addTransaction({
      customer: customerId,
      salesItems: lines.map((l) => ({ product: l.product, unit: l.unit, quantity: Number(l.quantity) })),
      total: net,
      kdv,
      phase,
      date,
      note: note.trim() || undefined,
    });
    saving = false;
    if (response?.status) {
      ToastService.success($Translate("Successfully-completed"));
      navigate(listBack("/panel/transactions"));
    } else {
      ToastService.error($TranslateApiMessage(response?.message));
    }
  };
</script>

<FormPage
  title="Yeni sipariş"
  subtitle="Telefonla ya da e-postayla gelen siparişi firma adına gir. Fiyatlar firmanın fiyat grubundan gelir."
  backHref={listBack("/panel/transactions")}
  {missing}
  {saving}
  saveLabel="Siparişi kaydet"
  onSave={save}
>
  <Section step="1" title="Firma">
    <div class="pf-grid">
      <Field label="Firma ara" span="span-4">
        <input class="pf-input" bind:value={customerSearch} placeholder="Ad, no ya da şehir" />
      </Field>
      <Field label="Firma" required span="span-8">
        <select class="pf-input" bind:value={customerId}>
          <option value="">Firma seçin ({customers.length} onaylı firma)</option>
          {#if customer && !customerOptions.includes(customer)}
            <option value={customer._id}>{customer.name}</option>
          {/if}
          {#each customerOptions as c}
            <option value={c._id}>{c.name}{c.surname ? " " + c.surname : ""}{c.city ? " · " + c.city : ""}</option>
          {/each}
        </select>
      </Field>
    </div>
    {#if customer}
      <div class="chips">
        <span class="chip">Fiyat grubu: <b>{groupNames[groupId] || "yok"}</b></span>
        <span class="chip">Ülke: <b>{(customer.country || "-").toUpperCase()}</b></span>
        <span class="chip">KDV: <b>{customer.country === "de" ? "%19" : "yok"}</b></span>
      </div>
    {/if}
  </Section>

  <Section step="2" title="Ürünler" hint={customer ? "" : "Önce firmayı seçin; fiyatlar ona göre gelir."}>
    {#if customer && groupId}
      <div class="finder">
        <input
          class="pf-input"
          bind:value={productSearch}
          placeholder="Ürün no ya da adıyla ara (en az 2 harf)"
        />
        {#if productHits.length}
          <ul class="hits">
            {#each productHits as p}
              <li>
                <button type="button" on:click={() => choose(p)}>
                  <span class="no">{p.no}</span>
                  <span class="nm">{p.name}</span>
                  <span class="pr">{priceOf(p) === null ? "fiyat yok" : money(priceOf(p)) + " / adet"}</span>
                </button>
              </li>
            {/each}
          </ul>
        {/if}
      </div>

      {#if pick}
        <div class="picker">
          <div class="pk-name"><b>{pick.no}</b> {pick.name}</div>
          <select class="pf-input" bind:value={pickUnit}>
            {#each unitsOf(pick) as u}
              <option value={idOf(u._id)}>{u.name} ({u.number} adet)</option>
            {/each}
          </select>
          <input
            class="pf-input qty"
            bind:value={pickQty}
            inputmode="numeric"
            on:keydown={(e) => e.key === "Enter" && (e.preventDefault(), addLine())}
          />
          <button type="button" class="add" on:click={addLine}>Ekle</button>
          <button type="button" class="x" title="Vazgeç" on:click={() => (pick = null)}
            ><i class="bi bi-x-lg" /></button
          >
        </div>
      {/if}

      {#if lines.length}
        <table class="lines">
          <thead>
            <tr><th>Ürün</th><th>Birim</th><th class="r">Adet</th><th class="r">Fiyat</th><th class="r">Tutar</th><th /></tr>
          </thead>
          <tbody>
            {#each lines as l, i}
              <tr>
                <td><b>{l.no}</b> {l.name}</td>
                <td>{l.unitName} ({l.unitNumber})</td>
                <td class="r">
                  <input class="pf-input qty" bind:value={l.quantity} inputmode="numeric" />
                </td>
                <td class="r">{money(l.price)}</td>
                <td class="r">{money(lineTotal(l))}</td>
                <td class="r">
                  <button type="button" class="x" title="Satırı sil" on:click={() => (lines = lines.filter((_, k) => k !== i))}
                    ><i class="bi bi-trash3" /></button
                  >
                </td>
              </tr>
            {/each}
          </tbody>
          <tfoot>
            <tr><td colspan="4" class="r">Net</td><td class="r">{money(net)}</td><td /></tr>
            <tr><td colspan="4" class="r">KDV</td><td class="r">{money(kdv)}</td><td /></tr>
            <tr class="sum"><td colspan="4" class="r">Toplam</td><td class="r">{money(net + kdv)}</td><td /></tr>
          </tfoot>
        </table>
      {:else}
        <p class="empty">Henüz ürün yok. Yukarıdan arayıp ekleyin.</p>
      {/if}
    {:else if customer}
      <p class="warn">Bu firmanın kullanıcısına fiyat grubu atanmamış; önce firmayı onaylayıp grup seçin.</p>
    {/if}
  </Section>

  <Section step="3" title="Durum ve not">
    <div class="pf-grid">
      <Field label="Durum" span="span-3">
        <select class="pf-input" bind:value={phase}>
          {#each PHASES as p}<option value={p.step}>{p.name}</option>{/each}
        </select>
      </Field>
      <Field label="Tarih" required span="span-3">
        <input class="pf-input" type="date" bind:value={date} />
      </Field>
      <Field label="Not" span="span-6">
        <input class="pf-input" bind:value={note} placeholder="Teslimat, ödeme vb." />
      </Field>
    </div>
  </Section>
</FormPage>

<style>
  .chips {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-top: 12px;
  }
  .chip {
    font-size: 12.5px;
    background: #f4f1ec;
    border-radius: 999px;
    padding: 4px 12px;
    color: #4a4441;
  }
  .finder {
    position: relative;
    max-width: 640px;
  }
  .hits {
    position: absolute;
    z-index: 10;
    left: 0;
    right: 0;
    top: calc(100% + 4px);
    background: #fff;
    border: 1px solid #ddd8d1;
    border-radius: 12px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
    overflow: hidden;
  }
  .hits button {
    width: 100%;
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 10px 14px;
    text-align: left;
    font-size: 13px;
  }
  .hits button:hover {
    background: #fbf3f3;
  }
  .no {
    font-weight: 800;
    width: 80px;
    flex: none;
  }
  .nm {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .pr {
    color: #7a726d;
    flex: none;
  }
  .picker {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-wrap: wrap;
    margin-top: 12px;
    padding: 12px;
    border: 1px solid #1c1a19;
    border-radius: 12px;
    background: #fbfaf8;
  }
  .pk-name {
    flex: 1 1 240px;
    font-size: 13.5px;
  }
  .picker select {
    width: 200px;
  }
  .qty {
    width: 80px !important;
    text-align: right;
  }
  .add {
    background: #1c1a19;
    color: #fff;
    border-radius: 10px;
    padding: 9px 18px;
    font-weight: 700;
    font-size: 13px;
  }
  .x {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    border: 1px solid #ddd8d1;
    color: #3a3533;
    display: inline-grid;
    place-items: center;
  }
  .x:hover {
    border-color: #bc0d0d;
    color: #bc0d0d;
  }
  .lines {
    width: 100%;
    margin-top: 16px;
    border-collapse: collapse;
    font-size: 13px;
  }
  .lines th {
    text-align: left;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #7a726d;
    padding: 8px;
    border-bottom: 1px solid #ece8e2;
  }
  .lines td {
    padding: 8px;
    border-bottom: 1px solid #f3f0ec;
  }
  .r {
    text-align: right !important;
  }
  tfoot td {
    border: 0 !important;
    color: #4a4441;
  }
  tfoot .sum td {
    font-weight: 800;
    font-size: 15px;
    color: #1c1a19;
  }
  .empty {
    margin-top: 12px;
    font-size: 13px;
    color: #9a928c;
  }
  .warn {
    font-size: 12.5px;
    color: #9a5b00;
  }
</style>
