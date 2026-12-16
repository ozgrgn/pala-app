<script>
  // Panel confirm dialog shown inside svelte-simple-modal
  export let message = "";
  export let title = "Emin misin?";
  export let confirmLabel = "Onayla";
  export let cancelLabel = "Vazgeç";
  export let danger = false;
  export let answer = () => {};
</script>

<div class="cf">
  <div class="ic" class:danger><i class="bi {danger ? 'bi-exclamation-triangle' : 'bi-question-circle'}" /></div>
  <h3>{title}</h3>
  <p>{message}</p>
  <div class="acts">
    <button type="button" class="ghost" on:click={() => answer(false)}>{cancelLabel}</button>
    <button type="button" class="primary" on:click={() => answer(true)}>{confirmLabel}</button>
  </div>
</div>

<style>
  .cf {
    padding: 8px 6px 2px;
    text-align: center;
  }
  .ic {
    width: 44px;
    height: 44px;
    margin: 0 auto 10px;
    border-radius: 999px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f3f0ec;
    color: #3a3533;
    font-size: 20px;
  }
  .ic.danger {
    background: #fbeaea;
    color: #bc0d0d;
  }
  h3 {
    font-size: 17px;
    font-weight: 800;
    color: #1c1a19;
  }
  p {
    margin: 6px auto 18px;
    max-width: 420px;
    font-size: 14px;
    line-height: 1.5;
    color: #5f5853;
  }
  .acts {
    display: flex;
    justify-content: center;
    gap: 10px;
  }
  button {
    min-width: 120px;
    border-radius: 10px;
    padding: 10px 18px;
    font-size: 14px;
    font-weight: 700;
  }
  .ghost {
    background: #fff;
    border: 1px solid #ddd8d1;
    color: #1c1a19;
  }
  .ghost:hover {
    border-color: #1c1a19;
  }
  .primary {
    background: #bc0d0d;
    color: #fff;
  }
  .primary:hover {
    background: #9e0a0a;
  }
</style>
