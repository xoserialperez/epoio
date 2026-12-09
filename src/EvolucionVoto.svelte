<script lang="ts">
  import { corPartido } from './lib/partidos.js';
  import { concelleiros } from './lib/concelleiros.js';
  import { grupo, nomeGrupo, votosGrupo } from './lib/series-voto.js';
  type Candidate = {siglas:string; nome:string; votos:number};
  type Result = {data:string; votos_validos:number|null; candidaturas:Candidate[]};
  export let history: Result[] = [];
  export let label = '';
  export let isSection = false;
  export let isMunicipal = false;
  const palette = ['#326ca2','#b95158','#61a0af','#907849','#507f78','#9a766c','#8366a0','#d38943'];
  const key = grupo;
  const percent = (c:Candidate|undefined,r:Result) => c && r.votos_validos && r.votos_validos > 0 ? 100*c.votos/r.votos_validos : null;
  const fmt = (v:number|null) => v == null ? '—' : new Intl.NumberFormat('gl-ES',{maximumFractionDigits:2,minimumFractionDigits:2}).format(v)+' %';
  let selected:string[] = [];
  let signature = '';
  let mode = 'percent';
  $: choices = Array.from(new Map(history.flatMap(r=>r.candidaturas.map(c=>[key(c),c] as [string,Candidate]))).entries()).sort((a,b)=>Math.max(...history.map(r=>r.candidaturas.find(c=>key(c)===b[0])?.votos ?? 0))-Math.max(...history.map(r=>r.candidaturas.find(c=>key(c)===a[0])?.votos ?? 0)));
  $: newSignature = history.map(r=>r.data).join('|')+';'+label;
  $: if (newSignature !== signature) { signature = newSignature; selected = choices.slice(0,5).map(([k])=>k); }
  $: series = choices.filter(([k])=>selected.includes(k)).map(([k,c],i)=>({key:k,c,color:corPartido(c), values:history.map(r=>{const candidate=r.candidaturas.find(item=>key(item)===k); return mode==='seats' ? (candidate ? concelleiros(r.data,candidate) : null) : mode==='votes' ? votosGrupo(r.candidaturas,k) : percent(candidate && votosGrupo(r.candidaturas,k) !== null ? candidate : undefined,r);})}));
  $: if ((!isMunicipal || isSection) && mode === 'seats') mode = 'percent';
  $: maximum = Math.max(1,...series.flatMap(s=>s.values.filter((v):v is number=>v!==null)));
  const x = (i:number,n:number) => n===1 ? 300 : 55+i*510/(n-1);
  const y = (v:number,max:number) => 190-v/max*150;
</script>

<section class="vote-evolution" aria-labelledby="vote-title">
  <h2 id="vote-title">Evolución do voto</h2>
  <p class="hint">{label} · Cada punto corresponde a unha convocatoria do tipo de elección seleccionado.</p>
  {#if isMunicipal && !isSection && history.some(r => r.data === "1987-06-10")}<p class="notice" role="status">En 1987 os votos de PSOE e PSG-EG corrixíronse segundo unha copia dos ficheiros do Ministerio. O BOE discrepa na atribución dun concelleiro; os escanos controvertidos non se representan.</p>{/if}
  <div class="controls"><label>Indicador <select bind:value={mode}><option value="percent">Porcentaxe de votos válidos</option><option value="votes">Número de votos</option>{#if isMunicipal && !isSection}<option value="seats">Concelleiros</option>{/if}</select></label></div>
  <fieldset><legend>Candidaturas</legend><div class="candidate-options">{#each choices as [k,c]}<label><input type="checkbox" value={k} bind:group={selected} /> {nomeGrupo(c)}</label>{/each}</div></fieldset>
  {#if history.length && series.length}
    <svg viewBox="0 0 600 230" role="img" aria-label="Evolución do voto por candidatura. Os valores están na táboa seguinte.">
      <line x1="55" y1="40" x2="565" y2="40"/><line x1="55" y1="190" x2="565" y2="190"/>
      <text x="50" y="35" text-anchor="end">{mode === 'percent' ? fmt(maximum) : Math.ceil(maximum)}</text><text x="50" y="194" text-anchor="end">0</text>
      {#each series as s}
        {#each s.values as v,i}
          {#if v !== null}
            {#if i > 0 && s.values[i-1] !== null}<line class="series-line" x1={x(i-1,history.length)} y1={y((s.values[i-1] ?? 0),maximum)} x2={x(i,history.length)} y2={y(v,maximum)} style={`stroke:${s.color}`}/>{/if}
            <circle cx={x(i,history.length)} cy={y(v,maximum)} r="4" style={`fill:${s.color}`}><title>{nomeGrupo(s.c)} · {history[i].data}: {mode === 'percent' ? fmt(v) : v + (mode === 'seats' ? ' concelleiros' : ' votos')}</title></circle>
          {/if}
        {/each}
      {/each}
      {#each history as r,i}{#if history.length < 9 || i % Math.ceil(history.length / 8) === 0 || i === history.length-1}<text x={x(i,history.length)} y="212" text-anchor="middle">{r.data.slice(0,4)}</text>{/if}{/each}
    </svg>
    <div class="legend">{#each series as s}<span><i style={`background:${s.color}`}></i>{nomeGrupo(s.c)}</span>{/each}</div>
    <div class="table-wrap"><table><thead><tr><th>Convocatoria</th>{#each series as s}<th title={s.c.nome}>{nomeGrupo(s.c)}</th>{/each}</tr></thead><tbody>{#each history as r,i}<tr><th scope="row">{r.data}</th>{#each series as s}<td>{s.values[i] === null ? '—' : mode === 'percent' ? fmt(s.values[i]) : new Intl.NumberFormat('gl-ES').format(s.values[i] ?? 0)}</td>{/each}</tr>{/each}</tbody></table></div>
  {:else}<p>Non hai datos ou candidaturas seleccionadas para amosar.</p>{/if}
  <p class="hint">— indica datos non dispoñibles ou candidatura non identificada nesa convocatoria; non se interpreta como cero. As series AP / PP, BNG e PSOE / PSdeG agrupan as candidaturas históricas identificadas, as coalicións non verificadas mantéñense separadas. Se coinciden dúas candidaturas do mesmo grupo nunha convocatoria, non se suman e amósase unha ausencia. As demais mantéñense separadas por siglas e denominación.</p>
  {#if isSection}<p class="hint">Os límites das seccións poden cambiar entre convocatorias; a continuidade xeográfica non está verificada.</p>{/if}
</section>
<style>
  .vote-evolution { margin: 2rem 0; padding: 1.5rem; background: white; border: 1px solid #e4e7e5; border-radius: 12px; }
  .controls { margin: 1rem 0; } fieldset { border: 1px solid #e4e7e5; margin: 1rem 0; } .candidate-options { display:flex; flex-wrap:wrap; gap:.5rem 1rem; max-height:9rem; overflow:auto; } .candidate-options label { font-size:.85rem; } svg { width:100%; max-height:300px; } svg line:not(.series-line) { stroke:#dce1df; } .series-line { stroke-width:2.5; } svg text { font-size:11px; fill:#52605b; } .legend { display:flex; flex-wrap:wrap; gap:1rem; margin:.5rem 0 1rem; } .legend i { display:inline-block; width:.7rem; height:.7rem; border-radius:50%; margin-right:.35rem; }
</style>
