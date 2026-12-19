<script>
  import RestService from "$services/rest";
  import { TranslateApiMessage } from "$services/language";
  import { navigate } from "svelte-navigator";
  import ToastService from "$services/toast";
  import moment from "moment";
  import ListPage from "$components/Panel/ListPage.svelte";
  import Segments from "$components/Panel/Segments.svelte";
  import { askDelete } from "$components/Panel/confirm.js";
  import { readUrl, writeUrl } from "$components/Panel/listUtils.js";
  import { PHASES, phaseOf } from "$components/Panel/phases.js";

  const DEFAULTS = { phase: "", limit: 20, skip: 0 };
  let state = readUrl(DEFAULTS);

  let items = [];
  let total = 0;
  let counts = {};
  let loading = true;
  let seq = 0;

  const load = async () => {
    const mine = ++seq;
    loading = true;
    writeUrl(state, DEFAULTS);
    const res = await RestService.getTransactions(state.limit, state.skip, state.phase || undefined);
    if (mine !== seq) return;
    if (res?.status) {
      items = res.transactions || [];
      total = res.count || 0;
      counts = res.phaseCounts || {};
      if (!items.length && state.skip > 0) {
        state = { ...state, skip: Math.max(0, state.skip - state.limit) };
        return load();
      }
    } else ToastService.error($TranslateApiMessage(res?.message));
    loading = false;
  };
  load();

  const set = (patch) => {
    state = { ...state, skip: 0, ...patch };
    load();
  };

  const open = (x) => navigate(`/panel/update-transaction/${x._id}`);
  const remove = (x) =>
    askDelete(`${x.no || ""} numaralı sipariş silinecek. Bu geri alınamaz.`, async () => {
      const res = await RestService.deleteTransaction(x._id);
      if (res?.status) {
        ToastService.success("Sipariş silindi");
        load();
      } else ToastService.error($TranslateApiMessage(res?.message));
    });

  const money = (n) =>
    (Number(n) || 0).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
  const company = (x) => x.customerData?.name || x.customer?.name || "—";
  const allCount = (c) => Object.values(c).reduce((a, b) => a + b, 0);

  $: phaseOptions = [
    { label: "Tümü", value: "", count: allCount(counts) },
    ...PHASES.map((p) => ({ label: p.name, value: p.step, count: counts[p.step] || 0 })),
  ];
</script>

<ListPage
  title="Siparişler"
  subtitle={counts.order ? `${counts.order} sipariş onay bekliyor · onay bekleyenler üstte` : "Gelen siparişler, en yenisi üstte"}
  addHref="/panel/create-transaction"
  addLabel="Sipariş gir"
  {loading}
  rows={items.length}
  filtered={!!state.phase}
  emptyText="Henüz sipariş yok."
  {total}
  limit={state.limit}
  skip={state.skip}
  on:page={(e) => ((state = { ...state, skip: e.detail }), load())}
  on:limit={(e) => set({ limit: e.detail })}
>
  <svelte:fragment slot="tools">
    <Segments options={phaseOptions} value={state.phase} on:change={(e) => set({ phase: e.detail })} />
  </svelte:fragment>

  <table class="lp-table">
    <thead>
      <tr>
        <th>No</th><th>Tarih</th><th>Firma</th><th class="hide-sm">Fiyat grubu</th><th>Durum</th>
        <th class="r hide-sm">Net</th><th class="r hide-sm">KDV</th><th class="r">Toplam</th><th />
      </tr>
    </thead>
    <tbody>
      {#each items as x (x._id)}
        <tr class="link" on:click={() => open(x)}>
          <td class="mono strong nw">{x.no || "—"}</td>
          <td class="nw">
            {moment(x.date).format("DD.MM.YYYY")}
            <span class="sub">{moment(x.date).format("HH:mm")}</span>
          </td>
          <td class="strong">{company(x)}</td>
          <td class="hide-sm">{x.membership?.name || "—"}</td>
          <td><span class="pill {phaseOf(x).tone}">{phaseOf(x).name}</span></td>
          <td class="r mono nw hide-sm">{money(x.total)}</td>
          <td class="r mono nw muted hide-sm">{money(x.kdv)}</td>
          <td class="r mono nw strong">{money(Number(x.total) + Number(x.kdv || 0))}</td>
          <td>
            <div class="acts" on:click|stopPropagation>
              <button type="button" class="rb" on:click={() => open(x)}><i class="bi bi-eye" /> Detay</button>
              <button type="button" class="rb icon danger" title="Sil" on:click={() => remove(x)}><i class="bi bi-trash3" /></button>
            </div>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</ListPage>
