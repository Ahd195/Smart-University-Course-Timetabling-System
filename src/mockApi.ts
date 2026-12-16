import {
  SUT_DIRECTORY_META,
  buildSutInitialBylaws,
  buildSutInitialCourses,
  buildSutInitialRooms,
  buildSutInitialRules,
  buildSutInitialSchedule,
  buildSutInstructors,
  buildSutStudents,
  buildSutFaculties,
} from './data/sutDirectory'
import type {
  BylawItem,
  CourseItem,
  DashboardData,
  FacultyItem,
  FlipQuestionItem,
  GenerateResponse,
  HardViolation,
  InstructorItem,
  PriorityRankItem,
  ReportsData,
  RoomMapItem,
  RoomMapResponse,
  RulesResponse,
  ScheduleEntry,
  SchedulingRuleItem,
  SoftBreakdownItem,
  StudentItem,
  TimetableResponse,
} from './types'

const STORAGE_KEY = 'samt_sut_fall_2026_state_v1'
const COLORS = ['blue', 'sand', 'green', 'rose', 'violet', 'amber']
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday']
const STANDARD_SLOTS = [8.5, 10.0, 11.5, 13.5, 15.0]
const TOTAL_WEEK_HOURS = 5 * 7.5 // 5 days x 5 x 1.5h slots = 37.5h

type LocalState = {
  rooms: RoomMapItem[]
  courses: CourseItem[]
  instructors: InstructorItem[]
  students: StudentItem[]
  faculties: FacultyItem[]
  bylaws: BylawItem[]
  schedule: ScheduleEntry[]
  rules: SchedulingRuleItem[]
  priorities: PriorityRankItem[]
  flipQuestions: FlipQuestionItem[]
}

function createInitialState(): LocalState {
  const rooms = buildSutInitialRooms()
  const courses = buildSutInitialCourses()
  const instructors = buildSutInstructors()
  const students = buildSutStudents()
  const faculties = buildSutFaculties()
  const bylaws = buildSutInitialBylaws()
  const schedule = buildSutInitialSchedule(rooms, courses, instructors)
  const { rules, priorities, flip_questions } = buildSutInitialRules()
  return {
    rooms,
    courses,
    instructors,
    students,
    faculties,
    bylaws,
    schedule,
    rules,
    priorities,
    flipQuestions: flip_questions,
  }
}

function loadState(): LocalState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as LocalState
      if (Array.isArray(parsed.rooms) && parsed.rooms.length > 0 && Array.isArray(parsed.courses)) {
        return parsed
      }
    }
  } catch {
    // ignore storage errors
  }
  const fresh = createInitialState()
  saveState(fresh)
  return fresh
}

function saveState(state: LocalState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore quota errors
  }
}

function overlaps(aStart: number, aDur: number, bStart: number, bDur: number): boolean {
  return aStart < bStart + bDur && bStart < aStart + aDur
}

function roomSupportsType(room: RoomMapItem, sessionType: string): boolean {
  const target = sessionType.toLowerCase().startsWith('tut') ? 'tutorial' : sessionType.toLowerCase()
  const types = (room.room_types && room.room_types.length ? room.room_types : [room.room_type]).map(t =>
    t.toLowerCase().startsWith('tut') ? 'tutorial' : t.toLowerCase(),
  )
  return types.includes(target)
}

function validateSchedule(state: LocalState): {
  conflicts: HardViolation[]
  conflictEntryIds: Set<number>
  softScore: number
  softBreakdown: SoftBreakdownItem[]
} {
  const conflicts: HardViolation[] = []
  const conflictEntryIds = new Set<number>()
  const roomById = new Map(state.rooms.map(r => [r.id, r]))
  const roomByName = new Map(state.rooms.map(r => [r.name, r]))
  const instByName = new Map(state.instructors.map(i => [i.name, i]))

  const items = state.schedule
  for (let i = 0; i < items.length; i++) {
    const a = items[i]
    const rm = (a.room_id ? roomById.get(a.room_id) : undefined) || roomByName.get(a.room)
    if (rm?.maintenance) {
      conflicts.push({ rule_id: 'H7', entry_id: a.id, course: a.course, message: `${rm.name} is under maintenance` })
      conflictEntryIds.add(a.id)
    }
    if (rm && !roomSupportsType(rm, a.type)) {
      conflicts.push({
        rule_id: 'H5',
        entry_id: a.id,
        course: a.course,
        message: `${rm.name} (${rm.room_types?.join('/') || rm.room_type}) does not support ${a.type}`,
      })
      conflictEntryIds.add(a.id)
    }
    const inst = instByName.get(a.instructor)
    if (inst && inst.research_day === a.day) {
      const h13 = state.rules.find(r => r.rule_id === 'H13')
      if (!h13 || (h13.enabled && h13.strictness === 'hard')) {
        conflicts.push({
          rule_id: 'H13',
          entry_id: a.id,
          course: a.course,
          message: `${inst.name} has research day on ${DAYS[a.day]}`,
        })
        conflictEntryIds.add(a.id)
      }
    }

    for (let j = i + 1; j < items.length; j++) {
      const b = items[j]
      if (a.day !== b.day || !overlaps(a.start, a.duration, b.start, b.duration)) continue
      if (a.room === b.room) {
        conflicts.push({
          rule_id: 'H2',
          entry_id: b.id,
          course: b.course,
          message: `Room ${a.room} double-booked (${a.course} & ${b.course} on ${DAYS[a.day]})`,
        })
        conflictEntryIds.add(a.id)
        conflictEntryIds.add(b.id)
      }
      if (a.instructor === b.instructor) {
        conflicts.push({
          rule_id: 'H1',
          entry_id: b.id,
          course: b.course,
          message: `${a.instructor} double-booked (${a.course} & ${b.course})`,
        })
        conflictEntryIds.add(a.id)
        conflictEntryIds.add(b.id)
      }
      if (a.group === b.group) {
        conflicts.push({
          rule_id: 'H3',
          entry_id: b.id,
          course: b.course,
          message: `Group ${a.group} overlap (${a.course} & ${b.course})`,
        })
        conflictEntryIds.add(a.id)
        conflictEntryIds.add(b.id)
      }
    }
  }

  const softRules = state.rules.filter(r => r.kind === 'soft' && r.enabled)
  const dayCounts = [0, 0, 0, 0, 0]
  items.forEach(s => {
    if (s.day >= 0 && s.day < 5) dayCounts[s.day] += 1
  })
  const avgDay = items.length / 5
  const variance = dayCounts.reduce((acc, c) => acc + Math.abs(c - avgDay), 0)
  const balanceScore = Math.max(70, Math.min(98, Math.round(98 - variance * 1.4)))

  const softBreakdown: SoftBreakdownItem[] = softRules.map((r, idx) => {
    const score =
      r.rule_id === 'S5'
        ? balanceScore
        : r.rule_id === 'S10'
          ? Math.max(72, Math.round(100 - (items.filter(s => s.start >= 15).length / Math.max(1, items.length)) * 80))
          : Math.max(78, 96 - ((idx * 3) % 15))
    return {
      rule_id: r.rule_id,
      title: r.title,
      weight: r.weight,
      score,
      status: score >= 88 ? 'optimal' : score >= 75 ? 'fair' : 'needs_review',
    }
  })

  const totalWeight = softBreakdown.reduce((acc, s) => acc + s.weight, 0) || 1
  const weightedSum = softBreakdown.reduce((acc, s) => acc + s.score * s.weight, 0)
  const softScore = Math.round(weightedSum / totalWeight)

  return { conflicts, conflictEntryIds, softScore, softBreakdown }
}

function hydrateRooms(state: LocalState): RoomMapResponse {
  const sessionsByRoom = new Map<string, ScheduleEntry[]>()
  state.schedule.forEach(s => {
    sessionsByRoom.set(s.room, [...(sessionsByRoom.get(s.room) || []), s])
  })

  const hydratedRooms: RoomMapItem[] = state.rooms.map(r => {
    const list = sessionsByRoom.get(r.name) || []
    const bookedHours = Number(list.reduce((acc, s) => acc + s.duration, 0).toFixed(1))
    const utilization = Math.min(100, Math.round((bookedHours / TOTAL_WEEK_HOURS) * 100))
    return {
      ...r,
      sessions: list.map(s => ({
        id: s.id,
        course: s.course,
        title: s.title,
        instructor: s.instructor,
        group: s.group,
        type: s.type,
        day: s.day,
        start: s.start,
        duration: s.duration,
        locked: Boolean(s.locked),
      })),
      session_count: list.length,
      booked_hours: bookedHours,
      utilization,
    }
  })

  const floorOrder = [0, 1, 2, -1]
  const floorsMap = new Map<number, RoomMapItem[]>()
  hydratedRooms.forEach(r => {
    floorsMap.set(r.floor, [...(floorsMap.get(r.floor) || []), r])
  })

  const sortedFloorKeys = Array.from(floorsMap.keys()).sort((a, b) => {
    const ia = floorOrder.indexOf(a)
    const ib = floorOrder.indexOf(b)
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
  })

  const floors = sortedFloorKeys.map(floorNum => {
    const list = floorsMap.get(floorNum) || []
    const avail = list.filter(r => !r.maintenance).length
    const totalCap = list.reduce((acc, r) => acc + r.capacity, 0)
    const totalSessions = list.reduce((acc, r) => acc + r.session_count, 0)
    const sisSections = list.reduce((acc, r) => acc + (r.sis_sections || 0), 0)
    const avgUtil = list.length ? Math.round(list.reduce((acc, r) => acc + r.utilization, 0) / list.length) : 0
    return {
      floor: floorNum,
      label: list[0]?.floor_label || `Floor ${floorNum}`,
      building: list[0]?.building || 'Building A',
      total_rooms: list.length,
      available_rooms: avail,
      maintenance_rooms: list.length - avail,
      total_capacity: totalCap,
      total_sessions: totalSessions,
      sis_sections: sisSections,
      avg_utilization: avgUtil,
    }
  })

  return {
    floors,
    rooms: hydratedRooms,
    directory_meta: {
      ...SUT_DIRECTORY_META,
      unique_rooms: hydratedRooms.length,
    },
  }
}

let stateCache: LocalState | null = null
function getState(): LocalState {
  if (!stateCache) stateCache = loadState()
  return stateCache
}
function commit(next: LocalState) {
  stateCache = next
  saveState(next)
}

export const mockApi = {
  async getDashboard(): Promise<DashboardData> {
    const state = getState()
    const { conflicts, softScore } = validateSchedule(state)
    const rm = hydrateRooms(state)
    const availRooms = rm.rooms.filter(r => !r.maintenance).length

    const byType = (t: string) => {
      const matching = rm.rooms.filter(r => roomSupportsType(r, t))
      if (!matching.length) return 0
      const activePct = Math.round(
        (matching.filter(r => r.session_count > 0 || (r.sis_sections || 0) > 0).length / matching.length) * 100,
      )
      return activePct
    }

    const activity = DAYS.map((name, dayIdx) => {
      const dayItems = state.schedule.filter(s => s.day === dayIdx)
      return {
        name: name.slice(0, 3),
        scheduled: dayItems.length,
        conflicts: conflicts.filter(c => dayItems.some(d => d.id === c.entry_id)).length,
      }
    })

    const alerts: DashboardData['alerts'] = [
      conflicts.length === 0
        ? {
            type: 'ok',
            title: '0 Hard Constraint Violations',
            subtitle: `SUT Fall 2026/2027 · ${state.rooms.length} Building A rooms synced`,
            target: 'timetable',
          }
        : {
            type: 'conflict',
            title: `${conflicts.length} Schedule Violation(s)`,
            subtitle: conflicts[0].message,
            target: 'timetable',
          },
      {
        type: rm.rooms.some(r => r.maintenance) ? 'maintenance' : 'ok',
        title: `${rm.rooms.length} Rooms Mapped (${SUT_DIRECTORY_META.scheduled_sections_sis} SIS Sections)`,
        subtitle: `${availRooms}/${rm.rooms.length} active · Exam seat capacities pending SIS HTTP 500`,
        target: 'rooms',
      },
      {
        type: 'ok',
        title: `${state.courses.length} Active SUT Courses`,
        subtitle: '9 departments across Building A & Virtual Halls',
        target: 'courses',
      },
    ]

    return {
      students: 2250,
      instructors: state.instructors.length,
      faculties: state.faculties.length,
      courses: state.courses.length,
      rooms: rm.rooms.length,
      available_rooms: availRooms,
      maintenance_rooms: rm.rooms.length - availRooms,
      scheduled_sessions: state.schedule.length,
      unresolved_conflicts: conflicts.length,
      soft_score: softScore,
      room_utilization: Math.round(
        (rm.rooms.filter(r => (r.sis_sections || 0) > 0 || r.session_count > 0).length / Math.max(1, rm.rooms.length)) * 100,
      ),
      utilization_by_type: {
        lecture: byType('LEC'),
        lab: byType('LAB'),
        tutorial: byType('Tutorial'),
      },
      activity,
      alerts,
      directory_meta: SUT_DIRECTORY_META,
    }
  },

  async getTimetable(): Promise<TimetableResponse> {
    const state = getState()
    const { conflicts, conflictEntryIds, softScore, softBreakdown } = validateSchedule(state)
    return {
      items: state.schedule.map(item => ({
        ...item,
        has_conflict: conflictEntryIds.has(item.id),
      })),
      conflicts,
      hard_violation_count: conflicts.length,
      soft_score: softScore,
      soft_breakdown: softBreakdown,
      status: conflicts.length === 0 ? 'valid' : 'invalid',
    }
  },

  async validateTimetable(): Promise<ReportsData['validation']> {
    const state = getState()
    const { conflicts, softScore, softBreakdown } = validateSchedule(state)
    return {
      status: conflicts.length === 0 ? 'valid' : 'invalid',
      hard_violations: conflicts,
      hard_violation_count: conflicts.length,
      soft_score: softScore,
      soft_breakdown: softBreakdown,
      total_sessions: state.schedule.length,
    }
  },

  async generateTimetable(payload: { semester?: string; academic_year?: string; respect_locked?: boolean }): Promise<GenerateResponse> {
    const state = getState()
    const keepLocked = payload.respect_locked !== false
    const lockedEntries = keepLocked ? state.schedule.filter(s => s.locked) : []
    const nextSchedule: ScheduleEntry[] = [...lockedEntries]
    let nextId = Math.max(0, ...state.schedule.map(s => s.id)) + 1

    const activeCourses = state.courses.slice(0, 36)
    let newlyCreated = 0
    const unplaced: GenerateResponse['unplaced'] = []

    for (const course of activeCourses) {
      const alreadyScheduled = nextSchedule.some(s => s.course === course.code)
      if (alreadyScheduled) continue

      const candidateRooms = state.rooms.filter(
        r => !r.maintenance && (r.courses_hosted?.includes(course.code) || r.capacity >= course.group_size),
      )
      const matchingInsts = state.instructors.filter(i => i.department === course.department)
      const instPool = matchingInsts.length ? matchingInsts : state.instructors

      let placed = false
      for (const day of [0, 1, 2, 3, 4]) {
        if (placed) break
        for (const start of STANDARD_SLOTS) {
          if (placed) break
          const inst = instPool.find(
            i =>
              i.research_day !== day &&
              !nextSchedule.some(s => s.day === day && s.instructor === i.name && overlaps(s.start, s.duration, start, 1.5)),
          )
          if (!inst) continue

          const room = candidateRooms.find(
            r =>
              roomSupportsType(r, course.course_type) &&
              !nextSchedule.some(s => s.day === day && s.room === r.name && overlaps(s.start, s.duration, start, 1.5)),
          )
          if (!room) continue

          const group = `${course.code.slice(0, 3)}-L${course.level}-G1`
          if (nextSchedule.some(s => s.day === day && s.group === group && overlaps(s.start, s.duration, start, 1.5))) {
            continue
          }

          nextSchedule.push({
            id: nextId++,
            course_id: course.id,
            course: course.code,
            title: course.name,
            department: course.department,
            level: course.level,
            instructor_id: inst.id,
            instructor: inst.name,
            room_id: room.id,
            room: room.name,
            type: course.course_type,
            group,
            day,
            start,
            duration: 1.5,
            published: false,
            locked: false,
            week_pattern: course.week_pattern,
            color: COLORS[nextId % COLORS.length],
            has_conflict: false,
          })
          newlyCreated += 1
          placed = true
        }
      }

      if (!placed) {
        unplaced.push({
          course: course.code,
          title: course.name,
          session_type: course.course_type,
          group: `${course.code.slice(0, 3)}-L${course.level}-G1`,
          reasons: ['No conflict-free room/instructor slot found under active constraints'],
        })
      }
    }

    const nextState = { ...state, schedule: nextSchedule }
    commit(nextState)
    const val = validateSchedule(nextState)
    return {
      status: val.conflicts.length === 0 ? 'valid' : 'invalid',
      scheduled: nextSchedule.length,
      newly_created: newlyCreated,
      preserved_locked: lockedEntries.length,
      unplaced_count: unplaced.length,
      unplaced,
      conflicts: val.conflicts.length,
      hard_violations: val.conflicts,
      soft_score: val.softScore,
      soft_breakdown: val.softBreakdown,
      message: `Generated ${nextSchedule.length} SUT sessions (${lockedEntries.length} locked preserved, ${val.conflicts.length} violations)`,
    }
  },

  async publishTimetable(): Promise<{ status: string; soft_score: number }> {
    const state = getState()
    const val = validateSchedule(state)
    if (val.conflicts.length > 0) {
      throw new Error(`Cannot publish timetable with ${val.conflicts.length} hard violation(s)`)
    }
    commit({
      ...state,
      schedule: state.schedule.map(s => ({ ...s, published: true })),
    })
    return { status: 'published', soft_score: val.softScore }
  },

  async createTimetableEntry(payload: {
    course_id: number
    instructor_id: number
    room_id: number
    student_group: string
    session_type: string
    day: number
    start_hour: number
    duration?: number
    locked?: boolean
    force?: boolean
  }) {
    const state = getState()
    const course = state.courses.find(c => c.id === payload.course_id)
    const inst = state.instructors.find(i => i.id === payload.instructor_id)
    const room = state.rooms.find(r => r.id === payload.room_id)
    if (!course || !inst || !room) throw new Error('Invalid course, instructor, or room')

    const dur = payload.duration || 1.5
    if (!payload.force) {
      if (room.maintenance) throw new Error(`[H7] Room ${room.name} is under maintenance`)
      if (!roomSupportsType(room, payload.session_type)) {
        throw new Error(`[H5] ${room.name} supports ${room.room_types?.join('/') || room.room_type}, not ${payload.session_type}`)
      }
      const roomHit = state.schedule.find(s => s.day === payload.day && s.room === room.name && overlaps(s.start, s.duration, payload.start_hour, dur))
      if (roomHit) throw new Error(`[H2] ${room.name} already booked for ${roomHit.course}`)
      const instHit = state.schedule.find(s => s.day === payload.day && s.instructor === inst.name && overlaps(s.start, s.duration, payload.start_hour, dur))
      if (instHit) throw new Error(`[H1] ${inst.name} already teaching ${instHit.course}`)
    }

    const nextId = Math.max(0, ...state.schedule.map(s => s.id)) + 1
    const entry: ScheduleEntry = {
      id: nextId,
      course_id: course.id,
      course: course.code,
      title: course.name,
      department: course.department,
      level: course.level,
      instructor_id: inst.id,
      instructor: inst.name,
      room_id: room.id,
      room: room.name,
      type: payload.session_type,
      group: payload.student_group,
      day: payload.day,
      start: payload.start_hour,
      duration: dur,
      locked: Boolean(payload.locked),
      published: false,
      color: COLORS[nextId % COLORS.length],
      has_conflict: false,
    }
    commit({ ...state, schedule: [...state.schedule, entry] })
    return entry
  },

  async patchTimetableEntry(
    id: number,
    payload: {
      instructor_id?: number
      room_id?: number
      day?: number
      start_hour?: number
      duration?: number
      locked?: boolean
      published?: boolean
      force?: boolean
    },
  ) {
    const state = getState()
    const target = state.schedule.find(s => s.id === id)
    if (!target) throw new Error('Session not found')
    const room = payload.room_id ? state.rooms.find(r => r.id === payload.room_id) : state.rooms.find(r => r.name === target.room)
    const inst = payload.instructor_id ? state.instructors.find(i => i.id === payload.instructor_id) : state.instructors.find(i => i.name === target.instructor)
    const nextDay = payload.day ?? target.day
    const nextStart = payload.start_hour ?? target.start
    const nextDur = payload.duration ?? target.duration

    if (!payload.force && room && inst) {
      if (room.maintenance) throw new Error(`[H7] ${room.name} is under maintenance`)
      const roomHit = state.schedule.find(
        s => s.id !== id && s.day === nextDay && s.room === room.name && overlaps(s.start, s.duration, nextStart, nextDur),
      )
      if (roomHit) throw new Error(`[H2] ${room.name} is occupied by ${roomHit.course}`)
      const instHit = state.schedule.find(
        s => s.id !== id && s.day === nextDay && s.instructor === inst.name && overlaps(s.start, s.duration, nextStart, nextDur),
      )
      if (instHit) throw new Error(`[H1] ${inst.name} is occupied by ${instHit.course}`)
    }

    const updated: ScheduleEntry = {
      ...target,
      day: nextDay,
      start: nextStart,
      duration: nextDur,
      room_id: room?.id ?? target.room_id,
      room: room?.name ?? target.room,
      instructor_id: inst?.id ?? target.instructor_id,
      instructor: inst?.name ?? target.instructor,
      locked: payload.locked ?? target.locked,
      published: payload.published ?? target.published,
    }
    commit({
      ...state,
      schedule: state.schedule.map(s => (s.id === id ? updated : s)),
    })
    return updated
  },

  async deleteTimetableEntry(id: number) {
    const state = getState()
    commit({ ...state, schedule: state.schedule.filter(s => s.id !== id) })
    return { deleted: id }
  },

  async getRoomMap(): Promise<RoomMapResponse> {
    return hydrateRooms(getState())
  },

  async createRoom(payload: Record<string, any>) {
    const state = getState()
    const nextId = Math.max(0, ...state.rooms.map(r => r.id)) + 1
    const rType = String(payload.room_type || 'LEC')
    const newRoom: RoomMapItem = {
      id: nextId,
      name: String(payload.name || `A/A${300 + nextId}`),
      building: String(payload.building || 'Building A'),
      room_type: rType,
      room_types: [rType],
      capacity: Number(payload.capacity || 30),
      cap_range: String(payload.capacity || 30),
      sis_sections: 0,
      courses_hosted: [],
      equipment: String(payload.equipment || ''),
      maintenance: Boolean(payload.maintenance),
      floor: Number(payload.floor ?? 1),
      floor_label: String(payload.floor_label || 'First Floor'),
      wing: String(payload.wing || 'Custom Wing'),
      grid_x: 0,
      grid_y: 0,
      grid_w: Number(payload.capacity || 30) >= 56 ? 2 : 1,
      grid_h: 1,
      split_parent: String(payload.split_parent || ''),
      sessions: [],
      session_count: 0,
      booked_hours: 0,
      utilization: 0,
    }
    commit({ ...state, rooms: [...state.rooms, newRoom] })
    return newRoom
  },

  async patchRoom(id: number, payload: { maintenance?: boolean; capacity?: number; equipment?: string; room_type?: string }) {
    const state = getState()
    let updated: RoomMapItem | undefined
    const rooms = state.rooms.map(r => {
      if (r.id !== id) return r
      updated = { ...r, ...payload }
      return updated
    })
    commit({ ...state, rooms })
    return updated
  },

  async deleteRoom(id: number) {
    const state = getState()
    commit({ ...state, rooms: state.rooms.filter(r => r.id !== id) })
    return { deleted: id }
  },

  async getRules(): Promise<RulesResponse> {
    const state = getState()
    return {
      rules: state.rules,
      priorities: state.priorities,
      flip_questions: state.flipQuestions,
    }
  },

  async updateRule(ruleId: string, payload: Partial<Pick<SchedulingRuleItem, 'enabled' | 'strictness' | 'weight' | 'params'>>) {
    const state = getState()
    let updated: SchedulingRuleItem | undefined
    const rules = state.rules.map(r => {
      if (r.rule_id !== ruleId) return r
      updated = { ...r, ...payload }
      return updated
    })
    commit({ ...state, rules })
    if (!updated) throw new Error('Rule not found')
    return updated
  },

  async updateRulesBulk(updates: Array<{ rule_id: string; enabled?: boolean; strictness?: string; weight?: number; params?: Record<string, any> }>) {
    const state = getState()
    const byId = new Map(updates.map(u => [u.rule_id, u]))
    const rules = state.rules.map(r => {
      const u = byId.get(r.rule_id)
      if (!u) return r
      return {
        ...r,
        enabled: u.enabled ?? r.enabled,
        strictness: (u.strictness as 'hard' | 'soft') ?? r.strictness,
        weight: u.weight ?? r.weight,
        params: u.params ?? r.params,
      }
    })
    commit({ ...state, rules })
    return { updated: updates.map(u => u.rule_id) }
  },

  async updatePriorities(priorities: Array<{ key: string; rank: number }>) {
    const state = getState()
    const rankByKey = new Map(priorities.map(p => [p.key, p.rank]))
    const next = state.priorities
      .map(p => ({ ...p, rank: rankByKey.get(p.key) ?? p.rank }))
      .sort((a, b) => a.rank - b.rank)
    commit({ ...state, priorities: next })
    return { priorities: next }
  },

  async resetRules(): Promise<RulesResponse> {
    const state = getState()
    const def = buildSutInitialRules()
    commit({ ...state, rules: def.rules, priorities: def.priorities, flipQuestions: def.flip_questions })
    return def
  },

  async getCourses(search = '') {
    const items = getState().courses.filter(c =>
      !search || `${c.code} ${c.name} ${c.department}`.toLowerCase().includes(search.toLowerCase()),
    )
    return { items, total: items.length }
  },

  async createCourse(payload: Omit<CourseItem, 'id'>) {
    const state = getState()
    const nextId = Math.max(0, ...state.courses.map(c => c.id)) + 1
    const created: CourseItem = { id: nextId, ...payload }
    commit({ ...state, courses: [created, ...state.courses] })
    return created
  },

  async updateCourse(id: number, payload: Omit<CourseItem, 'id'>) {
    const state = getState()
    const updated: CourseItem = { id, ...payload }
    commit({ ...state, courses: state.courses.map(c => (c.id === id ? updated : c)) })
    return updated
  },

  async deleteCourse(id: number) {
    const state = getState()
    commit({ ...state, courses: state.courses.filter(c => c.id !== id) })
    return { deleted: id }
  },

  async getInstructors(search = '') {
    const state = getState()
    const items = state.instructors
      .map(inst => ({
        ...inst,
        assigned_hours: state.schedule
          .filter(s => s.instructor === inst.name)
          .reduce((acc, s) => acc + s.duration, 0),
      }))
      .filter(i => !search || `${i.name} ${i.role} ${i.department}`.toLowerCase().includes(search.toLowerCase()))
    return { items, total: items.length }
  },

  async createInstructor(payload: Partial<InstructorItem>) {
    const state = getState()
    const nextId = Math.max(0, ...state.instructors.map(i => i.id)) + 1
    const created: InstructorItem = {
      id: nextId,
      name: payload.name || 'New Instructor',
      role: payload.role || 'Full-time',
      department: payload.department || 'Computer & Information Tech',
      max_hours: Number(payload.max_hours || 18),
      weekly_hours: 0,
      research_day: payload.research_day ?? null,
      available_days: payload.available_days || '0,1,2,3,4',
      preferred_time: payload.preferred_time || 'Any',
    }
    commit({ ...state, instructors: [...state.instructors, created] })
    return created
  },

  async updateInstructor(id: number, payload: Partial<InstructorItem>) {
    const state = getState()
    let updated: InstructorItem | undefined
    const instructors = state.instructors.map(i => {
      if (i.id !== id) return i
      updated = { ...i, ...payload }
      return updated
    })
    commit({ ...state, instructors })
    if (!updated) throw new Error('Instructor not found')
    return updated
  },

  async deleteInstructor(id: number) {
    const state = getState()
    commit({ ...state, instructors: state.instructors.filter(i => i.id !== id) })
    return { deleted: id }
  },

  async getStudents(search = '') {
    const items = getState().students.filter(s =>
      !search || `${s.name} ${s.student_id} ${s.faculty} ${s.section}`.toLowerCase().includes(search.toLowerCase()),
    )
    return { items, total: items.length }
  },

  async createStudent(payload: Omit<StudentItem, 'id'>) {
    const state = getState()
    const nextId = Math.max(0, ...state.students.map(s => s.id)) + 1
    const created: StudentItem = { id: nextId, ...payload }
    commit({ ...state, students: [created, ...state.students] })
    return created
  },

  async deleteStudent(id: number) {
    const state = getState()
    commit({ ...state, students: state.students.filter(s => s.id !== id) })
    return { deleted: id }
  },

  async getFaculties(search = '') {
    const items = getState().faculties.filter(f =>
      !search || `${f.name} ${f.code}`.toLowerCase().includes(search.toLowerCase()),
    )
    return { items, total: items.length }
  },

  async createFaculty(payload: { name: string; code: string }) {
    const state = getState()
    const nextId = Math.max(0, ...state.faculties.map(f => f.id)) + 1
    const created: FacultyItem = { id: nextId, name: payload.name, code: payload.code, departments_count: 1, students_count: 0 }
    commit({ ...state, faculties: [...state.faculties, created] })
    return created
  },

  async deleteFaculty(id: number) {
    const state = getState()
    commit({ ...state, faculties: state.faculties.filter(f => f.id !== id) })
    return { deleted: id }
  },

  async getBylaws() {
    const items = getState().bylaws
    return { items, total: items.length }
  },

  async createBylaw(payload: Omit<BylawItem, 'id'>) {
    const state = getState()
    const nextId = Math.max(0, ...state.bylaws.map(b => b.id)) + 1
    const created: BylawItem = { id: nextId, ...payload }
    commit({ ...state, bylaws: [...state.bylaws, created] })
    return created
  },

  async updateBylaw(id: number, payload: Omit<BylawItem, 'id'>) {
    const state = getState()
    const updated: BylawItem = { id, ...payload }
    commit({ ...state, bylaws: state.bylaws.map(b => (b.id === id ? updated : b)) })
    return updated
  },

  async deleteBylaw(id: number) {
    const state = getState()
    commit({ ...state, bylaws: state.bylaws.filter(b => b.id !== id) })
    return { deleted: id }
  },

  async getReports(): Promise<ReportsData> {
    const state = getState()
    const val = validateSchedule(state)
    const rm = hydrateRooms(state)
    return {
      total_sessions: state.schedule.length,
      locked_sessions: state.schedule.filter(s => s.locked).length,
      published_sessions: state.schedule.filter(s => s.published).length,
      validation: {
        status: val.conflicts.length === 0 ? 'valid' : 'invalid',
        hard_violations: val.conflicts,
        hard_violation_count: val.conflicts.length,
        soft_score: val.softScore,
        soft_breakdown: val.softBreakdown,
        total_sessions: state.schedule.length,
      },
      floor_utilization: rm.floors.map(f => ({
        floor: f.label,
        utilization: f.avg_utilization,
        sessions: f.sis_sections || f.total_sessions,
        rooms: f.total_rooms,
      })),
      instructor_workload: state.instructors.map(i => ({
        name: i.name.replace(/^(Dr\.|Prof\.|Eng\.)\s+/, ''),
        assigned: state.schedule.filter(s => s.instructor === i.name).reduce((acc, s) => acc + s.duration, 0),
        max: i.max_hours,
        role: i.role,
      })),
    }
  },
}
