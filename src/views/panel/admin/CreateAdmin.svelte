<script>
  import RestService from "$services/rest.js";
  import ToastService from "$services/toast";
  import { Translate, TranslateApiMessage } from "$services/language.js";
  import { navigate } from "svelte-navigator";
  import FormPage from "$components/Panel/FormPage.svelte";
  import Section from "$components/Panel/Section.svelte";
  import Field from "$components/Panel/Field.svelte";
  import Toggle from "$components/Panel/Toggle.svelte";

  let form = { fullName: "", email: "", password: "", super: false, permissionGroup: "" };
  let groups = [];
  let showPassword = false;
  let saving = false;

  RestService.getPermissionGroups().then((r) => (groups = r?.permissionGroups || []));

  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

  // Readable random password the new admin can change later
  const generate = () => {
    const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const bytes = crypto.getRandomValues(new Uint32Array(12));
    form.password = [...bytes].map((b) => chars[b % chars.length]).join("");
    showPassword = true;
  };

  $: missing = [
    !form.fullName.trim() && "Ad soyad",
    !emailOk(form.email) && "Geçerli e-posta",
    form.password.length < 8 && "Şifre (en az 8 karakter)",
    !form.super && !form.permissionGroup && "Yetki grubu",
  ].filter(Boolean);

  const save = async () => {
    if (saving || missing.length) return;
    saving = true;
    const response = await RestService.addAdmin({
      fullName: form.fullName.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      super: form.super,
      permissionGroup: form.super ? undefined : form.permissionGroup,
    });
    saving = false;
    if (response?.status) {
      ToastService.success($Translate("Successfully-completed"));
      navigate("/panel/admins");
    } else {
      ToastService.error($TranslateApiMessage(response?.message));
    }
  };
</script>

<FormPage
  title="Yeni yönetici"
  subtitle="Panele giriş yapabilecek ekip üyesi. Şifreyi kişiye güvenli bir yoldan iletin."
  backHref="/panel/admins"
  {missing}
  {saving}
  onSave={save}
>
  <Section step="1" title="Kişi">
    <div class="pf-grid">
      <Field label="Ad soyad" required span="span-6">
        <input class="pf-input" bind:value={form.fullName} autocomplete="off" />
      </Field>
      <Field label="E-posta" required span="span-6" hint="Giriş için kullanılır">
        <input
          class="pf-input"
          class:invalid={form.email && !emailOk(form.email)}
          type="email"
          bind:value={form.email}
          autocomplete="off"
        />
      </Field>
      <Field label="Şifre" required span="span-6" hint="En az 8 karakter">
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

  <Section step="2" title="Yetki">
    <Toggle
      bind:checked={form.super}
      label="Süper yönetici"
      hint="Her şeyi yapabilir; diğer yöneticileri de yönetir"
    />
    {#if !form.super}
      <div class="pf-grid" style="margin-top:16px">
        <Field label="Yetki grubu" required span="span-6">
          <select class="pf-input" bind:value={form.permissionGroup}>
            <option value="">Grup seçin</option>
            {#each groups as g}
              <option value={g._id}>{g.name}</option>
            {/each}
          </select>
        </Field>
      </div>
      {#if !groups.length}
        <p class="warn">
          Henüz yetki grubu yok. Bu kişiyi şimdilik süper yönetici olarak ekleyebilirsin.
        </p>
      {/if}
    {/if}
  </Section>
</FormPage>

<style>
  .pw {
    display: flex;
    gap: 6px;
  }
  .pw button {
    flex: none;
    border: 1px solid #ddd8d1;
    border-radius: 10px;
    padding: 0 12px;
    font-size: 13px;
    color: #3a3533;
    background: #fff;
  }
  .pw button:hover {
    border-color: #1c1a19;
  }
  .gen {
    font-weight: 700;
  }
  .warn {
    margin-top: 10px;
    font-size: 12.5px;
    color: #9a5b00;
  }
</style>
