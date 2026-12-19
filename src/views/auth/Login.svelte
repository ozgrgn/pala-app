<script>
  import { link, navigate } from "svelte-navigator";
  import { Translate, TranslateApiMessage } from "$services/language";
  import RestService from "$services/rest";
  import { user, loginLifetime } from "$services/store";
  import ToastService from "$services/toast";
  import AuthShell from "$components/Store/AuthShell.svelte";

  let email = "";
  let password = "";
  let remember = false;
  let showPass = false;
  let busy = false;

  // Only same-app store paths are accepted as a return target
  const raw = new URLSearchParams(window.location.search).get("next") || "";
  const next = raw.startsWith("/store/") ? raw : "/store/home";

  // An existing session goes straight to the store; the store re-checks the token
  if ($user?.token) navigate(next, { replace: true });

  const login = async (e) => {
    if (busy) return;
    // Read the fields from the form too: Chrome autofill may not fire input events
    const f = e?.target;
    email = (email || f?.email?.value || "").trim();
    password = password || f?.password?.value || "";
    if (!email || !password) return ToastService.error($Translate("login.missing"));
    busy = true;
    const res = await RestService.userLogin(email, password);
    busy = false;
    if (res?.status) {
      user.set({
        email: res.username,
        fullName: res.fullName,
        token: res.token,
        userId: res.userId,
        membership: res.membership,
        ...loginLifetime("user", remember),
      });
      navigate(next, { replace: true });
    } else {
      ToastService.error($TranslateApiMessage(res?.message));
    }
  };
</script>

<AuthShell>
  <form class="af-card" on:submit|preventDefault={login}>
    <h1>{$Translate("auth.welcome")}</h1>
    <p class="af-sub">{$Translate("auth.loginSub")}</p>

    <label class="af-field">
      <span>{$Translate("Email")}</span>
      <input class="af-input" name="email" type="email" autocomplete="username" bind:value={email} placeholder={$Translate("Your-email")} />
    </label>

    <label class="af-field">
      <span>{$Translate("Password")}</span>
      <div class="af-pw">
        {#if showPass}
          <input class="af-input" name="password" type="text" autocomplete="current-password" bind:value={password} />
        {:else}
          <input class="af-input" name="password" type="password" autocomplete="current-password" bind:value={password} />
        {/if}
        <button type="button" on:click={() => (showPass = !showPass)} aria-label="👁">
          <i class="bi {showPass ? 'bi-eye-slash' : 'bi-eye'}" />
        </button>
      </div>
    </label>

    <label class="af-check">
      <input type="checkbox" bind:checked={remember} />
      <span>
        {$Translate("Remember-me")}
        <small>{$Translate(remember ? "login.rememberOn" : "login.rememberOff")}</small>
      </span>
    </label>

    <button class="af-btn" type="submit" disabled={busy}>
      {busy ? "…" : $Translate("Log-In")}
    </button>

    <p class="af-or">{$Translate("auth.newHere")}</p>
    <a class="af-btn ghost" use:link href="/register">{$Translate("auth.createAccount")}</a>
    <p class="af-hint center">{$Translate("login.newDealerText")}</p>
  </form>
</AuthShell>

<style>
  .center {
    margin-top: 10px;
    text-align: center;
    line-height: 1.5;
  }
</style>
