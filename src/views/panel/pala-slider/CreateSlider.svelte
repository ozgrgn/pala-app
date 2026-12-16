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

  let images = [];
  let order = "";
  let isActive = true;
  let uploading = false;
  let saving = false;

  // Put the new slide at the end by default
  RestService.getSliders(1000, 0).then((r) => {
    const max = Math.max(0, ...(r?.sliders || []).map((s) => Number(s.order) || 0));
    if (order === "") order = String(max + 1);
  });

  $: missing = [
    !images[0]?.image && "Resim",
    (order === "" || isBadNumber(order)) && "Sıra",
    uploading && "Resim yükleniyor",
  ].filter(Boolean);

  const save = async () => {
    if (saving || missing.length) return;
    saving = true;
    const response = await RestService.addSlider({
      image: images[0].image,
      order: toNumber(order),
      isActive,
    });
    saving = false;
    if (response?.status) {
      ToastService.success($Translate("Successfully-completed"));
      navigate("/panel/sliders");
    } else {
      ToastService.error($TranslateApiMessage(response?.message));
    }
  };
</script>

<FormPage
  title="Yeni slider"
  subtitle="Mağaza ana sayfasındaki büyük görsel. Geniş (yatay) bir resim seçin."
  backHref="/panel/sliders"
  {missing}
  {saving}
  onSave={save}
>
  <div slot="head"><Toggle bind:checked={isActive} label="Yayında" hint="Ana sayfada gösterilir" /></div>
  <Section step="1" title="Resim">
    <ImageUploader bind:images max={1} bind:busy={uploading} />
  </Section>
  <Section step="2" title="Sıra">
    <div class="pf-grid">
      <Field label="Gösterim sırası" required span="span-3" hint="Küçük sayı önce gösterilir">
        <input class="pf-input" class:invalid={isBadNumber(order)} bind:value={order} inputmode="numeric" />
      </Field>
    </div>
  </Section>
</FormPage>
