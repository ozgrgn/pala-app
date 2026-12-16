<script>
  import { panelDrawer } from "$services/store";
  import { useLocation } from "svelte-navigator";
  import SideMenuButton from "./SideMenuButton.svelte";

  // Below this width the menu floats over the page instead of pushing it
  const NARROW = 768;
  const location = useLocation();

  let innerWidth;
  let oldInnerWidth;
  $: {
    if (oldInnerWidth != innerWidth) {
      if (innerWidth < NARROW && $panelDrawer) panelDrawer.set(false);
      if (innerWidth >= NARROW && !$panelDrawer) panelDrawer.set(true);
    }
    oldInnerWidth = innerWidth;
  }
  // On phones, opening a page closes the menu
  let lastPath;
  $: if ($location.pathname !== lastPath) {
    if (lastPath !== undefined && innerWidth < NARROW) panelDrawer.set(false);
    lastPath = $location.pathname;
  }
  $: overlay = $panelDrawer && innerWidth < NARROW;
</script>

<svelte:window bind:innerWidth />
{#if overlay}
  <div class="backdrop non-printable" on:click={() => panelDrawer.set(false)} />
{/if}
<div
  class="fixed transition-all z-[99999] non-printable
  {!$panelDrawer ? 'w-0 hidden' : ''}
  {$panelDrawer ? 'w-[18rem]' : ''}
  bg-white h-screen flex flex-row z-[100]"
>
  <div class="w-[18rem] side">
    <a href="/panel/dashboard" class="brand">
      <img src="/assets/img/logos/logo-light.png" alt="Pala Export" />
      <span>Yönetim paneli</span>
    </a>

    <div class="grid grid-cols-3 w-full mb-4 px-1 gap-2" />

    <div class="overflow-y-auto h-[calc(100%-9.75rem)] px-4">
      <div class="group">
        <h2 class="section">KULLANICILAR</h2>

        <SideMenuButton
          icon={"bi bi-person"}
          title={"Kullanıcılar"}
          href={"/panel/users"}
        />

        <SideMenuButton
          icon={"bi bi-shop-window"}
          title={"Firmalar"}
          href={"/panel/customers"}
        />
      </div>
      <div class="group">
        <h2 class="section">TANIMLAMALAR</h2>

        <SideMenuButton
          icon={"bi bi-tag"}
          title={"Kategoriler"}
          href={"/panel/cats"}
        />
        <SideMenuButton
          icon={"bi bi-bag-heart"}
          title={"Fiyat grupları"}
          href={"/panel/memberships"}
        />

        <SideMenuButton
          icon={"bi bi-award"}
          title={"Markalar"}
          href={"/panel/brands"}
        />

        <SideMenuButton
          icon={"bi bi-calculator"}
          title={"Birimler"}
          href={"/panel/units"}
        />
      </div>
      <div class="group">
        <h2 class="section">SATIŞ İŞLEMLERİ</h2>

        <SideMenuButton
          icon={"bi bi-cart4"}
          title={"Ürünler"}
          href={"/panel/products"}
        />

        <SideMenuButton
          icon={"bi bi-basket2"}
          title={"Siparişler"}
          href={"/panel/transactions"}
        />
        <SideMenuButton
        icon={"bi bi-tags"}
        title={"Toplu Fiyat Girişi"}
        href={"/panel/updateProducts"}
      />
      </div>
      <div class="group">
        <h2 class="section">SİTE VERİLERİ</h2>

        <SideMenuButton
          icon={"bi bi-images"}
          title={"Sliderlar"}
          href={"/panel/sliders"}
        />
      </div>
      <div class="group">
        <h2 class="section">Katalog</h2>

        <SideMenuButton
          icon={"bi bi-images"}
          title={"Giriş/Son Resimleri"}
          href={"/panel/catalogImages"}
        />
        <SideMenuButton
          icon={"bi bi-grid-1x2"}
          title={"Katalog Oluşturucu"}
          href={"/catalog/builder"}
        />
        <SideMenuButton
          icon={"bi bi-eye"}
          title={"Yeni Katalog Önizleme"}
          href={"/catalog/preview"}
        />
        <SideMenuButton
          icon={"bi bi-share"}
          title={"Katalog Paylaşım Linkleri"}
          href={"/panel/catalog-shares"}
        />
      </div>
    </div>
  </div>
</div>

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 99;
    background: rgba(28, 26, 25, 0.45);
  }
  .side {
    height: 100%;
    border-right: 1px solid #e4e2dd;
    box-shadow: 2px 0 12px rgba(28, 26, 25, 0.04);
  }
  .brand {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: 18px 0 14px;
    margin: 0 16px 4px;
    border-bottom: 1px solid #ece9e4;
  }
  .brand img {
    height: 56px;
    width: auto;
  }
  .brand span {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: #bc0d0d;
  }
  .group {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: 14px 0 4px;
  }
  .section {
    margin: 0 0 4px;
    padding: 0 10px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #9a958f;
  }
</style>
