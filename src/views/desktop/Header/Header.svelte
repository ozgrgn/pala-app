<script>
  import { Translate } from "$services/language";
  import RestService from "$services/rest";
  import { user, cats, membership, salesItems } from "$services/store";
  import { link, useLocation } from "svelte-navigator";
  import { onDestroy } from "svelte";
  import LangSwitch from "$components/LangSwitch.svelte";
  import { askConfirm } from "$components/Panel/confirm.js";

  const location = useLocation();
  let me = null;

  // Each page starts at the top
  $: if ($location) window.scrollTo(0, 0);

  const loadMe = async () => {
    const res = await RestService.getMe();
    if (res?.status) {
      me = res._doc;
      membership.set(me?.membership);
    }
  };
  const unsub = user.subscribe((u) => u && loadMe());
  onDestroy(unsub);

  if (!$cats) RestService.getCats(undefined, undefined, true).then((r) => cats.set(r?.cats || []));

  const logout = () =>
    askConfirm($Translate("header.logoutConfirm"), () => user.set(null), {
      title: $Translate("header.logout"),
      confirmLabel: $Translate("header.logout"),
      cancelLabel: $Translate("common.cancel"),
    });

  $: path = $location.pathname;
  $: count = ($salesItems || []).length;
  const links = [
    { href: "/store/category/all", match: ["/store/category", "/store/product"], key: "header.products", icon: "bi-grid" },
    { href: "/store/history", match: ["/store/history"], key: "header.orders", icon: "bi-receipt" },
    { href: "/store/member-info", match: ["/store/member-info"], key: "header.account", icon: "bi-person" },
  ];
</script>

<header class="hd">
  <div class="in">
    <a use:link href="/store/home" class="logo"><img src="/assets/img/logos/logo-light.png" alt="Pala Export" /></a>

    <nav>
      {#each links as l}
        <a use:link href={l.href} class:on={l.match.some((m) => path.startsWith(m))}>
          <i class="bi {l.icon}" /><span>{$Translate(l.key)}</span>
        </a>
      {/each}
    </nav>

    <div class="right">
      <LangSwitch />
      <a use:link href="/store/category/all" class="cart" title={$Translate("cart.title")}>
        <i class="bi bi-bag" />
        {#if count}<span>{count}</span>{/if}
      </a>
      {#if $user}
        <button type="button" class="out" on:click={logout} title={$Translate("header.logout")}>
          {#if me?.fullName}<span class="who">{me.fullName}</span>{/if}
          <i class="bi bi-box-arrow-right" />
        </button>
      {/if}
    </div>
  </div>
</header>

<style>
  .hd {
    position: sticky;
    top: 0;
    z-index: 40;
    background: rgba(255, 255, 255, 0.94);
    backdrop-filter: blur(8px);
    border-bottom: 1px solid #ece9e4;
  }
  .in {
    max-width: 1320px;
    margin: 0 auto;
    padding: 0 12px;
    height: 68px;
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .logo img {
    height: 38px;
    width: auto;
  }
  nav {
    flex: 1;
    display: flex;
    justify-content: center;
    gap: 4px;
  }
  nav a {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 14px;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 600;
    color: #3a3533;
  }
  nav a:hover {
    background: #f6f4f1;
    color: #1c1a19;
  }
  nav a.on {
    color: #bc0d0d;
    background: #fbeaea;
  }
  .right {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .cart {
    position: relative;
    width: 40px;
    height: 40px;
    border-radius: 12px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    color: #1c1a19;
    border: 1px solid #ece9e4;
  }
  .cart:hover {
    border-color: #1c1a19;
  }
  .cart span {
    position: absolute;
    top: -6px;
    right: -6px;
    min-width: 20px;
    height: 20px;
    padding: 0 5px;
    border-radius: 999px;
    background: #bc0d0d;
    color: #fff;
    font-size: 11px;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .out {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 40px;
    padding: 0 12px;
    border-radius: 12px;
    font-size: 13px;
    font-weight: 600;
    color: #3a3533;
  }
  .out:hover {
    background: #f6f4f1;
  }
  .out i {
    font-size: 16px;
  }
  .who {
    max-width: 160px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  @media (max-width: 900px) {
    .who {
      display: none;
    }
  }
  @media (max-width: 700px) {
    .in {
      height: auto;
      flex-wrap: wrap;
      padding: 10px 12px 6px;
      gap: 8px;
    }
    .logo img {
      height: 30px;
    }
    .right {
      margin-left: auto;
    }
    nav {
      order: 3;
      flex-basis: 100%;
      justify-content: space-between;
    }
    nav a {
      flex: 1;
      flex-direction: column;
      gap: 2px;
      font-size: 11.5px;
      padding: 6px 4px;
    }
    nav a i {
      font-size: 17px;
    }
  }
</style>
