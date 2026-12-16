<script>
  // Add and edit share this form: with an id it loads and updates the record
  import RestService from "$services/rest.js";
  import ToastService from "$services/toast";
  import { Translate, TranslateApiMessage } from "$services/language";
  import { navigate } from "svelte-navigator";
  import FormPage from "$components/Panel/FormPage.svelte";
  import Section from "$components/Panel/Section.svelte";
  import Field from "$components/Panel/Field.svelte";
  import Toggle from "$components/Panel/Toggle.svelte";

  export let id = null;

  let form = { name: "", nameDe: "", note: "", isActive: true };
  let saving = false;
  let loading = !!id;
  let notFound = false;

  if (id) {
    RestService.getBrand(id).then((r) => {
      const x = r?.brand;
      if (r?.status && x) {
        form = { name: x.name || "", nameDe: x.nameDe || "", note: x.note || "", isActive: x.isActive !== false };
      } else {
        notFound = true;
      }
      loading = false;
    });
  }

  $: missing = [!form.name.trim() && "Marka adı"].filter(Boolean);

  const save = async () => {
    if (saving || missing.length) return;
    saving = true;
    const data = {
      name: form.name.trim(),
      note: form.note.trim(),
      isActive: form.isActive,
    };
    const response = id ? await RestService.updateBrand(id, data) : await RestService.addBrand(data);
    saving = false;
    if (response?.status) {
      ToastService.success($Translate("Successfully-completed"));
      navigate("/panel/brands");
    } else {
      ToastService.error($TranslateApiMessage(response?.message));
    }
  };

  const remove = async () => {
    const response = await RestService.deleteBrand(id);
    if (response?.status) {
      ToastService.success($Translate("Successfully-deleted"));
      navigate("/panel/brands");
    } else {
      ToastService.error($TranslateApiMessage(response?.message));
    }
  };
</script>

<FormPage
  title={id ? "Markayı düzenle" : "Yeni marka"}
  subtitle=""
  backHref="/panel/brands"
  {missing}
  {saving}
  {loading}
  {notFound}
  saveLabel={id ? "Değişiklikleri kaydet" : "Kaydet"}
  onSave={save}
  onDelete={id ? remove : null}
  deleteConfirm="Marka silinecek. Bu markaya bağlı ürün varsa silinmez. Emin misin?"
>
  <div slot="head"><Toggle bind:checked={form.isActive} label="Aktif" hint="Ürünlerde seçilebilir" /></div>

  <Section>
    <div class="pf-grid">
      <Field label="Marka adı" required span="span-6">
        <input class="pf-input" bind:value={form.name} placeholder="Örn. Kochmaster" />
      </Field>
      <Field label="Not" span="span-12" hint="">
        <input class="pf-input" bind:value={form.note} placeholder="İsteğe bağlı" />
      </Field>
    </div>
  </Section>
</FormPage>
