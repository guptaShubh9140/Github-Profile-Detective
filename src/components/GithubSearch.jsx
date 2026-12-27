import { useEffect, useRef, useState } from 'react'
import { FiSearch, FiSun, FiMoon, FiGithub, FiBookmark, FiArrowUpRight, FiMapPin, FiLink, FiClock, FiDownload, FiRefreshCw, FiGitBranch, FiStar, FiUsers, FiGrid, FiX, FiActivity, FiCode, FiLayers } from 'react-icons/fi'
import { getInvestigation, normalizeUsername } from '../lib/github.js'
import { activityDays, filterRepositories, formatDate, formatNumber, summarize } from '../lib/analytics.js'
import { readStorage, savedNames, writeStorage } from '../lib/storage.js'

const COLORS = ['#55c8a7', '#759bff', '#e5ac65', '#c99cf8', '#f28da7', '#7bb8c7']
const HISTORY = 'detective.history'
const SAVED = 'detective.saved'

function safeWebsite(value) {
  if (!value) return null
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : 'https://' + value)
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null
  } catch {
    return null
  }
}

function Profile({ profile, saved, onSave }) {
  const website = safeWebsite(profile.blog)
  return <section className="panel profile" aria-label="Profile overview">
    <div className="identity">
      <img className="avatar" src={profile.avatar_url} alt="" width="84" height="84" />
      <div className="identity-text">
        <h2>{profile.name || profile.login}</h2>
        <a className="handle" href={profile.html_url} target="_blank" rel="noreferrer">@{profile.login} <FiArrowUpRight /></a>
        <p>{profile.bio || 'No public bio provided.'}</p>
      </div>
      {onSave && <button className={'icon-button bookmark ' + (saved ? 'selected' : '')} onClick={onSave} aria-label={saved ? 'Remove saved profile' : 'Save profile'} aria-pressed={saved}><FiBookmark /></button>}
    </div>
    <div className="metadata">
      {profile.location && <span><FiMapPin /> {profile.location}</span>}
      {profile.company && <span><FiLayers /> {profile.company}</span>}
      <span><FiClock /> Joined {formatDate(profile.created_at)}</span>
      {website && <a href={website} target="_blank" rel="noreferrer"><FiLink /> Website <FiArrowUpRight /></a>}
      {profile.twitter_username && <a href={'https://x.com/' + encodeURIComponent(profile.twitter_username)} target="_blank" rel="noreferrer">@{profile.twitter_username} on X</a>}
    </div>
  </section>
}

function Metric({ label, value, icon, detail }) {
  return <div className="metric panel"><div className="metric-label">{icon} {label}</div><strong>{value == null ? '—' : formatNumber(value)}</strong><small>{detail}</small></div>
}

function Metrics({ data }) {
  const stats = summarize(data.repos)
  return <div className="metrics">
    <Metric label="Repositories" value={data.profile.public_repos} icon={<FiGrid />} detail="Public repositories" />
    <Metric label="Followers" value={data.profile.followers} icon={<FiUsers />} detail={formatNumber(data.profile.following) + ' following'} />
    <Metric label="Stars earned" value={stats?.stars} icon={<FiStar />} detail="Sampled original repos" />
    <Metric label="Forks received" value={stats?.forks} icon={<FiGitBranch />} detail="Sampled original repos" />
  </div>
}

function Languages({ repos }) {
  const languages = summarize(repos)?.languages || []
  return <section className="panel analysis-card"><h3><FiCode /> Language breakdown</h3><p className="panel-note">Primary languages of sampled original repositories</p>
    {!languages.length ? <p className="muted">No language data available.</p> : <>
      <div className="language-strip" aria-hidden="true">{languages.map((language, index) => <div key={language.name} style={{ width: language.percent + '%', background: COLORS[index % COLORS.length] }} />)}</div>
      <ul className="language-list">{languages.map((language, index) => <li key={language.name}><span><i style={{ background: COLORS[index % COLORS.length] }} />{language.name}</span><span>{language.count} · {language.percent.toFixed(1)}%</span></li>)}</ul>
    </>}
  </section>
}

function Activity({ events }) {
  const days = activityDays(events)
  const max = Math.max(1, ...days.map(day => day.count))
  return <section className="panel analysis-card"><h3><FiActivity /> Public activity</h3><p className="panel-note">28 days · latest returned public events · UTC</p>
    {events === null ? <p className="muted">Activity could not be loaded.</p> : <>
      <div className="activity-chart" aria-label="Public events per day">{days.map(day => <div key={day.date} className="activity-day" title={day.date + ': ' + day.count + ' events'}><span style={{ height: Math.max(4, day.count / max * 100) + '%' }} className={day.count ? 'active' : ''} /></div>)}</div>
      <div className="chart-labels"><span>{days[0].date.slice(5)}</span><span>{days[27].date.slice(5)}</span></div>
      <ul className="event-list">{events.slice(0, 4).map(event => <li key={event.id}><div><strong>{event.type.replace(/Event$/, '').replace(/([a-z])([A-Z])/g, '$1 $2')}</strong><span>{event.repo?.name}</span></div><time>{formatDate(event.created_at)}</time></li>)}</ul>
      {events.length === 0 && <p className="muted">No recent public events returned.</p>}
    </>}
  </section>
}

function Repositories({ repos }) {
  const [query, setQuery] = useState('')
  const [language, setLanguage] = useState('')
  const [sort, setSort] = useState('updated')
  const [originals, setOriginals] = useState(false)
  const [limit, setLimit] = useState(9)
  const languages = [...new Set((repos || []).map(repo => repo.language).filter(Boolean))].sort()
  const results = filterRepositories(repos, { query, language, sort, originals })
  return <section aria-label="Repositories" className="repositories">
    <div className="section-title"><div><h2>Explore repositories</h2><p>{results.length} of {repos?.length ?? 0} loaded repositories</p></div></div>
    <div className="filters panel">
      <label className="filter-search"><FiSearch /><input type="search" placeholder="Filter by name, topic or description" aria-label="Filter repositories" value={query} onChange={event => { setQuery(event.target.value); setLimit(9) }} /></label>
      <select aria-label="Language" value={language} onChange={event => { setLanguage(event.target.value); setLimit(9) }}><option value="">All languages</option>{languages.map(item => <option key={item}>{item}</option>)}</select>
      <select aria-label="Sort repositories" value={sort} onChange={event => { setSort(event.target.value); setLimit(9) }}><option value="updated">Recently pushed</option><option value="stars">Most stars</option><option value="forks">Most forks</option><option value="name">Name A–Z</option></select>
      <label className="check"><input type="checkbox" checked={originals} onChange={event => { setOriginals(event.target.checked); setLimit(9) }} /> Originals only</label>
    </div>
    {repos === null ? <p className="panel empty">Repositories could not be loaded. Refresh to retry.</p> : results.length === 0 ? <p className="panel empty">No matching repositories.</p> : <div className="repo-grid">{results.slice(0, limit).map(repo => <article className="panel repo" key={repo.id}><div className="repo-title"><a href={repo.html_url} target="_blank" rel="noreferrer">{repo.name}<FiArrowUpRight /></a>{repo.fork && <span className="tag">Fork</span>}{repo.archived && <span className="tag">Archived</span>}</div><p>{repo.description || 'No description provided.'}</p><div className="repo-footer"><span>{repo.language || 'Unspecified'}</span><span><FiStar /> {formatNumber(repo.stargazers_count)}</span><span><FiGitBranch /> {formatNumber(repo.forks_count)}</span></div><small>Updated {formatDate(repo.pushed_at || repo.updated_at)}</small></article>)}</div>}
    {results.length > limit && <button className="secondary more" onClick={() => setLimit(limit + 9)}>Load more repositories</button>}
  </section>
}

function Comparison({ primary, other }) {
  const a = summarize(primary.repos)
  const b = summarize(other.repos)
  const rows = [
    ['Public repositories', primary.profile.public_repos, other.profile.public_repos],
    ['Followers', primary.profile.followers, other.profile.followers],
    ['Following', primary.profile.following, other.profile.following],
    ['Sampled original repositories', a?.originals, b?.originals],
    ['Sampled stars', a?.stars, b?.stars],
    ['Sampled forks', a?.forks, b?.forks],
  ]
  return <section className="panel comparison"><h3>Side-by-side comparison</h3><div className="table-scroll"><table><thead><tr><th scope="col">Metric</th><th scope="col">@{primary.profile.login}</th><th scope="col">@{other.profile.login}</th></tr></thead><tbody>{rows.map(([label, left, right]) => <tr key={label}><th scope="row">{label}</th><td>{left?.toLocaleString() ?? '—'}</td><td>{right?.toLocaleString() ?? '—'}</td></tr>)}</tbody></table></div><p className="panel-note">Repository-derived totals cover up to 100 recently pushed public repositories per profile.</p></section>
}

function downloadReport(data) {
  const report = { ...data, summary: summarize(data.repos), exportedAt: new Date().toISOString() }
  const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'github-detective-' + data.profile.login + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function GithubSearch() {
  const [username, setUsername] = useState('')
  const [data, setData] = useState(null)
  const [other, setOther] = useState(null)
  const [compare, setCompare] = useState('')
  const [loading, setLoading] = useState(false)
  const [compareLoading, setCompareLoading] = useState(false)
  const [error, setError] = useState('')
  const [compareError, setCompareError] = useState('')
  const [saved, setSaved] = useState(() => savedNames(SAVED))
  const [history, setHistory] = useState(() => savedNames(HISTORY))
  const [theme, setTheme] = useState(() => readStorage('detective.theme', 'dark') === 'light' ? 'light' : 'dark')
  const searchRequest = useRef(null)
  const compareRequest = useRef(null)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    writeStorage('detective.theme', theme)
  }, [theme])
  useEffect(() => () => {
    searchRequest.current?.abort()
    compareRequest.current?.abort()
  }, [])

  async function investigate(input, refresh = false) {
    const name = normalizeUsername(input)
    if (!name) { setError('Enter a valid GitHub username or profile URL.'); return }
    searchRequest.current?.abort()
    compareRequest.current?.abort()
    const request = new AbortController()
    searchRequest.current = request
    setUsername(name)
    setLoading(true)
    setError('')
    setOther(null)
    setCompareError('')
    setCompareLoading(false)
    try {
      const result = await getInvestigation(name, { signal: request.signal, refresh })
      if (request.signal.aborted) return
      setData(result)
      setHistory(previous => {
        const next = [result.profile.login, ...previous.filter(item => item.toLowerCase() !== name.toLowerCase())].slice(0, 8)
        writeStorage(HISTORY, next)
        return next
      })
    } catch (failure) {
      if (!request.signal.aborted) setError(failure.message || 'Unable to reach GitHub.')
    } finally {
      if (!request.signal.aborted) setLoading(false)
    }
  }

  async function compareProfile(event) {
    event.preventDefault()
    const name = normalizeUsername(compare)
    if (!name || name.toLowerCase() === data.profile.login.toLowerCase()) { setCompareError('Enter a different, valid GitHub username.'); return }
    compareRequest.current?.abort()
    const request = new AbortController()
    compareRequest.current = request
    setCompareLoading(true)
    setCompareError('')
    setOther(null)
    try {
      const result = await getInvestigation(name, { signal: request.signal })
      if (!request.signal.aborted) setOther(result)
    } catch (failure) {
      if (!request.signal.aborted) setCompareError(failure.message || 'Unable to compare profiles.')
    } finally {
      if (!request.signal.aborted) setCompareLoading(false)
    }
  }

  function toggleSave() {
    const name = data.profile.login
    const next = saved.includes(name) ? saved.filter(item => item !== name) : [name, ...saved].slice(0, 12)
    setSaved(next)
    writeStorage(SAVED, next)
  }

  function clearHistory() {
    setHistory([])
    writeStorage(HISTORY, [])
  }

  return <div className="shell">
    <header className="topbar"><div className="brand"><div className="brand-icon"><FiSearch /></div><div><strong>Profile<span>Detective</span></strong><small>GITHUB INTELLIGENCE</small></div></div><div className="top-actions"><a className="secondary github-link" href="https://github.com/guptaShubh9140/Github-Profile-Detective" target="_blank" rel="noreferrer"><FiGithub /> Source</a><button className="icon-button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' theme'}>{theme === 'dark' ? <FiSun /> : <FiMoon />}</button></div></header>
    <main>
      <section className="search-section"><div className="eyebrow"><span /> PUBLIC DEVELOPER DATA</div><h1>Investigate any<br /><em>GitHub profile.</em></h1><p>Discover open-source footprint, repository insights and recent activity.</p>
        <form className="search-form" onSubmit={event => { event.preventDefault(); investigate(username) }}><FiSearch /><input aria-label="GitHub username or profile URL" placeholder="GitHub username or profile URL" value={username} onChange={event => setUsername(event.target.value)} autoComplete="off" spellCheck="false" /><button className="primary" type="submit">{loading ? 'Searching…' : 'Investigate'} <FiArrowUpRight /></button></form>
        <div className="examples"><span>Try</span>{['octocat', 'torvalds', 'guptaShubh9140'].map(name => <button key={name} onClick={() => investigate(name)}>{name}</button>)}</div>
      </section>
      {(history.length > 0 || saved.length > 0) && <div className="history panel">{saved.length > 0 && <div><strong><FiBookmark /> Saved</strong>{saved.map(name => <button key={name} onClick={() => investigate(name)}>{name}</button>)}</div>}{history.length > 0 && <div><strong><FiClock /> Recent</strong>{history.map(name => <button key={name} onClick={() => investigate(name)}>{name}</button>)}<button className="clear" onClick={clearHistory} aria-label="Clear search history"><FiX /></button></div>}</div>}
      {error && <p role="alert" className="alert">{error}</p>}
      <div role="status" className="status">{loading ? 'Fetching public GitHub data…' : data ? 'Profile loaded' : ''}</div>
      {data && <div className="results" aria-busy={loading}>
        <div className="section-title"><div><h2>Investigation results</h2><p>Fetched {new Date(data.fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p></div><div className="actions"><button className="secondary" disabled={loading} onClick={() => investigate(data.profile.login, true)}><FiRefreshCw /> Refresh</button><button className="secondary" onClick={() => downloadReport(data)}><FiDownload /> JSON report</button></div></div>
        <Profile profile={data.profile} saved={saved.includes(data.profile.login)} onSave={toggleSave} />
        {data.errors.filter(Boolean).map((message, index) => <p className="alert" key={index}>{message} Some analytics may be unavailable.</p>)}
        <Metrics data={data} />
        <p className="scope">Repository analytics use up to 100 recently pushed public owned repositories. Public activity is limited to the latest events returned by GitHub.</p>
        <div className="insights"><Languages repos={data.repos} /><Activity events={data.events} /></div>
        <Repositories key={data.profile.login} repos={data.repos} />
        <section className="panel compare"><div><h2>Compare developers</h2><p className="panel-note">Explore public metrics side by side.</p></div><form onSubmit={compareProfile}><input aria-label="Second GitHub username" placeholder="Second GitHub username" value={compare} onChange={event => setCompare(event.target.value)} /><button className="primary" disabled={loading || compareLoading}>{compareLoading ? 'Comparing…' : 'Compare'}</button></form>{compareError && <p className="alert" role="alert">{compareError}</p>}{other && <><Profile profile={other.profile} />{other.errors.some(Boolean) && <p className="alert">Some comparison data is unavailable.</p>}<Comparison primary={data} other={other} /></>}</section>
      </div>}
      {!data && !loading && <div className="feature-grid"><div className="panel feature"><FiGrid /><h3>Repository explorer</h3><p>Filter projects by language, popularity and recent updates.</p></div><div className="panel feature"><FiActivity /><h3>Activity insights</h3><p>Visualize public events and primary programming languages.</p></div><div className="panel feature"><FiUsers /><h3>Developer comparison</h3><p>Compare public profiles and save your investigations.</p></div></div>}
    </main><footer><span><FiGithub /> Powered by the GitHub REST API</span><span>Public data · No sign-in required</span></footer>
  </div>
}
