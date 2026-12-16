import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  GraduationCap,
  Languages,
  LayoutDashboard,
  Menu,
  Moon,
  Scale,
  Search,
  Sun,
  Users,
  X,
} from 'lucide-react'
import { api } from './api'
import { OverviewPage } from './components/OverviewPage'
import { TimetablePage } from './components/TimetablePage'
import { RoomMapPage } from './components/RoomMapPage'
import { RulesSettingsPage } from './components/RulesSettingsPage'
import { CoursesPage, FacultiesPage, InstructorsPage, ReportsPage, StudentsPage } from './components/DataModules'
import type { ModuleKey } from './types'

const nav = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'timetable', label: 'Timetables', icon: CalendarDays, badge: 'Live' },
  { key: 'rooms', label: 'Rooms & Map', icon: DoorOpen },
  { key: 'bylaw', label: 'Rules & Bylaws', icon: Scale, badge: '46' },
  { key: 'courses', label: 'Courses', icon: BookOpen },
  { key: 'instructors', label: 'Instructors', icon: Users },
  { key: 'students', label: 'Students', icon: GraduationCap },
  { key: 'faculties', label: 'Faculties', icon: Building2 },
  { key: 'reports', label: 'Reports', icon: ChartNoAxesCombined },
] as const

type RoleName = 'Administrator' | 'Instructor' | 'Student'

function App() {
  const [active, setActive] = useState<ModuleKey>('overview')
  const [dark, setDark] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [rtl, setRtl] = useState(false)
  const [globalSearch, setGlobalSearch] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [role, setRole] = useState<RoleName>('Administrator')
  const [toast, setToast] = useState<{ msg: string; tone: 'ok' | 'err' } | null>(null)
  const [alerts, setAlerts] = useState<Array<{ title: string; subtitle: string; target: ModuleKey }>>([])

  const notify = (msg: string, tone: 'ok' | 'err' = 'ok') => {
    setToast({ msg, tone })
  }

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 4000)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])

  useEffect(() => {
    document.documentElement.dir = rtl ? 'rtl' : 'ltr'
  }, [rtl])

  useEffect(() => {
    api.getDashboard().then(d => setAlerts(d.alerts || [])).catch(() => {})
  }, [active])

  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [])

  const profileInfo =
    role === 'Administrator'
      ? { name: 'Abdrahman', initial: 'A', subtitle: 'Administrator' }
      : role === 'Instructor'
        ? { name: 'Dr. Omar Hassan', initial: 'O', subtitle: 'Instructor' }
        : { name: 'Yara Adel', initial: 'Y', subtitle: 'Student · L3' }

  return (
    <div className={`app-shell ${collapsed ? 'collapsed' : ''} ${mobileMenuOpen ? 'mobile-open' : ''}`}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">S</div>
          {!collapsed && (
            <div>
              <strong>SAMT</strong>
              <span>SUT · Fall 2026</span>
            </div>
          )}
        </div>
        <nav>
          {nav.map(item => {
            const { key, label, icon: Icon } = item
            const badge = 'badge' in item ? item.badge : undefined
            return (
              <button
                key={key}
                className={active === key ? 'nav-item active' : 'nav-item'}
                onClick={() => {
                  setActive(key)
                  setMobileMenuOpen(false)
                }}
                title={collapsed ? label : undefined}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{label}</span>
                {badge && !collapsed && <b>{badge}</b>}
              </button>
            )
          })}
        </nav>
        <div className="sidebar-foot">
          <button className="nav-item" onClick={() => setCollapsed(!collapsed)} title="Toggle sidebar">
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />} {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>

      <main>
        <header className="topbar">
          <button
            className="mobile-menu"
            aria-label="Toggle navigation"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(open => !open)}
          >
            <Menu size={20} />
          </button>
          <div className="search-trigger" onClick={() => setSearchOpen(true)}>
            <Search size={17} />
            <span>Search courses, rooms, rules...</span>
            <kbd>⌘ K</kbd>
          </div>
          <div className="top-actions">
            <button onClick={() => setDark(!dark)} aria-label="Toggle theme">
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button onClick={() => setRtl(!rtl)} aria-label="Toggle language direction">
              <Languages size={18} />
            </button>
            <div style={{ position: 'relative' }}>
              <button className="notification" onClick={() => { setNotifOpen(o => !o); setProfileOpen(false) }} aria-label="Notifications">
                <Bell size={18} />
                {alerts.length > 0 && <i />}
              </button>
              {notifOpen && (
                <div className="popover-menu">
                  <div className="popover-head">System Alerts</div>
                  {alerts.map((a, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setActive(a.target)
                        setNotifOpen(false)
                      }}
                    >
                      <strong>{a.title}</strong>
                      <small>{a.subtitle}</small>
                    </button>
                  ))}
                  {!alerts.length && <div className="popover-empty">All systems healthy</div>}
                </div>
              )}
            </div>
            <div style={{ position: 'relative' }}>
              <div className="profile clickable" onClick={() => { setProfileOpen(o => !o); setNotifOpen(false) }}>
                <div className="avatar">{profileInfo.initial}</div>
                <div>
                  <strong>{profileInfo.name}</strong>
                  <span>{profileInfo.subtitle}</span>
                </div>
                <ChevronDown size={15} />
              </div>
              {profileOpen && (
                <div className="popover-menu">
                  <div className="popover-head">Switch View Role</div>
                  {(['Administrator', 'Instructor', 'Student'] as RoleName[]).map(r => (
                    <button
                      key={r}
                      className={role === r ? 'active-role' : ''}
                      onClick={() => {
                        setRole(r)
                        setProfileOpen(false)
                        notify(`Switched workspace view to ${r}`, 'ok')
                      }}
                    >
                      <strong>{r}</strong>
                      <small>{r === 'Administrator' ? 'Full engine & rules access' : r === 'Instructor' ? 'Schedule & availability' : 'Cohort timetable & rooms'}</small>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="content">
          {active === 'overview' && <OverviewPage setActive={setActive} onNotify={notify} />}
          {active === 'timetable' && <TimetablePage onNotify={notify} onNavigate={setActive} />}
          {active === 'rooms' && <RoomMapPage onNotify={notify} />}
          {active === 'bylaw' && <RulesSettingsPage onNotify={notify} onNavigateTimetable={() => setActive('timetable')} />}
          {active === 'courses' && <CoursesPage onNotify={notify} />}
          {active === 'instructors' && <InstructorsPage onNotify={notify} />}
          {active === 'students' && <StudentsPage onNotify={notify} />}
          {active === 'faculties' && <FacultiesPage onNotify={notify} />}
          {active === 'reports' && <ReportsPage onNotify={notify} />}
        </div>
      </main>

      {searchOpen && (
        <SearchDialog
          value={globalSearch}
          setValue={setGlobalSearch}
          onNavigate={target => {
            setActive(target)
            setSearchOpen(false)
          }}
          close={() => setSearchOpen(false)}
        />
      )}

      {toast && (
        <div className={`toast-banner ${toast.tone}`} role="status">
          <span>{toast.msg}</span>
          <button onClick={() => setToast(null)} aria-label="Dismiss"><X size={14} /></button>
        </div>
      )}
    </div>
  )
}

function SearchDialog({
  value,
  setValue,
  onNavigate,
  close,
}: {
  value: string
  setValue: (v: string) => void
  onNavigate: (target: ModuleKey) => void
  close: () => void
}) {
  const [items, setItems] = useState<Array<{ label: string; category: string; target: ModuleKey }>>([])

  useEffect(() => {
    let alive = true
    Promise.all([api.getCourses(), api.getInstructors(), api.getRoomMap(), api.getRules()])
      .then(([crs, inst, rm, rules]) => {
        if (!alive) return
        const next: Array<{ label: string; category: string; target: ModuleKey }> = [
          { label: 'Weekly Timetable Grid', category: 'Timetables', target: 'timetable' },
          { label: 'Campus Floor Map & Availability', category: 'Rooms', target: 'rooms' },
          { label: 'Hard & Soft Rules Settings (H1–H29, S1–S17)', category: 'Rules', target: 'bylaw' },
          ...crs.items.slice(0, 12).map(c => ({ label: `${c.code} — ${c.name}`, category: 'Course', target: 'courses' as ModuleKey })),
          ...inst.items.slice(0, 10).map(i => ({ label: `${i.name} (${i.role})`, category: 'Instructor', target: 'instructors' as ModuleKey })),
          ...rm.rooms.slice(0, 12).map(r => ({ label: `${r.name} — ${r.floor_label}`, category: 'Room', target: 'rooms' as ModuleKey })),
          ...rules.rules.slice(0, 15).map(r => ({ label: `${r.rule_id} — ${r.title}`, category: 'Rule', target: 'bylaw' as ModuleKey })),
        ]
        setItems(next)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  const matches = items
    .filter(item => `${item.label} ${item.category}`.toLowerCase().includes(value.toLowerCase()))
    .slice(0, 10)

  return (
    <div className="modal-backdrop" onMouseDown={close}>
      <motion.div
        className="command-dialog"
        initial={{ opacity: 0, y: -12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        onMouseDown={e => e.stopPropagation()}
      >
        <div className="command-input">
          <Search size={18} />
          <input
            autoFocus
            value={value}
            onChange={e => setValue(e.target.value)}
            placeholder="Search courses, instructors, rooms, rules (H11, S3)..."
          />
          <button onClick={close}><X size={15} /></button>
        </div>
        <div className="command-results">
          {matches.map((r, i) => (
            <button key={i} onClick={() => onNavigate(r.target)}>
              <Search size={14} />
              <span>{r.label}</span>
              <small className="cmd-cat">{r.category}</small>
              <ChevronRight size={14} />
            </button>
          ))}
          {!matches.length && <div className="popover-empty">No matching records found.</div>}
        </div>
      </motion.div>
    </div>
  )
}

export default App
