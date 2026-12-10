<script lang="ts">
  import { resolveParty } from './lib/partidos.js';
  import { onMount } from 'svelte';
  import * as L from 'leaflet';
  import 'leaflet/dist/leaflet.css';
  import { chave } from './lib/mapa.js';
  import { nomeTerritorio } from './lib/nomes-territorio.js';
  import locais from './locais.json';
  import geo from './data/seccions-poio-2023.json';
  export let sections:any[] = [];
  export let date:string;
  export let territory:string;
  export let allData:any[] = [];
  export let type:string = 'L';
  let container:HTMLDivElement;
  let map:L.Map;
  let layer:L.GeoJSON | undefined;
  let ready = false;
  let mode = 'first';
  const modes=[{id:'first',label:'1ª candidatura'},{id:'second',label:'2ª candidatura'},{id:'third',label:'3ª candidatura'},{id:'change',label:'Cambio de gañador'},{id:'none',label:'Sen comparación'}];
  const fmt = (n:number) => new Intl.NumberFormat('gl-ES').format(n);
  const pct = (n:number|null, total:number|null) => n != null && total != null && total > 0
    ? new Intl.NumberFormat('gl-ES',{maximumFractionDigits:1}).format(100*n/total) + ' %'
    : 'Sen dato';
  const code = (r:any) => `seccion:${r.distrito}:${r.seccion}:`;
  const sectionName=(r:any)=>nomeTerritorio(r,locais,allData);
  const compatibleGeometryYears=new Set(['2021','2022','2023','2024','2025']);
  function resultFor(feature:any, grouped:Map<string,any[]>) {
    const matches=grouped.get(chave(feature?.properties?.CDIS,feature?.properties?.CSEC)) || [];
    return matches.length===1 ? matches[0] : undefined;
  }
  function rankedFor(r:any, place=0) {
    const candidates=(r?.candidaturas || []).filter((c:any)=>Number.isFinite(Number(c.votos)));
    const ranked=[...candidates].sort((a:any,b:any)=>Number(b.votos)-Number(a.votos));
    if (!ranked.length || !ranked[place]) return { candidates:[], max:0, tied:false, party:null };
    const max=Number(ranked[place].votos), winners=ranked.filter((c:any)=>Number(c.votos)===max);
    return { candidates:winners, max, tied:winners.length>1, party:winners.length===1 ? resolveParty(winners[0]) : null };
  }
  function previousFor(r:any) {
    const previousDate=allData.filter(x=>x.tipo_eleccion===type && x.data<date).map(x=>x.data).sort().at(-1);
    return allData.find(x=>x.tipo_eleccion===type && x.data===previousDate && x.nivel==='seccion' && chave(x.distrito,x.seccion)===chave(r?.distrito,r?.seccion));
  }
  function mapValue(r:any) {
    if (mode==='none') return {name:'Sen comparación',color:'#c3c8c5',tied:false};
    const winner=rankedFor(r,mode==='second'?1:mode==='third'?2:0);
    if (mode==='change') {
      const prev=previousFor(r);
      if (!prev) return {name:'Sen dato comparable',color:'#c3c8c5',tied:false};
      // Codes that match across years do not prove that section boundaries match.
      return {name:'Límites non verificados',color:'#c3c8c5',tied:false};
    }
    if (!winner.candidates.length) return {name:'Sen dato',color:'#c3c8c5',tied:false};
    return {name:winner.tied?'Empate':winner.party.nome,color:winner.tied?'#68736f':winner.party.cor,tied:winner.tied};
  }
  $: hasGeometryCoverage=compatibleGeometryYears.has(date.slice(0,4));
  $: mapSections = hasGeometryCoverage ? sections : [];
  $: legend = (() => {
    const counts=new Map<string,{name:string,color:string,count:number}>();
    for (const r of mapSections) {
      const value=mapValue(r), name=value.name, color=value.color;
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
        const r=resultFor(feature,grouped), value=mapValue(r);
        const selected=!!r && territory===code(r);
        return {
          color:selected?'#142d2d':'#fff',
          weight:selected?3:1.4,
          fillColor:value.color,
          fillOpacity:r ? (selected?0.86:0.72) : 0.32
        };
      },
      onEachFeature: (feature, polygon) => {
        const p=feature.properties, r=resultFor(feature,grouped);
        const value=mapValue(r);
        const wrap=document.createElement('div');
        const title=document.createElement('strong'); title.textContent=`Distrito ${p.CDIS} · sección ${p.CSEC}`; wrap.append(title);
        const info=document.createElement('p');
        const winner=rankedFor(r,mode==='second'?1:mode==='third'?2:0);
        if (r && winner.candidates.length) {
          const share=pct(winner.max,r.votos_validos);
          const name=winner.candidates.map((c:any)=>resolveParty(c).nome).join(' / ');
          info.textContent=`${mode==='first'?'1ª candidatura':mode==='second'?'2ª candidatura':mode==='third'?'3ª candidatura':'Resultado'}: ${name}${winner.tied?' (empate)':''} · ${fmt(winner.max)} votos · ${share} dos válidos`;
          wrap.append(info);
          const button=document.createElement('button'); button.type='button'; button.textContent='Ver resultados';
          button.addEventListener('click',()=> { territory=code(r); document.getElementById('resultados')?.scrollIntoView({behavior:'smooth'}); });
          wrap.append(button);
        } else {
          info.textContent=!hasGeometryCoverage ? 'Xeometría de referencia de 2023; correspondencia sen verificar.' : r ? value.name : 'Sen resultados dispoñibles';
          wrap.append(info);
        }
      polygon.on('click',()=>{ if(r) territory=code(r); });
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
  $: if (ready && sections && territory && date && mode) update();
</script>
<div class="map-intro"><h3>Mapa electoral por sección</h3>{#if hasGeometryCoverage}<p>Selecciona un modo, unha sección ou toca directamente unha área do mapa. Límites de 2023, comprobados como espacialmente equivalentes para as convocatorias de 2021 a 2025.</p>{:else}<p>Cartografía de referencia de 2023. Non asociamos resultados doutras convocatorias porque os límites das seccións poden ter cambiado; consulta a táboa inferior.</p>{/if}</div>
<div class="map-controls"><label><span>SECCIÓN</span><select bind:value={territory}><option value="">Escolle unha sección</option>{#each sections as r}<option value={code(r)}>Sección {r.distrito}-{r.seccion} · {sectionName(r)}</option>{/each}</select></label><div class="map-modes" role="group" aria-label="Modo de visualización">{#each modes as item}<button class:active={mode===item.id} aria-pressed={mode===item.id} on:click={()=>mode=item.id}>{item.label}</button>{/each}</div></div>
 {#if territory && sections.some(r=>code(r)===territory)}{@const selected=sections.find(r=>code(r)===territory)}<div class="map-result"><strong>{sectionName(selected)} · distrito {selected.distrito}, sección {selected.seccion}</strong><ul>{#each [...selected.candidaturas].sort((a,b)=>b.votos-a.votos) as c}<li><span>{resolveParty(c).nome}</span><b>{fmt(c.votos)} · {pct(c.votos,selected.votos_validos)}</b></li>{/each}</ul></div>{/if}
{#if hasGeometryCoverage && legend.length}
  <ul class="map-legend" aria-label="Lenda do modo de visualización seleccionado">
    {#each legend as item}<li><span class="map-swatch" style={`background:${item.color}`} aria-hidden="true"></span><span>{item.name}</span><strong>{item.count}</strong></li>{/each}
  </ul>
{/if}
<div class="section-map" bind:this={container} aria-label="Mapa das seccións censais de Poio"></div>
<p class="map-credit">Seccionado cedido por el Instituto Nacional de Estadística · Límites de 2023, simplificados para a visualización. Datos adaptados de <a href="https://github.com/nachotronic/abstencio-catalunya">Mapa electoral</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, a partir de <a href="https://github.com/pablogguz/ineAtlas.data">ineAtlas.data</a>. A táboa permite consultar os resultados sen usar o mapa.</p>
