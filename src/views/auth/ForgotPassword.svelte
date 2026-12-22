<script>
  import { onDestroy } from "svelte";
  import { link, navigate } from "svelte-navigator";
  import { Translate, TranslateApiMessage } from "$services/language";
  import RestService from "$services/rest";
  import { user, lang, loginLifetime } from "$services/store";
  import ToastService from "$services/toast";
  import AuthShell from "$components/Store/AuthShell.svelte";

  // Same limits as the API (modules/user/service.js)
  const MIN_PASSWORD = 6;
  const RESEND_SECONDS = 60;
  const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // The login page passes the typed e-mail along, so the dealer does not type it twice
  let email = (new URLSearchParams(window.location.search).get("email") || "").trim();
  let step = "email"; // "email" -> "code"
  let code = "";
  let password = "";
  let showPass = false;
  let busy = false;
  let touched = false;
  let wait = 0;
  let timer = null;

  $: emailBad = touched && step === "email" && !EMAIL_RX.test(email.trim());
  $: codeBad = touched && step === "code" && !/^\d{6}$/.test(code.trim());
  $: passwordBad = touched && step === "code" && password.length < MIN_PASSWORD;

  const startCountdown = () => {
    clearInterval(timer);
    wait = RESEND_SECONDS;
    timer = setInterval(() => {
      wait -= 1;
      if (wait <= 0) clearInterval(timer);
    }, 1000);
  };
  onDestroy(() => clearInterval(timer));

  const requestCode = async () => {
    if (busy) return;
    email = email.trim();
    touched = true;
    if (!EMAIL_RX.test(email)) return;
    busy = true;
    const res = await RestService.resetPasswordRequestWithEmail(email, $lang === "tr" ? "tr" : "de");
    busy = false;
    if (!res?.status) {
      ToastService.error($TranslateApiMessage(res?.message));
      return;
    }
    // The API answers the same for unknown e-mails, so always move on
    step = "code";
    touched = false;
    code = "";
    startCountdown();
  };

  const savePassword = async () => {
    if (busy) return;
    code = code.replace(/\D/g, "");
    touched = true;
    if (!/^\d{6}$/.test(code) || password.length < MIN_PASSWORD) return;
    busy = true;
    const res = await RestService.resetPasswordVerify(email, code, password);
    busy = false;
    if (!res?.status) {
      ToastService.error($TranslateApiMessage(res?.message));
      return;
    }
    if (res.token) {
      // Approved dealers are signed in right away (session ends with the browser)
      user.set({
        email: res.email,
        fullName: res.fullName,
        token: res.token,
        userId: res.userId,
        membership: res.membership,
        ...loginLifetime("user", false),
      });
      ToastService.success($Translate("forgot.done"));
      navigate("/store/home", { replace: true });
    } else {
      // Not yet approved accounts get no session: back to the login page
      ToastService.success($Translate("forgot.doneLogin"));
      navigate(`/auth/login`, { replace: true });
    }
  };

  const otherEmail = () => {
    step = "email";
    touched = false;
    code = "";
    password = "";
  };
</script>

<AuthShell>
  {#if step === "email"}
    <form class="af-card" on:submit|preventDefault={requestCode} novalidate>
      <h1>{$Translate("forgot.title")}</h1>
      <p class="af-sub">{$Translate("forgot.sub")}</p>

      <label class="af-field">
        <span>{$Translate("Email")}</span>
        <input
          class="af-input"
          class:bad={emailBad}
          name="email"
          type="email"
          autocomplete="username"
          bind:value={email}
          placeholder={$Translate("Your-email")}
        />
        {#if emailBad}<small class="af-err">{$Translate("register.emailCheck")}</small>{/if}
      </label>

      <button class="af-btn" type="submit" disabled={busy}>
        {busy ? "…" : $Translate("forgot.send")}
      </button>
      <a class="af-btn ghost" use:link href="/auth/login">{$Translate("auth.backToLogin")}</a>
    </form>
  {:else}
    <form class="af-card" on:submit|preventDefault={savePassword} novalidate>
      <h1>{$Translate("forgot.title")}</h1>
      <p class="af-sub">{$Translate("forgot.sentTo")} <b>{email}</b></p>
      <p class="af-hint">{$Translate("forgot.checkSpam")}</p>

      <label class="af-field">
        <span>{$Translate("forgot.code")}</span>
        <input
          class="af-input code"
          class:bad={codeBad}
          name="code"
          inputmode="numeric"
          autocomplete="one-time-code"
          maxlength="6"
          bind:value={code}
          placeholder="123456"
        />
        {#if codeBad}<small class="af-err">{$Translate("forgot.codeCheck")}</small>{/if}
      </label>

      <!-- Hidden username field lets password managers store the new password for the right account -->
      <input type="email" name="username" autocomplete="username" value={email} hidden readonly />

      <label class="af-field">
        <span>{$Translate("forgot.newPassword")}</span>
        <div class="af-pw">
          {#if showPass}
            <input class="af-input" class:bad={passwordBad} name="password" type="text" autocomplete="new-password" bind:value={password} />
          {:else}
            <input class="af-input" class:bad={passwordBad} name="password" type="password" autocomplete="new-password" bind:value={password} />
          {/if}
          <button type="button" on:click={() => (showPass = !showPass)} aria-label="👁">
            <i class="bi {showPass ? 'bi-eye-slash' : 'bi-eye'}" />
          </button>
        </div>
        <small class={passwordBad ? "af-err" : "af-hint"}>{$Translate("register.passwordHint")}</small>
      </label>

      <button class="af-btn" type="submit" disabled={busy}>
        {busy ? "…" : $Translate("forgot.save")}
      </button>

      <div class="links">
        <button type="button" class="linkish" on:click={requestCode} disabled={busy || wait > 0}>
          {wait > 0 ? $Translate("forgot.resendIn").replace("{s}", wait) : $Translate("forgot.resend")}
        </button>
        <button type="button" class="linkish" on:click={otherEmail}>{$Translate("forgot.otherEmail")}</button>
      </div>
    </form>
  {/if}
</AuthShell>

<style>
  .code {
    letter-spacing: 0.3em;
    font-size: 1.2rem;
    font-variant-numeric: tabular-nums;
  }
  .links {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    margin-top: 14px;
    flex-wrap: wrap;
  }
  .linkish {
    background: none;
    border: 0;
    padding: 0;
    color: inherit;
    text-decoration: underline;
    font-size: 0.9rem;
    cursor: pointer;
    opacity: 0.85;
  }
  .linkish:disabled {
    cursor: default;
    text-decoration: none;
    opacity: 0.5;
  }
</style>
