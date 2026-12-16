<script>
  import { link } from "svelte-navigator";
  import { Translate, TranslateApiMessage } from "$services/language";
  import { lang } from "$services/store";
  import RestService from "$services/rest";
  import ToastService from "$services/toast";
  import AuthShell from "$components/Store/AuthShell.svelte";

  // Countries we deliver to; names come from the browser in the page language
  const COUNTRIES = [
    "de", "nl", "be", "at", "fr", "ch", "lu", "dk", "gb", "pl", "cz", "it", "es", "se",
    "no", "fi", "ie", "pt", "hu", "sk", "si", "hr", "ro", "bg", "gr", "lt", "lv", "ee", "tr",
  ];
  $: regionNames = (() => {
    try {
      return new Intl.DisplayNames([$lang === "de" ? "de" : "tr"], { type: "region" });
    } catch (e) {
      return null;
    }
  })();
  $: countries = COUNTRIES.map((c) => ({ code: c, name: regionNames?.of(c.toUpperCase()) || c.toUpperCase() }));

  let f = {
    firstName: "",
    lastName: "",
    mobile: "",
    email: "",
    password: "",
    company: "",
    companyPhone: "",
    country: "de",
    city: "",
    post: "",
    street: "",
  };
  let showPass = false;
  let touched = false;
  let processing = false;
  let sent = false;
  // Set after a successful signup, so a failed company step is retried alone
  let userId = null;

  const digits = (s) => String(s || "").replace(/\D/g, "").length;
  $: errors = {
    firstName: !f.firstName.trim(),
    lastName: !f.lastName.trim(),
    mobile: digits(f.mobile) < 10,
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim()),
    password: !userId && f.password.length < 6,
    company: !f.company.trim(),
    country: !f.country,
    city: !f.city.trim(),
    post: !f.post.trim(),
    street: !f.street.trim(),
  };
  $: hasErrors = Object.values(errors).some(Boolean);
  $: bad = (k) => touched && errors[k];

  const addCompany = async () => {
    const res = await RestService.addCustomer({
      user: userId,
      name: f.company.trim(),
      country: f.country,
      street: f.street.trim(),
      post: f.post.trim(),
      city: f.city.trim(),
      phone: f.companyPhone.trim() || f.mobile.trim(),
    });
    if (res?.status) sent = true;
    else ToastService.error($TranslateApiMessage(res?.message));
  };

  const submit = async () => {
    touched = true;
    if (hasErrors) {
      ToastService.error($Translate("register.fixFields"));
      return;
    }
    if (processing) return;
    processing = true;
    if (!userId) {
      const res = await RestService.signup(
        undefined,
        f.firstName.trim(),
        f.lastName.trim(),
        f.email.trim(),
        f.mobile.trim(),
        f.password
      );
      if (!res?.status || !res.userId) {
        processing = false;
        ToastService.error($TranslateApiMessage(res?.message));
        return;
      }
      userId = res.userId;
    }
    await addCompany();
    processing = false;
  };
</script>

<AuthShell wide tagline={$Translate("register.tagline")}>
  {#if sent}
    <div class="af-card done">
      <div class="ok"><i class="bi bi-check2" /></div>
      <h1>{$Translate("register.received")}</h1>
      <p class="af-sub">{$Translate("register.success")}</p>
      <p class="af-sub">
        {$Translate("register.support")}
        <a href="mailto:info@palaexport.de">info@palaexport.de</a>
      </p>
      <a class="af-btn ghost" use:link href="/auth/login">{$Translate("auth.backToLogin")}</a>
    </div>
  {:else}
    <form class="af-card" on:submit|preventDefault={submit} novalidate>
      <a use:link href="/auth/login" class="back"><i class="bi bi-arrow-left" /> {$Translate("auth.backToLogin")}</a>
      <h1>{$Translate("auth.createAccount")}</h1>
      <p class="af-sub">{$Translate("login.newDealerText")}</p>

      <section>
        <h2><span>1</span> {$Translate("register.userInfo")}</h2>
        <div class="grid">
          <label class="af-field">
            <span>{$Translate("form.firstName")} <em>*</em></span>
            <input class="af-input" class:bad={bad("firstName")} autocomplete="given-name" bind:value={f.firstName} />
          </label>
          <label class="af-field">
            <span>{$Translate("form.lastName")} <em>*</em></span>
            <input class="af-input" class:bad={bad("lastName")} autocomplete="family-name" bind:value={f.lastName} />
          </label>
          <label class="af-field">
            <span>{$Translate("form.mobile")} <em>*</em></span>
            <input class="af-input" class:bad={bad("mobile")} type="tel" autocomplete="tel" bind:value={f.mobile} placeholder="+49 …" />
            {#if bad("mobile")}<small class="af-err">{$Translate("member.phoneCheck")}</small>{/if}
          </label>
          <label class="af-field">
            <span>{$Translate("form.email")} <em>*</em></span>
            <input class="af-input" class:bad={bad("email")} type="email" autocomplete="email" bind:value={f.email} disabled={!!userId} />
            {#if bad("email")}<small class="af-err">{$Translate("register.emailCheck")}</small>{/if}
          </label>
          {#if !userId}
            <label class="af-field full">
              <span>{$Translate("form.password")} <em>*</em></span>
              <div class="af-pw">
                {#if showPass}
                  <input class="af-input" class:bad={bad("password")} type="text" autocomplete="new-password" bind:value={f.password} />
                {:else}
                  <input class="af-input" class:bad={bad("password")} type="password" autocomplete="new-password" bind:value={f.password} />
                {/if}
                <button type="button" on:click={() => (showPass = !showPass)} aria-label="👁">
                  <i class="bi {showPass ? 'bi-eye-slash' : 'bi-eye'}" />
                </button>
              </div>
              <small class={bad("password") ? "af-err" : "af-hint"}>{$Translate("register.passwordHint")}</small>
            </label>
          {/if}
        </div>
      </section>

      <section>
        <h2><span>2</span> {$Translate("register.companyInfo")}</h2>
        <div class="grid">
          <label class="af-field full">
            <span>{$Translate("form.companyName")} <em>*</em></span>
            <input class="af-input" class:bad={bad("company")} autocomplete="organization" bind:value={f.company} />
          </label>
          <label class="af-field">
            <span>{$Translate("form.country")} <em>*</em></span>
            <select class="af-input" bind:value={f.country}>
              {#each countries as c}<option value={c.code}>{c.name}</option>{/each}
            </select>
          </label>
          <label class="af-field">
            <span>{$Translate("form.companyPhone")}</span>
            <input class="af-input" type="tel" bind:value={f.companyPhone} />
          </label>
          <label class="af-field">
            <span>{$Translate("form.postCode")} <em>*</em></span>
            <input class="af-input" class:bad={bad("post")} autocomplete="postal-code" bind:value={f.post} />
          </label>
          <label class="af-field">
            <span>{$Translate("form.city")} <em>*</em></span>
            <input class="af-input" class:bad={bad("city")} autocomplete="address-level2" bind:value={f.city} />
          </label>
          <label class="af-field full">
            <span>{$Translate("form.address")} <em>*</em></span>
            <input class="af-input" class:bad={bad("street")} autocomplete="street-address" bind:value={f.street} />
          </label>
        </div>
      </section>

      <button class="af-btn" type="submit" disabled={processing}>
        {processing ? "…" : $Translate("register.submitShort")}
      </button>
    </form>
  {/if}
</AuthShell>

<style>
  .back {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 14px;
    font-size: 13px;
    font-weight: 700;
    color: #7a726d;
  }
  .back:hover {
    color: #bc0d0d;
  }
  section {
    margin-top: 24px;
    padding-top: 20px;
    border-top: 1px solid #f1eee9;
  }
  h2 {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #1c1a19;
  }
  h2 span {
    width: 24px;
    height: 24px;
    border-radius: 999px;
    background: #1c1a19;
    color: #fff;
    font-size: 12px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .grid {
    display: grid;
    grid-template-columns: 1fr;
    column-gap: 14px;
  }
  @media (min-width: 600px) {
    .grid {
      grid-template-columns: 1fr 1fr;
    }
    .full {
      grid-column: span 2;
    }
  }
  .done {
    text-align: center;
  }
  .done .af-sub {
    margin-top: 10px;
  }
  .done a:not(.af-btn) {
    color: #bc0d0d;
    font-weight: 700;
  }
  .ok {
    width: 56px;
    height: 56px;
    margin: 0 auto 14px;
    border-radius: 999px;
    background: #e7f5ec;
    color: #1e7a45;
    font-size: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
</style>
