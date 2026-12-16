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

  // ISO codes as stored by the store signup (VAT logic checks "de")
  const COUNTRIES = [
    ["de", "Almanya"], ["at", "Avusturya"], ["nl", "Hollanda"], ["be", "Belçika"],
    ["fr", "Fransa"], ["gb", "Birleşik Krallık"], ["pl", "Polonya"], ["dk", "Danimarka"],
    ["ch", "İsviçre"], ["lu", "Lüksemburg"], ["se", "İsveç"], ["no", "Norveç"],
    ["fi", "Finlandiya"], ["it", "İtalya"], ["es", "İspanya"], ["pt", "Portekiz"],
    ["ie", "İrlanda"], ["cz", "Çekya"], ["sk", "Slovakya"], ["hu", "Macaristan"],
    ["si", "Slovenya"], ["hr", "Hırvatistan"], ["ro", "Romanya"], ["bg", "Bulgaristan"],
    ["gr", "Yunanistan"], ["tr", "Türkiye"],
  ];

  // Add and edit share this form: with an id it loads and updates the company
  export let id = null;
  let loading = !!id;
  let notFound = false;

  let form = {
    no: "", name: "", surname: "", person: "", user: "",
    phone: "", mobile: "", email: "",
    country: "de", city: "", post: "", street: "",
    note: "", isActive: false,
  };
  let images = [];
  let uploading = false;
  let saving = false;
  let users = [];
  let userSearch = "";

  RestService.getUsers(500, 0).then((r) => (users = r?.users || []));

  if (id) {
    RestService.getCustomer(id).then((r) => {
      const x = r?.customer;
      if (r?.status && x) {
        const keys = ["no", "name", "surname", "person", "phone", "mobile", "email", "country", "city", "post", "street", "note"];
        for (const k of keys) form[k] = x[k] ?? "";
        form.country = form.country || "de";
        form.user = (x.user && x.user._id) || x.user || "";
        form.isActive = x.isActive === true;
        images = (x.images || []).filter((i) => i?.image);
        // Linked user may be outside the first page of users; keep it selectable
        if (x.user && x.user._id && !users.find((u) => u._id === x.user._id)) users = [...users, x.user];
      } else {
        notFound = true;
      }
      loading = false;
    });
  }

  $: userOptions = users
    .filter((u) => {
      const q = userSearch.trim().toLowerCase();
      return !q || `${u.fullName || ""} ${u.email || ""}`.toLowerCase().includes(q);
    })
    .slice(0, 50);
  $: selectedUser = users.find((u) => u._id === form.user);

  const emailOk = (v) => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

  $: missing = [
    !form.name.trim() && "Firma adı",
    !form.country && "Ülke",
    !emailOk(form.email) && "Geçerli e-posta",
    uploading && "Evrak yükleniyor",
  ].filter(Boolean);

  const save = async () => {
    if (saving || missing.length) return;
    saving = true;
    const data = { images, isActive: form.isActive };
    for (const k of ["no", "name", "surname", "person", "user", "phone", "mobile", "email", "country", "city", "post", "street", "note"]) {
      const v = String(form[k] ?? "").trim();
      // On edit an emptied field must be cleared, on add it is simply left out
      if (v) data[k] = v;
      else if (id && k !== "user") data[k] = "";
    }
    const response = id ? await RestService.updateCustomer(id, data) : await RestService.addCustomer(data);
    saving = false;
    if (response?.status) {
      ToastService.success($Translate("Successfully-completed"));
      navigate(listBack("/panel/customers"));
    } else {
      ToastService.error($TranslateApiMessage(response?.message));
    }
  };

  const remove = async () => {
    const response = await RestService.deleteCustomer(id);
    if (response?.status) {
      ToastService.success($Translate("Successfully-deleted"));
      navigate(listBack("/panel/customers"));
    } else {
      ToastService.error($TranslateApiMessage(response?.message));
    }
  };
</script>

<FormPage
  title={id ? form.name || "Firmayı düzenle" : "Yeni firma"}
  subtitle={id
    ? "Onay ve fiyat grubu atama Firmalar listesindeki Onayla düğmesinden yapılır."
    : "Mağazadan kayıt olan bayiler buraya kendiliğinden düşer; bu form elle eklemek içindir."}
  backHref={listBack("/panel/customers")}
  {missing}
  {saving}
  {loading}
  {notFound}
  saveLabel={id ? "Değişiklikleri kaydet" : "Kaydet"}
  onSave={save}
  onDelete={id ? remove : null}
  deleteConfirm="Firma silinecek. Siparişi olan firma silinemeyebilir. Emin misin?"
>
  <div slot="head">
    <Toggle bind:checked={form.isActive} label="Onaylı" hint="Onaysız firma sipariş veremez" />
  </div>

  <Section step="1" title="Firma">
    <div class="pf-grid">
      <Field label="Firma / kişi adı" required span="span-6">
        <input class="pf-input" bind:value={form.name} />
      </Field>
      <Field label="Soyadı" span="span-3" hint="Şahıs ise">
        <input class="pf-input" bind:value={form.surname} />
      </Field>
      <Field label="Müşteri no" span="span-3">
        <input class="pf-input" bind:value={form.no} placeholder="İsteğe bağlı" />
      </Field>
      <Field label="Yetkili kişi" span="span-6">
        <input class="pf-input" bind:value={form.person} />
      </Field>
    </div>
  </Section>

  <Section step="2" title="Mağaza hesabı" hint="Firmanın mağazaya giriş yaptığı kullanıcı. Fiyat grubu kullanıcıdan gelir.">
    <div class="pf-grid">
      <Field label="Kullanıcı ara" span="span-4">
        <input class="pf-input" bind:value={userSearch} placeholder="Ad ya da e-posta" />
      </Field>
      <Field label="Bağlı kullanıcı" span="span-8">
        <select class="pf-input" bind:value={form.user}>
          <option value="">Bağlama (sonra eklenebilir)</option>
          {#if selectedUser && !userOptions.includes(selectedUser)}
            <option value={selectedUser._id}>{selectedUser.fullName} · {selectedUser.email}</option>
          {/if}
          {#each userOptions as u}
            <option value={u._id}>{u.fullName} · {u.email}</option>
          {/each}
        </select>
      </Field>
    </div>
    {#if selectedUser}
      <p class="info">
        Kullanıcının fiyat grubu: <b>{selectedUser.membership?.name || "atanmamış"}</b> ·
        <a href="/panel/update-user/{selectedUser._id}" on:click|preventDefault={() => navigate(`/panel/update-user/${selectedUser._id}`)}>kullanıcıyı düzenle</a>
      </p>
    {/if}
    {#if form.isActive && !form.user}
      <p class="warn">Onaylı firma için bir kullanıcı bağlamazsan kimse bu firma adına giriş yapamaz.</p>
    {/if}
  </Section>

  <Section step="3" title="İletişim ve adres">
    <div class="pf-grid">
      <Field label="Cep telefonu" span="span-4">
        <input class="pf-input" type="tel" bind:value={form.mobile} placeholder="+49 ..." />
      </Field>
      <Field label="Firma telefonu" span="span-4">
        <input class="pf-input" type="tel" bind:value={form.phone} />
      </Field>
      <Field label="E-posta" span="span-4">
        <input class="pf-input" class:invalid={!emailOk(form.email)} type="email" bind:value={form.email} />
      </Field>
      <Field label="Ülke" required span="span-3" hint="Almanya'daki firmalara %19 KDV eklenir">
        <select class="pf-input" bind:value={form.country}>
          {#each COUNTRIES as [code, label]}
            <option value={code}>{label}</option>
          {/each}
        </select>
      </Field>
      <Field label="Şehir" span="span-3">
        <input class="pf-input" bind:value={form.city} />
      </Field>
      <Field label="Posta kodu" span="span-2">
        <input class="pf-input" bind:value={form.post} />
      </Field>
      <Field label="Adres" span="span-4">
        <input class="pf-input" bind:value={form.street} placeholder="Sokak, no" />
      </Field>
    </div>
  </Section>

  <Section step="4" title="Not ve evrak" hint="Vergi belgesi, ticaret sicili gibi görseller">
    <div class="pf-grid" style="margin-bottom:16px">
      <Field label="Not" span="span-12">
        <textarea class="pf-input" bind:value={form.note} placeholder="Yalnız panelde görünür" />
      </Field>
    </div>
    <ImageUploader bind:images bind:busy={uploading} />
  </Section>
</FormPage>

<style>
  .info {
    margin-top: 10px;
    font-size: 12.5px;
    color: #4a4441;
  }
  .info a {
    color: #bc0d0d;
    font-weight: 700;
  }
  .warn {
    margin-top: 10px;
    font-size: 12.5px;
    color: #9a5b00;
  }
</style>
