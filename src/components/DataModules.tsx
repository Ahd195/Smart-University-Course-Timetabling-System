import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  CheckCircle2,
  Download,
  Edit3,
  Plus,
  Printer,
  Search,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { api } from '../api'
import type { CourseItem, FacultyItem, InstructorItem, ReportsData, StudentItem } from '../types'

const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu']

function exportTableCsv(filename: string, headers: string[], rows: (string | number | boolean)[][]) {
  const csv = [headers, ...rows]
    .map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
    .join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function CoursesPage({ onNotify }: { onNotify: (msg: string, tone?: 'ok' | 'err') => void }) {
  const [items, setItems] = useState<CourseItem[]>([])
  const [query, setQuery] = useState('')
  const [deptFilter, setDeptFilter] = useState('')
  const [modalCourse, setModalCourse] = useState<Partial<CourseItem> | null>(null)

  const load = async () => {
    try {
      const res = await api.getCourses()
      setItems(res.items)
    } catch (err: any) {
      onNotify(err.message || 'Failed to load courses', 'err')
    }
  }

  useEffect(() => {
    load()
  }, [])

  const depts = useMemo(() => Array.from(new Set(items.map(i => i.department))).sort(), [items])
  const filtered = useMemo(
    () =>
      items.filter(
        c =>
          (!deptFilter || c.department === deptFilter) &&
          `${c.code} ${c.name} ${c.department} ${c.course_type} ${c.required_equipment}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [items, query, deptFilter],
  )

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!modalCourse) return
    try {
      const payload = {
        code: (modalCourse.code || '').trim().toUpperCase(),
        name: (modalCourse.name || '').trim(),
        credit_hours: Number(modalCourse.credit_hours || 3),
        course_type: modalCourse.course_type || 'LEC',
        department: modalCourse.department || 'Computer Science',
        level: Number(modalCourse.level || 1),
        shared: Boolean(modalCourse.shared),
        group_size: Number(modalCourse.group_size || 45),
        required_equipment: modalCourse.required_equipment || '',
        has_lab: Boolean(modalCourse.has_lab),
        week_pattern: modalCourse.week_pattern || 'All',
      }
      if (modalCourse.id) {
        await api.updateCourse(modalCourse.id, payload)
        onNotify(`Updated ${payload.code}`, 'ok')
      } else {
        await api.createCourse(payload)
        onNotify(`Created ${payload.code}`, 'ok')
      }
      setModalCourse(null)
      await load()
    } catch (err: any) {
      onNotify(err.message || 'Could not save course', 'err')
    }
  }

  const remove = async (c: CourseItem) => {
    try {
      await api.deleteCourse(c.id)
      onNotify(`Deleted ${c.code}`, 'ok')
      await load()
    } catch (err: any) {
      onNotify(err.message || 'Could not delete course', 'err')
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
      <div className="page-heading">
        <div>
          <p className="eyebrow">UNIVERSITY DATA</p>
          <h1>Courses</h1>
          <p className="heading-subtitle">SUT Fall 2026/2027 catalogue — 94 courses mapped to Building A rooms, group sizes (H4), and lab pairings (H21)</p>
        </div>
        <div className="heading-actions">
          <button
            className="secondary"
            onClick={() =>
              exportTableCsv(
                'samt-courses.csv',
                ['Code', 'Name', 'Department', 'Level', 'Type', 'Group Size', 'Equipment', 'Shared'],
                filtered.map(c => [c.code, c.name, c.department, c.level, c.course_type, c.group_size, c.required_equipment, c.shared]),
              )
            }
          >
            <Download size={16} /> Export
          </button>
          <button
            className="primary"
            onClick={() =>
              setModalCourse({
                code: '',
                name: '',
                credit_hours: 3,
                course_type: 'LEC',
                department: 'Computer Science',
                level: 2,
                shared: false,
                group_size: 45,
                required_equipment: '',
                has_lab: false,
                week_pattern: 'All',
              })
            }
          >
            <Plus size={16} /> Add course
          </button>
        </div>
      </div>

      <section className="panel data-panel">
        <div className="table-toolbar">
          <div className="table-search">
            <Search size={16} />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search courses..." />
          </div>
          <select className="toolbar-select" value={deptFilter} onChange={e => setDeptFilter(e.target.value)}>
            <option value="">All departments</option>
            {depts.map(d => <option key={d}>{d}</option>)}
          </select>
        </div>
        <table>
          <thead>
            <tr>
              <th>Code</th>
              <th>Course name</th>
              <th>Department</th>
              <th>Level</th>
              <th>Type</th>
              <th>Group Size</th>
              <th>Flags</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr key={c.id}>
                <td><strong>{c.code}</strong></td>
                <td>{c.name}</td>
                <td>{c.department}</td>
                <td>Level {c.level}</td>
                <td><b className={`type-pill ${c.course_type.toLowerCase()}`}>{c.course_type}</b></td>
                <td>{c.group_size} students</td>
                <td>
                  {c.shared && <span className="mini-tag">Shared (H26)</span>}
                  {c.has_lab && <span className="mini-tag">+Lab (H21)</span>}
                  {c.hosted_rooms && c.hosted_rooms.length > 0 && (
                    <span className="mini-tag" title={c.hosted_rooms.join(', ')}>
                      {c.hosted_rooms.length} room{c.hosted_rooms.length > 1 ? 's' : ''} ({c.hosted_rooms.slice(0, 2).join(', ')}{c.hosted_rooms.length > 2 ? '…' : ''})
                    </span>
                  )}
                  {c.required_equipment && <span className="mini-tag">{c.required_equipment}</span>}
                </td>
                <td>
                  <div className="row-actions">
                    <button className="icon-button" onClick={() => setModalCourse(c)} aria-label="Edit course"><Edit3 size={14} /></button>
                    <button className="icon-button" onClick={() => remove(c)} aria-label="Delete course"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {modalCourse && (
        <div className="modal-backdrop" onMouseDown={() => setModalCourse(null)}>
          <form className="modal-card" onMouseDown={e => e.stopPropagation()} onSubmit={save}>
            <div className="modal-head">
              <div>
                <p className="eyebrow">COURSE CATALOGUE</p>
                <h2>{modalCourse.id ? `Edit ${modalCourse.code}` : 'Add Course'}</h2>
              </div>
              <button type="button" className="icon-button" onClick={() => setModalCourse(null)}><X size={16} /></button>
            </div>
            <div className="modal-body form-grid">
              <label>
                <span>Course Code</span>
                <input required value={modalCourse.code || ''} onChange={e => setModalCourse(c => ({ ...c, code: e.target.value }))} placeholder="CET350" />
              </label>
              <label>
                <span>Course Name</span>
                <input required value={modalCourse.name || ''} onChange={e => setModalCourse(c => ({ ...c, name: e.target.value }))} />
              </label>
              <label>
                <span>Department</span>
                <input required value={modalCourse.department || ''} onChange={e => setModalCourse(c => ({ ...c, department: e.target.value }))} />
              </label>
              <label>
                <span>Session Type</span>
                <select value={modalCourse.course_type || 'LEC'} onChange={e => setModalCourse(c => ({ ...c, course_type: e.target.value }))}>
                  <option value="LEC">Lecture (LEC)</option>
                  <option value="LAB">Laboratory (LAB)</option>
                  <option value="Tutorial">Tutorial</option>
                </select>
              </label>
              <label>
                <span>Level</span>
                <input type="number" min={1} max={5} value={modalCourse.level || 1} onChange={e => setModalCourse(c => ({ ...c, level: Number(e.target.value) }))} />
              </label>
              <label>
                <span>Group Size (H4)</span>
                <input type="number" min={10} max={500} value={modalCourse.group_size || 45} onChange={e => setModalCourse(c => ({ ...c, group_size: Number(e.target.value) }))} />
              </label>
              <label className="full-span">
                <span>Required Lab Equipment (H6)</span>
                <input value={modalCourse.required_equipment || ''} onChange={e => setModalCourse(c => ({ ...c, required_equipment: e.target.value }))} placeholder="Computer Lab, Circuit Bench..." />
              </label>
              <label className="checkbox-inline">
                <input type="checkbox" checked={Boolean(modalCourse.shared)} onChange={e => setModalCourse(c => ({ ...c, shared: e.target.checked }))} />
                <span>Cross-faculty shared (H26)</span>
              </label>
              <label className="checkbox-inline">
                <input type="checkbox" checked={Boolean(modalCourse.has_lab)} onChange={e => setModalCourse(c => ({ ...c, has_lab: e.target.checked }))} />
                <span>Includes paired Lab (H21)</span>
              </label>
            </div>
            <div className="modal-foot">
              <button type="button" className="secondary" onClick={() => setModalCourse(null)}>Cancel</button>
              <button type="submit" className="primary">Save course</button>
            </div>
          </form>
        </div>
      )}
    </motion.div>
  )
}

export function InstructorsPage({ onNotify }: { onNotify: (msg: string, tone?: 'ok' | 'err') => void }) {
  const [items, setItems] = useState<InstructorItem[]>([])
  const [query, setQuery] = useState('')
  const [modalInst, setModalInst] = useState<Partial<InstructorItem> | null>(null)

  const load = async () => {
    try {
      const res = await api.getInstructors()
      setItems(res.items)
    } catch (err: any) {
      onNotify(err.message || 'Failed to load instructors', 'err')
    }
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = useMemo(
    () =>
      items.filter(i =>
        `${i.name} ${i.role} ${i.department}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [items, query],
  )

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!modalInst) return
    try {
      const payload = {
        name: (modalInst.name || '').trim(),
        role: modalInst.role || 'Full-time',
        department: modalInst.department || 'Computer Science',
        max_hours: Number(modalInst.max_hours || 18),
        research_day: modalInst.research_day ?? null,
        available_days: modalInst.available_days || '0,1,2,3,4',
        preferred_time: modalInst.preferred_time || 'Any',
      }
      if (modalInst.id) {
        await api.updateInstructor(modalInst.id, payload)
        onNotify(`Updated ${payload.name}`, 'ok')
      } else {
        await api.createInstructor(payload)
        onNotify(`Added ${payload.name}`, 'ok')
      }
      setModalInst(null)
      await load()
    } catch (err: any) {
      onNotify(err.message || 'Could not save instructor', 'err')
    }
  }

  const remove = async (inst: InstructorItem) => {
    try {
      await api.deleteInstructor(inst.id)
      onNotify(`Removed ${inst.name}`, 'ok')
      await load()
    } catch (err: any) {
      onNotify(err.message || 'Could not delete instructor', 'err')
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
      <div className="page-heading">
        <div>
          <p className="eyebrow">ACADEMIC STAFF</p>
          <h1>Instructors & Availability</h1>
          <p className="heading-subtitle">Research Days (H13/S8), Part-time contract days (H14/S7), weekly load caps (H16), and time-of-day preferences (S17)</p>
        </div>
        <div className="heading-actions">
          <button
            className="secondary"
            onClick={() =>
              exportTableCsv(
                'samt-instructors.csv',
                ['Name', 'Role', 'Department', 'Assigned', 'Max Hours', 'Research Day', 'Available Days', 'Preferred Time'],
                filtered.map(i => [
                  i.name,
                  i.role,
                  i.department,
                  i.assigned_hours ?? i.weekly_hours,
                  i.max_hours,
                  i.research_day !== null ? DAYS_SHORT[i.research_day] : 'None',
                  i.available_days,
                  i.preferred_time,
                ]),
              )
            }
          >
            <Download size={16} /> Export
          </button>
          <button
            className="primary"
            onClick={() =>
              setModalInst({
                name: '',
                role: 'Full-time',
                department: 'Computer Science',
                max_hours: 18,
                research_day: 4,
                available_days: '0,1,2,3',
                preferred_time: 'Any',
              })
            }
          >
            <Plus size={16} /> Add instructor
          </button>
        </div>
      </div>

      <section className="panel data-panel">
        <div className="table-toolbar">
          <div className="table-search">
            <Search size={16} />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search instructors..." />
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Instructor</th>
              <th>Role</th>
              <th>Department</th>
              <th>Weekly Load</th>
              <th>Research Day</th>
              <th>Available Days</th>
              <th>Time Pref</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(i => {
              const availLabels = (i.available_days || '0,1,2,3,4')
                .split(',')
                .filter(Boolean)
                .map(d => DAYS_SHORT[Number(d)] || d)
                .join(', ')
              return (
                <tr key={i.id}>
                  <td><strong>{i.name}</strong></td>
                  <td>{i.role}</td>
                  <td>{i.department}</td>
                  <td>{i.assigned_hours ?? i.weekly_hours} / {i.max_hours}h</td>
                  <td>{i.research_day !== null && i.research_day !== undefined ? DAYS_SHORT[i.research_day] : '—'}</td>
                  <td>{availLabels}</td>
                  <td>{i.preferred_time}</td>
                  <td>
                    <div className="row-actions">
                      <button className="icon-button" onClick={() => setModalInst(i)} aria-label="Edit instructor"><Edit3 size={14} /></button>
                      <button className="icon-button" onClick={() => remove(i)} aria-label="Delete instructor"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </section>

      {modalInst && (
        <div className="modal-backdrop" onMouseDown={() => setModalInst(null)}>
          <form className="modal-card" onMouseDown={e => e.stopPropagation()} onSubmit={save}>
            <div className="modal-head">
              <div>
                <p className="eyebrow">STAFF AVAILABILITY & CONSTRAINTS</p>
                <h2>{modalInst.id ? modalInst.name : 'Add Instructor'}</h2>
              </div>
              <button type="button" className="icon-button" onClick={() => setModalInst(null)}><X size={16} /></button>
            </div>
            <div className="modal-body form-grid">
              <label>
                <span>Full Name</span>
                <input required value={modalInst.name || ''} onChange={e => setModalInst(s => ({ ...s, name: e.target.value }))} />
              </label>
              <label>
                <span>Contract Role (H16/H17)</span>
                <select value={modalInst.role || 'Full-time'} onChange={e => setModalInst(s => ({ ...s, role: e.target.value }))}>
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Teaching Assistant">Teaching Assistant</option>
                </select>
              </label>
              <label>
                <span>Department</span>
                <input required value={modalInst.department || ''} onChange={e => setModalInst(s => ({ ...s, department: e.target.value }))} />
              </label>
              <label>
                <span>Max Weekly Hours</span>
                <input type="number" min={2} max={30} value={modalInst.max_hours || 18} onChange={e => setModalInst(s => ({ ...s, max_hours: Number(e.target.value) }))} />
              </label>
              <label>
                <span>Research Day (H13/S8)</span>
                <select
                  value={modalInst.research_day === null || modalInst.research_day === undefined ? '' : String(modalInst.research_day)}
                  onChange={e => setModalInst(s => ({ ...s, research_day: e.target.value === '' ? null : Number(e.target.value) }))}
                >
                  <option value="">None</option>
                  {DAYS_SHORT.map((d, idx) => <option key={d} value={idx}>{d}</option>)}
                </select>
              </label>
              <label>
                <span>Time Preference (S17)</span>
                <select value={modalInst.preferred_time || 'Any'} onChange={e => setModalInst(s => ({ ...s, preferred_time: e.target.value }))}>
                  <option value="Any">Any</option>
                  <option value="Morning">Morning</option>
                  <option value="Afternoon">Afternoon</option>
                </select>
              </label>
              <div className="full-span">
                <span className="field-label-sm">Available Teaching Days (H14 / H15)</span>
                <div className="day-chips-row">
                  {DAYS_SHORT.map((d, idx) => {
                    const current = (modalInst.available_days || '0,1,2,3,4').split(',').filter(Boolean).map(Number)
                    const active = current.includes(idx)
                    return (
                      <button
                        key={d}
                        type="button"
                        className={active ? 'selected' : ''}
                        onClick={() => {
                          const next = active ? current.filter(x => x !== idx) : [...current, idx].sort()
                          if (next.length) setModalInst(s => ({ ...s, available_days: next.join(',') }))
                        }}
                      >
                        {d}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
            <div className="modal-foot">
              <button type="button" className="secondary" onClick={() => setModalInst(null)}>Cancel</button>
              <button type="submit" className="primary">Save instructor</button>
            </div>
          </form>
        </div>
      )}
    </motion.div>
  )
}

export function StudentsPage({ onNotify }: { onNotify: (msg: string, tone?: 'ok' | 'err') => void }) {
  const [items, setItems] = useState<StudentItem[]>([])
  const [query, setQuery] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState({ student_id: '', name: '', faculty: 'Computer Science', department: 'Computer Science', level: 1, section: 'SEC-1', cgpa: 3.0 })

  const load = async () => {
    try {
      const res = await api.getStudents()
      setItems(res.items)
    } catch (err: any) {
      onNotify(err.message || 'Failed to load students', 'err')
    }
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = useMemo(
    () => items.filter(s => `${s.name} ${s.student_id} ${s.faculty} ${s.section}`.toLowerCase().includes(query.toLowerCase())),
    [items, query],
  )

  const create = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.createStudent({ ...form, level: Number(form.level), cgpa: Number(form.cgpa) })
      setAddOpen(false)
      setForm({ student_id: '', name: '', faculty: 'Computer Science', department: 'Computer Science', level: 1, section: 'SEC-1', cgpa: 3.0 })
      onNotify('Student record added', 'ok')
      await load()
    } catch (err: any) {
      onNotify(err.message || 'Failed to add student', 'err')
    }
  }

  const remove = async (s: StudentItem) => {
    try {
      await api.deleteStudent(s.id)
      onNotify(`Removed ${s.name}`, 'ok')
      await load()
    } catch (err: any) {
      onNotify(err.message || 'Delete failed', 'err')
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
      <div className="page-heading">
        <div>
          <p className="eyebrow">UNIVERSITY DATA</p>
          <h1>Students</h1>
          <p className="heading-subtitle">Student cohorts, study-plan levels, sections, and academic standing</p>
        </div>
        <div className="heading-actions">
          <button
            className="secondary"
            onClick={() =>
              exportTableCsv(
                'samt-students.csv',
                ['Student ID', 'Name', 'Faculty', 'Level', 'Section', 'CGPA'],
                filtered.map(s => [s.student_id, s.name, s.faculty, s.level, s.section, s.cgpa]),
              )
            }
          >
            <Download size={16} /> Export
          </button>
          <button className="primary" onClick={() => setAddOpen(true)}>
            <Plus size={16} /> Add student
          </button>
        </div>
      </div>

      <section className="panel data-panel">
        <div className="table-toolbar">
          <div className="table-search">
            <Search size={16} />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search students..." />
          </div>
          <span className="filter-count">{filtered.length} students</span>
        </div>
        <table>
          <thead>
            <tr><th>Student</th><th>ID</th><th>Faculty</th><th>Level</th><th>Section</th><th>CGPA</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {filtered.slice(0, 60).map(s => (
              <tr key={s.id}>
                <td><strong>{s.name}</strong></td>
                <td>{s.student_id}</td>
                <td>{s.faculty}</td>
                <td>Level {s.level}</td>
                <td>{s.section}</td>
                <td>{s.cgpa.toFixed(2)}</td>
                <td>
                  <button className="icon-button" onClick={() => remove(s)} aria-label="Delete student"><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {addOpen && (
        <div className="modal-backdrop" onMouseDown={() => setAddOpen(false)}>
          <form className="modal-card" onMouseDown={e => e.stopPropagation()} onSubmit={create}>
            <div className="modal-head">
              <div><p className="eyebrow">STUDENT DIRECTORY</p><h2>Add Student</h2></div>
              <button type="button" className="icon-button" onClick={() => setAddOpen(false)}><X size={16} /></button>
            </div>
            <div className="modal-body form-grid">
              <label><span>Student ID</span><input required value={form.student_id} onChange={e => setForm(f => ({ ...f, student_id: e.target.value }))} placeholder="SUT20260099" /></label>
              <label><span>Full Name</span><input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></label>
              <label><span>Faculty</span><input required value={form.faculty} onChange={e => setForm(f => ({ ...f, faculty: e.target.value, department: e.target.value }))} /></label>
              <label><span>Level</span><input type="number" min={1} max={5} value={form.level} onChange={e => setForm(f => ({ ...f, level: Number(e.target.value) }))} /></label>
              <label><span>Section</span><input required value={form.section} onChange={e => setForm(f => ({ ...f, section: e.target.value }))} /></label>
              <label><span>CGPA</span><input type="number" step="0.01" min={0} max={4} value={form.cgpa} onChange={e => setForm(f => ({ ...f, cgpa: Number(e.target.value) }))} /></label>
            </div>
            <div className="modal-foot">
              <button type="button" className="secondary" onClick={() => setAddOpen(false)}>Cancel</button>
              <button type="submit" className="primary">Save student</button>
            </div>
          </form>
        </div>
      )}
    </motion.div>
  )
}

export function FacultiesPage({ onNotify }: { onNotify: (msg: string, tone?: 'ok' | 'err') => void }) {
  const [items, setItems] = useState<FacultyItem[]>([])
  const [query, setQuery] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState({ name: '', code: '' })

  const load = async () => {
    try {
      const res = await api.getFaculties()
      setItems(res.items)
    } catch (err: any) {
      onNotify(err.message || 'Failed to load faculties', 'err')
    }
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = items.filter(f => `${f.name} ${f.code}`.toLowerCase().includes(query.toLowerCase()))

  const create = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.createFaculty(form)
      setAddOpen(false)
      setForm({ name: '', code: '' })
      onNotify('Faculty created', 'ok')
      await load()
    } catch (err: any) {
      onNotify(err.message || 'Could not create faculty', 'err')
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
      <div className="page-heading">
        <div>
          <p className="eyebrow">UNIVERSITY STRUCTURE</p>
          <h1>Faculties & Departments</h1>
          <p className="heading-subtitle">Academic organizational structure and student enrollment</p>
        </div>
        <div className="heading-actions">
          <button
            className="secondary"
            onClick={() =>
              exportTableCsv(
                'samt-faculties.csv',
                ['Faculty', 'Code', 'Departments', 'Students'],
                filtered.map(f => [f.name, f.code, f.departments_count ?? 0, f.students_count ?? 0]),
              )
            }
          >
            <Download size={16} /> Export
          </button>
          <button className="primary" onClick={() => setAddOpen(true)}><Plus size={16} /> Add faculty</button>
        </div>
      </div>

      <section className="panel data-panel">
        <div className="table-toolbar">
          <div className="table-search">
            <Search size={16} />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search faculties..." />
          </div>
        </div>
        <table>
          <thead><tr><th>Faculty</th><th>Code</th><th>Departments</th><th>Students</th><th>Status</th></tr></thead>
          <tbody>
            {filtered.map(f => (
              <tr key={f.id}>
                <td><strong>{f.name}</strong></td>
                <td>{f.code}</td>
                <td>{f.departments_count ?? 1}</td>
                <td>{f.students_count ?? 0}</td>
                <td><span className="status-ok"><CheckCircle2 size={13} /> Active</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {addOpen && (
        <div className="modal-backdrop" onMouseDown={() => setAddOpen(false)}>
          <form className="modal-card" onMouseDown={e => e.stopPropagation()} onSubmit={create}>
            <div className="modal-head">
              <div><p className="eyebrow">ACADEMIC STRUCTURE</p><h2>Add Faculty</h2></div>
              <button type="button" className="icon-button" onClick={() => setAddOpen(false)}><X size={16} /></button>
            </div>
            <div className="modal-body form-grid">
              <label><span>Faculty Name</span><input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></label>
              <label><span>Code</span><input required value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value }))} placeholder="AIT" /></label>
            </div>
            <div className="modal-foot">
              <button type="button" className="secondary" onClick={() => setAddOpen(false)}>Cancel</button>
              <button type="submit" className="primary">Create faculty</button>
            </div>
          </form>
        </div>
      )}
    </motion.div>
  )
}

export function ReportsPage({ onNotify }: { onNotify: (msg: string, tone?: 'ok' | 'err') => void }) {
  const [data, setData] = useState<ReportsData | null>(null)

  useEffect(() => {
    api.getReports().then(setData).catch(err => onNotify(err.message || 'Failed to load reports', 'err'))
  }, [])

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
      <div className="page-heading">
        <div>
          <p className="eyebrow">VALIDATION & ANALYTICS</p>
          <h1>Reports & Constraint Audit</h1>
          <p className="heading-subtitle">Live evidence of hard constraint compliance, soft goal quality, floor utilization, and instructor loads</p>
        </div>
        <div className="heading-actions">
          <button className="secondary" onClick={() => window.print()}>
            <Printer size={16} /> Print report
          </button>
          {data && (
            <button
              className="primary"
              onClick={() =>
                exportTableCsv(
                  'samt-constraint-audit.csv',
                  ['Rule ID', 'Soft Goal', 'Weight', 'Score %', 'Status'],
                  data.validation.soft_breakdown.map(s => [s.rule_id, s.title, s.weight, s.score, s.status]),
                )
              }
            >
              <Download size={16} /> Export audit CSV
            </button>
          )}
        </div>
      </div>

      {!data ? (
        <div className="panel empty-schedule">Generating live analytics report...</div>
      ) : (
        <>
          <section className="metric-grid">
            <article className="metric-card">
              <div className="metric-icon blue"><CheckCircle2 size={19} /></div>
              <div><span>Total sessions</span><strong>{data.total_sessions}</strong><small>{data.published_sessions} published · {data.locked_sessions} locked</small></div>
            </article>
            <article className="metric-card">
              <div className={`metric-icon ${data.validation.hard_violation_count === 0 ? 'green' : 'rose'}`}>
                {data.validation.hard_violation_count === 0 ? <CheckCircle2 size={19} /> : <ShieldAlert size={19} />}
              </div>
              <div><span>Hard violations</span><strong>{data.validation.hard_violation_count}</strong><small>Status: {data.validation.status.toUpperCase()}</small></div>
            </article>
            <article className="metric-card">
              <div className="metric-icon sand"><CheckCircle2 size={19} /></div>
              <div><span>Soft quality score</span><strong>{data.validation.soft_score}%</strong><small>Weighted by priority 1–6</small></div>
            </article>
            <article className="metric-card">
              <div className="metric-icon green"><CheckCircle2 size={19} /></div>
              <div><span>Active floors</span><strong>{data.floor_utilization.length}</strong><small>Real-time occupancy</small></div>
            </article>
          </section>

          <section className="dashboard-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <article className="panel">
              <div className="panel-head"><div><h2>Floor Utilization (%)</h2><p>Average weekly booking across building floors</p></div></div>
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.floor_utilization}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                    <XAxis dataKey="floor" tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                    <YAxis tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="utilization" fill="#d97757" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="panel">
              <div className="panel-head"><div><h2>Instructor Weekly Workload (Hours)</h2><p>Assigned hours vs H16 maximum limits</p></div></div>
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.instructor_workload}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                    <XAxis dataKey="name" tick={{ fill: 'var(--muted)', fontSize: 10 }} />
                    <YAxis tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="assigned" fill="#6682a3" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="max" fill="#e8e6dc" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>
          </section>

          <section className="panel data-panel" style={{ marginTop: 12 }}>
            <div className="panel-head"><div><h2>Soft Constraints Evaluation Breakdown</h2><p>Every active preference goal scored against the current timetable</p></div></div>
            <table>
              <thead><tr><th>Rule</th><th>Soft Goal</th><th>Weight</th><th>Score</th><th>Status</th></tr></thead>
              <tbody>
                {data.validation.soft_breakdown.map(sb => (
                  <tr key={sb.rule_id}>
                    <td><span className="rule-id-badge soft">{sb.rule_id}</span></td>
                    <td><strong>{sb.title}</strong></td>
                    <td>{sb.weight}</td>
                    <td>{sb.score}%</td>
                    <td><span className={sb.status === 'optimal' ? 'status-ok' : 'status-warn'}>{sb.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </motion.div>
  )
}
