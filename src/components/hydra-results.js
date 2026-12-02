import React, { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { withPrefix } from 'gatsby';
import styled from 'styled-components';

const DATA_URL = '/hydra-2026/players.json';
const RATE_STATS = ['OBP', 'SLG'];
const COUNT_STATS = ['HR', 'R', 'RBI', 'SB'];
const PAGE_SIZE = 10;
const MODES = [
  ['best', 'Best calls'],
  ['worst', 'Worst calls'],
  ['name', 'A-Z'],
];

const isRate = stat => RATE_STATS.includes(stat);
const fmt = (stat, v) => (isRate(stat) ? v.toFixed(3).replace(/^0/, '') : String(Math.round(v)));
const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const mean = xs => xs.reduce((a, b) => a + b, 0) / xs.length;
const tone = rank => {
  if (rank === 1) {
    return 'good first';
  }
  if (rank === 9) {
    return 'bad last';
  }
  return rank <= 3 ? 'good' : rank >= 7 ? 'bad' : '';
};

// Fair mode scales counting stats to actual PA, so missed playing time is not a miss.
const statLines = (player, stats, fair) =>
  stats.map((stat, i) => {
    const vals = player.v[i].map((x, j) =>
      fair && !isRate(stat) ? (x * player.pa) / player.paProj[j] : x,
    );
    const actual = player.act[i];
    const miss = vals.map(x => Math.abs(x - actual));
    return {
      stat,
      vals,
      actual,
      consensus: mean(vals.slice(1)),
      rank: 1 + miss.slice(1).filter(m => m < miss[0]).length,
      order: vals.map((_, j) => j).sort((a, b) => miss[a] - miss[b]),
    };
  });

const StyledResults = styled.div`
  margin: -40px 0 100px;
  font-size: var(--fz-md);
  color: var(--light-slate);

  h3 {
    margin: 0 0 12px;
    font-size: calc(var(--fz-xl) * 1.17);

    @media (max-width: 480px) {
      font-size: calc(var(--fz-lg) * 1.17);
    }
  }

  .intro {
    margin: 0 0 24px;
    font-size: var(--fz-lg);
    line-height: 1.5;
  }

  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px 16px;
  }

  .search {
    flex: 1 1 260px;

    input {
      width: 100%;
      padding: 12px 14px;
      appearance: none;
      background-color: var(--light-navy);
      border: 1px solid var(--lightest-navy);
      border-radius: var(--border-radius);
      color: var(--lightest-slate);
      font-family: var(--font-sans);
      font-size: var(--fz-lg);

      &:focus {
        border-color: var(--green);
      }
    }
  }

  .modes {
    display: flex;
    gap: 6px;

    button {
      ${({ theme }) => theme.mixins.smallButton};
      color: var(--slate);
      border-color: var(--lightest-navy);

      &[aria-pressed='true'] {
        color: var(--navy);
        background-color: var(--green);
        border-color: var(--green);
      }
    }
  }

  .toggle {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-family: var(--font-mono);
    font-size: var(--fz-xs);
    cursor: pointer;

    input {
      width: 16px;
      height: 16px;
      margin: 0;
      accent-color: var(--green);
    }
  }

  .hint {
    margin: 12px 0 20px;
    font-size: var(--fz-sm);
    color: var(--slate);
  }

  .players {
    margin: 0;
    padding: 0;
    list-style: none;
    border-top: 1px solid var(--lightest-navy);

    & > li {
      border-bottom: 1px solid var(--lightest-navy);
    }
  }

  .is-open {
    background-color: var(--light-navy);
  }

  .row {
    display: flex;
    align-items: center;
    gap: 14px;
    width: 100%;
    padding: 14px 10px;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;

    &:hover {
      background-color: var(--light-navy);
    }
    &:focus-visible {
      outline: 2px solid var(--green);
      outline-offset: -2px;
    }
  }

  .who {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  .name {
    color: var(--lightest-slate);
    font-size: var(--fz-lg);
  }

  .meta,
  .closest {
    font-family: var(--font-mono);
    font-size: var(--fz-xxs);
    color: var(--slate);
  }

  .closest {
    text-align: right;

    b {
      color: var(--lightest-slate);
      font-weight: 400;
    }

    @media (max-width: 480px) {
      display: none;
    }
  }

  .chevron {
    color: var(--slate);
    transition: transform 0.2s;
  }
  [aria-expanded='true'] > .chevron {
    transform: rotate(90deg);
  }

  .badge {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    min-width: 38px;
    height: 28px;
    padding: 0 6px;
    border: 1px solid currentColor;
    border-radius: var(--border-radius);
    font-family: var(--font-mono);
    font-size: var(--fz-xs);
    color: var(--slate);

    &.good {
      color: var(--green);
    }
    &.bad {
      color: var(--pink);
    }
    &.first {
      background-color: var(--green);
      border-color: var(--green);
      color: var(--navy);
    }
    &.last {
      background-color: var(--pink);
      border-color: var(--pink);
      color: var(--navy);
    }
    &.small {
      min-width: 30px;
      height: 22px;
      font-size: var(--fz-xxs);
    }
  }

  .detail {
    padding: 4px 10px 22px;
  }

  .verdict {
    margin: 0 0 14px;
    line-height: 1.5;

    b {
      color: var(--lightest-slate);
      font-weight: 500;
    }
  }

  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 18px;
    margin: 0 0 6px;
    padding: 0;
    list-style: none;
    font-family: var(--font-mono);
    font-size: var(--fz-xxs);
    color: var(--slate);

    li {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .dot,
    .actual {
      position: static;
      transform: none;
    }
    .actual {
      display: inline-block;
      height: 14px;
      margin: 0;
    }
  }

  .stat-row,
  .stat-head {
    display: grid;
    grid-template-columns: 76px minmax(0, 1fr) repeat(3, 76px);
    align-items: center;
    gap: 6px 12px;
  }

  .stat-head {
    padding: 8px 0 6px;
    font-family: var(--font-mono);
    font-size: var(--fz-xxs);
    color: var(--slate);
    text-align: right;

    @media (max-width: 600px) {
      display: none;
    }
  }

  .stat-row {
    width: 100%;
    padding: 10px 0;
    background: none;
    border-top: 1px solid var(--lightest-navy);
    color: inherit;
    font: inherit;
    text-align: left;

    &:hover .track {
      background-color: var(--dark-slate);
    }
    &:focus-visible {
      outline: 2px solid var(--green);
      outline-offset: 2px;
    }

    @media (max-width: 600px) {
      grid-template-columns: 64px minmax(0, 1fr);
    }
  }

  .stat-name {
    display: flex;
    align-items: center;
    gap: 8px;
    font-family: var(--font-mono);
    font-size: var(--fz-sm);
    color: var(--lightest-slate);
  }

  .stat-nums {
    display: contents;

    @media (max-width: 600px) {
      display: flex;
      grid-column: 1 / -1;
      gap: 18px;
    }
  }

  .num {
    font-family: var(--font-mono);
    font-size: var(--fz-sm);
    color: var(--light-slate);
    text-align: right;

    &.actual-num {
      color: var(--white);
    }
    &.h {
      color: var(--green);
    }

    .lbl {
      display: none;
      margin-right: 6px;
      font-size: var(--fz-xxs);
      color: var(--slate);

      @media (max-width: 600px) {
        display: inline;
      }
    }
  }

  .strip {
    position: relative;
    display: block;
    height: 28px;
    margin: 0 8px;
  }

  .track {
    position: absolute;
    top: 50%;
    right: -8px;
    left: -8px;
    height: 1px;
    background-color: var(--lightest-navy);
    transition: var(--transition);
  }

  .dot {
    position: absolute;
    top: 50%;
    display: inline-block;
    border-radius: 50%;
    transform: translate(-50%, -50%);

    &.other {
      width: 8px;
      height: 8px;
      background-color: var(--slate);
      opacity: 0.5;
    }
    &.consensus {
      width: 14px;
      height: 14px;
      border: 2px solid var(--light-slate);
    }
    &.hydra {
      width: 12px;
      height: 12px;
      background-color: var(--green);
      box-shadow: 0 0 0 2px var(--light-navy);
    }
  }

  .actual {
    position: absolute;
    top: 3px;
    bottom: 3px;
    width: 2px;
    margin-left: -1px;
    border-radius: 1px;
    background-color: var(--white);
  }

  .ranking {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 16px;
    margin: 0;
    padding: 0 0 12px 88px;
    list-style: none;
    font-family: var(--font-mono);
    font-size: var(--fz-xxs);
    color: var(--slate);

    .is-hydra {
      color: var(--green);
    }

    @media (max-width: 600px) {
      padding-left: 0;
    }
  }

  .note {
    margin: 14px 0 0;
    font-size: var(--fz-sm);
    color: var(--slate);
    line-height: 1.5;
  }

  .more {
    ${({ theme }) => theme.mixins.smallButton};
    margin-top: 20px;
  }

  .status,
  .empty {
    padding: 20px 0;
    color: var(--slate);
  }

  .footnote {
    margin: 30px 0 0;
    font-size: var(--fz-sm);
    color: var(--slate);
    line-height: 1.5;
  }
`;

const Strip = ({ line }) => {
  const xs = [...line.vals, line.actual, line.consensus];
  const min = Math.min(...xs);
  const max = Math.max(...xs);
  const pad = (max - min) * 0.06 || Math.abs(max) * 0.05 || 1;
  const pos = x => ({ left: `${((x - min + pad) / (max - min + 2 * pad)) * 100}%` });

  return (
    <span className="strip" aria-hidden="true">
      <span className="track" />
      {line.vals.slice(1).map((x, j) => (
        <span key={j} className="dot other" style={pos(x)} />
      ))}
      <span className="dot consensus" style={pos(line.consensus)} />
      <span className="actual" style={pos(line.actual)} />
      <span className="dot hydra" style={pos(line.vals[0])} />
    </span>
  );
};

Strip.propTypes = {
  line: PropTypes.object.isRequired,
};

const Detail = ({ player, systems, stats, fair, summary }) => {
  const [openStat, setOpenStat] = useState(null);
  const lines = statLines(player, stats, fair);
  const best = systems[summary.best];
  const hydraTotals = COUNT_STATS.map(
    stat => `${fmt(stat, player.v[stats.indexOf(stat)][0])} ${stat}`,
  ).join(', ');
  const hydraPa = Math.round(player.paProj[0]);

  let verdict = (
    <>
      Hydra ranked <b>#{summary.rank} of 9</b> for {player.name}. Closest system: <b>{best}</b>.
    </>
  );
  if (summary.rank === 1) {
    verdict = (
      <>
        Hydra was the <b>closest of all nine systems</b> for {player.name}.
      </>
    );
  } else if (summary.rank === 9) {
    verdict = (
      <>
        Hydra was the <b>farthest of all nine systems</b> for {player.name}. Closest system:{' '}
        <b>{best}</b>.
      </>
    );
  }

  return (
    <div className="detail">
      <p className="verdict">{verdict}</p>
      <ul className="legend">
        <li>
          <span className="dot hydra" /> Hydra
        </li>
        <li>
          <span className="dot consensus" /> Consensus
        </li>
        <li>
          <span className="dot other" /> Other systems
        </li>
        <li>
          <span className="actual" /> 2026 actual
        </li>
      </ul>
      <div className="stat-head" aria-hidden="true">
        <span />
        <span />
        <span>Actual</span>
        <span>Hydra</span>
        <span>Consensus</span>
      </div>
      {lines.map(line => (
        <div key={line.stat}>
          <button
            type="button"
            className="stat-row"
            aria-expanded={openStat === line.stat}
            onClick={() => setOpenStat(openStat === line.stat ? null : line.stat)}
          >
            <span className="stat-name">
              {line.stat}
              <span className={`badge small ${tone(line.rank)}`}>#{line.rank}</span>
            </span>
            <Strip line={line} />
            <span className="stat-nums">
              <span className="num actual-num">
                <span className="lbl">Actual</span>
                {fmt(line.stat, line.actual)}
              </span>
              <span className="num h">
                <span className="lbl">Hydra</span>
                {fmt(line.stat, line.vals[0])}
              </span>
              <span className="num">
                <span className="lbl">Consensus</span>
                {fmt(line.stat, line.consensus)}
              </span>
            </span>
          </button>
          {openStat === line.stat && (
            <ol className="ranking" aria-label={`${line.stat}, closest to farthest`}>
              {line.order.map((j, i) => (
                <li key={systems[j]} className={j === 0 ? 'is-hydra' : ''}>
                  {i + 1}. {systems[j]} {fmt(line.stat, line.vals[j])}
                </li>
              ))}
            </ol>
          )}
        </div>
      ))}
      <p className="note">
        {fair
          ? `Counting stats are scaled to ${player.pa} actual PA. Hydra's full-season projection was ${hydraTotals} in ${hydraPa} PA.`
          : `Full-season totals as projected. Hydra projected ${hydraPa} PA; the actual was ${player.pa}.`}{' '}
        Select a stat to rank all nine systems.
      </p>
    </div>
  );
};

Detail.propTypes = {
  player: PropTypes.object.isRequired,
  systems: PropTypes.arrayOf(PropTypes.string).isRequired,
  stats: PropTypes.arrayOf(PropTypes.string).isRequired,
  fair: PropTypes.bool.isRequired,
  summary: PropTypes.object.isRequired,
};

const HydraResults = () => {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState('best');
  const [fair, setFair] = useState(false);
  const [shown, setShown] = useState(PAGE_SIZE);
  const [openId, setOpenId] = useState(null);
  const view = fair ? 'fair' : 'raw';

  useEffect(() => {
    fetch(withPrefix(DATA_URL))
      .then(res => res.json())
      .then(json => {
        setData(json);
        setOpenId([...json.players].sort((a, b) => b.raw.edge - a.raw.edge)[0].id);
      })
      .catch(() => setFailed(true));
  }, []);

  const list = useMemo(() => {
    if (!data) {
      return [];
    }
    const q = fold(query.trim());
    const sorters = {
      best: (a, b) => b[view].edge - a[view].edge,
      worst: (a, b) => a[view].edge - b[view].edge,
      name: (a, b) => a.name.localeCompare(b.name),
    };
    return data.players
      .filter(p => !q || fold(p.name).includes(q) || fold(p.team).includes(q))
      .sort(sorters[mode]);
  }, [data, query, mode, view]);

  return (
    <StyledResults id="hydra-results">
      <h3>Look up any hitter</h3>
      <p className="intro">
        The 198 hitters that I graded: at least 200 PA in 2026, and projected by all nine systems.
        The badge is Hydra&apos;s rank among nine projection systems for that hitter, across all six
        stats (#1 is the closest). Select a hitter to see every projection.
      </p>

      <div className="controls">
        <label className="search">
          <input
            type="search"
            placeholder="Search a player or team (e.g. NYY)"
            aria-label="Search a player or team"
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setShown(PAGE_SIZE);
            }}
          />
        </label>
        <div className="modes" role="group" aria-label="Sort hitters">
          {MODES.map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={mode === key}
              onClick={() => {
                setMode(key);
                setShown(PAGE_SIZE);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="toggle">
          <input type="checkbox" checked={fair} onChange={e => setFair(e.target.checked)} />
          Adjust for playing time
        </label>
      </div>
      <p className="hint">
        {fair
          ? 'HR, R, RBI and SB projections are scaled to the plate appearances each hitter actually got.'
          : 'HR, R, RBI and SB are full-season totals, exactly as projected.'}
      </p>

      {!data && !failed && <p className="status">Loading hitters...</p>}
      {failed && (
        <p className="status">The hitter data did not load. Refresh the page to try again.</p>
      )}

      {data && (
        <>
          <ul className="players">
            {list.slice(0, shown).map(p => {
              const summary = p[view];
              const isOpen = openId === p.id;
              return (
                <li key={p.id} className={isOpen ? 'is-open' : ''}>
                  <button
                    type="button"
                    className="row"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : p.id)}
                  >
                    <span className={`badge ${tone(summary.rank)}`}>#{summary.rank}</span>
                    <span className="who">
                      <span className="name">{p.name}</span>
                      <span className="meta">
                        {p.team === '2 Tms' ? '2 teams' : p.team} &middot; Age {p.age} &middot;{' '}
                        {p.pa} PA
                      </span>
                    </span>
                    <span className="closest">
                      Closest: <b>{data.systems[summary.best]}</b>
                    </span>
                    <span className="chevron" aria-hidden="true">
                      &rsaquo;
                    </span>
                  </button>
                  {isOpen && (
                    <Detail
                      player={p}
                      systems={data.systems}
                      stats={data.stats}
                      fair={fair}
                      summary={summary}
                    />
                  )}
                </li>
              );
            })}
          </ul>
          {list.length === 0 && <p className="empty">No hitters match &quot;{query}&quot;.</p>}
          {list.length > shown && (
            <button type="button" className="more" onClick={() => setShown(shown + PAGE_SIZE)}>
              Show {Math.min(PAGE_SIZE, list.length - shown)} more of {list.length}
            </button>
          )}
        </>
      )}

      <p className="footnote">
        Rank compares each system&apos;s average miss across the six stats, measured in standard
        deviations of 2026 results. Consensus is the average of the eight public systems: Steamer,
        ZiPS, THE BAT, THE BAT X, ATC, Depth Charts, ZiPS DC and OOPSY. Public projections were
        saved on March 12, 2026. Results are 2026 regular-season stats from FanGraphs.{' '}
        <a
          href="https://github.com/lambertchu/baseball-hydra/tree/main/data/reports/preseason_2026"
          target="_blank"
          rel="nofollow noopener noreferrer"
        >
          See the full evaluation on GitHub
        </a>
        .
      </p>
    </StyledResults>
  );
};

export default HydraResults;
