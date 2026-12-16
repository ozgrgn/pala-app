<script>
  // Label + optional hint around one input
  export let label = "";
  export let hint = "";
  export let required = false;
  export let span = "span-4";
</script>

<label class="fld {span}">
  <span class="lbl">{label}{#if required}<em>*</em>{/if}</span>
  <slot />
  {#if hint}<span class="hint">{hint}</span>{/if}
</label>

<style>
  .fld {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
  }
  .lbl {
    font-size: 12.5px;
    font-weight: 700;
    color: #4a4441;
  }
  em {
    color: #bc0d0d;
    font-style: normal;
    margin-left: 2px;
  }
  .hint {
    font-size: 11.5px;
    color: #9a928c;
  }
</style>
