<script>
  import { listBack } from "$components/Panel/listUtils.js";
  // Store user (the login of a dealer): contact data, price group and access
  import RestService from "$services/rest.js";
  import ToastService from "$services/toast";
  import { Translate, TranslateApiMessage } from "$services/language";
  import { navigate, useParams } from "svelte-navigator";
  import FormPage from "$components/Panel/FormPage.svelte";
  import Section from "$components/Panel/Section.svelte";
  import Field from "$components/Panel/Field.svelte";
  import Toggle from "$components/Panel/Toggle.svelte";

  const params = useParams();
  const id = $params.userId;

  let form = { fullName: "", email: "", phone: "", membership: "", isActive: false, password: "" };
  let groups = [];
  let companies = [];
  let loading = true;
  let notFound = false;
  let saving = false;
  let showPassword = false;

  Promise.all([
    RestService.getUser(id),
    RestService.getMemberships(undefined, undefined),
    RestService.getCustomers(1000, 0),
  ]).then(([u, m, c]) => {
    groups = m?.memberships || [];
    const x = u?.user;
    if (u?.status && x) {
      form = {
        fullName: x.fullName || "",
        email: x.email || "",
        phone: x.phone || "",
        membership: (x.membership && x.membership._id) || x.membership || "",
        isActive: x.isActive === true,
        password: "",
      };
      companies = (c?.customers || []).filter((k) => ((k.user && k.user._id) || k.user) === id);
    } else {
      notFound = true;
    }
    loading = false;
  });

  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

  // Without a price group the user can't see prices, so access needs one
  $: if (!form.membership && form.isActive) form.isActive = false;

  $: missing = [
    !form.fullName.trim() && "Ad soyad",
    !emailOk(form.email) && "Geçerli e-posta",
    form.password && form.password.length < 8 && "Şifre (en az 8 karakter)",
  ].filter(Boolean);

  const generate = () => {
    const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const bytes = crypto.getRandomValues(new Uint32Array(10));
    form.password = [...bytes].map((b) => chars[b % chars.length]).join("");
    showPassword = true;
  };

  const save = async () => {
    if (saving || missing.length) return;
    saving = true;
    const data = {
      fullName: form.fullName.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      membership: form.membership || null,
      isActive: form.isActive,
    };
    if (form.password) data.password = form.password;
    const response = await RestService.updateUser(id, data);
    saving = false;
    if (response?.status) {
      ToastService.success($Translate("Successfully-completed"));
      navigate(listBack("/panel/users"));
    } else {
      ToastService.error($TranslateApiMessage(response?.message));
    }
  };

  const remove = async () => {
    const response = await RestService.deleteUser(id);
    if (response?.status) {
      ToastService.success($Translate("Successfully-deleted"));
      navigate(listBack("/panel/users"));
    } else {
      ToastService.error($TranslateApiMessage(response?.message));
    }
  };
</script>

<FormPage
  title={form.fullName || "Kullanıcıyı düzenle"}
  subtitle="Mağazaya giriş yapan hesap. Hangi fiyatları göreceğini fiyat grubu belirler."
  backHref={listBack("/panel/users")}
  {missing}
  {saving}
  {loading}
  {notFound}
  saveLabel="Değişiklikleri kaydet"
  onSave={save}
  onDelete={remove}
  deleteConfirm="Kullanıcı silinecek; bu hesapla artık giriş yapılamaz. Emin misin?"
>
  <div slot="head">
    <Toggle
      bind:checked={form.isActive}
      label="Giriş izni"
      hint={form.membership ? "Açıkken mağazaya girip sipariş verebilir" : "Önce fiyat grubu seçin"}
    />
  </div>

  <Section step="1" title="Hesap">
    <div class="pf-grid">
      <Field label="Ad soyad" required span="span-4">
        <input class="pf-input" bind:value={form.fullName} />
      </Field>
      <Field label="E-posta" required span="span-4" hint="Giriş için kullanılır">
        <input class="pf-input" class:invalid={form.email && !emailOk(form.email)} type="email" bind:value={form.email} />
      </Field>
      <Field label="Telefon" span="span-4">
        <input class="pf-input" type="tel" bind:value={form.phone} />
      </Field>
    </div>
  </Section>

  <Section step="2" title="Fiyat grubu" hint="Kullanıcının mağazada ve katalogda gördüğü fiyatlar.">
    <div class="pf-grid">
      <Field label="Fiyat grubu" span="span-6">
        <select class="pf-input" bind:value={form.membership}>
          <option value="">Atanmamış (fiyat göremez)</option>
          {#each groups as g}
            <option value={g._id}>{g.name}{g.isActive === false ? " (pasif)" : ""}</option>
          {/each}
        </select>
      </Field>
    </div>
  </Section>

  <Section step="3" title="Bağlı firmalar">
    {#if companies.length}
      <ul class="cos">
        {#each companies as c}
          <li>
            <span>
              <b>{c.name}</b>
              {#if c.city}· {c.city}{/if}
              {#if c.country}· {c.country.toUpperCase()}{/if}
            </span>
            <span class="badge" class:ok={c.isActive}>{c.isActive ? "Onaylı" : "Onay bekliyor"}</span>
            <button type="button" on:click={() => navigate(`/panel/update-customer/${c._id}`)}>Firmayı aç</button>
          </li>
        {/each}
      </ul>
    {:else}
      <p class="muted">Bu kullanıcıya bağlı firma yok.</p>
    {/if}
  </Section>

  <Section step="4" title="Şifre" hint="Kullanıcı şifresini unuttuysa buradan yenisini ver; boş bırakırsan değişmez.">
    <div class="pf-grid">
      <Field label="Yeni şifre" span="span-6" hint="En az 8 karakter">
        <div class="pw">
          {#if showPassword}
            <input class="pf-input" type="text" bind:value={form.password} autocomplete="new-password" />
          {:else}
            <input class="pf-input" type="password" bind:value={form.password} autocomplete="new-password" />
          {/if}
          <button type="button" title="Göster / gizle" on:click={() => (showPassword = !showPassword)}
            ><i class="bi {showPassword ? 'bi-eye-slash' : 'bi-eye'}" /></button
          >
          <button type="button" class="gen" on:click={generate}>Oluştur</button>
        </div>
      </Field>
    </div>
  </Section>
</FormPage>

<style>
  .cos {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .cos li {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 14px;
    border: 1px solid #ece8e2;
    border-radius: 12px;
    font-size: 13.5px;
  }
  .cos li span:first-child {
    flex: 1;
  }
  .badge {
    font-size: 11px;
    font-weight: 700;
    padding: 2px 10px;
    border-radius: 999px;
    background: #fff4e5;
    color: #9a5b00;
  }
  .badge.ok {
    background: #e7f5ec;
    color: #1e7a45;
  }
  .cos button,
  .pw button {
    border: 1px solid #ddd8d1;
    border-radius: 10px;
    padding: 6px 12px;
    font-size: 12.5px;
    font-weight: 600;
    color: #3a3533;
    background: #fff;
  }
  .cos button:hover,
  .pw button:hover {
    border-color: #1c1a19;
  }
  .pw {
    display: flex;
    gap: 6px;
  }
  .muted {
    font-size: 13px;
    color: #9a928c;
  }
</style>
