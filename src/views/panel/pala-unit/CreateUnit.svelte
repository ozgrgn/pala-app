<script>
  import RestService from "$services/rest.js";
  import ToastService from "$services/toast";
  import { Translate, TranslateApiMessage } from "$services/language";
  import { navigate } from "svelte-navigator";
  import FormPage from "$components/Panel/FormPage.svelte";
  import Section from "$components/Panel/Section.svelte";
  import Field from "$components/Panel/Field.svelte";
  import Toggle from "$components/Panel/Toggle.svelte";

  let form = { name: "", nameDe: "", note: "", isActive: true };
  let saving = false;

  $: missing = [!form.name.trim() && "Birim adı"].filter(Boolean);

  const save = async () => {
    if (saving || missing.length) return;
    saving = true;
    const response = await RestService.addUnit({
      name: form.name.trim(),
      nameDe: form.nameDe.trim() || undefined,
      note: form.note.trim() || undefined,
      isActive: form.isActive,
    });
    saving = false;
    if (response?.status) {
      ToastService.success($Translate("Successfully-completed"));
      navigate("/panel/units");
    } else {
      ToastService.error($TranslateApiMessage(response?.message));
    }
  };
</script>

<FormPage title="Yeni birim" subtitle="Her üründe bu birimin kaç adet olduğu ürün sayfasında yazılır." backHref="/panel/units" {missing} {saving} onSave={save}>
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
