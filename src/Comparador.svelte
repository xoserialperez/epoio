<script lang="ts">
  import { resolveParty, corPartido } from './lib/partidos.js';
  import { compareCandidates, percentage, delta } from './lib/comparador.js';
  import locais from './locais.json';
  import { nomeTerritorio } from './lib/nomes-territorio.js';
  import { ambitoConsultable, resolverAmbito } from './lib/ambito.js';
  type Candidate = {siglas:string; nome:string; votos:number};
  type Result = {tipo_eleccion:string; data:string; nivel:string; distrito:string; seccion:string; mesa:string; censo:number|null; votantes:number|null; votos_validos:number|null; candidaturas:Candidate[]};
  export let data: Result[];
  const types:Record<string,string> = {L:'Municipais',G:'Xerais ao Congreso',A:'Autonómicas',E:'Europeas'};
  const initial = new URLSearchParams(location.search);
  let mode = initial.get('comp_modo') === 'seccions' ? 'seccions' : 'convocatorias';
  let type = types[initial.get('comp_tipo') || ''] ? initial.get('comp_tipo')! : 'L';
  let dateA = initial.get('comp_data_a') || '2023-05-28';
  let dateB = initial.get('comp_data_b') || '2019-05-26';
  let territoryA = initial.get('comp_territorio_a') || 'municipio';
  let territoryB = initial.get('comp_territorio_b') || '';
  const id = (r:Result) => r.nivel === 'municipio' ? 'municipio' : `${r.nivel}:${r.distrito}:${r.seccion}:${r.mesa}`;
  const label = (r:Result) => nomeTerritorio(r, locais, data);
  const formatDate = (d:string) => new Date(d+'T12:00:00').toLocaleDateString('gl-ES',{day:'numeric',month:'long',year:'numeric'});
  const number = (n:number|null|undefined) => n == null ? '—' : new Intl.NumberFormat('gl-ES').format(n);
  const pct = (n:number|null) => n === null ? '—' : new Intl.NumberFormat('gl-ES',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n) + ' %';
  const points = (n:number|null) => n === null ? '—' : `${n > 0 ? '+' : ''}${new Intl.NumberFormat('gl-ES',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n)} pp`;
  $: dates = [...new Set(data.filter(r=>r.tipo_eleccion===type).map(r=>r.data))].sort().reverse();
  $: if (!dates.includes(dateA)) dateA=dates[0];
  $: if (!dates.includes(dateB)) dateB=dates[1] || dates[0];
  $: dayA = data.filter(r=>r.tipo_eleccion===type && r.data===dateA && ambitoConsultable(r));
  $: dayB = data.filter(r=>r.tipo_eleccion===type && r.data===(mode==='convocatorias' ? dateB : dateA) && ambitoConsultable(r));
  $: choicesA = dayA.filter(r=>mode==='seccions' ? r.nivel==='seccion' : dayB.some(b=>id(r)===id(b))).sort((a,b)=>id(a).localeCompare(id(b)));
  $: choicesB = dayB.filter(r=>r.nivel==='seccion').sort((a,b)=>id(a).localeCompare(id(b)));
  $: if (choicesA.length && !choicesA.some(r=>id(r)===territoryA)) territoryA=resolverAmbito(territoryA,choicesA);
  $: if (choicesB.length && (!choicesB.some(r=>id(r)===territoryB) || (mode==='seccions' && territoryA===territoryB && choicesB.length>1))) territoryB=id(choicesB.find(r=>id(r)!==territoryA) || choicesB[0]);
  $: left = choicesA.find(r=>id(r)===territoryA);
  $: right = mode==='convocatorias' ? dayB.find(r=>id(r)===territoryA) : choicesB.find(r=>id(r)===territoryB);
  $: rows = left && right ? compareCandidates(left.candidaturas,right.candidaturas) : [];
  $: if (left && right) saveQuery(mode,type,dateA,dateB,territoryA,territoryB);
  function saveQuery(m:string,t:string,a:string,b:string,ta:string,tb:string) {
    const p = new URLSearchParams(location.search);
    for (const [k,v] of Object.entries({comp_modo:m,comp_tipo:t,comp_data_a:a,comp_data_b:b,comp_territorio_a:ta,comp_territorio_b:tb})) p.set(k,v);
    window.history.replaceState(null,'',`${location.pathname}?${p}${location.hash}`);
  }
</script>

<section id="comparador" class="comparator">
  <p class="eyebrow">EXPLORAR / COMPARAR</p><h2>Comparador electoral</h2>
  <p class="hint">Escolle dúas convocatorias ou dúas seccións para comparar os seus resultados.</p>
  <div class="compare-controls">
    <label><span>TIPO DE COMPARACIÓN</span><select bind:value={mode}><option value="convocatorias">Dúas convocatorias</option><option value="seccions">Dúas seccións</option></select></label>
    <label><span>TIPO DE ELECCIÓN</span><select bind:value={type}>{#each Object.entries(types) as [key,value]}<option value={key}>{value}</option>{/each}</select></label>
    <label><span>{mode==='convocatorias' ? 'CONVOCATORIA A' : 'CONVOCATORIA'}</span><select bind:value={dateA}>{#each dates as d}<option value={d}>{formatDate(d)}</option>{/each}</select></label>
    {#if mode==='convocatorias'}<label><span>CONVOCATORIA B</span><select bind:value={dateB}>{#each dates as d}<option value={d}>{formatDate(d)}</option>{/each}</select></label>{/if}
    <label><span>{mode==='convocatorias' ? 'ÁMBITO COMÚN' : 'SECCIÓN A'}</span><select bind:value={territoryA}>{#each choicesA as r}<option value={id(r)}>{label(r)}</option>{/each}</select></label>
    {#if mode==='seccions'}<label><span>SECCIÓN B</span><select bind:value={territoryB}>{#each choicesB as r}<option value={id(r)}>{label(r)}</option>{/each}</select></label>{/if}
  </div>
  {#if left && right}
    {#if type==='G' && (dateA==='2026-11-29' || (mode==='convocatorias' && dateB==='2026-11-29'))}<p class="notice">Os datos de 2026 son provisionais e corresponden ao escrutinio sen voto exterior (CERA).</p>{/if}
    <p class="comparison-context"><strong>A</strong> {formatDate(left.data)} · {label(left)} <span> / </span> <strong>B</strong> {formatDate(right.data)} · {label(right)}</p>
    {#if mode==='convocatorias' && left.nivel!=='municipio'}<p class="notice">Os límites dunha sección poden cambiar entre convocatorias. A continuidade xeográfica non está verificada.</p>{/if}
    <p class="notice">A diferenza é B menos A, en puntos porcentuais. Un guión indica que falta o dato ou non hai unha correspondencia exacta de candidatura; non se interpreta como cero.</p>
    <div class="table-wrap"><table class="compare-table"><thead><tr><th scope="col">Candidatura</th><th scope="col">A · Votos</th><th scope="col">A · % válidos</th><th scope="col">B · Votos</th><th scope="col">B · % válidos</th><th scope="col">Diferenza</th></tr></thead><tbody>
      {#each rows as row}<tr><th scope="row"><span class="party-mark" style={`background:${corPartido(row)}`} aria-hidden="true"></span><span>{resolveParty(row).nome}</span><small>{row.siglas} · {row.nome}</small></th><td>{number(row.left?.votos)}</td><td>{pct(percentage(row.left?.votos,left.votos_validos))}</td><td>{number(row.right?.votos)}</td><td>{pct(percentage(row.right?.votos,right.votos_validos))}</td><td>{points(delta(percentage(row.left?.votos,left.votos_validos),percentage(row.right?.votos,right.votos_validos)))}</td></tr>{/each}
    </tbody></table></div>
    <p class="comparison-participation">Participación: A {pct(percentage(left.votantes,left.censo))} · B {pct(percentage(right.votantes,right.censo))} · Diferenza {points(delta(percentage(left.votantes,left.censo),percentage(right.votantes,right.censo)))}</p>
  {:else}<p>Non hai territorios comparables dispoñibles para esta selección.</p>{/if}
</section>
