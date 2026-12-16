<script>
  // Bulk price update: target group price = reference group price + percent.
  // The preview updates live; only products whose price changes are sent.
  import RestService from "$services/rest";
  import ToastService from "$services/toast";
  import { TranslateApiMessage } from "$services/language";
  import FormPage from "$components/Panel/FormPage.svelte";
  import Section from "$components/Panel/Section.svelte";
  import Field from "$components/Panel/Field.svelte";
  import SearchBox from "$components/Panel/SearchBox.svelte";
  import Segments from "$components/Panel/Segments.svelte";
  import { askConfirm } from "$components/Panel/confirm.js";
  import { matches } from "$components/Panel/listUtils.js";
  import { toNumber } from "$components/Panel/num.js";

  let products = [];
  let memberships = [];
  let cats = [];
  let loading = true;
  let saving = false;

  let baseId = "";
  let targetId = "";
  let percentText = "0";
  let catId = "";
  let search = "";
  let view = "changed";

  const load = async () => {
    loading = true;
    const [p, m, c] = await Promise.all([
      RestService.getProducts(5000, 0),
      RestService.getMemberships(),
      RestService.getCats(500, 0),
    ]);
    if (!p?.status) ToastService.error($TranslateApiMessage(p?.message));
    products = p?.products || [];
    memberships = m?.memberships || [];
    cats = c?.cats || [];
    loading = false;
  };
  load();

  const priceIn = (product, groupId) => {
    const v = Number((product.prices || []).find((x) => x._id == groupId)?.price);
    return Number.isFinite(v) && v > 0 ? v : null;
  };
  const round2 = (n) => Math.round(n * 100) / 100;
  const money = (n) => (n === null ? "—" : n.toFixed(2).replace(".", ",") + " €");
  const nameOf = (id) => memberships.find((m) => m._id == id)?.name || "";

  $: percent = toNumber(percentText);
  $: percentOk = percent !== null && Number.isFinite(percent) && percent > -100;
  $: example = percentOk ? round2(100 * (1 + percent / 100)) : null;

  // One row per product in scope, with its current and proposed target price
  $: rows =
    baseId && targetId && percentOk
      ? products
          .filter((p) => !catId || (p.cat?._id || p.cat) == catId)
          .map((p) => {
            const base = priceIn(p, baseId);
            const current = priceIn(p, targetId);
            const next = base === null ? null : round2(base * (1 + percent / 100));
            return {
              p,
              base,
              current,
              next,
              skipped: base === null,
              changed: base !== null && next !== current,
            };
          })
      : [];
  $: changed = rows.filter((r) => r.changed);
  $: skipped = rows.filter((r) => r.skipped);
  $: shown = rows.filter(
    (r) =>
      (view === "all" || (view === "changed" ? r.changed : r.skipped)) &&
      matches(search, r.p.no, r.p.name)
  );

  $: missing = [
    !baseId && "Referans grup",
    !targetId && "Değişecek grup",
    !percentOk && "Geçerli bir yüzde",
  ].filter(Boolean);
  $: idle = !missing.length && !loading && !changed.length ? "Değişecek fiyat yok" : "";

  $: if (baseId && baseId === targetId) targetId = "";

  const save = () => {
    const scope = catId ? ` (${cats.find((c) => c._id == catId)?.name} kategorisi)` : "";
    askConfirm(
      `${nameOf(targetId)} grubunda ${changed.length} ürünün fiyatı${scope}, ${nameOf(baseId)} fiyatlarının ` +
        `${percent >= 0 ? "%" + percent + " fazlası" : "%" + Math.abs(percent) + " eksiği"} olacak. Mağazada hemen geçerli olur.`,
      send,
      { title: "Fiyatlar değişsin mi?", confirmLabel: "Fiyatları kaydet" }
    );
  };

  const send = async () => {
    if (saving) return;
    saving = true;
    const target = memberships.find((m) => m._id == targetId);
    // Only ids and the full price list of changed products go to the server
    const payload = changed.map(({ p, next }) => {
      const prices = (p.prices || []).map((x) => ({ ...x }));
      const entry = prices.find((x) => x._id == targetId);
      if (entry) entry.price = next;
      else prices.push({ _id: targetId, name: target?.name, price: next });
      return { _id: p._id, prices };
    });
    const res = await RestService.updatePrices(payload);
    saving = false;
    if (res?.status) {
      ToastService.success(`${payload.length} ürünün fiyatı güncellendi`);
      await load();
    } else ToastService.error($TranslateApiMessage(res?.message));
  };
</script>

<FormPage
  title="Toplu fiyat girişi"
  subtitle="Bir fiyat grubunun fiyatlarını, başka bir grubun fiyatlarına yüzde ekleyerek ya da düşerek hesaplar"
  {missing}
  {idle}
  {saving}
  {loading}
  saveLabel={changed.length ? `${changed.length} ürünün fiyatını kaydet` : "Kaydet"}
  onSave={save}
>
  <Section step="1" title="Hesap" hint="Değişecek grubun fiyatı = referans grubun fiyatı + yüzde">
    <div class="pf-grid">
      <Field label="Referans grup" required span="span-4">
        <select class="pf-input" bind:value={baseId}>
          <option value="">Seçin…</option>
          {#each memberships as m}<option value={m._id}>{m.name}</option>{/each}
        </select>
      </Field>
      <Field label="Değişecek grup" required span="span-4">
        <select class="pf-input" bind:value={targetId} disabled={!baseId}>
          <option value="">{baseId ? "Seçin…" : "Önce referans grubu seçin"}</option>
          {#each memberships.filter((m) => m._id != baseId) as m}<option value={m._id}>{m.name}</option>{/each}
        </select>
      </Field>
      <Field
        label="Yüzde"
        required
        span="span-4"
        hint={example !== null ? `Örnek: 100 € → ${money(example)}. İndirim için eksi yazın (-5).` : "Örn. 12 ya da -5"}
      >
        <div class="pct">
          <input class="pf-input" class:invalid={!percentOk} inputmode="decimal" bind:value={percentText} />
          <span>%</span>
        </div>
      </Field>
      <Field
        label="Hangi ürünler"
        span="span-6"
        hint="Kategori seçerseniz yalnız o kategorideki ürünlerin fiyatı değişir"
      >
        <select class="pf-input" bind:value={catId}>
          <option value="">Tüm ürünler</option>
          {#each cats as c}<option value={c._id}>{c.name}</option>{/each}
        </select>
      </Field>
    </div>
  </Section>

  <Section step="2" title="Önizleme" hint="Kaydedene kadar hiçbir fiyat değişmez">
    {#if !baseId || !targetId || !percentOk}
      <p class="empty">Grupları ve yüzdeyi seçince yeni fiyatlar burada görünür.</p>
    {:else}
      <div class="sum">
        <div><b>{changed.length}</b><span>ürünün fiyatı değişecek</span></div>
        <div><b>{rows.length - changed.length - skipped.length}</b><span>zaten bu fiyatta</span></div>
        <div class:warn={skipped.length}>
          <b>{skipped.length}</b><span>üründe {nameOf(baseId)} fiyatı yok, atlanacak</span>
        </div>
      </div>

      <div class="tools">
        <SearchBox bind:value={search} placeholder="Ürün no ya da adı" />
        <Segments
          bind:value={view}
          options={[
            { label: "Değişecekler", value: "changed", count: changed.length },
            { label: "Atlananlar", value: "skipped", count: skipped.length },
            { label: "Tümü", value: "all", count: rows.length },
          ]}
        />
      </div>

      {#if shown.length}
        <div class="tbl">
          <table>
            <thead>
              <tr>
                <th>No</th><th>Ürün</th>
                <th class="r">{nameOf(baseId)}</th>
                <th class="r">{nameOf(targetId)} şimdi</th>
                <th class="r">{nameOf(targetId)} yeni</th>
                <th class="r">Fark</th>
              </tr>
            </thead>
            <tbody>
              {#each shown.slice(0, 500) as r (r.p._id)}
                <tr class:skip={r.skipped}>
                  <td class="mono strong">{r.p.no}</td>
                  <td>
                    {r.p.name}
                    {#if !r.p.isActive}<span class="tag">Gizli</span>{/if}
                  </td>
                  <td class="r mono">{money(r.base)}</td>
                  <td class="r mono muted">{money(r.current)}</td>
                  <td class="r mono strong">{r.skipped ? "—" : money(r.next)}</td>
                  <td class="r mono">
                    {#if r.changed && r.current !== null}
                      <span class={r.next > r.current ? "up" : "down"}>
                        {r.next > r.current ? "+" : ""}{(r.next - r.current).toFixed(2).replace(".", ",")}
                      </span>
                    {:else if r.changed}
                      <span class="new">yeni</span>
                    {:else}
                      <span class="muted">—</span>
                    {/if}
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
        {#if shown.length > 500}
          <p class="empty">İlk 500 satır gösteriliyor; kaydetme hepsini kapsar.</p>
        {/if}
      {:else}
        <p class="empty">Bu görünümde ürün yok.</p>
      {/if}
    {/if}
  </Section>
</FormPage>

<style>
  .pct {
    position: relative;
  }
  .pct span {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: #9a928c;
    font-weight: 700;
  }
  .empty {
    padding: 18px 0;
    color: #7a726d;
    font-size: 13.5px;
  }
  .sum {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
    margin-bottom: 14px;
  }
  .sum div {
    border: 1px solid #ece9e4;
    border-radius: 12px;
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
  }
  .sum b {
    font-size: 22px;
    font-weight: 800;
    color: #1c1a19;
  }
  .sum span {
    font-size: 12.5px;
    color: #7a726d;
  }
  .sum .warn {
    border-color: #f3d9b1;
    background: #fffaf2;
  }
  .sum .warn b {
    color: #9a5b00;
  }
  .tools {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    align-items: center;
    margin-bottom: 10px;
  }
  .tbl {
    border: 1px solid #ece9e4;
    border-radius: 12px;
    overflow: auto;
    max-height: 560px;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  th {
    position: sticky;
    top: 0;
    background: #faf9f7;
    color: #7a726d;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    text-align: left;
    padding: 9px 12px;
    white-space: nowrap;
    border-bottom: 1px solid #ece9e4;
  }
  td {
    padding: 9px 12px;
    border-top: 1px solid #f1eee9;
    color: #2b2725;
  }
  tr.skip td {
    color: #a49c96;
  }
  .r {
    text-align: right;
  }
  .mono {
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .strong {
    font-weight: 700;
  }
  .muted {
    color: #9a928c;
  }
  .tag {
    margin-left: 6px;
    padding: 1px 7px;
    border-radius: 999px;
    background: #f3f0ec;
    color: #7a726d;
    font-size: 11px;
    font-weight: 700;
  }
  .up {
    color: #1e7a45;
    font-weight: 700;
  }
  .down {
    color: #a3141b;
    font-weight: 700;
  }
  .new {
    color: #1d4f91;
    font-weight: 700;
  }
  @media (max-width: 700px) {
    .sum {
      grid-template-columns: 1fr;
    }
  }
</style>
