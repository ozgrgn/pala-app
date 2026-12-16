<script>
  import { useLocation, link } from "svelte-navigator";
  export let icon;
  export let title;
  export let href;

  const location = useLocation();
  // Highlight the page that is open (also its sub-pages, e.g. /panel/users/123).
  $: active = $location.pathname === href || $location.pathname.startsWith(href + "/");
</script>

<a {href} use:link class="item" class:active>
  <i class={icon} />
  <span>{title}</span>
</a>

<style>
  .item {
    position: relative;
    display: flex;
    align-items: center;
    gap: 10px;
    height: 34px;
    padding: 0 10px;
    border-radius: 6px;
    font-size: 14px;
    color: #3a3734;
    transition: background-color 0.15s, color 0.15s;
  }
  .item i {
    width: 18px;
    text-align: center;
    font-size: 15px;
    color: #8a8580;
    transition: color 0.15s;
  }
  .item:hover {
    background: #f4f3f0;
    color: #1c1a19;
  }
  .item:hover i {
    color: #bc0d0d;
  }
  .item.active {
    background: #fbeaea;
    color: #bc0d0d;
    font-weight: 600;
  }
  .item.active i {
    color: #bc0d0d;
  }
  .item.active::before {
    content: "";
    position: absolute;
    left: -16px;
    top: 6px;
    bottom: 6px;
    width: 4px;
    border-radius: 0 3px 3px 0;
    background: #bc0d0d;
  }
</style>
