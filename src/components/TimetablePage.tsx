import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  AlertTriangle,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  Download,
  FileSpreadsheet,
  Lock,
  MapPin,
  Plus,
  Printer,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Unlock,
  WandSparkles,
  X,
} from 'lucide-react'
import { api } from '../api'
import { STUDY_PLAN, checkStudyPlan } from '../studyPlan'
import type {
  CourseItem,
  InstructorItem,
  ModuleKey,
  RoomMapItem,
  ScheduleEntry,
  TimetableResponse,
} from '../types'

type TimetableView = 'Week' | 'Day' | 'List' | 'Month' | 'Faculty' | 'Instructor' | 'Room' | 'Course' | 'Compact'
const timetableViews: TimetableView[] = ['Week', 'Day', 'List', 'Month', 'Faculty', 'Instructor', 'Room', 'Course', 'Compact']
const weekdayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday']
const daysShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu']

const formatTime = (hour: number) => {
  const whole = Math.floor(hour)
  const mins = Math.round((hour - whole) * 60)
  return `${String(whole).padStart(2, '0')}:${String(mins).padStart(2, '0')}`
}
const dateLabel = (date: Date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const weekLabel = (date: Date) => {
  const end = new Date(date)
  end.setDate(date.getDate() + 4)
  return `${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
}

export function TimetablePage({
  onNotify,
  onNavigate,
}: {
  onNotify: (msg: string, tone?: 'ok' | 'err') => void
  onNavigate: (k: ModuleKey) => void
}) {
  const [view, setView] = useState<TimetableView>('Week')
  const [weekStart, setWeekStart] = useState(() => new Date(2026, 10, 22))
  const [monthDate, setMonthDate] = useState(() => new Date(2026, 10, 1))
  const [selectedDay, setSelectedDay] = useState(0)
  const [query, setQuery] = useState('')
  const [facultyFilter, setFacultyFilter] = useState('')
  const [instructorFilter, setInstructorFilter] = useState('')
  const [roomFilter, setRoomFilter] = useState('')
  const [printMenuOpen, setPrintMenuOpen] = useState(false)

  const [ttData, setTtData] = useState<TimetableResponse | null>(null)
  const [courses, setCourses] = useState<CourseItem[]>([])
  const [instructors, setInstructors] = useState<InstructorItem[]>([])
  const [rooms, setRooms] = useState<RoomMapItem[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [respectLocked, setRespectLocked] = useState(true)
  const [showAuditDrawer, setShowAuditDrawer] = useState(false)
  const [editingEntry, setEditingEntry] = useState<ScheduleEntry | null>(null)
  const [addOpen, setAddOpen] = useState(false)

  const days = weekdayNames
  const hours = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17]

  const loadData = async () => {
    setLoading(true)
    try {
      const [tt, crs, inst, rm] = await Promise.all([
        api.getTimetable(),
        api.getCourses(),
        api.getInstructors(),
        api.getRoomMap(),
      ])
      setTtData(tt)
      setCourses(crs.items)
      setInstructors(inst.items)
      setRooms(rm.rooms)
    } catch (err: any) {
      onNotify(err.message || 'Failed to load timetable', 'err')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const schedule = ttData?.items || []

  const filteredSchedule = useMemo(
    () =>
      schedule.filter(item => {
        const fac = item.department || ''
        const matchesText = `${item.course} ${item.title} ${item.instructor} ${item.room} ${item.group} ${fac}`
          .toLowerCase()
          .includes(query.toLowerCase())
        return (
          matchesText &&
          (!facultyFilter || fac === facultyFilter) &&
          (!instructorFilter || item.instructor === instructorFilter) &&
          (!roomFilter || item.room === roomFilter)
        )
      }),
    [schedule, query, facultyFilter, instructorFilter, roomFilter],
  )

  const daySessions = filteredSchedule.filter(item => item.day === selectedDay).sort((a, b) => a.start - b.start)
  const monthStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1)
  const monthGridStart = new Date(monthStart)
  monthGridStart.setDate(monthStart.getDate() - monthStart.getDay())
  const monthDays = Array.from({ length: 35 }, (_, index) => {
    const date = new Date(monthGridStart)
    date.setDate(monthGridStart.getDate() + index)
    return date
  })

  const uniqueFaculties = Array.from(new Set(schedule.map(i => i.department || '').filter(Boolean))).sort()
  const uniqueInstructors = Array.from(new Set(schedule.map(i => i.instructor))).sort()
  const uniqueRooms = Array.from(new Set(schedule.map(i => i.room))).sort()

  const handleGenerate = async () => {
    setGenerating(true)
    try {
      const res = await api.generateTimetable({
        semester: 'Fall',
        academic_year: '2026/2027',
        respect_locked: respectLocked,
      })
      onNotify(res.message, res.conflicts === 0 ? 'ok' : 'err')
      await loadData()
    } catch (err: any) {
      onNotify(err.message || 'Failed to generate timetable', 'err')
    } finally {
      setGenerating(false)
    }
  }

  const handlePublish = async () => {
    try {
      const res = await api.publishTimetable()
      onNotify(`Timetable published! Soft score: ${res.soft_score}%`, 'ok')
      await loadData()
    } catch (err: any) {
      onNotify(err.message || 'Cannot publish timetable', 'err')
    }
  }

  const setWeekOffset = (offset: number) =>
    setWeekStart(current => {
      const next = new Date(current)
      next.setDate(next.getDate() + offset)
      return next
    })
  const setMonthOffset = (offset: number) =>
    setMonthDate(current => new Date(current.getFullYear(), current.getMonth() + offset, 1))

  const printCurrentView = () => {
    setPrintMenuOpen(false)
    window.print()
  }

  const exportCsv = () => {
    const rows = [
      ['Day', 'Course', 'Title', 'Start', 'End', 'Instructor', 'Room', 'Type', 'Group', 'Department', 'Locked'],
      ...filteredSchedule.map(item => [
        days[item.day],
        item.course,
        item.title,
        formatTime(item.start),
        formatTime(item.start + item.duration),
        item.instructor,
        item.room,
        item.type,
        item.group,
        item.department || '',
        item.locked ? 'Yes' : 'No',
      ]),
    ]
    const csv = rows.map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\r\n')
    const link = document.createElement('a')
    const downloadUrl = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    link.href = downloadUrl
    link.download = 'samt-timetable.csv'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000)
    setPrintMenuOpen(false)
  }

  const viewTitle = view === 'Week' ? 'Weekly timetable' : `${view} timetable`

  return (
    <motion.div className="timetable-page" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
      <div className="page-heading timetable-heading no-print">
        <div>
          <p className="eyebrow">CONSTRAINT-AWARE TIMETABLE ENGINE</p>
          <h1>{viewTitle}</h1>
        </div>
        <div className="heading-actions">
          <label className="lock-preserve-check" title="Rule H23: Preserve manually locked and shared sessions">
            <input type="checkbox" checked={respectLocked} onChange={e => setRespectLocked(e.target.checked)} />
            <span>Keep locked (H23)</span>
          </label>
          <button className="secondary" onClick={() => setAddOpen(true)}>
            <Plus size={15} /> Add session
          </button>
          <button className="primary" onClick={handleGenerate} disabled={generating}>
            <WandSparkles size={15} /> {generating ? 'Scheduling...' : 'Generate'}
          </button>
          <button className="secondary" onClick={handlePublish}>
            <Send size={15} /> Publish
          </button>
          <div className="print-menu-wrap">
            <button
              className="secondary"
              aria-expanded={printMenuOpen}
              onClick={() => setPrintMenuOpen(open => !open)}
            >
              <Download size={16} /> Export <ChevronDown size={14} />
            </button>
            {printMenuOpen && (
              <div className="print-menu">
                <button onClick={printCurrentView}><Printer size={15} /> Print</button>
                <button onClick={printCurrentView}><Download size={15} /> Download PDF <small>print dialog</small></button>
                <button onClick={exportCsv}><FileSpreadsheet size={15} /> Export CSV</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Validation & Score Banner */}
      {ttData && (
        <section className={`validation-banner panel no-print ${ttData.hard_violation_count === 0 ? 'valid' : 'invalid'}`}>
          <div className="validation-left">
            {ttData.hard_violation_count === 0 ? (
              <ShieldCheck size={18} style={{ color: '#718b70' }} />
            ) : (
              <AlertTriangle size={18} style={{ color: '#c27b62' }} />
            )}
            <div>
              <strong>
                {ttData.hard_violation_count === 0
                  ? 'All Hard Constraints Satisfied (0 Violations)'
                  : `${ttData.hard_violation_count} Hard Constraint Violation(s) Detected`}
              </strong>
              <span>
                Soft quality score: <b>{ttData.soft_score}%</b> · {schedule.filter(s => s.locked).length} locked · {schedule.filter(s => s.published).length} published
              </span>
            </div>
          </div>
          <div className="validation-actions">
            <button className="secondary" onClick={() => setShowAuditDrawer(v => !v)}>
              {showAuditDrawer ? 'Hide audit' : 'Constraint audit'}
            </button>
            <button className="text-button" onClick={() => onNavigate('bylaw')}>
              Edit rules →
            </button>
          </div>
        </section>
      )}

      {showAuditDrawer && ttData && (
        <section className="panel audit-drawer no-print">
          {ttData.conflicts.length > 0 && (
            <div className="audit-conflicts">
              <h3>Hard Violations</h3>
              {ttData.conflicts.map((c, i) => (
                <div className="audit-viol-row" key={i}>
                  <span className="rule-id-badge hard">{c.rule_id}</span>
                  <strong>{c.course}</strong>
                  <span>{c.message}</span>
                </div>
              ))}
            </div>
          )}
          <h3>Soft Goal Satisfaction Breakdown</h3>
          <div className="soft-audit-grid">
            {ttData.soft_breakdown.map(sb => (
              <div className="soft-audit-card" key={sb.rule_id}>
                <div className="soft-audit-top">
                  <span className="rule-id-badge soft">{sb.rule_id}</span>
                  <strong>{sb.score}%</strong>
                </div>
                <p>{sb.title}</p>
                <div className="floor-util-bar"><i style={{ width: `${sb.score}%` }} /></div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="panel no-print" dir="rtl" style={{ padding: 16, marginBottom: 12 }}>
        <strong>فحص الخطة الدراسية: </strong>
        {Object.keys(STUDY_PLAN).length === 0 ? (
          <span>لسه مفيش بيانات في src/studyPlan.ts</span>
        ) : (
          (() => {
            const issues = checkStudyPlan(courses, ttData?.items || [])
            return issues.length === 0 ? (
              <span>مفيش مشاكل في المواد المسجلة بالخطة</span>
            ) : (
              <ul>{issues.map(x => <li key={x}>{x}</li>)}</ul>
            )
          })()
        )}
      </section>

      <section className="timetable-toolbar no-print">
        <div className="date-nav">
          <button
            aria-label="Previous period"
            onClick={() => (view === 'Month' ? setMonthOffset(-1) : setWeekOffset(-7))}
          >
            <ChevronLeft size={16} />
          </button>
          <strong>
            {view === 'Month'
              ? monthStart.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
              : weekLabel(weekStart)}
          </strong>
          <button
            aria-label="Next period"
            onClick={() => (view === 'Month' ? setMonthOffset(1) : setWeekOffset(7))}
          >
            <ChevronRight size={16} />
          </button>
          <button
            className="today-button"
            onClick={() => {
              setWeekStart(new Date(2026, 10, 22))
              setMonthDate(new Date(2026, 10, 1))
              setSelectedDay(0)
            }}
          >
            Today
          </button>
        </div>
        <div className="view-switch" role="tablist" aria-label="Timetable view">
          {timetableViews.map(v => (
            <button
              role="tab"
              aria-selected={view === v}
              key={v}
              className={view === v ? 'selected' : ''}
              onClick={() => setView(v)}
            >
              {v}
            </button>
          ))}
        </div>
      </section>

      <section className="timetable-filters no-print">
        <label className="table-search">
          <Search size={16} />
          <input
            aria-label="Search timetable"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search course, instructor, room..."
          />
        </label>
        <select aria-label="Filter by faculty" value={facultyFilter} onChange={e => setFacultyFilter(e.target.value)}>
          <option value="">All faculties</option>
          {uniqueFaculties.map(item => <option key={item}>{item}</option>)}
        </select>
        <select aria-label="Filter by instructor" value={instructorFilter} onChange={e => setInstructorFilter(e.target.value)}>
          <option value="">All instructors</option>
          {uniqueInstructors.map(item => <option key={item}>{item}</option>)}
        </select>
        <select aria-label="Filter by room" value={roomFilter} onChange={e => setRoomFilter(e.target.value)}>
          <option value="">All rooms</option>
          {uniqueRooms.map(item => <option key={item}>{item}</option>)}
        </select>
        <span className="filter-count">{filteredSchedule.length} sessions · Click any session to edit/lock</span>
      </section>

      {loading ? (
        <div className="panel empty-schedule">Loading timetable...</div>
      ) : (
        <div className="print-area">
          <div className="print-heading">
            <strong>SAMT · {viewTitle}</strong>
            <span>
              {view === 'Month'
                ? monthStart.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                : weekLabel(weekStart)}
            </span>
          </div>

          {view === 'Week' && (
            <section className="calendar">
              <div className="calendar-header">
                <div className="timezone">GMT+2</div>
                {days.map((day, i) => (
                  <div key={day} className={i === selectedDay ? 'day today-day' : ''}>
                    <span>{day.slice(0, 3)}</span>
                    <strong>{new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + i).getDate()}</strong>
                  </div>
                ))}
              </div>
              <div className="calendar-body">
                <div className="time-axis">{hours.map(h => <div key={h}><span>{h}:00</span></div>)}</div>
                <div className="calendar-grid">
                  {days.map((day, di) => (
                    <div className="day-column" key={day}>
                      {hours.map(h => <div className="hour-line" key={h} />)}
                      {filteredSchedule
                        .filter(s => s.day === di)
                        .map(item => {
                          const top = (item.start - 8) * 64
                          const height = Math.max(44, item.duration * 64 - 6)
                          return (
                            <article
                              className={`calendar-card clickable ${item.color} ${item.has_conflict ? 'has-conflict' : ''}`}
                              style={{ top, height }}
                              key={item.id}
                              onClick={() => setEditingEntry(item)}
                            >
                              <div className="card-head-line">
                                <strong>{item.course}</strong>
                                {item.locked && <Lock size={10} />}
                              </div>
                              <span>{item.title}</span>
                              <small><MapPin size={11} />{item.room} · {item.group}</small>
                            </article>
                          )
                        })}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {view === 'Day' && (
            <section className="panel day-view">
              <div className="day-picker">
                {days.map((day, index) => (
                  <button
                    key={day}
                    className={selectedDay === index ? 'selected' : ''}
                    onClick={() => setSelectedDay(index)}
                  >
                    <span>{day}</span>
                    <strong>{dateLabel(new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + index))}</strong>
                  </button>
                ))}
              </div>
              <div className="day-schedule">
                <div className="day-view-heading">
                  <div>
                    <p className="eyebrow">
                      {dateLabel(new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + selectedDay))}
                    </p>
                    <h2>{days[selectedDay]} schedule</h2>
                  </div>
                  <span>{daySessions.length} sessions</span>
                </div>
                {daySessions.length ? (
                  daySessions.map(item => (
                    <article className={`day-session clickable ${item.color}`} key={item.id} onClick={() => setEditingEntry(item)}>
                      <div className="day-session-time">
                        <strong>{formatTime(item.start)}</strong>
                        <span>{formatTime(item.start + item.duration)}</span>
                      </div>
                      <div className="day-session-detail">
                        <strong>{item.course} · {item.title} {item.locked ? '🔒' : ''}</strong>
                        <span>{item.instructor} · {item.group}</span>
                        <small><MapPin size={13} />{item.room} · {item.type}</small>
                      </div>
                    </article>
                  ))
                ) : (
                  <p className="empty-schedule">No sessions scheduled for this day.</p>
                )}
              </div>
            </section>
          )}

          {view === 'List' && <ListSchedule entries={filteredSchedule} title="All scheduled sessions" onSelect={setEditingEntry} />}

          {view === 'Month' && (
            <section className="month-view panel">
              <div className="month-weekdays">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <strong key={day}>{day}</strong>)}
              </div>
              <div className="month-grid">
                {monthDays.map((date, index) => {
                  const inMonth = date.getMonth() === monthStart.getMonth()
                  const weekday = date.getDay()
                  const sessions = weekday < 5 ? filteredSchedule.filter(item => item.day === weekday) : []
                  return (
                    <article className={`month-cell ${inMonth ? '' : 'outside-month'}`} key={index}>
                      <strong className="month-date">{date.getDate()}</strong>
                      {sessions.slice(0, 2).map(item => (
                        <span className={`month-event clickable ${item.color}`} key={item.id} onClick={() => setEditingEntry(item)}>
                          {formatTime(item.start)} {item.course}
                        </span>
                      ))}
                      {sessions.length > 2 && <small>+{sessions.length - 2} more</small>}
                    </article>
                  )
                })}
              </div>
            </section>
          )}

          {view === 'Faculty' && (
            <section className="resource-groups">
              {groupBy(filteredSchedule, item => item.department || 'General').map(([dept, entries]) => (
                <section className="panel resource-group" key={dept}>
                  <div className="panel-head">
                    <div>
                      <h2>{dept}</h2>
                      <p>{entries.length} sessions · {new Set(entries.map(i => i.course)).size} courses</p>
                    </div>
                    <Building2 size={18} />
                  </div>
                  <SessionRows entries={entries} onSelect={setEditingEntry} />
                </section>
              ))}
            </section>
          )}

          {view === 'Instructor' && (
            <section className="resource-groups instructor-groups">
              {groupBy(filteredSchedule, item => item.instructor).map(([instructor, entries]) => {
                const hoursAssigned = entries.reduce((sum, item) => sum + item.duration, 0)
                return (
                  <article className="panel workload-card" key={instructor}>
                    <div className="workload-head">
                      <div className="avatar">
                        {instructor.replace(/^(Dr\.|Ms\.|Eng\.)\s*/, '').split(' ').map(p => p[0]).slice(0, 2).join('')}
                      </div>
                      <div>
                        <h2>{instructor}</h2>
                        <span>{entries[0].department || 'Faculty'}</span>
                      </div>
                      <strong>{hoursAssigned}h <small>/ 18h</small></strong>
                    </div>
                    <div className="workload-meter"><i style={{ width: `${Math.min((hoursAssigned / 18) * 100, 100)}%` }} /></div>
                    <p className="workload-caption">{entries.length} scheduled sessions this week</p>
                    <SessionRows entries={entries} onSelect={setEditingEntry} />
                  </article>
                )
              })}
            </section>
          )}

          {view === 'Room' && (
            <section className="resource-groups room-groups">
              {groupBy(filteredSchedule, item => item.room).map(([room, entries]) => {
                const hoursUsed = entries.reduce((sum, item) => sum + item.duration, 0)
                return (
                  <article className="panel room-card" key={room}>
                    <div className="room-card-head">
                      <div className="metric-icon blue"><DoorOpen size={18} /></div>
                      <div>
                        <h2>{room}</h2>
                        <span>{entries.length} sessions · {hoursUsed} hours booked</span>
                      </div>
                      <strong>{Math.round((hoursUsed / 40) * 100)}%<small>weekly use</small></strong>
                    </div>
                    <SessionRows entries={entries} onSelect={setEditingEntry} />
                  </article>
                )
              })}
            </section>
          )}

          {view === 'Course' && (
            <section className="resource-groups course-groups">
              {groupBy(filteredSchedule, item => item.course).map(([course, entries]) => (
                <section className="panel resource-group" key={course}>
                  <div className="panel-head">
                    <div>
                      <h2>{course} <span className="course-group-title">· {entries[0].title}</span></h2>
                      <p>{entries[0].department} · {entries.length} scheduled sessions</p>
                    </div>
                    <BookOpen size={18} />
                  </div>
                  <SessionRows entries={entries} onSelect={setEditingEntry} />
                </section>
              ))}
            </section>
          )}

          {view === 'Compact' && (
            <section className="panel compact-view">
              <div className="compact-title">
                <h2>Compact weekly schedule</h2>
                <span>Condensed view · {filteredSchedule.length} sessions</span>
              </div>
              <div className="compact-grid">
                {days.map((day, index) => (
                  <section className="compact-day" key={day}>
                    <h3>{day}</h3>
                    {filteredSchedule
                      .filter(item => item.day === index)
                      .sort((a, b) => a.start - b.start)
                      .map(item => (
                        <article className={`compact-session clickable ${item.color}`} key={item.id} onClick={() => setEditingEntry(item)}>
                          <strong>{formatTime(item.start)}–{formatTime(item.start + item.duration)}</strong>
                          <b>{item.course} {item.locked ? '🔒' : ''}</b>
                          <span>{item.room} · {item.instructor}</span>
                        </article>
                      ))}
                  </section>
                ))}
              </div>
            </section>
          )}

          {!filteredSchedule.length && (
            <section className="panel empty-schedule">No timetable sessions match these search and filter selections.</section>
          )}
        </div>
      )}

      {editingEntry && (
        <EditSessionModal
          entry={editingEntry}
          rooms={rooms}
          instructors={instructors}
          onClose={() => setEditingEntry(null)}
          onSaved={async msg => {
            setEditingEntry(null)
            onNotify(msg, 'ok')
            await loadData()
          }}
          onError={msg => onNotify(msg, 'err')}
        />
      )}

      {addOpen && (
        <AddSessionModal
          courses={courses}
          rooms={rooms}
          instructors={instructors}
          onClose={() => setAddOpen(false)}
          onSaved={async () => {
            setAddOpen(false)
            onNotify('Session scheduled and validated', 'ok')
            await loadData()
          }}
          onError={msg => onNotify(msg, 'err')}
        />
      )}
    </motion.div>
  )
}

function groupBy(entries: ScheduleEntry[], keyFor: (entry: ScheduleEntry) => string) {
  const groups = new Map<string, ScheduleEntry[]>()
  entries.forEach(entry => {
    const key = keyFor(entry)
    groups.set(key, [...(groups.get(key) || []), entry])
  })
  return Array.from(groups.entries())
}

function SessionRows({ entries, onSelect }: { entries: ScheduleEntry[]; onSelect: (e: ScheduleEntry) => void }) {
  return (
    <div className="session-rows">
      {[...entries]
        .sort((a, b) => a.day - b.day || a.start - b.start)
        .map(item => (
          <div className="session-row clickable" key={item.id} onClick={() => onSelect(item)}>
            <strong>{daysShort[item.day]} · {formatTime(item.start)}</strong>
            <span><b>{item.course}</b> {item.title}</span>
            <span>{item.instructor}</span>
            <span><MapPin size={12} />{item.room}</span>
          </div>
        ))}
    </div>
  )
}

function ListSchedule({
  entries,
  title,
  onSelect,
}: {
  entries: ScheduleEntry[]
  title: string
  onSelect: (e: ScheduleEntry) => void
}) {
  return (
    <section className="panel list-view">
      <div className="panel-head">
        <div>
          <h2>{title}</h2>
          <p>{entries.length} sessions</p>
        </div>
      </div>
      <table>
        <thead>
          <tr><th>Course</th><th>Time</th><th>Instructor</th><th>Room</th><th>Type</th><th>Status</th></tr>
        </thead>
        <tbody>
          {entries.map(s => (
            <tr key={s.id} className="clickable" onClick={() => onSelect(s)}>
              <td><strong>{s.course} {s.locked ? '🔒' : ''}</strong><span>{s.title}</span></td>
              <td>{daysShort[s.day]} · {formatTime(s.start)}–{formatTime(s.start + s.duration)}</td>
              <td>{s.instructor}</td>
              <td>{s.room}</td>
              <td><b className={`type-pill ${s.type.toLowerCase()}`}>{s.type}</b></td>
              <td>
                {s.has_conflict ? (
                  <span className="status-err"><AlertTriangle size={12} /> Violation</span>
                ) : (
                  <span className="status-ok"><Check size={12} /> Valid</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

function EditSessionModal({
  entry,
  rooms,
  instructors,
  onClose,
  onSaved,
  onError,
}: {
  entry: ScheduleEntry
  rooms: RoomMapItem[]
  instructors: InstructorItem[]
  onClose: () => void
  onSaved: (msg: string) => void
  onError: (msg: string) => void
}) {
  const [day, setDay] = useState(entry.day)
  const [startHour, setStartHour] = useState(entry.start)
  const [roomId, setRoomId] = useState(entry.room_id || rooms[0]?.id || 1)
  const [instructorId, setInstructorId] = useState(entry.instructor_id || instructors[0]?.id || 1)
  const [locked, setLocked] = useState(Boolean(entry.locked))
  const [saving, setSaving] = useState(false)

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.patchTimetableEntry(entry.id, {
        day,
        start_hour: startHour,
        room_id: roomId,
        instructor_id: instructorId,
        locked,
      })
      onSaved(`Updated ${entry.course} (${weekdayNames[day]} ${formatTime(startHour)})`)
    } catch (err: any) {
      onError(err.message || 'Move violates hard constraints')
    } finally {
      setSaving(false)
    }
  }

  const toggleLockOnly = async () => {
    setSaving(true)
    try {
      await api.patchTimetableEntry(entry.id, { locked: !locked })
      onSaved(`${entry.course} ${!locked ? 'locked (H23)' : 'unlocked'}`)
    } catch (err: any) {
      onError(err.message || 'Could not toggle lock')
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    setSaving(true)
    try {
      await api.deleteTimetableEntry(entry.id)
      onSaved(`Removed ${entry.course} session`)
    } catch (err: any) {
      onError(err.message || 'Delete failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <form className="modal-card" onMouseDown={e => e.stopPropagation()} onSubmit={save}>
        <div className="modal-head">
          <div>
            <p className="eyebrow">EDIT & VALIDATE SESSION</p>
            <h2>{entry.course} · {entry.title}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="modal-body form-grid">
          <label>
            <span>Day</span>
            <select value={day} onChange={e => setDay(Number(e.target.value))}>
              {weekdayNames.map((d, i) => <option key={d} value={i}>{d}</option>)}
            </select>
          </label>
          <label>
            <span>Start Hour</span>
            <select value={startHour} onChange={e => setStartHour(Number(e.target.value))}>
              {[8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 12.5, 13, 13.5, 14, 14.5, 15, 15.5, 16].map(h => (
                <option key={h} value={h}>{formatTime(h)}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Room</span>
            <select value={roomId} onChange={e => setRoomId(Number(e.target.value))}>
              {rooms.map(r => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.room_type}, {r.capacity} seats){r.maintenance ? ' [Maint]' : ''}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Instructor</span>
            <select value={instructorId} onChange={e => setInstructorId(Number(e.target.value))}>
              {instructors.map(i => (
                <option key={i.id} value={i.id}>{i.name} ({i.role})</option>
              ))}
            </select>
          </label>
          <label className="full-span checkbox-inline">
            <input type="checkbox" checked={locked} onChange={e => setLocked(e.target.checked)} />
            <span>Lock this session (H23: preserved during future auto-generation)</span>
          </label>
        </div>
        <div className="modal-foot between">
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="secondary danger-text" onClick={remove} disabled={saving}>
              <Trash2 size={14} /> Delete
            </button>
            <button type="button" className="secondary" onClick={toggleLockOnly} disabled={saving}>
              {locked ? <Unlock size={14} /> : <Lock size={14} />} {locked ? 'Unlock' : 'Lock'}
            </button>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary" disabled={saving}>
              <CheckCircle2 size={14} /> {saving ? 'Validating...' : 'Save move'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}

function AddSessionModal({
  courses,
  rooms,
  instructors,
  onClose,
  onSaved,
  onError,
}: {
  courses: CourseItem[]
  rooms: RoomMapItem[]
  instructors: InstructorItem[]
  onClose: () => void
  onSaved: () => void
  onError: (msg: string) => void
}) {
  const [courseId, setCourseId] = useState(courses[0]?.id || 1)
  const [instructorId, setInstructorId] = useState(instructors[0]?.id || 1)
  const [roomId, setRoomId] = useState(rooms[0]?.id || 1)
  const [group, setGroup] = useState('CS-L2-G1')
  const [sessionType, setSessionType] = useState('LEC')
  const [day, setDay] = useState(0)
  const [startHour, setStartHour] = useState(8.5)
  const [locked, setLocked] = useState(true)
  const [saving, setSaving] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.createTimetableEntry({
        course_id: courseId,
        instructor_id: instructorId,
        room_id: roomId,
        student_group: group,
        session_type: sessionType,
        day,
        start_hour: startHour,
        locked,
      })
      onSaved()
    } catch (err: any) {
      onError(err.message || 'Could not add session')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <form className="modal-card" onMouseDown={e => e.stopPropagation()} onSubmit={submit}>
        <div className="modal-head">
          <div>
            <p className="eyebrow">MANUAL SCHEDULING</p>
            <h2>Add & Validate Session</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="modal-body form-grid">
          <label>
            <span>Course</span>
            <select value={courseId} onChange={e => setCourseId(Number(e.target.value))}>
              {courses.map(c => <option key={c.id} value={c.id}>{c.code} · {c.name}</option>)}
            </select>
          </label>
          <label>
            <span>Session Type</span>
            <select value={sessionType} onChange={e => setSessionType(e.target.value)}>
              <option value="LEC">Lecture (LEC)</option>
              <option value="LAB">Laboratory (LAB)</option>
              <option value="Tutorial">Tutorial</option>
            </select>
          </label>
          <label>
            <span>Instructor</span>
            <select value={instructorId} onChange={e => setInstructorId(Number(e.target.value))}>
              {instructors.map(i => <option key={i.id} value={i.id}>{i.name} ({i.role})</option>)}
            </select>
          </label>
          <label>
            <span>Room</span>
            <select value={roomId} onChange={e => setRoomId(Number(e.target.value))}>
              {rooms.map(r => <option key={r.id} value={r.id}>{r.name} ({r.room_type}, {r.capacity})</option>)}
            </select>
          </label>
          <label>
            <span>Day</span>
            <select value={day} onChange={e => setDay(Number(e.target.value))}>
              {weekdayNames.map((d, i) => <option key={d} value={i}>{d}</option>)}
            </select>
          </label>
          <label>
            <span>Start Hour</span>
            <select value={startHour} onChange={e => setStartHour(Number(e.target.value))}>
              {[8.5, 10, 11.5, 13.5, 15].map(h => <option key={h} value={h}>{formatTime(h)}</option>)}
            </select>
          </label>
          <label className="full-span">
            <span>Student Group</span>
            <input required value={group} onChange={e => setGroup(e.target.value)} />
          </label>
          <label className="full-span checkbox-inline">
            <input type="checkbox" checked={locked} onChange={e => setLocked(e.target.checked)} />
            <span>Lock session (H23)</span>
          </label>
        </div>
        <div className="modal-foot">
          <button type="button" className="secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary" disabled={saving}>
            <Plus size={15} /> {saving ? 'Checking constraints...' : 'Add session'}
          </button>
        </div>
      </form>
    </div>
  )
}
