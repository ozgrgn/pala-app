<script>
  import { listBack } from "$components/Panel/listUtils.js";
  // Order detail: lines are read-only (the server rebuilds them from prices);
  // the office changes the status and the note, prints or deletes the order.
  import RestService from "$services/rest.js";
  import ToastService from "$services/toast";
  import { Translate, TranslateApiMessage } from "$services/language";
  import { navigate, useParams } from "svelte-navigator";
  import moment from "moment";
  import FormPage from "$components/Panel/FormPage.svelte";
  import Section from "$components/Panel/Section.svelte";
  import Field from "$components/Panel/Field.svelte";
  import { PHASES, phaseOf } from "$components/Panel/phases.js";
  import { onMount } from "svelte";

  // The print rule below hides everything but the order sheet. Its CSS is loaded on
  // every page of the app, so it only applies while this page marks the body.
  onMount(() => {
    document.body.classList.add("print-order");
    return () => document.body.classList.remove("print-order");
  });


  const params = useParams();
  const id = $params.transactionId;

  let tx = null;
  let phase = "order";
  let note = "";
  let loading = true;
  let notFound = false;
  let saving = false;

  RestService.getTransaction(id).then((r) => {
    if (r?.status && r.transaction) {
      tx = r.transaction;
      phase = phaseOf(tx).step;
      note = tx.note || "";
    } else {
      notFound = true;
    }
    loading = false;
  });

  const money = (n) => (Number(n) || 0).toFixed(2).replace(".", ",") + " €";
  $: c = tx?.customerData || tx?.customer || {};
  $: lines = tx?.salesItems || [];
  $: net = Number(tx?.total) || 0;
  $: kdv = Number(tx?.kdv) || 0;
  $: current = phaseOf(tx);
  $: changed = tx && (phase !== phaseOf(tx).step || note !== (tx.note || ""));

  const save = async () => {
    if (saving || !changed) return;
    saving = true;
    const response = await RestService.updateTransaction(id, {
      phase,
      oldPhase: tx.phase,
      note,
    });
    saving = false;
    if (response?.status) {
      ToastService.success($Translate("Successfully-completed"));
      tx = { ...tx, phase, note };
    } else {
      ToastService.error($TranslateApiMessage(response?.message));
    }
  };

  const remove = async () => {
    const response = await RestService.deleteTransaction(id);
    if (response?.status) {
      ToastService.success($Translate("Successfully-deleted"));
      navigate(listBack("/panel/transactions"));
    } else {
      ToastService.error($TranslateApiMessage(response?.message));
    }
  };
</script>

<FormPage
  title={tx ? `Sipariş #${tx.no ?? "-"}` : "Sipariş"}
  subtitle={tx ? moment(tx.date).format("DD.MM.YYYY") + (c.name ? " · " + c.name : "") : ""}
  backHref={listBack("/panel/transactions")}
  idle={changed ? "" : "Değişiklik yok"}
  {saving}
  {loading}
  {notFound}
  saveLabel="Durumu kaydet"
  onSave={save}
  onDelete={remove}
  deleteLabel="Siparişi sil"
  deleteConfirm="Sipariş kalıcı olarak silinecek. Vazgeçilen siparişler için durumu 'İptal' yapmak daha güvenli."
>
  <div slot="head" class="head">
    {#if current}<span class="pill {current.tone}">{current.name}</span>{/if}
    <button type="button" class="print" on:click={() => window.print()}><i class="bi bi-printer" /> Yazdır</button>
  </div>

  {#if tx}
    <div class="sheet">
      <div class="print-only print-head">
        <img src="/assets/img/logos/logo-light.png" alt="Pala Export" />
        <div>
          <b>Sipariş #{tx.no ?? "-"}</b><br />
          {moment(tx.date).format("DD.MM.YYYY")} · {current?.name || ""}
        </div>
      </div>

      <Section step="1" title="Firma">
        <div class="cust">
          <div>
            <b>{c.name || "-"}{c.surname ? " " + c.surname : ""}</b>
            {#if c.person}<span>Yetkili: {c.person}</span>{/if}
            {#if c.street || c.post || c.city}
              <span>{[c.street, [c.post, c.city].filter(Boolean).join(" ")].filter(Boolean).join(", ")}</span>
            {/if}
            {#if c.country}<span>{c.country.toUpperCase()}</span>{/if}
          </div>
          <div>
            {#if c.mobile}<span><i class="bi bi-phone" /> {c.mobile}</span>{/if}
            {#if c.phone}<span><i class="bi bi-telephone" /> {c.phone}</span>{/if}
            {#if c.email}<span><i class="bi bi-envelope" /> {c.email}</span>{/if}
            {#if tx.membership?.name}<span>Fiyat grubu: <b>{tx.membership.name}</b></span>{/if}
          </div>
        </div>
      </Section>

      <Section step="2" title="Ürünler" hint="{lines.length} satır">
        <table class="lines">
          <thead>
            <tr>
              <th>Ürün</th><th>Birim</th><th class="r">Miktar</th><th class="r">Adet</th>
              <th class="r">Birim fiyat</th><th class="r">Tutar</th>
            </tr>
          </thead>
          <tbody>
            {#each lines as l}
              <tr>
                <td><b>{l.productNo || ""}</b> {l.productName || ""}</td>
                <td>{l.unitName || "-"}{l.unitNumber ? ` (${l.unitNumber})` : ""}</td>
                <td class="r">{l.quantity ?? "-"}</td>
                <td class="r">{l.totalNumber ?? "-"}</td>
                <td class="r">{money(l.price)}</td>
                <td class="r">{money(l.total)}</td>
              </tr>
            {/each}
          </tbody>
          <tfoot>
            <tr><td colspan="5" class="r">Net</td><td class="r">{money(net)}</td></tr>
            <tr><td colspan="5" class="r">KDV</td><td class="r">{money(kdv)}</td></tr>
            <tr class="sum"><td colspan="5" class="r">Toplam</td><td class="r">{money(net + kdv)}</td></tr>
          </tfoot>
        </table>
        {#if tx.note}<p class="print-only">Not: {tx.note}</p>{/if}
      </Section>
    </div>

    <div class="no-print">
      <Section step="3" title="Durum ve not" hint="Müşteri durumu mağazadaki Siparişlerim sayfasında görür.">
        <div class="phases">
          {#each PHASES as p}
            <label class="ph {p.tone}" class:on={phase === p.step}>
              <input type="radio" bind:group={phase} value={p.step} />
              {p.name}
            </label>
          {/each}
        </div>
        <div class="pf-grid" style="margin-top:16px">
          <Field label="Sipariş notu" span="span-12" hint="Müşterinin siparişle yazdığı not; müşteri de Siparişlerim'de görür">
            <textarea class="pf-input" bind:value={note} />
          </Field>
        </div>
      </Section>
    </div>
  {/if}
</FormPage>

<style>
  .head {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .pill,
  .ph {
    font-size: 12px;
    font-weight: 700;
    border-radius: 999px;
    padding: 4px 12px;
  }
  .blue { background: #e8f0fb; color: #1d4f91; }
  .amber { background: #fff4e5; color: #9a5b00; }
  .violet { background: #f1ecfb; color: #5b3a9a; }
  .green { background: #e7f5ec; color: #1e7a45; }
  .red { background: #fbeaea; color: #a3141b; }
  .print {
    border: 1px solid #ddd8d1;
    border-radius: 10px;
    padding: 7px 14px;
    font-size: 13px;
    font-weight: 600;
    color: #1c1a19;
    background: #fff;
  }
  .print:hover {
    border-color: #1c1a19;
  }
  .cust {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 16px;
    font-size: 13.5px;
    color: #3a3533;
  }
  .cust div {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .lines {
    width: 100%;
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
  }
  tfoot .sum td {
    font-weight: 800;
    font-size: 15px;
  }
  .phases {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .ph {
    cursor: pointer;
    padding: 8px 16px;
    border: 2px solid transparent;
    opacity: 0.6;
  }
  .ph.on {
    opacity: 1;
    border-color: currentColor;
  }
  .ph input {
    position: absolute;
    opacity: 0;
  }
  .print-only {
    display: none;
  }
  .print-head {
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8mm;
    font-size: 12pt;
  }
  .print-head img {
    height: 14mm;
  }

  /* Print only the order sheet, not the panel around it */
  @media print {
    :global(body.print-order *) {
      visibility: hidden;
    }
    .sheet,
    .sheet :global(*) {
      visibility: visible;
    }
    .sheet {
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      padding: 10mm;
    }
    .print-only {
      display: block;
    }
    .print-head {
      display: flex;
    }
  }
</style>
