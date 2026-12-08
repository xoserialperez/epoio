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
  function update() {
    if (!map || !geo) return;
    layer?.remove();
    const grouped = new Map<string,any[]>();
    for (const r of (date.startsWith('2023-') ? sections : [])) { const k=chave(r.distrito,r.seccion); grouped.set(k,[...(grouped.get(k)||[]),r]); }
    layer = L.geoJSON(geo as any, {
      style: (feature) => {
        const p=feature?.properties, matches=grouped.get(chave(p?.CDIS,p?.CSEC)) || [];
        const selected=matches.length===1 && territory===`seccion:${matches[0].distrito}:${matches[0].seccion}:`;
        return {color:selected?'#193d4a':'#397f86', weight:selected?3:1.5, fillColor:matches.length===1?'#68a9a4':'#c3c8c5', fillOpacity:selected?0.65:0.35};
      },
      onEachFeature: (feature, polygon) => {
        const p=feature.properties, matches=grouped.get(chave(p.CDIS,p.CSEC)) || [];
        const wrap=document.createElement('div');
        const title=document.createElement('strong'); title.textContent=`Distrito ${p.CDIS} · sección ${p.CSEC}`; wrap.append(title);
        const info=document.createElement('p');
        if (matches.length===1) {
          const r=matches[0], max=Math.max(...r.candidaturas.map((c:any)=>c.votos));
          info.textContent=r.candidaturas.length ? `Máis votada: ${r.candidaturas.filter((c:any)=>c.votos===max).map((c:any)=>resolveParty(c).nome).join(' / ')} · ${fmt(max)} votos` : 'Sen candidaturas dispoñibles';
          wrap.append(info);
          const button=document.createElement('button'); button.type='button'; button.textContent='Ver resultados';
          button.addEventListener('click',()=> { territory=`seccion:${r.distrito}:${r.seccion}:`; document.getElementById('resultados')?.scrollIntoView({behavior:'smooth'}); });
          wrap.append(button);
        } else { info.textContent=!date.startsWith('2023-') ? 'Só dispoñible a xeometría de 2023; correspondencia sen verificar.' : matches.length ? 'Códigos de resultado ambiguos' : 'Sen resultados dispoñibles'; wrap.append(info); }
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
<div class="map-intro"><h3>Mapa das seccións</h3>{#if date.startsWith('2023-')}<p>Preme nunha sección para consultar os seus resultados. As áreas grises non teñen resultados asociados.</p>{:else}<p>Cartografía de referencia de 2023. Para esta convocatoria non se asociaron resultados ao mapa porque os límites poden ter cambiado; consulta a táboa inferior.</p>{/if}</div>
<div class="section-map" bind:this={container} aria-label="Mapa das seccións censais de Poio"></div>
<p class="map-credit">Seccionado cedido por el Instituto Nacional de Estadística · Límites de 2023, simplificados para a visualización. Datos adaptados de <a href="https://github.com/nachotronic/abstencio-catalunya">Mapa electoral</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, a partir de <a href="https://github.com/pablogguz/ineAtlas.data">ineAtlas.data</a>. A táboa permite consultar os resultados sen usar o mapa.</p>
