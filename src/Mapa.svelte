<script lang="ts">
  import { onMount } from 'svelte';
  import * as L from 'leaflet';
  import 'leaflet/dist/leaflet.css';
  import locais from './locais.json';
  import { nomeTerritorio } from './lib/nomes-territorio.js';
  import { cargarSeccions, chave } from './lib/mapa.js';
  export let sections:any[] = [];
  export let data:any[] = [];
  export let date:string;
  export let territory:string;
  let container:HTMLDivElement;
  let map:L.Map;
  let layer:L.GeoJSON | undefined;
  let state = 'Cargando cartografía do INE…';
  let geo:any = null;
  let ready = false;
  let currentYear = '';
  let controller:AbortController;
  const fmt = (n:number) => new Intl.NumberFormat('gl-ES').format(n);
  function update() {
    if (!map || !geo) return;
    layer?.remove();
    const grouped = new Map<string,any[]>();
    for (const r of sections) { const k=chave(r.distrito,r.seccion); grouped.set(k,[...(grouped.get(k)||[]),r]); }
    layer = L.geoJSON(geo, {
      style: (feature) => {
        const p=feature?.properties, matches=grouped.get(chave(p?.CDIS,p?.CSEC)) || [];
        const selected=matches.length===1 && territory===`seccion:${matches[0].distrito}:${matches[0].seccion}:`;
        return {color:selected?'#193d4a':'#397f86', weight:selected?3:1.5, fillColor:matches.length===1?'#68a9a4':'#c3c8c5', fillOpacity:selected?0.65:0.35};
      },
      onEachFeature: (feature, polygon) => {
        const p=feature.properties, matches=grouped.get(chave(p.CDIS,p.CSEC)) || [];
        const wrap=document.createElement('div');
        const title=document.createElement('strong'); title.textContent=matches.length===1 ? nomeTerritorio(matches[0], locais, data) : `Distrito ${p.CDIS} · sección ${p.CSEC}`; wrap.append(title);
        const info=document.createElement('p');
        if (matches.length===1) {
          const r=matches[0], max=Math.max(...r.candidaturas.map((c:any)=>c.votos));
          info.textContent=r.candidaturas.length ? `Máis votada: ${r.candidaturas.filter((c:any)=>c.votos===max).map((c:any)=>c.siglas).join(' / ')} · ${fmt(max)} votos` : 'Sen candidaturas dispoñibles';
          wrap.append(info);
          const button=document.createElement('button'); button.type='button'; button.textContent='Ver resultados';
          button.addEventListener('click',()=> { territory=`seccion:${r.distrito}:${r.seccion}:`; document.getElementById('resultados')?.scrollIntoView({behavior:'smooth'}); });
          wrap.append(button);
        } else { info.textContent=matches.length ? 'Códigos de resultado ambiguos' : 'Sen resultados dispoñibles'; wrap.append(info); }
        polygon.bindPopup(wrap);
      }
    }).addTo(map);
  }
  async function load(year:string) {
    controller?.abort(); controller=new AbortController(); const request=controller;
    geo=null; layer?.remove(); state='Cargando cartografía do INE…';
    try {
      const result=await cargarSeccions(year,request.signal);
      if(request.signal.aborted) return;
      geo=result; update(); if(layer && layer.getBounds().isValid()) map.fitBounds(layer.getBounds(),{padding:[15,15]});
      state='';
    } catch (e) { if (!request.signal.aborted) state=`Non foi posible cargar o mapa de seccións. ${e instanceof Error ? e.message : ''} Comproba a conexión co INE.`; }
  }
  onMount(()=>{
    map=L.map(container).setView([42.434,-8.705],12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
    ready=true;
    return ()=>{ controller?.abort(); map.remove(); };
  });
  $: if (ready && date.slice(0,4)!==currentYear) { currentYear=date.slice(0,4); load(currentYear); }
  $: if (ready && geo && sections && territory) update();
</script>
<div class="map-intro"><h3>Mapa das seccións</h3><p>Preme nunha sección para consultar os seus resultados. As áreas grises non teñen resultados asociados.</p></div>
<div class="section-map" bind:this={container} aria-label="Mapa das seccións censais de Poio"></div>
{#if state}<p class="notice" role="status">{state}</p>{/if}
<p class="map-credit">Seccionado cedido por el Instituto Nacional de Estadística · Límites do 1 de xaneiro de {date.slice(0,4)}; poden diferir dos vixentes na data electoral. A táboa seguinte permite consultar os resultados sen usar o mapa.</p>
