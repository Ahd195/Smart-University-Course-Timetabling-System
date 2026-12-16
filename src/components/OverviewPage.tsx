import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  AlertTriangle,
  CalendarDays,
  ChevronRight,
  DoorOpen,
  Download,
  GraduationCap,
  MapPin,
  MoreHorizontal,
  ShieldCheck,
  Users,
  WandSparkles,
} from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { api } from '../api'
import type { DashboardData, ModuleKey, ScheduleEntry } from '../types'

const formatTime = (hour: number) => {
  const whole = Math.floor(hour)
  const minutes = hour % 1 ? String(Math.round((hour % 1) * 60)).padStart(2, '0') : '00'
  return `${String(whole).padStart(2, '0')}:${minutes}`
}

export function OverviewPage({
  setActive,
  onNotify,
}: {
  setActive: (key: ModuleKey) => void
  onNotify: (msg: string, tone?: 'ok' | 'err') => void
}) {
  const [data, setData] = useState<DashboardData | null>(null)
  const [todayItems, setTodayItems] = useState<ScheduleEntry[]>([])
  const [generating, setGenerating] = useState(false)

  const load = async () => {
    try {
      const [dash, tt] = await Promise.all([api.getDashboard(), api.getTimetable()])
      setData(dash)
      const sundayOrFirst = tt.items.filter(s => s.day === 0).sort((a, b) => a.start - b.start)
      setTodayItems(sundayOrFirst.length ? sundayOrFirst : tt.items.slice(0, 5))
    } catch (err: any) {
      onNotify(err.message || 'Failed to load dashboard data', 'err')
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleQuickGenerate = async () => {
    setGenerating(true)
    try {
      const res = await api.generateTimetable({ semester: 'Fall', academic_year: '2026/2027', respect_locked: true })
      onNotify(res.message, res.conflicts === 0 ? 'ok' : 'err')
      setActive('timetable')
    } catch (err: any) {
      onNotify(err.message || 'Generation failed', 'err')
    } finally {
      setGenerating(false)
    }
  }

  const exportSummaryCsv = async () => {
    try {
      const tt = await api.getTimetable()
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday']
      const rows = [
        ['Day', 'Course', 'Title', 'Start', 'End', 'Instructor', 'Room', 'Type', 'Group', 'Locked'],
        ...tt.items.map(s => [
          days[s.day] || String(s.day),
          s.course,
          s.title,
          formatTime(s.start),
          formatTime(s.start + s.duration),
          s.instructor,
          s.room,
          s.type,
          s.group,
          s.locked ? 'Yes' : 'No',
        ]),
      ]
      const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n')
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
      const link = document.createElement('a')
      link.href = url
      link.download = 'samt-master-schedule.csv'
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      onNotify('Exported master timetable CSV', 'ok')
    } catch (err: any) {
      onNotify(err.message || 'Export failed', 'err')
    }
  }

  const cards = [
    {
      label: 'Scheduled sessions',
      value: data ? String(data.scheduled_sessions) : '—',
      change: data ? `${data.soft_score}% soft quality` : 'Loading...',
      icon: CalendarDays,
      tone: 'blue',
      target: 'timetable' as ModuleKey,
    },
    {
      label: 'Active students',
      value: data ? String(data.students) : '—',
      change: data ? `${data.faculties} faculties` : 'Loading...',
      icon: GraduationCap,
      tone: 'sand',
      target: 'students' as ModuleKey,
    },
    {
      label: 'Faculty members',
      value: data ? String(data.instructors) : '—',
      change: data ? `${data.courses} active courses` : 'Loading...',
      icon: Users,
      tone: 'green',
      target: 'instructors' as ModuleKey,
    },
    {
      label: 'Room utilization',
      value: data ? `${data.room_utilization}%` : '—',
      change: data ? `${data.available_rooms}/${data.rooms} Building A & Virtual rooms` : 'Loading...',
      icon: DoorOpen,
      tone: 'rose',
      target: 'rooms' as ModuleKey,
    },
  ]

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
      <div className="page-heading">
        <div>
          <p className="eyebrow">ELSEWEDY UNIVERSITY OF TECHNOLOGY (SUT) · 2026 / 2027 (FALL)</p>
          <h1>Good morning, Abdrahman</h1>
          {data?.directory_meta && (
            <p className="heading-subtitle">
              {data.directory_meta.unique_rooms} unique Building A & Virtual rooms · {data.directory_meta.scheduled_sections_sis} SIS scheduled sections across {data.directory_meta.unique_courses} courses
            </p>
          )}
        </div>
        <div className="heading-actions">
          <button className="secondary" onClick={exportSummaryCsv}>
            <Download size={16} /> Export
          </button>
          <button className="primary" onClick={handleQuickGenerate} disabled={generating}>
            <WandSparkles size={16} /> {generating ? 'Generating...' : 'Generate timetable'}
          </button>
        </div>
      </div>

      <section className="metric-grid">
        {cards.map(({ label, value, change, icon: Icon, tone, target }) => (
          <article className="metric-card clickable" key={label} onClick={() => setActive(target)}>
            <div className={`metric-icon ${tone}`}><Icon size={19} /></div>
            <div>
              <span>{label}</span>
              <strong>{value}</strong>
              <small>{change}</small>
            </div>
            <MoreHorizontal className="card-more" size={18} />
          </article>
        ))}
      </section>

      <section className="dashboard-grid">
        <article className="panel activity-panel">
          <div className="panel-head">
            <div>
              <h2>Academic activity</h2>
              <p>Scheduled sessions across official teaching days</p>
            </div>
            <button className="filter-button" onClick={() => setActive('reports')}>
              View analytics <ChevronRight size={14} />
            </button>
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.activity || []}>
                <defs>
                  <linearGradient id="activity" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#d97757" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#d97757" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid var(--border)',
                    background: 'var(--surface)',
                    boxShadow: 'var(--shadow)',
                  }}
                />
                <Area type="monotone" dataKey="scheduled" stroke="#d97757" strokeWidth={2.5} fill="url(#activity)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="panel today-panel">
          <div className="panel-head">
            <div>
              <h2>Sunday schedule</h2>
              <p>Live sessions from master timetable</p>
            </div>
            <button className="text-button" onClick={() => setActive('timetable')}>
              Full grid
            </button>
          </div>
          <div className="today-list">
            {todayItems.slice(0, 4).map(item => (
              <div className="today-row" key={item.id}>
                <div className="time">
                  <strong>{formatTime(item.start)}</strong>
                  <span>{Math.round(item.duration * 60)}m</span>
                </div>
                <div className={`session-line ${item.color}`} />
                <div className="today-info">
                  <strong>{item.course} · {item.title}</strong>
                  <span><MapPin size={13} />{item.room}<i />{item.instructor}</span>
                </div>
              </div>
            ))}
            {!todayItems.length && <p className="empty-schedule">No sessions scheduled yet.</p>}
          </div>
        </article>
      </section>

      <section className="bottom-grid">
        <article className="panel alert-panel">
          <div className="panel-head">
            <div>
              <h2>Needs attention & engine status</h2>
              <p>Real-time constraint validation</p>
            </div>
            <button className="text-button" onClick={() => setActive('bylaw')}>
              Configure rules
            </button>
          </div>
          {(data?.alerts || []).map((alert, idx) => (
            <div className="alert-row" key={idx}>
              <div className={`alert-icon ${alert.type === 'ok' ? 'green' : alert.type === 'maintenance' ? 'amber' : ''}`}>
                {alert.type === 'ok' ? <ShieldCheck size={17} /> : <AlertTriangle size={17} />}
              </div>
              <div>
                <strong>{alert.title}</strong>
                <span>{alert.subtitle}</span>
              </div>
              <button onClick={() => setActive(alert.target)} aria-label="Open section">
                <ChevronRight size={16} />
              </button>
            </div>
          ))}
        </article>

        <article className="panel utilization-panel">
          <div className="panel-head">
            <div>
              <h2>Room utilization</h2>
              <p>By room type across floors</p>
            </div>
            <button className="text-button" onClick={() => setActive('rooms')}>
              Floor map
            </button>
          </div>
          <div className="util-row">
            <span>Lecture halls</span>
            <div><i style={{ width: `${data?.utilization_by_type.lecture ?? 0}%` }} /></div>
            <strong>{data?.utilization_by_type.lecture ?? 0}%</strong>
          </div>
          <div className="util-row">
            <span>Laboratories</span>
            <div><i style={{ width: `${data?.utilization_by_type.lab ?? 0}%` }} /></div>
            <strong>{data?.utilization_by_type.lab ?? 0}%</strong>
          </div>
          <div className="util-row">
            <span>Tutorial rooms</span>
            <div><i style={{ width: `${data?.utilization_by_type.tutorial ?? 0}%` }} /></div>
            <strong>{data?.utilization_by_type.tutorial ?? 0}%</strong>
          </div>
        </article>
      </section>
    </motion.div>
  )
}
