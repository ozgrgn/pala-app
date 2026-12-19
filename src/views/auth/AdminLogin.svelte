<script>
  import { navigate } from "svelte-navigator";
  import { TranslateApiMessage } from "$services/language";
  import RestService from "$services/rest";
  import { admin, loginLifetime } from "$services/store";
  import ToastService from "$services/toast";
  import AuthShell from "$components/Store/AuthShell.svelte";

  let email = "";
  let password = "";
  let remember = false;
  let showPass = false;
  let busy = false;

  const login = async (e) => {
    if (busy) return;
    // Read the fields from the form too: Chrome autofill may not fire input events
    const f = e?.target;
    email = (email || f?.email?.value || "").trim();
    password = password || f?.password?.value || "";
    if (!email || !password) return ToastService.error("E-posta ve şifre girin");
    busy = true;
    const res = await RestService.login(email, password);
    busy = false;
    if (res?.status) {
      admin.set({
        email: res.email,
        fullName: res.fullName,
        token: res.token,
        userId: res.userId,
        ...loginLifetime("admin", remember),
      });
      navigate("/panel/dashboard");
    } else {
      ToastService.error($TranslateApiMessage(res?.message));
    }
  };
</script>

<AuthShell eyebrow="Yönetim paneli" tagline="Ürünler, fiyatlar, siparişler ve katalog tek yerde." showLang={false}>
  <form class="af-card" on:submit|preventDefault={login} novalidate>
    <h1>Panele giriş</h1>
    <p class="af-sub">Yönetici hesabınızla giriş yapın.</p>

    <label class="af-field">
      <span>E-posta</span>
      <input class="af-input" name="email" type="email" autocomplete="username" bind:value={email} />
    </label>

    <label class="af-field">
      <span>Şifre</span>
      <div class="af-pw">
        {#if showPass}
          <input class="af-input" name="password" type="text" autocomplete="current-password" bind:value={password} />
        {:else}
          <input class="af-input" name="password" type="password" autocomplete="current-password" bind:value={password} />
        {/if}
        <button type="button" on:click={() => (showPass = !showPass)} aria-label="Şifreyi göster">
          <i class="bi {showPass ? 'bi-eye-slash' : 'bi-eye'}" />
        </button>
      </div>
    </label>

    <label class="af-check">
      <input type="checkbox" bind:checked={remember} />
      <span>
        Beni hatırla
        <small>{remember ? "Bu cihazda 30 gün açık kalır." : "Tarayıcı kapanınca oturum kapanır."}</small>
      </span>
    </label>

    <button class="af-btn" type="submit" disabled={busy}>{busy ? "…" : "Giriş yap"}</button>
  </form>
</AuthShell>
