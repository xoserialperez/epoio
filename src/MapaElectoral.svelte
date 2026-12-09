<script lang="ts">
  import Mapa from './Mapa.svelte';
  import { nomeTerritorio } from './lib/nomes-territorio.js';
  import locais from './locais.json';

  export let data:any[]=[];
  export let initialType='G';
  export let initialDate='2026-11-29';
  export let initialTerritory='municipio';
  const types:Record<string,string>={L:'Municipais',G:'Xerais ao Congreso',A:'Autonómicas',E:'Europeas'};
  let type=initialType;
  let date=initialDate;
  let territory=initialTerritory;
  const id=(r:any)=>`seccion:${r.distrito}:${r.seccion}:`;
  const label=(r:any)=>nomeTerritorio(r,locais,data);
  const readableDate=(d:string)=>new Date(d+'T12:00:00').toLocaleDateString('gl-ES',{day:'numeric',month:'long',year:'numeric'});
  $: electionTypes=Object.entries(types).filter(([key])=>data.some(r=>r.tipo_eleccion===key));
  $: dates=[...new Set(data.filter(r=>r.tipo_eleccion===type).map(r=>r.data))].sort().reverse();
  $: if(!dates.includes(date) && dates.length) date=dates[0];
  $: sections=data.filter(r=>r.tipo_eleccion===type && r.data===date && r.nivel==='seccion').sort((a,b)=>a.distrito.localeCompare(b.distrito)||a.seccion.localeCompare(b.seccion));
  $: sectionOptions=sections.map(r=>({value:id(r),label:label(r)}));
  $: if(territory!=='municipio' && !sectionOptions.some(x=>x.value===territory)) territory='municipio';
  $: if(type && date) syncUrl(type,date,territory);
  function syncUrl(nextType:string,nextDate:string,nextTerritory:string){
    const params=new URLSearchParams(location.search);
    params.set('vista','mapa');params.set('tipo',nextType);params.set('data',nextDate);params.set('territorio',nextTerritory);
    window.history.replaceState(null,'',`${location.pathname}?${params}${location.hash}`);
  }
</script>

<main id="contido" class="map-page" tabindex="-1">
  <p class="eyebrow">ARQUIVO ELECTORAL / POIO</p>
  <h1>Mapa electoral</h1>
  <p class="subtitle">Explora os resultados por sección no rueiro e consulta os votos de cada candidatura.</p>
  <div class="map-page-controls">
    <label><span>TIPO DE ELECCIÓN</span><select bind:value={type}>{#each electionTypes as [key,name]}<option value={key}>{name}</option>{/each}</select></label>
    <label><span>CONVOCATORIA</span><select bind:value={date}>{#each dates as d}<option value={d}>{readableDate(d)}</option>{/each}</select></label>
  </div>
  {#if sections.length}
    <Mapa {sections} {date} {type} allData={data} bind:territory />
  {:else}
    <section class="map-unavailable" role="status">
      <h2>Non hai resultados por sección nesta convocatoria</h2>
      <p>Escolle outra convocatoria para explorar o mapa.</p>
    </section>
  {/if}
  <p class="map-source-note">Xeometría de referencia: seccionado do INE de 2023. A comparación con cartografía anual do INE indica equivalencia espacial nas seccións de 2021–2025; para 2026 a correspondencia aínda non está comprobada. Os resultados de anos anteriores poden consultarse na táboa, pero non se debuxan sobre límites distintos ou sen verificar.</p>
</main>
