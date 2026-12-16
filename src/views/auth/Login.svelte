<script>
  import { link, navigate } from "svelte-navigator";
  import Input from "../../components/Form/Input.svelte";
  import PasswordInput from "../../components/Form/PasswordInput.svelte";
  import { Translate, TranslateApiMessage } from "../../services/language";
  import RestService from "../../services/rest";
  import { user, loginLifetime } from "../../services/store";
  import ToastService from "../../services/toast";
  import LangSwitch from "../../components/LangSwitch.svelte";
  let emailFromInput;
  let password;
  let emailFromInputIsValid;
  let passwordIsValid;
  let remember = false;
  let busy = false;

  const login = async () => {
    if (busy) return;
    // Checked here, not by disabling the button: Chrome's autofill fills the fields
    // without telling the page until the user interacts, so the button would look dead.
    if (!emailFromInput || !password) return ToastService.error($Translate("login.missing"));
    busy = true;
    let response = await RestService.userLogin(emailFromInput, password);
    busy = false;
    if (response && response.status) {
      user.set({
        email: response.username,
        fullName: response.fullName,
        token: response.token,
        userId: response.userId,
        membership: response.membership,
        ...loginLifetime("user", remember),
      });
      if ($user.super) {
        navigate("/panel/dashboard");
      } else {
        navigate("/store/home");
      }

      ToastService.success($Translate("common.success"));
    } else {
      console.log("eerrro", response);
      if (
        $TranslateApiMessage(response.message) ==
        "Giriş yaptığınız kullanıcı aktif değil. Lütfen iletişime geçin"
      ) {
        ToastService.warning($TranslateApiMessage(response.message));
      } else ToastService.error($TranslateApiMessage(response.message));
    }
  };
</script>

<div class="login-page container mx-auto px-4">
  <div class="top">
    <img class="logo" src="/assets/img/logos/logo-light.png" alt="Pala Export" />
    <LangSwitch />
  </div>
  <div class="cols">
    <form class="card login-form" on:submit|preventDefault={login}>
      <h1>{$Translate("login.title")}</h1>

      <label for="login-email">{$Translate("Email")}</label>
      <Input
        bind:value={emailFromInput}
        bind:isValid={emailFromInputIsValid}
        placeholder={$Translate("Your-email")}
        required={true}
        type={"email"}
      />

      <label for="login-password">{$Translate("Password")}</label>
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
      <p class="hint">{$Translate(remember ? "login.rememberOn" : "login.rememberOff")}</p>

      <button class="primary" type="submit" disabled={busy}>
        {busy ? "…" : $Translate("login.title")}
      </button>
    </form>

    <div class="card">
      <h1>{$Translate("login.newDealer")}</h1>
      <h3>{$Translate("login.newDealerSub")}</h3>
      <p>{$Translate("login.newDealerText")}</p>
      <a class="primary" use:link href="/register">{$Translate("login.newDealer")}</a>
    </div>
  </div>
</div>

<style>
  .login-page {
    padding-top: 16px;
    padding-bottom: 48px;
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 32px;
  }
  .logo {
    height: 52px;
    width: auto;
  }
  .cols {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 24px;
    align-items: start;
  }
  .card {
    background: #fff;
    border: 1px solid #e4e2dd;
    border-top: 5px solid #bc0d0d;
    border-radius: 10px;
    box-shadow: 0 8px 24px rgba(28, 26, 25, 0.08);
    padding: 28px 32px 32px;
    display: flex;
    flex-direction: column;
  }
  h1 {
    margin: 0 0 16px;
    font-size: 22px;
    font-weight: 700;
    text-transform: uppercase;
    color: #1c1a19;
  }
  h3 {
    margin: 0 0 12px;
    font-size: 14px;
    font-weight: 700;
    color: #4a4744;
  }
  .card p {
    margin: 0;
    line-height: 1.7;
    color: #4a4744;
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
  .card .hint {
    margin: 4px 0 0 26px;
    font-size: 12px;
    line-height: 1.4;
    color: #8a8580;
  }
  .primary {
    align-self: flex-start;
    margin-top: 24px;
    padding: 11px 28px;
    border-radius: 6px;
    background: #bc0d0d;
    color: #fff;
    font-weight: 700;
    font-size: 14px;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    transition: background-color 0.15s;
  }
  .primary:hover {
    background: #9e0b0b;
  }
  .primary:disabled {
    background: #d9a3a3;
  }
</style>
