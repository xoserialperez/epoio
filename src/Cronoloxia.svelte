<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  type Election = { type: string; date: string };

  export let elections: Election[];
  export let types: Record<string, string>;
  export let type: string;
  export let date: string;

  const dispatch = createEventDispatcher<{ select: Election }>();
  const decadeOf = (value: string) => Math.floor(Number(value.slice(0, 4)) / 10) * 10;
  const decadeLabel = (value: number) => `${value === 1970 ? 1977 : value}–${value + 9}`;
  const formatter = new Intl.DateTimeFormat('gl-ES', { day: 'numeric', month: 'short', year: 'numeric' });
  let decade = decadeOf(date);

  $: decades = [...new Set(elections.map(election => decadeOf(election.date)))];
  $: if (!decades.includes(decade)) decade = decades[0];
  $: visible = elections.filter(election => decadeOf(election.date) === decade);
</script>

{#if elections.length}
  <section class="timeline" aria-label="Cronoloxía electoral">
    <p class="coverage">
      {elections.length} convocatorias · {elections[elections.length - 1].date.slice(0, 4)}–{elections[0].date.slice(0, 4)}
    </p>
    <div class="decades" role="group" aria-label="Década da cronoloxía">
      {#each decades as option (option)}
        <button type="button" aria-pressed={option === decade} aria-controls="convocatorias"
          aria-label={`Período ${decadeLabel(option)}`} on:click={() => decade = option}>
          {decadeLabel(option)}
        </button>
      {/each}
    </div>

    <ol id="convocatorias" aria-label={`Convocatorias do período ${decadeLabel(decade)}`}>
      {#each visible as election (election.type + ':' + election.date)}
        <li>
          <button type="button" class="election" data-type={election.type}
            aria-current={election.type === type && election.date === date ? 'true' : undefined}
            aria-controls="convocatoria" on:click={() => dispatch('select', election)}>
            <strong>{types[election.type]}</strong>
            <time datetime={election.date}>{formatter.format(new Date(election.date + 'T12:00:00'))}</time>
          </button>
        </li>
      {/each}
    </ol>
  </section>
{/if}

<style>
  .timeline {
    margin: 12px 0 28px;
  }

  .coverage {
    margin: 0 0 20px;
    color: #526b65;
    font-size: 17px;
  }

  .decades {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 20px;
  }

  button {
    color: inherit;
    cursor: pointer;
    font: inherit;
  }

  .decades button {
    min-height: 42px;
    border: 1px solid #b9c9bf;
    border-radius: 6px;
    background: transparent;
    padding: 8px 12px;
    font-size: 14px;
    font-weight: 600;
  }

  .decades button:hover {
    background: #e6ebe1;
  }

  .decades button[aria-pressed='true'] {
    border-color: #142d2d;
    background: #142d2d;
    color: white;
  }

  ol {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    row-gap: 16px;
    padding: 0;
    margin: 0 -5px;
    list-style: none;
  }

  li {
    position: relative;
    min-width: 0;
    padding: 15px 5px 0;
  }

  li::before {
    position: absolute;
    top: 4px;
    right: 0;
    left: 0;
    height: 1px;
    background: #9eb4ab;
    content: '';
  }

  .election {
    --type-color: #12645b;
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: space-between;
    gap: 5px;
    width: 100%;
    height: 100%;
    min-height: 70px;
    text-align: left;
    padding: 10px 12px;
    border: 1px solid #bdcbc1;
    border-radius: 8px;
    background: #fff;
  }

  .election::before {
    position: absolute;
    top: -17px;
    left: 11px;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--type-color);
    box-shadow: 0 0 0 2px #f6f6ef;
    content: '';
  }

  .election[data-type='G'] { --type-color: #4657a5; }
  .election[data-type='A'] { --type-color: #9b521e; }
  .election[data-type='E'] { --type-color: #7a4187; }

  .election strong { font-size: 15px; }
  .election time { color: #526b65; font-size: 14px; }

  .election:hover {
    border-color: #52746a;
    background: #f0f5f0;
  }

  .election[aria-current] {
    border-color: #12645b;
    background: #e5efe7;
    box-shadow: inset 0 0 0 1px #12645b;
  }

  .election[aria-current]::before {
    box-shadow: 0 0 0 2px #f6f6ef, 0 0 0 3px var(--type-color);
  }

  @media (max-width: 460px) {
    ol { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
</style>
