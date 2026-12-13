<script>
  import { lang } from "$services/store";
  import { SUPPORTED_LANGS, Translate } from "$services/language";
</script>

<!-- Compact DE | TR toggle; the choice is persisted by the lang store. -->
<div class="flex items-center text-xs font-semibold" aria-label={$Translate("lang.switch")}>
  {#each SUPPORTED_LANGS as code, i}
    {#if i > 0}<span class="px-1 text-gray-400">|</span>{/if}
    <button
      type="button"
      class="uppercase {$lang === code ? 'text-black underline' : 'text-gray-500 hover:text-black'}"
      aria-pressed={$lang === code}
      on:click={() => lang.set(code)}>{code}</button
    >
  {/each}
</div>
