<script lang="ts">
  import { resolveParty } from './lib/partidos.js';
  import { onMount } from 'svelte';
  import * as L from 'leaflet';
  import 'leaflet/dist/leaflet.css';
  import { chave } from './lib/mapa.js';
  import geo from './data/seccions-poio-2023.json';
  export let sections:any[] = [];
  export let date:string;
  export let territory:string;
  let container:HTMLDivElement;
  let map:L.Map;
  let layer:L.GeoJSON | undefined;
  let ready = false;
  const fmt = (n:number) => new Intl.NumberFormat('gl-ES').format(n);
  const pct = (n:number|null, total:number|null) => n != null && total != null && total > 0
    ? new Intl.NumberFormat('gl-ES',{maximumFractionDigits:1}).format(100*n/total) + ' %'
    : 'Sen dato';
  const code = (r:any) => `seccion:${r.distrito}:${r.seccion}:`;
  function resultFor(feature:any, grouped:Map<string,any[]>) {
    const matches=grouped.get(chave(feature?.properties?.CDIS,feature?.properties?.CSEC)) || [];
    return matches.length===1 ? matches[0] : undefined;
  }
  function winnerFor(r:any) {
    const candidates=(r?.candidaturas || []).filter((c:any)=>Number.isFinite(Number(c.votos)));
    if (!candidates.length) return { candidates:[], max:0, tied:false, party:null };
    const max=Math.max(...candidates.map((c:any)=>Number(c.votos)));
    const winners=candidates.filter((c:any)=>Number(c.votos)===max);
    return { candidates:winners, max, tied:winners.length>1, party:winners.length===1 ? resolveParty(winners[0]) : null };
  }
  $: mapSections = date.startsWith('2023-') ? sections : [];
  $: legend = (() => {
    const counts=new Map<string,{name:string,color:string,count:number}>();
    for (const r of mapSections) {
      const winner=winnerFor(r);
      if (!winner.candidates.length) continue;
      const name=winner.tied ? 'Empate' : winner.party.nome;
      const color=winner.tied ? '#68736f' : winner.party.cor;
      const item=counts.get(name) || {name,color,count:0};
      item.count++;
      counts.set(name,item);
    }
    return [...counts.values()].sort((a,b)=>b.count-a.count || a.name.localeCompare(b.name,'gl'));
  })();
  function update() {
    if (!map || !geo) return;
    layer?.remove();
    const rows=mapSections;
    const grouped = new Map<string,any[]>();
    for (const r of rows) { const k=chave(r.distrito,r.seccion); grouped.set(k,[...(grouped.get(k)||[]),r]); }
    layer = L.geoJSON(geo as any, {
      style: (feature) => {
        const r=resultFor(feature,grouped), winner=winnerFor(r);
        const selected=!!r && territory===code(r);
        return {
          color:selected?'#142d2d':'#fff',
          weight:selected?3:1.4,
          fillColor:winner.tied?'#68736f':winner.party?.cor || '#c3c8c5',
          fillOpacity:r ? (selected?0.86:0.72) : 0.32
        };
      },
      onEachFeature: (feature, polygon) => {
        const p=feature.properties, r=resultFor(feature,grouped);
        const wrap=document.createElement('div');
        const title=document.createElement('strong'); title.textContent=`Distrito ${p.CDIS} · sección ${p.CSEC}`; wrap.append(title);
        const info=document.createElement('p');
        const winner=winnerFor(r);
        if (r && winner.candidates.length) {
          const share=pct(winner.max,r.votos_validos);
          const name=winner.candidates.map((c:any)=>resolveParty(c).nome).join(' / ');
          info.textContent=`Máis votada: ${name}${winner.tied?' (empate)':''} · ${fmt(winner.max)} votos · ${share} dos válidos`;
          wrap.append(info);
          const button=document.createElement('button'); button.type='button'; button.textContent='Ver resultados';
          button.addEventListener('click',()=> { territory=code(r); document.getElementById('resultados')?.scrollIntoView({behavior:'smooth'}); });
          wrap.append(button);
        } else {
          info.textContent=!date.startsWith('2023-') ? 'Só dispoñible a xeometría de 2023; correspondencia sen verificar.' : r ? 'Sen candidaturas dispoñibles' : 'Sen resultados dispoñibles';
          wrap.append(info);
        }
        polygon.bindPopup(wrap);
      }
    }).addTo(map);
  }
  onMount(()=>{
    map=L.map(container).setView([42.434,-8.705],12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
    ready=true;
    update();
    if(layer && layer.getBounds().isValid()) map.fitBounds(layer.getBounds(),{padding:[15,15]});
    return ()=>{ map.remove(); };
  });
  $: if (ready && sections && territory && date) update();
</script>
<div class="map-intro"><h3>Mapa electoral por sección</h3>{#if date.startsWith('2023-')}<p>Cada sección tómase coa cor da candidatura máis votada. Preme nunha área para consultar os votos e a súa porcentaxe.</p>{:else}<p>Cartografía de referencia de 2023. Non asociamos resultados doutras convocatorias porque os límites das seccións poden ter cambiado; consulta a táboa inferior.</p>{/if}</div>
{#if date.startsWith('2023-') && legend.length}
  <ul class="map-legend" aria-label="Seccións gañadas por candidatura">
    {#each legend as item}<li><span class="map-swatch" style={`background:${item.color}`} aria-hidden="true"></span><span>{item.name}</span><strong>{item.count}</strong></li>{/each}
  </ul>
{/if}
<div class="section-map" bind:this={container} aria-label="Mapa das seccións censais de Poio"></div>
<p class="map-credit">Seccionado cedido por el Instituto Nacional de Estadística · Límites de 2023, simplificados para a visualización. Datos adaptados de <a href="https://github.com/nachotronic/abstencio-catalunya">Mapa electoral</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, a partir de <a href="https://github.com/pablogguz/ineAtlas.data">ineAtlas.data</a>. A táboa permite consultar os resultados sen usar o mapa.</p>
