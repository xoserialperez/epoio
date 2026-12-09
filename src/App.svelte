<script lang="ts">
  import { tick } from 'svelte';
  import Cronoloxia from './Cronoloxia.svelte';
  import EtiquetaPartido from "./EtiquetaPartido.svelte";
  import raw from './datos.json';
  import { resolveParty, corPartido } from './lib/partidos.js';
  import { eleccionsConcelleiros, concelleiros, variacionEscanos } from './lib/concelleiros.js';
  import locais from './locais.json';
  import { variacionCandidatura } from './lib/comparacion-anterior.js';
  import { nomeTerritorio } from './lib/nomes-territorio.js';
  import { ambitoConsultable, resolverAmbito } from './lib/ambito.js';
  import Comparador from './Comparador.svelte';
  import Seccions from './Seccions.svelte';
  import EvolucionVoto from './EvolucionVoto.svelte';
  import MapaElectoral from './MapaElectoral.svelte';
  type Candidate = {siglas:string; nome:string; votos:number; votos_orixinais?:number; fonte_correccion?:string};
  type Result = {tipo_eleccion:string; data:string; nivel:string; distrito:string; seccion:string; mesa:string; censo:number|null; votantes:number|null; votos_validos:number|null; votos_brancos:number|null; votos_nulos:number|null; fonte:string; url_fonte:string; candidaturas:Candidate[]};
  const data = raw as Result[];
  const types: Record<string,string> = {L:'Municipais',G:'Xerais ao Congreso',A:'Autonómicas',E:'Europeas'};

  const elections = [...new Map(data
    .filter(r => Object.hasOwn(types, r.tipo_eleccion) && ambitoConsultable(r))
    .map(r => [r.tipo_eleccion + ':' + r.data, { type: r.tipo_eleccion, date: r.data }])).values()]
    .sort((a, b) => b.date.localeCompare(a.date) || a.type.localeCompare(b.type));
  const params = new URLSearchParams(location.search);
  const view = params.get('vista') || 'inicio';
  const requestedType = params.get('tipo') || '';
  const requestedDate = params.get('data') || '';
  const hasRequestedType = Object.hasOwn(types, requestedType);
  let evolutionType = hasRequestedType ? requestedType : 'L';
  let evolutionTerritory = 'municipio';
  const defaultType = requestedDate || view === 'voto' ? 'L' : elections[0]?.type ?? 'L';
  let type = hasRequestedType ? requestedType : defaultType;
  const initialElections = elections.filter(election => election.type === type);
  let date = (initialElections.find(election => election.date === requestedDate) ?? initialElections[0])?.date ?? '';
  let territory = params.get('territorio') || 'municipio';
  let electionHeading: HTMLHeadingElement;

  async function selectElection(election: { type: string; date: string }) {
    type = election.type;
    date = election.date;
    await tick();
    electionHeading.focus({ preventScroll: true });
    electionHeading.scrollIntoView({ block: 'start' });
  }
  const num = (n:number|string|null|undefined) => n == null ? 'Sen dato' : new Intl.NumberFormat('gl-ES').format(Number(n));
  const pct = (n:number|null|undefined) => n == null || !Number.isFinite(n) ? 'Sen dato' : new Intl.NumberFormat('gl-ES',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n) + ' %';
  const signed = (n:number, decimals=0) => (n > 0 ? '+' : '') + new Intl.NumberFormat('gl-ES',{minimumFractionDigits:decimals,maximumFractionDigits:decimals}).format(n);
  const ratio = (a:number|null|undefined,b:number|null|undefined) => a != null && b != null && b > 0 ? 100*a/b : null;
  const id = (r:Result) => r.nivel === 'municipio' ? 'municipio' : `${r.nivel}:${r.distrito}:${r.seccion}:${r.mesa}`;
  const label = (r:Result) => nomeTerritorio(r, locais, data);
  const readableDate = (d:string) => new Date(d+'T12:00:00').toLocaleDateString('gl-ES',{day:'numeric',month:'long',year:'numeric'});
  $: dates = elections.filter(election => election.type === type).map(election => election.date);
  $: available = data.filter(r=>r.tipo_eleccion===type && r.data===date && ambitoConsultable(r)).sort((a,b)=>id(a).localeCompare(id(b)));
  $: if (available.length && !available.some(r=>id(r)===territory)) territory=resolverAmbito(territory,available);
  $: current = available.find(r=>id(r)===territory) || available[0];
  $: municipal = available.find(r=>r.nivel==='municipio');
  $: participation = current ? ratio(current.votantes,current.censo) : null;
  $: previousDate = dates.find(d=>d<date);
  $: previous = data.find(r=>r.tipo_eleccion===type && r.data===previousDate && id(r)===territory);
  $: previousPct = previous ? ratio(previous.votantes,previous.censo) : null;
  $: difference = participation != null && previousPct != null ? participation-previousPct : null;
  $: candidates = current ? [...current.candidaturas].sort((a,b)=>b.votos-a.votos) : [];
  $: history = data.filter(r=>r.tipo_eleccion===type && id(r)===territory).sort((a,b)=>a.data.localeCompare(b.data));
  $: evolutionDates = [...new Set(data.filter(r=>r.tipo_eleccion===evolutionType).map(r=>r.data))].sort();
  $: evolutionOptions = [...new Map(data.filter(r=>r.tipo_eleccion===evolutionType && ambitoConsultable(r)).map(r=>[id(r),r])).values()].sort((a,b)=>id(a).localeCompare(id(b)));
  $: if (!evolutionOptions.some(r=>id(r)===evolutionTerritory)) evolutionTerritory = 'municipio';
  $: evolutionCurrent = evolutionOptions.find(r=>id(r)===evolutionTerritory);
  $: voteHistory = evolutionDates.map(d => data.find(r=>r.tipo_eleccion===evolutionType && r.data===d && id(r)===evolutionTerritory) || {data:d, votos_validos:null, candidaturas:[]});
  $: validHistory = history.filter(r=>ratio(r.votantes,r.censo)!==null);
  $: minY = Math.max(0, Math.floor((Math.min(...validHistory.map(r=>ratio(r.votantes,r.censo)!),60)-5)/10)*10);
  $: maxY = Math.min(100, Math.ceil((Math.max(...validHistory.map(r=>ratio(r.votantes,r.censo)!),70)+5)/10)*10);
  const x = (i:number,n:number) => n===1 ? 300 : 40+i*520/(n-1);
  $: points = validHistory.map((r,i)=>`${x(i,validHistory.length)},${185-((ratio(r.votantes,r.censo) ?? minY)-minY)/(maxY-minY)*150}`).join(' ');
  $: if (current) { const p = new URLSearchParams({tipo:type,data:date,territorio:territory}); historyReplace(p); }
  function historyReplace(p:URLSearchParams) { const current = new URLSearchParams(location.search); for (const [key,value] of p) current.set(key,value); window.history.replaceState(null,'',`${location.pathname}?${current}${location.hash}`); }
</script>

<svelte:head><meta name="description" content="Resultados e evolución electoral no concello de Poio." /></svelte:head>
<a class="skip-link" href="#contido">Saltar ao contido</a>
<header>
  <div class="nav">
    <a class="brand" href="?vista=inicio" aria-label="ePoio, inicio"><span class="mark" aria-hidden="true"><i></i><i></i><i></i></span>epoio</a>
    <nav aria-label="Navegación principal">
      <a href="?vista=inicio" aria-current={view === 'inicio' ? 'page' : undefined}>Cronoloxía</a>
      <a href="?vista=mapa&amp;tipo=G&amp;data=2026-11-29" aria-current={view === 'mapa' ? 'page' : undefined}>Mapa electoral</a>
      <a href="?vista=voto" aria-current={view === 'voto' ? 'page' : undefined}>Evolución do voto</a>
    </nav>
  </div>
</header>
{#if view === 'voto'}
<main id="contido" tabindex="-1"><p class="eyebrow">ARQUIVO ELECTORAL / POIO</p><h1>Evolución do voto</h1><p class="subtitle">Compara as candidaturas ao longo do tempo.</p>
<div class="compare-controls"><label><span>TIPO DE ELECCIÓN</span><select bind:value={evolutionType}>{#each Object.entries(types) as [key,value]}<option value={key}>{value}</option>{/each}</select></label><label><span>ÁMBITO TERRITORIAL</span><select bind:value={evolutionTerritory}>{#each evolutionOptions as r}<option value={id(r)}>{label(r)}</option>{/each}</select></label></div>
{#if evolutionCurrent}<EvolucionVoto history={voteHistory} isMunicipal={evolutionType === 'L'} isSection={evolutionTerritory !== 'municipio'} label={`${types[evolutionType]} · ${label(evolutionCurrent)}`} />{/if}
<p class="hint">A dispoñibilidade das seccións depende das convocatorias incluídas nos datos.</p></main>
{:else if view === 'mapa'}
<MapaElectoral {data} initialType={params.get('tipo') || 'G'} initialDate={params.get('data') || '2026-11-29'} initialTerritory={params.get('territorio') || 'municipio'} />
{:else}
<main id="contido" tabindex="-1">
  <div id="inicio">
    <h1>Eleccións en Poio</h1>
    <Cronoloxia {elections} {types} {type} {date} on:select={event => selectElection(event.detail)} />
  </div>
  <div class="hero election-overview">
  <div class="intro">
  <h2 id="convocatoria" tabindex="-1" bind:this={electionHeading}>Eleccións {types[type].toLowerCase()}</h2>
  <p class="subtitle">{current ? readableDate(current.data) : ''} <span>·</span> <em>{current && current.nivel !== 'municipio' ? label(current) : 'Concello de Poio'}</em></p>
  {#if type==='L' && date==='1987-06-10'}<p class="notice" role="status">En 1987 os votos de PSOE e PSG-EG corrixíronse segundo unha copia dos ficheiros do Ministerio. O BOE discrepa na atribución dun concelleiro; consulta as fontes.</p>{/if}
  {#if current && current.fonte.toLowerCase().includes('provisional')}<p class="notice">Resultados provisionais do escrutinio da noite electoral; non inclúen o voto exterior (CERA). O detalle por sección e mesa está pendente de validación.</p>{/if}
  {#if available.length}
    <div class="compare-controls territory-control">
      <label>
        <span>ÁMBITO TERRITORIAL</span>
        <select bind:value={territory}>
          {#each available as r}<option value={id(r)}>{label(r)}</option>{/each}
        </select>
      </label>
    </div>
  {/if}
  </div>
  <aside class="participation"><p>PARTICIPACIÓN</p><strong>{pct(participation)}</strong>{#if difference !== null}<b>{difference>=0 ? '+' : ''}{new Intl.NumberFormat('gl-ES',{minimumFractionDigits:2,maximumFractionDigits:2}).format(difference)} puntos</b><span>respecto de {previousDate?.slice(0,4)}</span>{:else}<span>Sen comparación dispoñible</span>{/if}</aside></div>
  {#if current}

  <div class="panels"><section id="resultados"><h2>Votos por candidatura</h2><p class="hint">Porcentaxe sobre o total de votos válidos{#if current.nivel!=='municipio'} · {label(current)}{/if}</p>
  {#if current.nivel !== 'municipio'}<p class="notice">A referencia municipal corresponde á mesma convocatoria. <button on:click={() => territory='municipio'}>Ver total municipal</button></p>{/if}
  <ol class="vote-ranking" aria-label="Candidaturas con máis votos">
    {#each candidates.slice(0, 5) as candidate}
      {@const share = ratio(candidate.votos, current.votos_validos)}
      <li>
        <div><EtiquetaPartido candidatura={candidate} /><span>{pct(share)}</span></div>
        {#if share !== null}<div class="vote-track" aria-hidden="true"><i style:width={Math.min(share, 100) + '%'} style:background={corPartido(candidate)}></i></div>{/if}
      </li>
    {/each}
  </ol>
  <details class="result-detail">
    <summary>Ver votos e variacións por candidatura ({candidates.length})</summary>
  <p class="hint">{#if previousDate}Variación respecto de {readableDate(previousDate)} no mesmo ámbito; — indica que non hai datos comparables. As series AP / PP, BNG e PSOE / PSdeG agrupan as súas denominacións históricas.{:else}Non hai unha convocatoria anterior dispoñible deste tipo.{/if}</p>
  {#if current.nivel!=='municipio' && previousDate}<p class="notice">Os límites das seccións poden cambiar entre convocatorias; a continuidade xeográfica non está verificada.</p>{/if}
  <div class="table-wrap"><table><thead><tr><th>Candidatura</th><th>Votos</th><th>% válidos</th><th>Variación votos</th><th>Variación puntos</th>{#if type==='L' && current.nivel==='municipio'}<th>Concelleiros</th><th>Variación</th>{/if}{#if current.nivel!=='municipio'}<th>Poio</th>{/if}</tr></thead><tbody>{#each candidates as c, i}{@const variation = variacionCandidatura(c, current, previous)}<tr><th scope="row" title={`${c.siglas} · ${c.nome}${c.votos_orixinais != null ? ` · CSV orixinal: ${c.votos_orixinais} votos` : ""}`}><EtiquetaPartido candidatura={c} /></th><td>{num(c.votos)}</td><td>{pct(ratio(c.votos,current.votos_validos))}</td><td>{variation ? signed(variation.votos) : '—'}</td><td>{variation?.puntos != null ? signed(variation.puntos, 2) + ' p.p.' : '—'}</td>{#if type==='L' && current.nivel==='municipio'}{@const seats = concelleiros(date,c)}{@const delta = variacionEscanos(seats, previousDate ? concelleiros(previousDate,c) : null)}<td>{seats ?? 'Sen datos'}</td><td>{delta == null ? 'Sen datos' : signed(delta)}</td>{/if}{#if current.nivel!=='municipio'}<td>{#if municipal && municipal.candidaturas.filter(x=>x.siglas===c.siglas && x.nome===c.nome).length===1}{pct(ratio(municipal.candidaturas.find(x=>x.siglas===c.siglas && x.nome===c.nome)?.votos,municipal.votos_validos))}{:else}—{/if}</td>{/if}</tr>{/each}</tbody></table></div></details></section>
  <section id="evolucion"><h2>Evolución da participación</h2><p class="hint">{types[type]} de Poio · {label(current)}</p>{#if current.nivel!=='municipio'}<p class="notice">Os límites das seccións poden cambiar entre convocatorias; a continuidade xeográfica non está verificada.</p>{/if}
  {#if validHistory.length}<svg viewBox="0 0 600 230" role="img" aria-label="Gráfica de evolución da participación. Os valores están na táboa seguinte."><line x1="40" y1="35" x2="560" y2="35"/><line x1="40" y1="110" x2="560" y2="110"/><line x1="40" y1="185" x2="560" y2="185"/><text x="0" y="40">{maxY}%</text><text x="0" y="190">{minY}%</text><polyline points={points}/>{#each validHistory as r,i}<circle cx={x(i,validHistory.length)} cy={185-((ratio(r.votantes,r.censo) ?? minY)-minY)/(maxY-minY)*150} r="4"><title>{r.data}: {pct(ratio(r.votantes,r.censo))}</title></circle>{#if validHistory.length < 9 || i % Math.ceil(validHistory.length / 8) === 0 || i === validHistory.length-1}<text x={x(i,validHistory.length)} y="210" text-anchor="middle">{r.data.slice(0,4)}</text>{/if}{/each}</svg><details><summary>Ver táboa da evolución</summary><table><thead><tr><th>Convocatoria</th><th>Participación</th></tr></thead><tbody>{#each history as r}<tr><td>{readableDate(r.data)}</td><td>{pct(ratio(r.votantes,r.censo))}</td></tr>{/each}</tbody></table></details>{:else}<p>Non hai datos de participación para este ámbito.</p>{/if}</section></div>
  <details class="count-detail">
    <summary>Censo e reconto de votos</summary>
    <section class="metrics" aria-label="Indicadores electorais">{#each [['Censo electoral',current.censo],['Votantes',current.votantes],['Votos válidos',current.votos_validos],['En branco',current.votos_brancos],['Nulos',current.votos_nulos]] as [title,value]}<div><span>{title}</span><strong>{num(value)}</strong></div>{/each}</section>
  </details>
  <nav class="section-nav" aria-label="Consultar máis datos">
    <a href="#seccions">Ver seccións</a>
    <a href="#comparador">Comparar resultados</a>
    <a href="#fontes">Consultar fontes</a>
  </nav>
  {#if type==='L' && current.nivel==='municipio'}
    <section class="council" id="corporacion"><h2>Corporación elixida</h2>
    {#if eleccionsConcelleiros[date]}{@const election = eleccionsConcelleiros[date]}
      <p>{election.total} concelleiros · maioría absoluta: {Math.floor(election.total/2)+1} · <a href={election.fonte}>Fonte dos escanos</a></p>
      {#if candidates.some(c => concelleiros(date,c) == null) || candidates.reduce((sum,c) => sum + (concelleiros(date,c) ?? 0),0) !== election.total}<p class="notice" role="status">A representación está incompleta ou non coincide co total oficial; revisa a fonte antes de interpretala.</p>{/if}
      {#if date==='1979-04-03' || date==='1983-05-08'}<p class="notice">Escanos contrastados cunha copia dos ficheiros do Ministerio; a descarga orixinal non estaba dispoñible.</p>{/if}
      <div class="seat-list">{#each candidates as c}{@const seats = concelleiros(date,c)}{#if seats != null && seats > 0}<div><EtiquetaPartido candidatura={c} /> <strong>{seats}</strong><div aria-label={`${seats} concelleiros de ${resolveParty(c).nome}`}>{#each Array(seats) as _}<span class="seat" style={`background:${corPartido(c)}`}></span>{/each}</div></div>{/if}{/each}</div>
    {:else}<p>Sen datos oficiais de concelleiros incorporados para esta convocatoria.</p>{/if}</section>
  {/if}
  <Seccions {data} {type} {date} bind:territory />
  <Comparador {data} />
  <footer id="fontes"><div><a class="footer-brand" href="#inicio">epoio</a><p>Fonte dos datos / <a href={current.url_fonte}>{current.fonte}</a></p></div><p>{types[type]} {date.slice(0,4)} &nbsp; / &nbsp; {label(current)}</p><p class="method">A porcentaxe calcúlase sobre votos válidos, incluídos os brancos. A participación é votantes dividido entre censo. A cobertura territorial varía segundo a convocatoria; os datos ausentes non son ceros. O histórico é parcial e as condicións de reutilización das fontes deben revisarse antes da publicación.</p></footer>{/if}
</main>
{/if}

<style>
  .election-overview {
    border-top: 1px solid #cbd4c8;
    padding-top: 24px;
  }

  #convocatoria {
    font-size: clamp(32px, 4vw, 52px);
    scroll-margin-top: 20px;
  }

  .election-overview .subtitle {
    margin: 12px 0 16px;
  }

  .territory-control {
    max-width: 400px;
    margin: 0;
  }
</style>
