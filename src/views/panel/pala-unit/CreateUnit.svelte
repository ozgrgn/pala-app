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
    RestService.getUnit(id).then((r) => {
      const x = r?.unit;
      if (r?.status && x) {
        form = { name: x.name || "", nameDe: x.nameDe || "", note: x.note || "", isActive: x.isActive !== false };
      } else {
        notFound = true;
      }
      loading = false;
    });
  }

  $: missing = [!form.name.trim() && "Birim adı"].filter(Boolean);

  const save = async () => {
    if (saving || missing.length) return;
    saving = true;
    const data = {
      name: form.name.trim(),
      nameDe: form.nameDe.trim(),
      note: form.note.trim(),
      isActive: form.isActive,
    };
    const response = id ? await RestService.updateUnit(id, data) : await RestService.addUnit(data);
    saving = false;
    if (response?.status) {
      ToastService.success($Translate("Successfully-completed"));
      navigate("/panel/units");
    } else {
      ToastService.error($TranslateApiMessage(response?.message));
    }
  };

  const remove = async () => {
    const response = await RestService.deleteUnit(id);
    if (response?.status) {
      ToastService.success($Translate("Successfully-deleted"));
      navigate("/panel/units");
    } else {
      ToastService.error($TranslateApiMessage(response?.message));
    }
  };
</script>

<FormPage
  title={id ? "Birimi düzenle" : "Yeni birim"}
  subtitle="Her üründe bu birimin kaç adet olduğu ürün sayfasında yazılır."
  backHref="/panel/units"
  {missing}
  {saving}
  {loading}
  {notFound}
  saveLabel={id ? "Değişiklikleri kaydet" : "Kaydet"}
  onSave={save}
  onDelete={id ? remove : null}
  deleteConfirm="Birim silinecek. Ürünlerdeki bu birim adetleri artık gösterilmez. Emin misin?"
>
  <div slot="head"><Toggle bind:checked={form.isActive} label="Aktif" hint="Ürünlerde seçilebilir" /></div>

  <Section>
    <div class="pf-grid">
      <Field label="Birim adı" required span="span-6">
        <input class="pf-input" bind:value={form.name} placeholder="Örn. Koli" />
      </Field>
      <Field label="Almanca adı" span="span-6" hint="Boşsa Almanca mağazada da Türkçe ad görünür">
        <input class="pf-input" bind:value={form.nameDe} />
      </Field>
      <Field label="Not" span="span-12" hint="">
        <input class="pf-input" bind:value={form.note} placeholder="İsteğe bağlı" />
      </Field>
    </div>
  </Section>
</FormPage>
