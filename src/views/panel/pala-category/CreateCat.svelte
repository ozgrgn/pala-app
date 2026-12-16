<script>
  import RestService from "$services/rest.js";
  import ToastService from "$services/toast";
  import { Translate, TranslateApiMessage } from "$services/language";
  import { navigate } from "svelte-navigator";
  import FormPage from "$components/Panel/FormPage.svelte";
  import Section from "$components/Panel/Section.svelte";
  import Field from "$components/Panel/Field.svelte";
  import Toggle from "$components/Panel/Toggle.svelte";
  import ImageUploader from "$components/Panel/ImageUploader.svelte";
  import { toNumber, isBadNumber } from "$components/Panel/num.js";

  let form = { name: "", nameDe: "", note: "", order: "", isActive: true };
  let images = [];
  let uploading = false;
  let saving = false;
  let nextOrder = "";

  // Suggest the next free catalog position
  RestService.getCats(1000, 0).then((r) => {
    const max = Math.max(0, ...(r?.cats || []).map((c) => Number(c.order) || 0));
    nextOrder = String(max + 1);
    if (form.order === "") form.order = nextOrder;
  });

  $: missing = [
    !form.name.trim() && "Kategori adı",
    (form.order === "" || isBadNumber(form.order)) && "Katalog sırası",
    uploading && "Resimler yükleniyor",
  ].filter(Boolean);

  const save = async () => {
    if (saving || missing.length) return;
    saving = true;
    const response = await RestService.addCat({
      name: form.name.trim(),
      nameDe: form.nameDe.trim() || undefined,
      note: form.note.trim() || undefined,
      order: toNumber(form.order),
      isActive: form.isActive,
      images,
    });
    saving = false;
    if (response?.status) {
      ToastService.success($Translate("Successfully-completed"));
      navigate("/panel/cats");
    } else {
      ToastService.error($TranslateApiMessage(response?.message));
    }
  };
</script>

<FormPage title="Yeni kategori" backHref="/panel/cats" {missing} {saving} onSave={save}>
  <div slot="head"><Toggle bind:checked={form.isActive} label="Aktif" hint="Mağazada ve katalogda görünür" /></div>

  <Section step="1" title="Kategori bilgileri">
    <div class="pf-grid">
      <Field label="Kategori adı" required span="span-6">
        <input class="pf-input" bind:value={form.name} placeholder="Örn. Cam Ürünler" />
      </Field>
      <Field label="Almanca adı" span="span-6" hint="Boşsa Almanca mağazada da Türkçe ad görünür">
        <input class="pf-input" bind:value={form.nameDe} placeholder="Örn. Glaswaren" />
      </Field>
      <Field label="Katalog sırası" required span="span-3" hint={nextOrder ? `Sıradaki boş yer: ${nextOrder}` : ""}>
        <input class="pf-input" class:invalid={isBadNumber(form.order)} bind:value={form.order} inputmode="numeric" />
      </Field>
      <Field label="Kısa açıklama" span="span-8">
        <input class="pf-input" bind:value={form.note} placeholder="İsteğe bağlı" />
      </Field>
    </div>
  </Section>

  <Section step="2" title="Resimler" hint="Mağaza ve katalog kapağında kullanılır; ilk resim kapak olur.">
    <ImageUploader bind:images bind:busy={uploading} />
  </Section>
</FormPage>
