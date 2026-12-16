import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lock,
  Plus,
  RotateCcw,
  Save,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  WandSparkles,
} from 'lucide-react'
import { api } from '../api'
import type {
  BylawItem,
  FlipQuestionItem,
  PriorityRankItem,
  RuleParamSchema,
  SchedulingRuleItem,
} from '../types'

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Saturday']
const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Sat']
const HOUR_OPTIONS = Array.from({ length: 27 }, (_, i) => 7 + i * 0.5)

function formatHour(h: number) {
  const whole = Math.floor(h)
  const mins = Math.round((h - whole) * 60)
  return `${String(whole).padStart(2, '0')}:${String(mins).padStart(2, '0')}`
}

type RulesTab = 'hard' | 'soft' | 'priorities' | 'bylaws'

export function RulesSettingsPage({
  onNotify,
  onNavigateTimetable,
}: {
  onNotify: (msg: string, tone?: 'ok' | 'err') => void
  onNavigateTimetable: () => void
}) {
  const [tab, setTab] = useState<RulesTab>('hard')
  const [rules, setRules] = useState<SchedulingRuleItem[]>([])
  const [priorities, setPriorities] = useState<PriorityRankItem[]>([])
  const [flipQuestions, setFlipQuestions] = useState<FlipQuestionItem[]>([])
  const [bylaws, setBylaws] = useState<BylawItem[]>([])
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    H4: true,
    H8: true,
    H9: true,
    H10: true,
    H11: true,
    H12: true,
    H13: true,
    H16: true,
    S3: true,
    S5: true,
  })
  const [dirtyRules, setDirtyRules] = useState<Record<string, boolean>>({})
  const [dirtyPriorities, setDirtyPriorities] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [validationSummary, setValidationSummary] = useState<{ status: string; hard: number; soft: number } | null>(null)
  const [newBylaw, setNewBylaw] = useState({ name: '', scope: 'Scheduling', value: '' })
  const [showAddBylaw, setShowAddBylaw] = useState(false)

  const loadAll = async () => {
    setLoading(true)
    try {
      const [rulesRes, bylawsRes, valRes] = await Promise.all([
        api.getRules(),
        api.getBylaws(),
        api.validateTimetable(),
      ])
      setRules(rulesRes.rules)
      setPriorities(rulesRes.priorities)
      setFlipQuestions(rulesRes.flip_questions)
      setBylaws(bylawsRes.items)
      setValidationSummary({
        status: valRes.status,
        hard: valRes.hard_violation_count,
        soft: valRes.soft_score,
      })
      setDirtyRules({})
      setDirtyPriorities(false)
    } catch (err: any) {
      onNotify(err.message || 'Failed to load scheduling rules', 'err')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const mutateRule = (ruleId: string, updater: (r: SchedulingRuleItem) => SchedulingRuleItem) => {
    setRules(prev => prev.map(r => (r.rule_id === ruleId ? updater(r) : r)))
    setDirtyRules(prev => ({ ...prev, [ruleId]: true }))
  }

  const updateRuleParam = (ruleId: string, key: string, value: any) => {
    mutateRule(ruleId, r => ({
      ...r,
      params: { ...r.params, [key]: value },
    }))
  }

  const toggleRuleEnabled = (rule: SchedulingRuleItem) => {
    if (rule.core_invariant) return
    mutateRule(rule.rule_id, r => ({ ...r, enabled: !r.enabled }))
  }

  const flipRuleStrictness = (rule: SchedulingRuleItem) => {
    if (!rule.can_flip) return
    const nextStrict: 'hard' | 'soft' = rule.strictness === 'hard' ? 'soft' : 'hard'
    mutateRule(rule.rule_id, r => ({ ...r, strictness: nextStrict }))
  }

  const movePriority = (index: number, delta: -1 | 1) => {
    const target = index + delta
    if (target < 0 || target >= priorities.length) return
    const next = [...priorities]
    const temp = next[index]
    next[index] = next[target]
    next[target] = temp
    const reranked = next.map((item, idx) => ({ ...item, rank: idx + 1 }))
    setPriorities(reranked)
    setDirtyPriorities(true)
  }

  const setQuestionDecision = (q: FlipQuestionItem, mode: 'hard' | 'soft') => {
    if (q.key === 'q_research_day') {
      mutateRule('H13', r => ({ ...r, strictness: mode, enabled: true }))
      mutateRule('S8', r => ({ ...r, enabled: true }))
    } else if (q.key === 'q_lecture_before_lab') {
      mutateRule('H21', r => ({ ...r, strictness: mode, enabled: mode === 'hard' }))
      mutateRule('S16', r => ({ ...r, enabled: true }))
    } else if (q.key === 'q_daily_limits') {
      mutateRule('H27', r => ({ ...r, strictness: mode, enabled: mode === 'hard' }))
      mutateRule('H28', r => ({ ...r, strictness: mode, enabled: mode === 'hard' }))
      mutateRule('S11', r => ({ ...r, enabled: true }))
    } else if (q.key === 'q_lab_same_group') {
      mutateRule('H19', r => ({ ...r, strictness: mode, enabled: mode === 'hard', params: { ...r.params, bind_lab_to_lecture_group: mode === 'hard' } }))
    } else if (q.key === 'q_repeating_clashes') {
      mutateRule('S1', r => ({ ...r, enabled: true, weight: mode === 'hard' ? 95 : 75 }))
      mutateRule('S2', r => ({ ...r, enabled: true, weight: mode === 'hard' ? 92 : 60 }))
    } else if (q.key === 'q_pre_locked') {
      mutateRule('H23', r => ({ ...r, enabled: mode === 'hard' }))
      mutateRule('H26', r => ({ ...r, enabled: mode === 'hard' }))
    }
  }

  const getQuestionMode = (q: FlipQuestionItem): 'hard' | 'soft' => {
    const byId = Object.fromEntries(rules.map(r => [r.rule_id, r]))
    if (q.key === 'q_research_day') return byId.H13?.strictness === 'hard' && byId.H13?.enabled ? 'hard' : 'soft'
    if (q.key === 'q_lecture_before_lab') return byId.H21?.strictness === 'hard' && byId.H21?.enabled ? 'hard' : 'soft'
    if (q.key === 'q_daily_limits') return byId.H27?.strictness === 'hard' && byId.H27?.enabled ? 'hard' : 'soft'
    if (q.key === 'q_lab_same_group') return byId.H19?.strictness === 'hard' && byId.H19?.enabled ? 'hard' : 'soft'
    if (q.key === 'q_repeating_clashes') return (byId.S2?.weight || 0) >= 80 ? 'hard' : 'soft'
    return byId.H23?.enabled ? 'hard' : 'soft'
  }

  const saveAll = async (andRegenerate = false) => {
    setSaving(true)
    try {
      const dirtyIds = Object.keys(dirtyRules)
      if (dirtyIds.length > 0) {
        await api.updateRulesBulk(
          rules
            .filter(r => dirtyRules[r.rule_id])
            .map(r => ({
              rule_id: r.rule_id,
              enabled: r.enabled,
              strictness: r.strictness,
              weight: r.weight,
              params: r.params,
            })),
        )
      }
      if (dirtyPriorities) {
        await api.updatePriorities(priorities.map(p => ({ key: p.key, rank: p.rank })))
      }

      if (andRegenerate) {
        const gen = await api.generateTimetable({ semester: 'Fall', academic_year: '2026/2027', respect_locked: true })
        onNotify(gen.message, gen.conflicts === 0 ? 'ok' : 'err')
        setValidationSummary({ status: gen.status, hard: gen.conflicts, soft: gen.soft_score })
      } else {
        const val = await api.validateTimetable()
        setValidationSummary({ status: val.status, hard: val.hard_violation_count, soft: val.soft_score })
        onNotify('Scheduling rules & preferences saved and re-validated', 'ok')
      }
      setDirtyRules({})
      setDirtyPriorities(false)
    } catch (err: any) {
      onNotify(err.message || 'Failed to save rule settings', 'err')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = async () => {
    setSaving(true)
    try {
      const res = await api.resetRules()
      setRules(res.rules)
      setPriorities(res.priorities)
      setFlipQuestions(res.flip_questions)
      setDirtyRules({})
      setDirtyPriorities(false)
      const val = await api.validateTimetable()
      setValidationSummary({ status: val.status, hard: val.hard_violation_count, soft: val.soft_score })
      onNotify('Rules reset to SAMT-CMS Register defaults', 'ok')
    } catch (err: any) {
      onNotify(err.message || 'Failed to reset rules', 'err')
    } finally {
      setSaving(false)
    }
  }

  const addBylawItem = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newBylaw.name.trim() || !newBylaw.value.trim()) return
    try {
      const created = await api.createBylaw({ ...newBylaw, active: true })
      setBylaws(prev => [...prev, created])
      setNewBylaw({ name: '', scope: 'Scheduling', value: '' })
      setShowAddBylaw(false)
      onNotify('Academic bylaw added', 'ok')
    } catch (err: any) {
      onNotify(err.message || 'Failed to create bylaw', 'err')
    }
  }

  const toggleBylaw = async (b: BylawItem) => {
    try {
      const updated = await api.updateBylaw(b.id, { name: b.name, scope: b.scope, value: b.value, active: !b.active })
      setBylaws(prev => prev.map(x => (x.id === b.id ? updated : x)))
    } catch (err: any) {
      onNotify(err.message || 'Failed to update bylaw', 'err')
    }
  }

  const removeBylaw = async (id: number) => {
    try {
      await api.deleteBylaw(id)
      setBylaws(prev => prev.filter(x => x.id !== id))
      onNotify('Bylaw removed', 'ok')
    } catch (err: any) {
      onNotify(err.message || 'Failed to delete bylaw', 'err')
    }
  }

  const hardRules = useMemo(() => rules.filter(r => r.kind === 'hard'), [rules])
  const softRules = useMemo(() => rules.filter(r => r.kind === 'soft'), [rules])
  const currentList = tab === 'hard' ? hardRules : softRules
  const categories = useMemo(() => Array.from(new Set(currentList.map(r => r.category))), [currentList])

  const filteredRules = useMemo(() => {
    return currentList.filter(r => {
      if (categoryFilter && r.category !== categoryFilter) return false
      if (search && !`${r.rule_id} ${r.title} ${r.title_ar} ${r.category} ${r.source}`.toLowerCase().includes(search.toLowerCase())) {
        return false
      }
      return true
    })
  }, [currentList, categoryFilter, search])

  const unsavedCount = Object.keys(dirtyRules).length + (dirtyPriorities ? 1 : 0)

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
      <div className="page-heading">
        <div>
          <p className="eyebrow">SAMT-CMS CONSTRAINTS REGISTER · SETTINGS</p>
          <h1>Rules & Academic Bylaws</h1>
          <p className="heading-subtitle">
            Configure every Hard Rule (H1–H29), Soft Goal weight & threshold (S1–S17), Priority Rank (1–6), and Hard/Soft policy flip
          </p>
        </div>
        <div className="heading-actions">
          <button className="secondary" onClick={handleReset} disabled={saving}>
            <RotateCcw size={15} /> Reset defaults
          </button>
          <button className="secondary" onClick={() => saveAll(false)} disabled={saving || unsavedCount === 0}>
            <Save size={15} /> Save {unsavedCount > 0 ? `(${unsavedCount})` : ''}
          </button>
          <button className="primary" onClick={() => saveAll(true)} disabled={saving}>
            <WandSparkles size={15} /> {saving ? 'Applying...' : 'Save & Generate'}
          </button>
        </div>
      </div>

      {/* Live Engine Status Bar */}
      <section className="rules-status-strip panel">
        <div className="status-item">
          <ShieldCheck size={17} style={{ color: '#718b70' }} />
          <div>
            <strong>{hardRules.filter(r => r.enabled && r.strictness === 'hard').length} / {hardRules.length}</strong>
            <span>Hard rules active</span>
          </div>
        </div>
        <div className="status-item">
          <SlidersHorizontal size={17} style={{ color: '#d97757' }} />
          <div>
            <strong>{softRules.filter(r => r.enabled).length} / {softRules.length}</strong>
            <span>Soft goals weighted</span>
          </div>
        </div>
        <div className="status-item">
          {validationSummary?.hard === 0 ? (
            <CheckCircle2 size={17} style={{ color: '#718b70' }} />
          ) : (
            <ShieldAlert size={17} style={{ color: '#c27b62' }} />
          )}
          <div>
            <strong>
              {validationSummary ? `${validationSummary.hard} violations · ${validationSummary.soft}%` : 'Checking...'}
            </strong>
            <span>Current timetable audit</span>
          </div>
        </div>
        <button className="text-button" onClick={onNavigateTimetable}>
          Inspect timetable →
        </button>
      </section>

      {/* Navigation Tabs */}
      <div className="rules-tabs-bar">
        <button className={tab === 'hard' ? 'selected' : ''} onClick={() => { setTab('hard'); setCategoryFilter('') }}>
          <Lock size={14} /> Hard Constraints (H1–H29)
        </button>
        <button className={tab === 'soft' ? 'selected' : ''} onClick={() => { setTab('soft'); setCategoryFilter('') }}>
          <Sparkles size={14} /> Soft Goals & Weights (S1–S17)
        </button>
        <button className={tab === 'priorities' ? 'selected' : ''} onClick={() => setTab('priorities')}>
          <SlidersHorizontal size={14} /> Priority Rank (1–6) & Policy Flips
        </button>
        <button className={tab === 'bylaws' ? 'selected' : ''} onClick={() => setTab('bylaws')}>
          <Scale size={14} /> Academic Bylaws ({bylaws.length})
        </button>
      </div>

      {loading ? (
        <div className="panel empty-schedule">Loading constraints register...</div>
      ) : (tab === 'hard' || tab === 'soft') ? (
        <>
          <section className="rules-filter-bar panel">
            <label className="table-search">
              <Search size={16} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by rule ID (H11, S3), English/Arabic rule, or source..."
              />
            </label>
            <div className="category-chips">
              <button className={!categoryFilter ? 'selected' : ''} onClick={() => setCategoryFilter('')}>
                All ({currentList.length})
              </button>
              {categories.map(cat => (
                <button
                  key={cat}
                  className={categoryFilter === cat ? 'selected' : ''}
                  onClick={() => setCategoryFilter(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </section>

          <section className="rules-cards-stack">
            {filteredRules.map(rule => {
              const isExpanded = !!expandedIds[rule.rule_id]
              const hasParams = rule.param_schema && rule.param_schema.length > 0
              return (
                <article
                  key={rule.rule_id}
                  className={`panel rule-setting-card ${!rule.enabled ? 'is-disabled' : ''} ${dirtyRules[rule.rule_id] ? 'is-dirty' : ''}`}
                >
                  <div className="rule-card-main">
                    <div className="rule-card-left">
                      <div className="rule-badges-row">
                        <span className={`rule-id-badge ${rule.strictness}`}>{rule.rule_id}</span>
                        <span className="rule-cat-badge">{rule.category}</span>
                        <span className="rule-source-badge">{rule.source}</span>
                        {rule.core_invariant && <span className="rule-core-badge">Core Invariant</span>}
                        {rule.can_flip && (
                          <span className="rule-flip-badge">
                            Flippable {rule.paired_rule_id ? `↔ ${rule.paired_rule_id}` : ''}
                          </span>
                        )}
                      </div>
                      <h3>{rule.title}</h3>
                      <p className="rule-ar-subtitle" dir="rtl">{rule.title_ar}</p>
                    </div>

                    <div className="rule-card-controls">
                      {rule.can_flip && (
                        <button
                          type="button"
                          className={`strictness-pill ${rule.strictness}`}
                          onClick={() => flipRuleStrictness(rule)}
                          title="Flip between Hard (strict) and Soft (preference)"
                        >
                          {rule.strictness === 'hard' ? 'Mode: HARD' : 'Mode: SOFT'}
                        </button>
                      )}

                      {rule.kind === 'soft' && (
                        <div className="weight-control">
                          <span>Weight: <b>{rule.weight}</b></span>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={rule.weight}
                            disabled={!rule.enabled}
                            onChange={e =>
                              mutateRule(rule.rule_id, r => ({ ...r, weight: Number(e.target.value) }))
                            }
                          />
                        </div>
                      )}

                      <label className="switch-control" title={rule.core_invariant ? 'Core rules stay active' : 'Toggle rule'}>
                        <input
                          type="checkbox"
                          checked={rule.enabled}
                          disabled={rule.core_invariant}
                          onChange={() => toggleRuleEnabled(rule)}
                        />
                        <span className="switch-track" />
                      </label>

                      {hasParams && (
                        <button
                          type="button"
                          className="icon-button"
                          onClick={() => setExpandedIds(p => ({ ...p, [rule.rule_id]: !p[rule.rule_id] }))}
                          aria-label="Configure parameters"
                        >
                          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                      )}
                    </div>
                  </div>

                  {hasParams && isExpanded && (
                    <div className="rule-params-drawer">
                      {rule.param_schema.map(schema => (
                        <RuleParamField
                          key={schema.key}
                          schema={schema}
                          value={rule.params[schema.key]}
                          disabled={!rule.enabled}
                          onChange={val => updateRuleParam(rule.rule_id, schema.key, val)}
                        />
                      ))}
                    </div>
                  )}
                </article>
              )
            })}
          </section>
        </>
      ) : tab === 'priorities' ? (
        <section className="priorities-grid">
          {/* Page 5 of PDF: Priority ranking for soft goals (1 to 6, no ties) */}
          <article className="panel priority-panel">
            <div className="panel-head">
              <div>
                <h2>Priority Ranking for Soft Goals (1–6, No Ties)</h2>
                <p>Rank #1 receives 1.5x optimization weight down to 1.0x for Rank #6</p>
              </div>
            </div>
            <div className="priority-list">
              {priorities.map((item, idx) => (
                <div className="priority-row" key={item.key}>
                  <div className={`rank-badge rank-${item.rank}`}>#{item.rank}</div>
                  <div className="priority-info">
                    <strong>{item.label}</strong>
                    <span>Linked rules: {item.related_rules.join(', ')}</span>
                  </div>
                  <div className="priority-arrows">
                    <button
                      type="button"
                      className="icon-button"
                      disabled={idx === 0}
                      onClick={() => movePriority(idx, -1)}
                      aria-label="Move higher priority"
                    >
                      <ArrowUp size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-button"
                      disabled={idx === priorities.length - 1}
                      onClick={() => movePriority(idx, 1)}
                      aria-label="Move lower priority"
                    >
                      <ArrowDown size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </article>

          {/* Page 6 of PDF: Questions that can flip a rule between Hard and Soft */}
          <article className="panel flip-questions-panel">
            <div className="panel-head">
              <div>
                <h2>Policy Decisions (Hard ↔ Soft Flip Questions)</h2>
                <p>Confirming these choices automatically updates the linked rules</p>
              </div>
            </div>
            <div className="flip-questions-list">
              {flipQuestions.map(q => {
                const mode = getQuestionMode(q)
                return (
                  <div className="flip-question-card" key={q.key}>
                    <div className="flip-q-head">
                      <strong>{q.question}</strong>
                      <span className="rule-cat-badge">{q.rules.join(' / ')}</span>
                    </div>
                    <p className="rule-ar-subtitle" dir="rtl">{q.question_ar}</p>
                    <div className="flip-choices">
                      <button
                        type="button"
                        className={mode === 'hard' ? 'selected hard' : ''}
                        onClick={() => setQuestionDecision(q, 'hard')}
                      >
                        {q.hard_label}
                      </button>
                      <button
                        type="button"
                        className={mode === 'soft' ? 'selected soft' : ''}
                        onClick={() => setQuestionDecision(q, 'soft')}
                      >
                        {q.soft_label}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </article>
        </section>
      ) : (
        <section className="panel data-panel">
          <div className="table-toolbar">
            <div>
              <strong style={{ fontSize: 13 }}>Institutional Academic Bylaws</strong>
            </div>
            <button className="primary" onClick={() => setShowAddBylaw(v => !v)}>
              <Plus size={15} /> Add bylaw
            </button>
          </div>
          {showAddBylaw && (
            <form className="inline-add-bar" onSubmit={addBylawItem}>
              <input
                required
                placeholder="Bylaw title (e.g. Max lab section size)"
                value={newBylaw.name}
                onChange={e => setNewBylaw(b => ({ ...b, name: e.target.value }))}
              />
              <input
                required
                placeholder="Scope (Degree, Staff, Scheduling)"
                value={newBylaw.scope}
                onChange={e => setNewBylaw(b => ({ ...b, scope: e.target.value }))}
              />
              <input
                required
                placeholder="Value (e.g. 25 students)"
                value={newBylaw.value}
                onChange={e => setNewBylaw(b => ({ ...b, value: e.target.value }))}
              />
              <button type="submit" className="primary">Save</button>
            </form>
          )}
          <table>
            <thead>
              <tr>
                <th>Regulation</th>
                <th>Scope</th>
                <th>Configured Value</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bylaws.map(b => (
                <tr key={b.id}>
                  <td><strong>{b.name}</strong></td>
                  <td>{b.scope}</td>
                  <td>{b.value}</td>
                  <td>
                    <button
                      type="button"
                      className={`status-pill-btn ${b.active ? 'ok' : 'muted'}`}
                      onClick={() => toggleBylaw(b)}
                    >
                      {b.active ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td>
                    <button type="button" className="icon-button" onClick={() => removeBylaw(b.id)} aria-label="Delete bylaw">
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </motion.div>
  )
}

function RuleParamField({
  schema,
  value,
  disabled,
  onChange,
}: {
  schema: RuleParamSchema
  value: any
  disabled: boolean
  onChange: (val: any) => void
}) {
  if (schema.type === 'boolean') {
    return (
      <label className="param-field param-bool">
        <span>{schema.label}</span>
        <input
          type="checkbox"
          checked={Boolean(value)}
          disabled={disabled}
          onChange={e => onChange(e.target.checked)}
        />
      </label>
    )
  }

  if (schema.type === 'number') {
    return (
      <label className="param-field">
        <span>{schema.label}</span>
        <input
          type="number"
          value={value ?? 0}
          min={schema.min}
          max={schema.max}
          step={schema.step ?? 1}
          disabled={disabled}
          onChange={e => onChange(Number(e.target.value))}
        />
      </label>
    )
  }

  if (schema.type === 'hour') {
    return (
      <label className="param-field">
        <span>{schema.label}</span>
        <select value={Number(value ?? 8.5)} disabled={disabled} onChange={e => onChange(Number(e.target.value))}>
          {HOUR_OPTIONS.map(h => (
            <option key={h} value={h}>{formatHour(h)}</option>
          ))}
        </select>
      </label>
    )
  }

  if (schema.type === 'weekday') {
    return (
      <label className="param-field">
        <span>{schema.label}</span>
        <select value={Number(value ?? 2)} disabled={disabled} onChange={e => onChange(Number(e.target.value))}>
          {WEEKDAYS.slice(0, 5).map((day, idx) => (
            <option key={day} value={idx}>{day}</option>
          ))}
        </select>
      </label>
    )
  }

  if (schema.type === 'select') {
    return (
      <label className="param-field">
        <span>{schema.label}</span>
        <select value={value || ''} disabled={disabled} onChange={e => onChange(e.target.value)}>
          {(schema.options || []).map(opt => (
            <option key={opt} value={opt}>{opt.replace(/_/g, ' ')}</option>
          ))}
        </select>
      </label>
    )
  }

  if (schema.type === 'days') {
    const selected: number[] = Array.isArray(value) ? value : [0, 1, 2, 3, 4]
    const toggle = (dayIdx: number) => {
      if (selected.includes(dayIdx)) {
        if (selected.length > 1) onChange(selected.filter(d => d !== dayIdx))
      } else {
        onChange([...selected, dayIdx].sort())
      }
    }
    return (
      <div className="param-field param-wide">
        <span>{schema.label}</span>
        <div className="day-chips-row">
          {WEEKDAYS_SHORT.map((d, idx) => (
            <button
              key={d}
              type="button"
              disabled={disabled}
              className={selected.includes(idx) ? 'selected' : ''}
              onClick={() => toggle(idx)}
            >
              {d}
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (schema.type === 'hour_list') {
    const slots: number[] = Array.isArray(value) ? value : [8.5, 10.0, 11.5, 13.5, 15.0]
    const toggleSlot = (h: number) => {
      if (slots.includes(h)) {
        if (slots.length > 1) onChange(slots.filter(s => s !== h))
      } else {
        onChange([...slots, h].sort((a, b) => a - b))
      }
    }
    const presetHours = [8.0, 8.5, 9.0, 10.0, 11.5, 13.0, 13.5, 14.5, 15.0, 16.0]
    return (
      <div className="param-field param-wide">
        <span>{schema.label}</span>
        <div className="day-chips-row">
          {presetHours.map(h => (
            <button
              key={h}
              type="button"
              disabled={disabled}
              className={slots.includes(h) ? 'selected' : ''}
              onClick={() => toggleSlot(h)}
            >
              {formatHour(h)}
            </button>
          ))}
        </div>
      </div>
    )
  }

  return null
}
