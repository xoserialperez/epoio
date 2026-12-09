<script lang="ts">
  import EtiquetaPartido from "./EtiquetaPartido.svelte";
  import locais from './locais.json';
  import Mapa from './Mapa.svelte';
  import { nomeTerritorio } from './lib/nomes-territorio.js';
  type Candidate = {siglas:string; nome:string; votos:number};
  type Result = {tipo_eleccion:string; data:string; nivel:string; distrito:string; seccion:string; mesa:string; censo:number|null; votantes:number|null; votos_validos:number|null; candidaturas:Candidate[]};
  export let data:Result[];
  export let type:string;
  export let date:string;
  export let territory:string;
  const norm = (value:string) => /^\d+$/.test(value) ? String(Number(value)) : value;
  const id = (r:Result) => `seccion:${r.distrito}:${r.seccion}:`;
  const pct = (a:number|null,b:number|null) => a != null && b != null && b>0 ? new Intl.NumberFormat('gl-ES',{minimumFractionDigits:2,maximumFractionDigits:2}).format(a*100/b)+' %' : 'Sen dato';
  const fmt = (n:number|null) => n == null ? 'Sen dato' : new Intl.NumberFormat('gl-ES').format(n);
  $: sections = data.filter(r=>r.tipo_eleccion===type && r.data===date && r.nivel==='seccion').sort((a,b)=>a.distrito.localeCompare(b.distrito)||a.seccion.localeCompare(b.seccion));
  $: selected = sections.find(r=>id(r)===territory);
  // Check that zero-padding normalization does not merge multiple original sections.
  $: selectedMatches = selected ? sections.filter(r=>norm(r.distrito)===norm(selected.distrito) && norm(r.seccion)===norm(selected.seccion)) : [];
  $: sectionLocations = type==='L' && date==='2023-05-28' && selected && selectedMatches.length===1 ? locais.filter(l=>norm(l.distrito)===norm(selected.distrito) && norm(l.seccion)===norm(selected.seccion)) : [];
  function selectSection(r:Result) { territory=id(r); document.getElementById('resultados')?.scrollIntoView({behavior:'smooth'}); }
</script>
<section id="seccions" class="sections-overview">
  <p class="eyebrow">DETALLE TERRITORIAL / POIO</p><h2>Resultados por sección</h2>
  <p class="hint">Escolle unha sección para ver o detalle das candidaturas. Os nomes de localidades son identificativos; nas outras convocatorias úsase como referencia a correspondencia das seccións de 2023, cuxos límites poden ter cambiado.</p>
  <Mapa {sections} {date} bind:territory />
  {#if sections.length}
  <div class="table-wrap"><table class="sections-table"><thead><tr><th scope="col">Sección</th><th scope="col">Censo</th><th scope="col">Votantes</th><th scope="col">Participación</th><th scope="col">Candidatura máis votada</th><th scope="col">Detalle</th></tr></thead><tbody>
  {#each sections as section}
    {@const maximum = Math.max(...section.candidaturas.map(c=>c.votos))}
    {@const winners = section.candidaturas.filter(c=>c.votos===maximum)}
    <tr><th scope="row">{nomeTerritorio(section, locais, data)}</th><td>{fmt(section.censo)}</td><td>{fmt(section.votantes)}</td><td>{pct(section.votantes,section.censo)}</td><td>{#each winners as c, i}{#if i > 0} / {/if}<EtiquetaPartido candidatura={c} />{/each} · {fmt(maximum)} votos</td><td><button class="section-button" on:click={()=>selectSection(section)} aria-label={`Ver resultados da sección ${section.distrito}-${section.seccion}`}>Ver resultados</button></td></tr>
  {/each}</tbody></table></div>
  {:else}<p>Non hai resultados por sección na convocatoria seleccionada.</p>{/if}
  {#if selected && type==='L' && date==='2023-05-28'}
    <div class="polling"><h3>Mesas e locais · sección {selected.distrito}-{selected.seccion}</h3>
      {#if selectedMatches.length!==1}<p>Non se poden asociar os locais: os códigos de sección son ambiguos.</p>
      {:else if sectionLocations.length}
        <p>Relación publicada para as eleccións municipais do 28 de maio de 2023. Os locais poden ter cambiado; esta relación identifica mesas e locais, non resultados por mesa.</p>
        <ul>{#each sectionLocations as local}<li><strong>Mesa {local.mesa} · {local.local_electoral}</strong><span>{local.enderezo}, {local.localidade} {local.codigo_postal}</span></li>{/each}</ul>
        <p><a href={sectionLocations[0].fonte}>Fonte da relación de locais</a></p>
      {:else}<p>Non hai locais identificados para esta sección na relación dispoñible.</p>{/if}
    </div>
  {:else if selected}<p class="notice">Os nomes de localidades usan como referencia os códigos de sección de 2023; non confirman os límites nin os locais desta convocatoria.</p>{/if}
</section>
