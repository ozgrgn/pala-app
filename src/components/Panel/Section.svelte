<script>
  // One titled block of a panel form; number shows the fill-in order
  export let title = "";
  export let hint = "";
  export let step = "";
</script>

<section class="sec">
  <div class="sec-head">
    {#if step}<span class="step">{step}</span>{/if}
    <div class="grow">
      <h2>{title}</h2>
      {#if hint}<p>{hint}</p>{/if}
    </div>
    <slot name="actions" />
  </div>
  <slot />
</section>

<style>
  .sec {
    padding: 22px 0;
    border-bottom: 1px solid #f3f0ec;
  }
  .sec:last-child {
    border-bottom: 0;
  }
  .sec-head {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 16px;
  }
  .grow {
    flex: 1;
  }
  .step {
    flex: none;
    width: 26px;
    height: 26px;
    border-radius: 999px;
    background: #1c1a19;
    color: #fff;
    font-size: 12px;
    font-weight: 800;
    display: grid;
    place-items: center;
    margin-top: 1px;
  }
  h2 {
    font-size: 15px;
    font-weight: 800;
    color: #1c1a19;
  }
  p {
    font-size: 12.5px;
    color: #7a726d;
    margin-top: 2px;
  }
</style>
