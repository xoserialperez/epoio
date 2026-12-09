<script lang="ts">
  import { resolveParty } from './lib/partidos.js';

  export let candidatura: {siglas: string; nome: string};
  export let texto: string | undefined = undefined;
  $: partido = resolveParty(candidatura);
</script>

<span class="etiqueta" style:--cor={partido.cor}>{texto ?? partido.nome}</span>

<style>
  .etiqueta {
    display: inline-block;
    max-width: 100%;
    padding: .22em .55em;
    border-inline-start: .28em solid var(--cor);
    border-radius: .2em;
    background: #f1f3f2;
    background: color-mix(in srgb, var(--cor) 10%, white);
    color: #172d31;
    font: 700 .88rem/1.35 Arial, sans-serif;
    text-align: start;
    white-space: normal;
    overflow-wrap: anywhere;
    vertical-align: middle;
  }
</style>
