<script>
  import { user, lang } from "$services/store";
  import RestService from "$services/rest";
  import ToastService from "$services/toast";
  import { Translate, TranslateApiMessage } from "$services/language";

  const MIN_PASSWORD = 6;

  let form = null;
  let saved = null;
  let saving = false;
  let phoneTouched = false;
  let companies = [];

  let current = "";
  let next = "";
  let showPass = false;
  let changing = false;

  RestService.getMe().then((res) => {
    if (res?.status) {
      const me = res._doc || {};
      saved = { fullName: me.fullName || "", phone: me.phone || "", email: me.email || "" };
      form = { ...saved };
    }
  });
  RestService.getCustomersByUserId().then((res) => (companies = res?.status ? res.customers || [] : []));

  $: phoneOk = (form?.phone || "").replace(/\D/g, "").length >= 10;
  // Do not greet a user without a phone number with an error before they type
  $: showPhoneError = !phoneOk && (phoneTouched || !!form?.phone);
  $: changed = form && saved && (form.fullName !== saved.fullName || form.phone !== saved.phone);
  $: canSave = changed && form.fullName.trim() && phoneOk && !saving;
  $: canChange = current && next.length >= MIN_PASSWORD && !changing;

  let countryName = (code) => code;
  $: {
    try {
      const names = new Intl.DisplayNames([$lang === "tr" ? "tr" : "de"], { type: "region" });
      countryName = (code) => (code ? names.of(String(code).toUpperCase()) || code : "");
    } catch (e) {
      countryName = (code) => String(code || "").toUpperCase();
    }
  }

  const save = async () => {
    if (!canSave) return;
    saving = true;
    const data = { fullName: form.fullName.trim(), phone: form.phone.trim() };
    const res = await RestService.updateOwnUser($user.userId, data);
    saving = false;
    if (res?.status) {
      saved = { ...form, ...data };
      form = { ...saved };
      phoneTouched = false;
      ToastService.success($Translate("Successfully-completed"));
    } else ToastService.error($TranslateApiMessage(res?.message));
  };

  const changePassword = async () => {
    if (!canChange) return;
    changing = true;
    const res = await RestService.changePassword(current, next);
    changing = false;
    if (res?.status) {
      current = "";
      next = "";
      showPass = false;
      ToastService.success($Translate("member.passwordChanged"));
    } else ToastService.error($TranslateApiMessage(res?.message));
  };
</script>

<div class="page">
  <h1>{$Translate("header.account")}</h1>

  {#if !form}
    <div class="ghost" />
  {:else}
    <div class="cols">
      <div class="stack">
        <form class="card" on:submit|preventDefault={save}>
          <h2>{$Translate("register.userInfo")}</h2>
          <label>
            <span>{$Translate("member.fullName")}</span>
            <input bind:value={form.fullName} autocomplete="name" />
          </label>
          <label>
            <span>{$Translate("form.phone")}</span>
            <input
              bind:value={form.phone}
              on:blur={() => (phoneTouched = true)}
              inputmode="tel"
              autocomplete="tel"
              class:bad={showPhoneError}
              placeholder={$Translate("form.mobilePh")}
            />
            {#if showPhoneError}<small class="err">{$Translate("member.phoneCheck")}</small>{/if}
          </label>
          <label>
            <span>{$Translate("form.email")}</span>
            <input value={form.email} disabled />
            <small>{$Translate("member.emailFixed")}</small>
          </label>
          <button type="submit" class="save" disabled={!canSave}>
            {saving ? "…" : $Translate("member.update")}
          </button>
        </form>

        <form class="card" on:submit|preventDefault={changePassword}>
          <h2>{$Translate("member.passwordTitle")}</h2>
          <!-- Hidden username lets password managers file the new password correctly -->
          <input class="sr" type="email" value={form.email} autocomplete="username" readonly tabindex="-1" />
          <label>
            <span>{$Translate("member.currentPassword")}</span>
            {#if showPass}
              <input type="text" bind:value={current} autocomplete="current-password" />
            {:else}
              <input type="password" bind:value={current} autocomplete="current-password" />
            {/if}
          </label>
          <label>
            <span>{$Translate("member.newPassword")}</span>
            <div class="pw">
              {#if showPass}
                <input type="text" bind:value={next} autocomplete="new-password" />
              {:else}
                <input type="password" bind:value={next} autocomplete="new-password" />
              {/if}
              <button type="button" on:click={() => (showPass = !showPass)} aria-label="show">
                <i class="bi {showPass ? 'bi-eye-slash' : 'bi-eye'}" />
              </button>
            </div>
            <small class:err={next && next.length < MIN_PASSWORD}>{$Translate("member.passwordMin")}</small>
          </label>
          <button type="submit" class="save" disabled={!canChange}>
            {changing ? "…" : $Translate("member.changePassword")}
          </button>
        </form>
      </div>

      <div class="card">
        <h2>{$Translate("register.companyInfo")}</h2>
        {#each companies as c (c._id)}
          <div class="co">
            <b>{c.name}</b>
            {#if c.street}<span>{c.street}</span>{/if}
            <span>{[[c.post, c.city].filter(Boolean).join(" "), countryName(c.country)].filter(Boolean).join(", ")}</span>
            {#if c.phone}<span><i class="bi bi-telephone" /> {c.phone}</span>{/if}
          </div>
        {:else}
          <p class="muted">{$Translate("cart.noCompany")}</p>
        {/each}
        <p class="muted small">{$Translate("member.companyHint")}</p>
      </div>
    </div>
  {/if}
</div>

<style>
  .page {
    max-width: 980px;
    margin: 0 auto;
    padding: 24px 12px 56px;
  }
  h1 {
    font-size: 24px;
    font-weight: 800;
    color: #1c1a19;
    margin-bottom: 16px;
  }
  .cols {
    display: grid;
    grid-template-columns: 1fr;
    gap: 16px;
    align-items: start;
  }
  @media (min-width: 820px) {
    .cols {
      grid-template-columns: 1.2fr 1fr;
    }
  }
  .stack {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
    pointer-events: none;
  }
  .card {
    position: relative;
    background: #fff;
    border: 1px solid #ece9e4;
    border-radius: 16px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  h2 {
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #9a928c;
  }
  label {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  label > span {
    font-size: 12.5px;
    font-weight: 700;
    color: #4a4441;
  }
  input {
    width: 100%;
    border: 1px solid #ddd8d1;
    border-radius: 10px;
    padding: 10px 12px;
    font-size: 14px;
    color: #1c1a19;
  }
  input:disabled {
    background: #f6f4f1;
    color: #7a726d;
  }
  input:focus {
    outline: none;
    border-color: #bc0d0d;
    box-shadow: 0 0 0 3px rgba(188, 13, 13, 0.12);
  }
  input.bad {
    border-color: #e0a3a3;
  }
  small {
    font-size: 12px;
    color: #8a827c;
  }
  .err {
    color: #a3141b;
  }
  .pw {
    position: relative;
  }
  .pw button {
    position: absolute;
    right: 6px;
    top: 50%;
    transform: translateY(-50%);
    width: 32px;
    height: 32px;
    border-radius: 8px;
    color: #7a726d;
  }
  .save {
    align-self: flex-end;
    padding: 11px 22px;
    border-radius: 10px;
    background: #bc0d0d;
    color: #fff;
    font-weight: 800;
    font-size: 14px;
  }
  .save:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  .co {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 12px 14px;
    border: 1px solid #f1eee9;
    border-radius: 12px;
    font-size: 13.5px;
    color: #5f5853;
  }
  .co b {
    color: #1c1a19;
    font-size: 14.5px;
  }
  .muted {
    color: #8a827c;
    font-size: 13.5px;
  }
  .small {
    font-size: 12.5px;
  }
  .ghost {
    height: 360px;
    border-radius: 16px;
    background: #f3f0ec;
  }
</style>
