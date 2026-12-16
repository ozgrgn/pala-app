<script>
  // Shared layout for the login, register and panel login pages: a brand
  // panel (left, or a compact band on phones) and the form card.
  import { Translate } from "$services/language";
  import LangSwitch from "$components/LangSwitch.svelte";

  export let eyebrow = "";
  export let wide = false;
  export let showLang = true;
  export let tagline = null;
</script>

<div class="auth">
  <aside class="brand">
    <div class="brand-top">
      <div class="logo"><img src="/assets/img/logos/logo-light.png" alt="Pala Export" /></div>
      {#if showLang}<div class="lang"><LangSwitch /></div>{/if}
    </div>
    <div class="brand-mid">
      {#if eyebrow}<p class="eyebrow">{eyebrow}</p>{/if}
      <h2>{tagline ?? $Translate("auth.tagline")}</h2>
    </div>
    <div class="brand-foot">
      <a href="tel:+490203559526"><i class="bi bi-telephone" /> +49 203 55 95 26</a>
      <a href="mailto:info@palaexport.de"><i class="bi bi-envelope" /> info@palaexport.de</a>
      <span><i class="bi bi-geo-alt" /> Hufstraße 80, 47166 Duisburg</span>
    </div>
  </aside>

  <main class="side" class:wide>
    <div class="inner"><slot /></div>
  </main>
</div>

<style>
  .auth {
    min-height: 100vh;
    display: grid;
    grid-template-columns: 1fr;
    background: #f7f5f2;
  }
  @media (min-width: 960px) {
    .auth {
      grid-template-columns: minmax(360px, 0.9fr) 1.1fr;
    }
  }
  .brand {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding: 18px 20px 22px;
    color: #fff;
    background:
      radial-gradient(circle at 90% -20%, rgba(188, 13, 13, 0.6), transparent 55%),
      linear-gradient(140deg, #1c1a19 0%, #2b2725 65%, #3a1512 100%);
    border-bottom: 4px solid #bc0d0d;
  }
  @media (min-width: 960px) {
    .brand {
      position: sticky;
      top: 0;
      height: 100vh;
      padding: 40px 48px;
      border-bottom: 0;
      border-right: 4px solid #bc0d0d;
      justify-content: space-between;
    }
  }
  .brand-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .logo {
    background: #fff;
    border-radius: 12px;
    padding: 8px 12px;
    display: inline-flex;
  }
  .logo img {
    height: 30px;
    width: auto;
  }
  @media (min-width: 960px) {
    .logo img {
      height: 40px;
    }
  }
  .lang {
    background: #fff;
    border-radius: 999px;
    padding: 6px 12px;
  }
  .eyebrow {
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #f3b2b2;
    margin-bottom: 8px;
  }
  h2 {
    font-size: 20px;
    font-weight: 800;
    line-height: 1.3;
    letter-spacing: -0.01em;
    max-width: 440px;
  }
  @media (min-width: 960px) {
    h2 {
      font-size: 34px;
    }
  }
  .brand-foot {
    display: none;
    flex-direction: column;
    gap: 8px;
    font-size: 14px;
    color: rgba(255, 255, 255, 0.78);
  }
  .brand-foot a:hover {
    color: #fff;
  }
  .brand-foot i {
    width: 20px;
    display: inline-block;
  }
  @media (min-width: 960px) {
    .brand-foot {
      display: flex;
    }
  }
  .side {
    display: flex;
    justify-content: center;
    align-items: flex-start;
    padding: 20px 14px 48px;
  }
  @media (min-width: 960px) {
    .side {
      align-items: center;
      padding: 48px;
    }
  }
  .inner {
    width: 100%;
    max-width: 440px;
  }
  .wide .inner {
    max-width: 720px;
  }

  /* Shared form look for the auth pages */
  .side :global(.af-card) {
    background: #fff;
    border: 1px solid #ece9e4;
    border-radius: 20px;
    padding: 24px 20px;
    box-shadow: 0 12px 40px rgba(28, 26, 25, 0.08);
  }
  @media (min-width: 600px) {
    .side :global(.af-card) {
      padding: 32px;
    }
  }
  .side :global(.af-card h1) {
    font-size: 24px;
    font-weight: 800;
    color: #1c1a19;
    letter-spacing: -0.01em;
  }
  .side :global(.af-sub) {
    margin-top: 4px;
    font-size: 14px;
    color: #7a726d;
    line-height: 1.5;
  }
  .side :global(.af-field) {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: 14px;
  }
  .side :global(.af-field > span) {
    font-size: 12.5px;
    font-weight: 700;
    color: #4a4441;
  }
  .side :global(.af-field em) {
    color: #bc0d0d;
    font-style: normal;
  }
  .side :global(.af-input) {
    width: 100%;
    border: 1px solid #ddd8d1;
    border-radius: 12px;
    padding: 12px 14px;
    font-size: 16px; /* 16px keeps iOS from zooming into the field */
    color: #1c1a19;
    background: #fff;
  }
  .side :global(.af-input:focus) {
    outline: none;
    border-color: #bc0d0d;
    box-shadow: 0 0 0 3px rgba(188, 13, 13, 0.12);
  }
  .side :global(.af-input.bad) {
    border-color: #e0a3a3;
    background: #fffafa;
  }
  .side :global(.af-err) {
    font-size: 12px;
    color: #a3141b;
  }
  .side :global(.af-hint) {
    font-size: 12px;
    color: #8a827c;
  }
  .side :global(.af-btn) {
    width: 100%;
    margin-top: 22px;
    padding: 14px;
    border-radius: 12px;
    background: #bc0d0d;
    color: #fff;
    font-size: 15px;
    font-weight: 800;
    text-align: center;
    display: block;
    transition: background 0.15s;
  }
  .side :global(.af-btn:hover:not(:disabled)) {
    background: #9e0a0a;
  }
  .side :global(.af-btn:disabled) {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .side :global(.af-btn.ghost) {
    background: #fff;
    color: #1c1a19;
    border: 1px solid #ddd8d1;
  }
  .side :global(.af-btn.ghost:hover) {
    background: #fff;
    border-color: #1c1a19;
  }
  .side :global(.af-pw) {
    position: relative;
  }
  .side :global(.af-pw .af-input) {
    padding-right: 46px;
  }
  .side :global(.af-pw button) {
    position: absolute;
    right: 6px;
    top: 50%;
    transform: translateY(-50%);
    width: 36px;
    height: 36px;
    border-radius: 9px;
    color: #7a726d;
  }
  .side :global(.af-check) {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin-top: 16px;
    cursor: pointer;
    font-size: 14px;
    color: #1c1a19;
  }
  .side :global(.af-check input) {
    width: 18px;
    height: 18px;
    margin-top: 1px;
    border-radius: 5px;
    color: #bc0d0d;
  }
  .side :global(.af-check small) {
    display: block;
    font-size: 12px;
    color: #8a827c;
  }
  .side :global(.af-or) {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 22px 0 0;
    font-size: 12.5px;
    color: #9a928c;
  }
  .side :global(.af-or::before),
  .side :global(.af-or::after) {
    content: "";
    flex: 1;
    height: 1px;
    background: #ece9e4;
  }
</style>
