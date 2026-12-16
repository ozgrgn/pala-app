<script>
  // Labelled on/off switch with a one-line explanation
  export let checked = false;
  export let label = "";
  export let hint = "";
</script>

<label class="tg">
  <input type="checkbox" bind:checked />
  <span class="track"><span class="knob" /></span>
  <span class="txt">
    <b>{label}</b>
    {#if hint}<small>{hint}</small>{/if}
  </span>
</label>

<style>
  .tg {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    user-select: none;
  }
  input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }
  .track {
    flex: none;
    width: 40px;
    height: 22px;
    border-radius: 999px;
    background: #d9d3cc;
    position: relative;
    transition: background 0.15s;
  }
  .knob {
    position: absolute;
    top: 3px;
    left: 3px;
    width: 16px;
    height: 16px;
    border-radius: 999px;
    background: #fff;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
    transition: transform 0.15s;
  }
  input:checked + .track {
    background: #1e7a45;
  }
  input:checked + .track .knob {
    transform: translateX(18px);
  }
  input:focus-visible + .track {
    box-shadow: 0 0 0 3px rgba(188, 13, 13, 0.2);
  }
  .txt {
    display: flex;
    flex-direction: column;
    line-height: 1.25;
    min-width: 170px;
    max-width: 260px;
  }
  b {
    font-size: 13px;
    color: #1c1a19;
  }
  small {
    font-size: 11.5px;
    color: #7a726d;
  }
</style>
