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

  $: missing = [!form.name.trim() && "Grup adı"].filter(Boolean);

  const save = async () => {
    if (saving || missing.length) return;
    saving = true;
    const response = await RestService.addMembership({
      name: form.name.trim(),
      note: form.note.trim() || undefined,
      isActive: form.isActive,
    });
    saving = false;
    if (response?.status) {
      ToastService.success($Translate("Successfully-completed"));
      navigate("/panel/memberships");
    } else {
      ToastService.error($TranslateApiMessage(response?.message));
    }
  };
</script>

<FormPage title="Yeni fiyat grubu" subtitle="Ülke ya da firma bazlı fiyat listesi. Kaydettikten sonra fiyatları Toplu Fiyat Girişi'nden doldurabilirsin." backHref="/panel/memberships" {missing} {saving} onSave={save}>
  <div slot="head"><Toggle bind:checked={form.isActive} label="Aktif" hint="Müşterilere atanabilir" /></div>

  <Section>
    <div class="pf-grid">
      <Field label="Grup adı" required span="span-6">
        <input class="pf-input" bind:value={form.name} placeholder="Örn. DE ya da firma adı" />
      </Field>
      <Field label="Not" span="span-12" hint="Örn. hangi ülkeler ya da hangi firma için">
        <input class="pf-input" bind:value={form.note} placeholder="İsteğe bağlı" />
      </Field>
    </div>
  </Section>
</FormPage>
