<script>
  import RestService from "$services/rest.js";
  import ToastService from "$services/toast";
  import { Translate, TranslateApiMessage } from "$services/language";
  import { navigate } from "svelte-navigator";
  import FormPage from "$components/Panel/FormPage.svelte";
  import Section from "$components/Panel/Section.svelte";
  import Field from "$components/Panel/Field.svelte";
  import ImageUploader from "$components/Panel/ImageUploader.svelte";
  import { toNumber, isBadNumber } from "$components/Panel/num.js";

  // Stored values stay as they were ("Giriş" / "Çıkış")
  const places = [
    { value: "Giriş", label: "Giriş", hint: "Kataloğun başına (kapaktan sonra)" },
    { value: "Çıkış", label: "Son", hint: "Kataloğun sonuna" },
  ];

  export let id = null;

  let images = [];
  let loading = !!id;
  let notFound = false;

  if (id) {
    RestService.getCatalogImage(id).then((r) => {
      const x = r?.catalogImage;
      if (r?.status && x) {
        images = x.image ? [{ image: x.image, order: 1 }] : [];
        place = x.place || "Giriş";
        order = String(x.order ?? "");
      } else {
        notFound = true;
      }
      loading = false;
    });
  }
  let place = "Giriş";
  let order = "1";
  let uploading = false;
  let saving = false;

  $: missing = [
    !images[0]?.image && "Resim",
    !place && "Yer",
    (order === "" || isBadNumber(order)) && "Sıra",
    uploading && "Resim yükleniyor",
  ].filter(Boolean);

  const save = async () => {
    if (saving || missing.length) return;
    saving = true;
    const data = { image: images[0].image, place, order: toNumber(order) };
    const response = id
      ? await RestService.updateCatalogImage(id, data)
      : await RestService.addCatalogImage(data);
    saving = false;
    if (response?.status) {
      ToastService.success($Translate("Successfully-completed"));
      navigate("/panel/catalogImages");
    } else {
      ToastService.error($TranslateApiMessage(response?.message));
    }
  };

  const remove = async () => {
    const response = await RestService.deleteCatalogImage(id);
    if (response?.status) {
      ToastService.success($Translate("Successfully-deleted"));
      navigate("/panel/catalogImages");
    } else {
      ToastService.error($TranslateApiMessage(response?.message));
    }
  };
</script>

<FormPage
  title={id ? "Katalog sayfasını düzenle" : "Yeni katalog sayfası (resim)"}
  subtitle="Katalogun başına ya da sonuna tam sayfa eklenen resim. Dikey A4 oranında bir resim seçin."
  backHref="/panel/catalogImages"
  {missing}
  {saving}
  {loading}
  {notFound}
  saveLabel={id ? "Değişiklikleri kaydet" : "Kaydet"}
  onSave={save}
  onDelete={id ? remove : null}
  deleteConfirm="Bu katalog sayfası silinecek. Emin misin?"
>
  <Section step="1" title="Resim">
    <ImageUploader bind:images max={1} bind:busy={uploading} />
  </Section>
  <Section step="2" title="Yeri ve sırası">
    <div class="places">
      {#each places as p}
        <label class="place" class:on={place === p.value}>
          <input type="radio" bind:group={place} value={p.value} />
          <b>{p.label}</b>
          <small>{p.hint}</small>
        </label>
      {/each}
    </div>
    <div class="pf-grid" style="margin-top:16px">
      <Field label="Sıra" required span="span-3" hint="Aynı yerdeki resimler arasında">
        <input class="pf-input" class:invalid={isBadNumber(order)} bind:value={order} inputmode="numeric" />
      </Field>
    </div>
  </Section>
</FormPage>

<style>
  .places {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
  }
  .place {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 220px;
    padding: 12px 16px;
    border: 1px solid #ddd8d1;
    border-radius: 12px;
    cursor: pointer;
  }
  .place.on {
    border-color: #1c1a19;
    box-shadow: 0 0 0 2px #1c1a19;
  }
  .place input {
    position: absolute;
    opacity: 0;
  }
  .place b {
    font-size: 14px;
  }
  .place small {
    font-size: 12px;
    color: #7a726d;
  }
</style>
