<script>
  import { link } from "svelte-navigator";
  import { admin, panelDrawer } from "$services/store";
  import { askConfirm } from "$components/Panel/confirm.js";

  const logout = () =>
    askConfirm("Panelden çıkış yapılacak.", () => admin.set(null), {
      title: "Çıkış yapılsın mı?",
      confirmLabel: "Çıkış yap",
    });
  $: initial = ($admin?.fullName || "?").trim().charAt(0).toUpperCase();
</script>

<nav class="bar non-printable">
  <button type="button" class="menu" on:click={() => panelDrawer.set(!$panelDrawer)} aria-label="Menü">
    <i class="bi bi-list" />
  </button>
  <a use:link href="/panel/dashboard" class="home">Pala Export</a>

  <div class="me">
    <span class="avatar">{initial}</span>
    <span class="name">{$admin?.fullName || ""}</span>
    <button type="button" class="out" on:click={logout} title="Çıkış yap">
      <i class="bi bi-box-arrow-right" /><span>Çıkış yap</span>
    </button>
  </div>
</nav>

<style>
  .bar {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    z-index: 10;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 12px;
    color: #fff;
  }
  @media (min-width: 768px) {
    .bar {
      padding: 16px 20px;
    }
  }
  .menu {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    font-size: 26px;
    color: #fff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .menu:hover {
    background: rgba(255, 255, 255, 0.12);
  }
  .home {
    font-weight: 800;
    font-size: 15px;
  }
  @media (min-width: 768px) {
    .home {
      display: none;
    }
  }
  .me {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 14px;
  }
  .avatar {
    width: 32px;
    height: 32px;
    border-radius: 999px;
    background: #bc0d0d;
    font-weight: 800;
    font-size: 13px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .name {
    color: rgba(255, 255, 255, 0.9);
    font-weight: 600;
  }
  .out {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 36px;
    padding: 0 10px;
    border-radius: 10px;
    color: rgba(255, 255, 255, 0.9);
    font-weight: 600;
  }
  .out:hover {
    background: rgba(255, 255, 255, 0.12);
    color: #fff;
  }
  @media (max-width: 600px) {
    .name,
    .out span {
      display: none;
    }
  }
</style>
