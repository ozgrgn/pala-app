<script>
  import { listBack } from "$components/Panel/listUtils.js";
  import RestService from "$services/rest.js";
  import ToastService from "$services/toast";
  import { Translate, TranslateApiMessage } from "$services/language.js";
  import { navigate } from "svelte-navigator";
  import FormPage from "$components/Panel/FormPage.svelte";
  import Section from "$components/Panel/Section.svelte";
  import Field from "$components/Panel/Field.svelte";
  import Toggle from "$components/Panel/Toggle.svelte";
  import ImageUploader from "$components/Panel/ImageUploader.svelte";

  // Add and edit share this form: with an id it loads and updates the product
  export let id = null;

  // The "Adet" unit is always 1 piece, so it is not asked
  const PIECE_UNIT_ID = "63bb0c70f638ea468ffd4942";

  const empty = () => ({
    no: "",
    name: "",
    nameTr: "",
    cat: "",
    brand: "",
    order: "",
    isActive: true,
    catalogActive: true,
    catalogName: "",
    catalogDesc1: "",
    catalogDesc2: "",
    outOfStock: false,
    videoUrl: "",
  });

  let form = empty();
  let images = [];
  let uploading = false;
  let saving = false;
  let cats = [];
  let brands = [];
  let prices = []; // [{ _id, name, price, visible? }]
  let units = []; // unit docs + number
  let quickPrice = "";
  let loading = !!id;
  let notFound = false;
  let loaded = null; // product as stored, for edit mode

  // Return to the product list with the search, filters and page it was opened with
  const listUrl = listBack("/panel/products");

  const load = async () => {
    const [c, b, m, u, pr] = await Promise.all([
      RestService.getCats(undefined, undefined),
      RestService.getBrands(undefined, undefined),
      RestService.getMemberships(undefined, undefined),
      RestService.getUnits(undefined, undefined),
      id ? RestService.getProduct(id) : Promise.resolve(null),
    ]);
    cats = c?.cats || [];
    brands = b?.brands || [];
    prices = (m?.memberships || []).map((g) => ({ _id: g._id, name: g.name, price: "" }));
    units = (u?.units || []).map((x) => ({ ...x, number: x._id == PIECE_UNIT_ID ? 1 : "" }));
    if (!c?.status || !m?.status || !u?.status) {
      ToastService.error("Bazı listeler yüklenemedi; sayfayı yenileyin.");
    }
    if (id) {
      const x = pr?.product;
      if (!pr?.status || !x) {
        notFound = true;
      } else {
        loaded = x;
        form = {
          no: x.no || "",
          name: x.name || "",
          nameTr: x.nameTr || "",
          cat: (x.cat && x.cat._id) || x.cat || "",
          brand: (x.brand && x.brand._id) || x.brand || "",
          order: x.order ? String(x.order) : "",
          isActive: x.isActive === true,
          catalogActive: x.catalogActive !== false,
          catalogName: x.catalogName || "",
          catalogDesc1: x.catalogDesc1 || "",
          catalogDesc2: x.catalogDesc2 || "",
          outOfStock: x.outOfStock === true,
          videoUrl: x.videoUrl || "",
        };
        // One price row per current group; prices of deleted groups are dropped
        prices = prices.map((g) => {
          const old = (x.prices || []).find((p) => p._id == g._id);
          return { ...g, price: old?.price ?? "", visible: old?.visible };
        });
        units = units.map((unit) => {
          const old = (x.units || []).find((p) => p._id == unit._id);
          const n = unit._id == PIECE_UNIT_ID ? 1 : old?.number ?? "";
          return { ...unit, number: n, storeHidden: old?.storeHidden === true };
        });
        images = (x.images || [])
          .filter((i) => i?.image)
          .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))
          .map((i, k) => ({ ...i, order: k + 1 }));
      }
      loading = false;
    }
  };
  load();

  const toNumber = (v) => {
    if (v === "" || v === null || v === undefined) return null;
    const n = Number(String(v).replace(",", "."));
    return Number.isFinite(n) ? n : NaN;
  };

  // Listed for the group? An explicit choice wins; untouched, a price above 0 decides
  // (same rule as the API's isPriceEntryVisible).
  const isListed = (p) => (typeof p.visible === "boolean" ? p.visible : toNumber(p.price) > 0);
  const setAllListed = (visible) => (prices = prices.map((p) => ({ ...p, visible })));
  $: listedCount = prices.filter(isListed).length;

  // Fill every empty group price with the same value
  const applyQuickPrice = () => {
    const n = toNumber(quickPrice);
    if (n === null || Number.isNaN(n) || n < 0) {
      ToastService.error("Geçerli bir fiyat yazın.");
      return;
    }
    prices = prices.map((p) => (p.price === "" || p.price === null ? { ...p, price: n } : p));
  };

  // Measured on the catalog template (Barlow 9pt, 76 mm cell): left and right
  // descriptions print on one line joined by ", "; about 45 characters fit.
  // The title is clamped to two lines (about 75 characters), the rest is cut.
  const DESC_FIT = 45;
  const TITLE_FIT = 75;
  $: descLen =
    form.catalogDesc1.trim().length +
    form.catalogDesc2.trim().length +
    (form.catalogDesc1.trim() && form.catalogDesc2.trim() ? 2 : 0);
  $: titleLen = (form.catalogName.trim() || form.name.trim()).length;

  $: badPrices = prices.filter((p) => Number.isNaN(toNumber(p.price)) || toNumber(p.price) < 0);
  $: pricedCount = prices.filter((p) => toNumber(p.price) > 0).length;
  $: shownUnits = units.filter((x) => x._id != PIECE_UNIT_ID);
  $: unitCount = shownUnits.filter((x) => Number(x.number) > 0).length;
  $: missing = [
    !form.no.trim() && "Ürün no",
    !form.name.trim() && "Ürün adı",
    !form.cat && "Kategori",
    !form.brand && "Marka",
    badPrices.length && "Geçersiz fiyat",
    uploading && "Resimler yükleniyor",
  ].filter(Boolean);

  const save = async (andNew = false) => {
    if (saving || missing.length) return;
    saving = true;
    const data = {
      no: form.no.trim(),
      name: form.name.trim(),
      nameTr: form.nameTr.trim(),
      cat: form.cat,
      brand: form.brand,
      order: toNumber(form.order) ?? 0,
      isActive: form.isActive,
      catalogActive: form.catalogActive,
      catalogName: form.catalogName.trim() || undefined,
      catalogDesc1: form.catalogDesc1.trim() || undefined,
      catalogDesc2: form.catalogDesc2.trim() || undefined,
      outOfStock: form.outOfStock,
      videoUrl: form.videoUrl.trim(),
      prices: prices.map((p) => ({
        _id: p._id,
        name: p.name,
        price: toNumber(p.price),
        ...(typeof p.visible === "boolean" ? { visible: p.visible } : {}),
      })),
      units: units.map((x) => ({ ...x, number: toNumber(x.number), storeHidden: x.storeHidden === true })),
      images,
    };
    const response = id ? await RestService.updateProduct(id, data) : await RestService.addProduct(data);
    saving = false;
    if (response?.status) {
      ToastService.success($Translate("Successfully-completed"));
      if (andNew) {
        // Keep category and brand: the next product is usually from the same series
        form = { ...empty(), cat: form.cat, brand: form.brand };
        images = [];
        prices = prices.map((p) => ({ ...p, price: "", visible: undefined }));
        units = units.map((x) => ({ ...x, number: x._id == PIECE_UNIT_ID ? 1 : "" }));
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        navigate(listUrl);
      }
    } else {
      ToastService.error($TranslateApiMessage(response?.message));
    }
  };

  const remove = async () => {
    const response = await RestService.deleteProduct(id);
    if (response?.status) {
      ToastService.success($Translate("Successfully-deleted"));
      navigate(listUrl);
    } else {
      ToastService.error($TranslateApiMessage(response?.message));
    }
  };
</script>

<FormPage
  title={id ? (form.no ? `${form.no} · ${form.name}` : "Ürünü düzenle") : "Yeni ürün"}
  subtitle={id
    ? "Değişiklikler kaydedince mağazaya ve kataloğa hemen yansır."
    : "Zorunlu alanlar * ile işaretli. Fiyatlar ve birimler sonradan da düzenlenebilir."}
  backHref={listUrl}
  {missing}
  {saving}
  {loading}
  {notFound}
  saveLabel={id ? "Değişiklikleri kaydet" : "Kaydet"}
  onSave={() => save(false)}
  saveAndNewLabel={id ? "" : "Kaydet ve yeni ekle"}
  onSaveAndNew={id ? null : () => save(true)}
  onDelete={id ? remove : null}
  deleteConfirm="Ürün silinecek; geçmiş siparişlerde adı kalır ama mağazadan ve katalogdan kalkar. (Satıştan kaldırmak için 'Mağazada görünsün'ü kapatman yeterli.)"
>
  <div slot="head" class="head-toggles">
    <Toggle bind:checked={form.isActive} label="Mağazada görünsün" hint="Kapalıysa yalnız panelde durur" />
    <Toggle
      bind:checked={form.outOfStock}
      label="Stokta yok"
      hint="Açıkken tüm fiyat gruplarında 'Stokta yok' görünür; fiyatlar silinmez"
    />
  </div>

  <Section step="1" title="Temel bilgiler">
    <div class="pf-grid">
      <Field label="Ürün no" required span="span-4">
        <input class="pf-input" bind:value={form.no} placeholder="PA 50123" />
      </Field>
      <Field label="Ürün adı (Almanca)" required span="span-8">
        <input class="pf-input" bind:value={form.name} placeholder="Mağazada görünen ad" />
      </Field>
      <Field label="Türkçe ad" span="span-8" hint="Mağaza ve katalog Türkçe açıldığında görünür; boşsa Almanca ad">
        <input class="pf-input" bind:value={form.nameTr} placeholder={form.name || "Türkçe ürün adı"} />
      </Field>
      <Field label="Sıra" span="span-4" hint="Listede önce gelsin diye küçük sayı; boşsa 0">
        <input class="pf-input" bind:value={form.order} inputmode="numeric" placeholder="0" />
      </Field>
      <Field label="Kategori" required span="span-6">
        <select class="pf-input" bind:value={form.cat}>
          <option value="">Kategori seçin</option>
          {#each cats as c}
            <option value={c._id}>{c.name}{c.isActive === false ? " (pasif)" : ""}</option>
          {/each}
        </select>
      </Field>
      <Field label="Marka" required span="span-6">
        <select class="pf-input" bind:value={form.brand}>
          <option value="">Marka seçin</option>
          {#each brands as b}
            <option value={b._id}>{b.name}</option>
          {/each}
        </select>
      </Field>
    </div>
  </Section>

  <Section
    step="2"
    title="Fiyatlar (adet başına, €)"
    hint="{pricedCount}/{prices.length} grupta fiyat var, {listedCount} grupta görünüyor. Kutu kapalıysa o gruptaki bayi ürünü görmez; fiyatı olmadan görünen ürün 'Stokta yok' yazar."
  >
    <div slot="actions" class="quick">
      <button type="button" class="mini" on:click={() => setAllListed(true)}>Hepsi görünsün</button>
      <button type="button" class="mini" on:click={() => setAllListed(false)}>Hiçbiri görünmesin</button>
      <input
        class="pf-input"
        bind:value={quickPrice}
        inputmode="decimal"
        placeholder="Örn. 2,50"
        on:keydown={(e) => e.key === "Enter" && (e.preventDefault(), applyQuickPrice())}
      />
      <button type="button" class="mini" on:click={applyQuickPrice}>Boşlara yaz</button>
    </div>
    <div class="rows prices">
      {#each prices as p}
        <div class="row" class:bad={Number.isNaN(toNumber(p.price)) || toNumber(p.price) < 0}>
          <span class="name" title={p.name}>{p.name}</span>
          <span class="money">
            <input class="pf-input" bind:value={p.price} inputmode="decimal" placeholder="—" />
            <em>€</em>
            <label class="sell" title="Kapalıysa bu gruptaki bayiler ürünü görmez">
              <input
                type="checkbox"
                checked={isListed(p)}
                on:change={(e) => (p.visible = e.currentTarget.checked)}
              />
              Görünsün
            </label>
          </span>
        </div>
      {/each}
    </div>
  </Section>

  <Section
    step="3"
    title="Birimler"
    hint="Bir birimde kaç adet var? Boş bırakılan ya da 'Satışta' kutusu kapalı birim mağazada seçilemez (katalogda da yazmaz). 1 adetlik koli adetle aynı olduğu için gösterilmez. Adet her zaman 1. {unitCount} birim dolu."
  >
    <div class="rows units">
      {#each shownUnits as x}
        <div class="row">
          <span class="name" title={x.name}>{x.name}</span>
          <span class="money">
            <input class="pf-input" bind:value={x.number} inputmode="numeric" placeholder="—" />
            <em>adet</em>
            {#if toNumber(x.number) > 0}
            <label class="sell" title="Kapalıysa bu birim mağazada seçilemez">
              <input
                type="checkbox"
                checked={!x.storeHidden}
                on:change={(e) => (x.storeHidden = !e.currentTarget.checked)}
              />
              Satışta
            </label>
            {/if}
          </span>
        </div>
      {/each}
    </div>
  </Section>

  <Section step="4" title="Resimler" hint="İlk resim kapak olur; oklarla sırayı değiştirebilirsin.">
    <ImageUploader bind:images bind:busy={uploading} />
    <div class="pf-grid" style="margin-top:16px">
      <Field label="YouTube video linki" span="span-8" hint="Ürün sayfasında resimlerin altında oynar; boşsa video yok">
        <input class="pf-input" bind:value={form.videoUrl} inputmode="url" placeholder="https://www.youtube.com/watch?v=…" />
      </Field>
    </div>
  </Section>

  <Section step="5" title="Katalog (PDF)" hint="Boş bırakılırsa katalogda ürün adı kullanılır.">
    <div slot="actions">
      <Toggle bind:checked={form.catalogActive} label="Katalogda göster" />
    </div>
    <div class="pf-grid">
      <Field label="Katalog başlığı" span="span-4">
        <input class="pf-input" bind:value={form.catalogName} placeholder={form.name || "Ürün adı"} />
        <span class="count" class:over={titleLen > TITLE_FIT}>
          {titleLen} / {TITLE_FIT} karakter{titleLen > TITLE_FIT ? " · 2 satırı aşıyor, sonu kesilir" : " · en fazla 2 satır"}
        </span>
      </Field>
      <Field label="Sol açıklama" span="span-4">
        <input class="pf-input" bind:value={form.catalogDesc1} placeholder="Örn. Paslanmaz çelik" />
      </Field>
      <Field label="Sağ açıklama" span="span-4">
        <input class="pf-input" bind:value={form.catalogDesc2} placeholder="Örn. 1,5 L" />
      </Field>
    </div>
    <p class="count wide" class:over={descLen > DESC_FIT}>
      Sol + sağ açıklama: <b>{descLen} / {DESC_FIT}</b> karakter ·
      {descLen > DESC_FIT
        ? "tek satıra sığmıyor, katalogda ikinci satıra geçer ve hücre uzar"
        : "katalogda tek satırda, aralarına virgül konarak basılır"}
    </p>
  </Section>
</FormPage>

<style>
  .count {
    font-size: 11.5px;
    color: #7a726d;
  }
  .count.wide {
    margin-top: 10px;
    font-size: 12.5px;
  }
  .count.over {
    color: #b45309;
    font-weight: 600;
  }
  .head-toggles {
    padding-top: 4px;
    display: flex;
    flex-wrap: wrap;
    gap: 8px 24px;
  }
  .sell {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    color: #5a534e;
    white-space: nowrap;
  }
  .sell input {
    accent-color: #bc0d0d;
  }
  .row:has(.sell input:not(:checked)) .name {
    color: #a39c96;
    text-decoration: line-through;
  }
  .quick {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    align-items: center;
  }
  .quick .pf-input {
    width: 110px;
  }
  .mini {
    white-space: nowrap;
    border: 1px solid #1c1a19;
    border-radius: 10px;
    padding: 8px 12px;
    font-size: 12.5px;
    font-weight: 700;
    color: #1c1a19;
    background: #fff;
  }
  .mini:hover {
    background: #1c1a19;
    color: #fff;
  }
  .rows {
    display: grid;
    gap: 10px;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  }
  .rows.prices {
    grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  }
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 8px 8px 14px;
    border: 1px solid #ece8e2;
    border-radius: 12px;
    background: #fbfaf8;
  }
  .row.bad {
    border-color: #e0a3a3;
    background: #fffafa;
  }
  .name {
    font-size: 13px;
    font-weight: 700;
    color: #3a3533;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .money {
    display: flex;
    align-items: center;
    gap: 6px;
    flex: none;
  }
  .money .pf-input {
    width: 96px;
    text-align: right;
  }
  .money em {
    font-style: normal;
    font-size: 12px;
    color: #7a726d;
    width: 28px;
  }
</style>
