<script>
  import { navigate } from "svelte-navigator";
  import Input from "../../components/Form/Input.svelte";
  import PasswordInput from "../../components/Form/PasswordInput.svelte";
  import { Translate, TranslateApiMessage } from "../../services/language";
  import RestService from "../../services/rest";
  import { admin, loginLifetime } from "../../services/store";
  import ToastService from "../../services/toast";
  let emailFromInput;
  let password;
  let remember = false;
  let busy = false;

  let emailFromInputIsValid;
  let passwordIsValid;

  const login = async () => {
    if (busy) return;
    // Checked here, not by disabling the button: Chrome's autofill fills the fields
    // without telling the page until the user interacts, so the button would look dead.
    if (!emailFromInput || !password) return ToastService.error("E-posta ve şifre girin");
    busy = true;
    let response = await RestService.login(emailFromInput, password);
    busy = false;
    if (response && response.status) {
      admin.set({
        email: response.email,
        fullName: response.fullName,
        token: response.token,
        userId: response.userId,
        ...loginLifetime("admin", remember),
      });
      navigate("/panel/dashboard");
      ToastService.success("İşlem başarılı");
    } else {
      ToastService.error($TranslateApiMessage(response?.message));
    }
  };
</script>

<div class="login-page">
  <form class="card login-form" on:submit|preventDefault={login}>
    <img class="logo" src="/assets/img/logos/logo-light.png" alt="Pala Export" />
    <p class="eyebrow">Yönetim paneli</p>
    <h1>{$Translate("Log-In")}</h1>

    <label for="admin-email">{$Translate("Email")}</label>
    <Input
      bind:value={emailFromInput}
      bind:isValid={emailFromInputIsValid}
      placeholder={$Translate("Your-email")}
      required={true}
      type={"email"}
    />

    <label for="admin-password">{$Translate("Password")}</label>
    <PasswordInput
      bind:value={password}
      bind:isValid={passwordIsValid}
      placeholder={$Translate("Your-password")}
      required={true}
      autocomplete="current-password"
    />

    <label class="remember">
      <input type="checkbox" bind:checked={remember} />
      <span>{$Translate("Remember-me")}</span>
    </label>
    <p class="hint">
      {remember ? "Bu cihazda 30 gün açık kalır." : "Tarayıcı kapanınca oturum kapanır."}
    </p>

    <button type="submit" disabled={busy}>
      {busy ? "…" : $Translate("Log-In")}
    </button>
  </form>
</div>

<style>
  .login-page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: #f4f3f0;
  }
  .card {
    width: 100%;
    max-width: 400px;
    background: #fff;
    border-top: 5px solid #bc0d0d;
    border-radius: 10px;
    box-shadow: 0 12px 32px rgba(28, 26, 25, 0.12);
    padding: 32px 32px 36px;
    display: flex;
    flex-direction: column;
  }
  .logo {
    height: 56px;
    width: auto;
    align-self: center;
    margin-bottom: 20px;
  }
  .eyebrow {
    margin: 0;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #bc0d0d;
  }
  h1 {
    margin: 4px 0 20px;
    font-size: 24px;
    font-weight: 700;
    color: #1c1a19;
  }
  label {
    display: block;
    margin: 12px 0 6px;
    font-size: 13px;
    font-weight: 600;
    color: #4a4744;
  }
  /* The shared inputs are borderless by default; give them a visible frame here. */
  .login-form :global(input:not([type="checkbox"])) {
    border: 1px solid #d4d2cc;
    border-radius: 6px;
    box-shadow: none;
    padding: 10px 12px;
    font-size: 15px;
    color: #1c1a19;
  }
  .login-form :global(input:not([type="checkbox"]):focus) {
    border-color: #bc0d0d;
    box-shadow: 0 0 0 3px rgba(188, 13, 13, 0.15);
  }
  .remember {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 18px;
    cursor: pointer;
    font-size: 14px;
    color: #1c1a19;
  }
  .remember input {
    width: 18px;
    height: 18px;
    border: 1px solid #a8a5a0;
    border-radius: 4px;
    color: #bc0d0d; /* checked color (forms plugin) */
    cursor: pointer;
  }
  .hint {
    margin: 4px 0 0 26px;
    font-size: 12px;
    color: #8a8580;
  }
  button {
    margin-top: 24px;
    padding: 12px;
    border-radius: 6px;
    background: #bc0d0d;
    color: #fff;
    font-weight: 700;
    font-size: 15px;
    transition: background-color 0.15s;
  }
  button:hover:not(:disabled) {
    background: #9e0b0b;
  }
  button:disabled {
    background: #d9a3a3;
    cursor: not-allowed;
  }
</style>
