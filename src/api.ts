import { mockApi } from './mockApi'
import type {
  BylawItem,
  CourseItem,
  DashboardData,
  FacultyItem,
  GenerateResponse,
  InstructorItem,
  PriorityRankItem,
  ReportsData,
  RoomMapResponse,
  RulesResponse,
  SchedulingRuleItem,
  StudentItem,
  TimetableResponse,
} from './types'

let backendMode: 'unknown' | 'online' | 'offline' = 'unknown'

async function doFetch(url: string, init?: RequestInit, timeoutMs = 10000): Promise<Response> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
      signal: controller.signal,
      ...init,
    })
  } finally {
    window.clearTimeout(timer)
  }
}

async function request<T>(path: string, init: RequestInit | undefined, fallback: () => Promise<T>): Promise<T> {
  const isWrite = !!init?.method && init.method !== 'GET'
  const offline = () => {
    if (isWrite) throw new Error('السيرفر مش بيرد، اتأكد هل التعديل اتحفظ')
    return fallback()
  }

  if (backendMode === 'offline' && !isWrite) {
    return fallback()
  }

  try {
    let res = await doFetch(path, init)
    const contentType = res.headers.get('content-type') || ''
    // If dev/preview server served SPA HTML for /api/* instead of proxying, reach FastAPI directly
    if (path.startsWith('/api') && !contentType.includes('application/json')) {
      const directBase = `${window.location.protocol}//${window.location.hostname}:8000`
      res = await doFetch(`${directBase}${path}`, init)
    }

    const finalType = res.headers.get('content-type') || ''
    if (!finalType.includes('application/json')) {
      backendMode = 'offline'
      return offline()
    }

    if (!res.ok) {
      let detail = `Request failed (${res.status})`
      try {
        const data = await res.json()
        if (typeof data?.detail === 'string') {
          detail = data.detail
        } else if (data?.detail?.message) {
          const viols = Array.isArray(data.detail.violations)
            ? data.detail.violations.map((v: any) => `[${v.rule_id}] ${v.message}`).join(' · ')
            : ''
          detail = viols ? `${data.detail.message}: ${viols}` : data.detail.message
        }
      } catch {
        // ignore json parse error
      }
      backendMode = 'online'
      throw new Error(detail)
    }

    backendMode = 'online'
    return (await res.json()) as T
  } catch (err: any) {
    // Only fall back when the backend server is unreachable; rethrow real API validation errors
    if (backendMode === 'online' && err instanceof Error && !err.name.includes('Abort') && !/fetch|network/i.test(err.message)) {
      throw err
    }
    backendMode = 'offline'
    return offline()
  }
}

export const api = {
  getDashboard: () => request<DashboardData>('/api/dashboard', undefined, () => mockApi.getDashboard()),
  getTimetable: () => request<TimetableResponse>('/api/timetable', undefined, () => mockApi.getTimetable()),
  validateTimetable: () => request<ReportsData['validation']>('/api/timetable/validate', undefined, () => mockApi.validateTimetable()),
  generateTimetable: (payload: { semester?: string; academic_year?: string; respect_locked?: boolean }) =>
    request<GenerateResponse>(
      '/api/timetable/generate',
      { method: 'POST', body: JSON.stringify(payload) },
      () => mockApi.generateTimetable(payload),
    ),
  publishTimetable: () =>
    request<{ status: string; soft_score: number }>(
      '/api/timetable/publish',
      { method: 'POST' },
      () => mockApi.publishTimetable(),
    ),
  createTimetableEntry: (payload: {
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
  }) =>
    request(
      '/api/timetable/entries',
      { method: 'POST', body: JSON.stringify(payload) },
      () => mockApi.createTimetableEntry(payload),
    ),
  patchTimetableEntry: (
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
  ) =>
    request(
      `/api/timetable/entries/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      () => mockApi.patchTimetableEntry(id, payload),
    ),
  deleteTimetableEntry: (id: number) =>
    request(`/api/timetable/entries/${id}`, { method: 'DELETE' }, () => mockApi.deleteTimetableEntry(id)),

  getRoomMap: () => request<RoomMapResponse>('/api/rooms/map', undefined, () => mockApi.getRoomMap()),
  createRoom: (payload: Record<string, any>) =>
    request('/api/rooms', { method: 'POST', body: JSON.stringify(payload) }, () => mockApi.createRoom(payload)),
  patchRoom: (id: number, payload: { maintenance?: boolean; capacity?: number; equipment?: string; room_type?: string }) =>
    request(`/api/rooms/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }, () => mockApi.patchRoom(id, payload)),
  deleteRoom: (id: number) =>
    request(`/api/rooms/${id}`, { method: 'DELETE' }, () => mockApi.deleteRoom(id)),

  getRules: () => request<RulesResponse>('/api/rules', undefined, () => mockApi.getRules()),
  updateRule: (ruleId: string, payload: Partial<Pick<SchedulingRuleItem, 'enabled' | 'strictness' | 'weight' | 'params'>>) =>
    request<SchedulingRuleItem>(
      `/api/rules/${ruleId}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      () => mockApi.updateRule(ruleId, payload),
    ),
  updateRulesBulk: (rules: Array<{ rule_id: string; enabled?: boolean; strictness?: string; weight?: number; params?: Record<string, any> }>) =>
    request<{ updated: string[] }>(
      '/api/rules/bulk',
      { method: 'PUT', body: JSON.stringify({ rules }) },
      () => mockApi.updateRulesBulk(rules),
    ),
  updatePriorities: (priorities: Array<{ key: string; rank: number }>) =>
    request<{ priorities: PriorityRankItem[] }>(
      '/api/rules/priorities',
      { method: 'PUT', body: JSON.stringify({ priorities }) },
      () => mockApi.updatePriorities(priorities),
    ),
  resetRules: () => request<RulesResponse>('/api/rules/reset', { method: 'POST' }, () => mockApi.resetRules()),

  getCourses: (search = '') =>
    request<{ items: CourseItem[]; total: number }>(
      `/api/courses?page_size=200&search=${encodeURIComponent(search)}`,
      undefined,
      () => mockApi.getCourses(search),
    ),
  createCourse: (payload: Omit<CourseItem, 'id'>) =>
    request<CourseItem>('/api/courses', { method: 'POST', body: JSON.stringify(payload) }, () => mockApi.createCourse(payload)),
  updateCourse: (id: number, payload: Omit<CourseItem, 'id'>) =>
    request<CourseItem>(`/api/courses/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, () => mockApi.updateCourse(id, payload)),
  deleteCourse: (id: number) =>
    request(`/api/courses/${id}`, { method: 'DELETE' }, () => mockApi.deleteCourse(id)),

  getInstructors: (search = '') =>
    request<{ items: InstructorItem[]; total: number }>(
      `/api/instructors?page_size=200&search=${encodeURIComponent(search)}`,
      undefined,
      () => mockApi.getInstructors(search),
    ),
  createInstructor: (payload: Partial<InstructorItem>) =>
    request<InstructorItem>('/api/instructors', { method: 'POST', body: JSON.stringify(payload) }, () => mockApi.createInstructor(payload)),
  updateInstructor: (id: number, payload: Partial<InstructorItem>) =>
    request<InstructorItem>(`/api/instructors/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, () => mockApi.updateInstructor(id, payload)),
  deleteInstructor: (id: number) =>
    request(`/api/instructors/${id}`, { method: 'DELETE' }, () => mockApi.deleteInstructor(id)),

  getStudents: (search = '') =>
    request<{ items: StudentItem[]; total: number }>(
      `/api/students?page_size=200&search=${encodeURIComponent(search)}`,
      undefined,
      () => mockApi.getStudents(search),
    ),
  createStudent: (payload: Omit<StudentItem, 'id'>) =>
    request<StudentItem>('/api/students', { method: 'POST', body: JSON.stringify(payload) }, () => mockApi.createStudent(payload)),
  deleteStudent: (id: number) =>
    request(`/api/students/${id}`, { method: 'DELETE' }, () => mockApi.deleteStudent(id)),

  getFaculties: (search = '') =>
    request<{ items: FacultyItem[]; total: number }>(
      `/api/faculties?page_size=100&search=${encodeURIComponent(search)}`,
      undefined,
      () => mockApi.getFaculties(search),
    ),
  createFaculty: (payload: { name: string; code: string }) =>
    request<FacultyItem>('/api/faculties', { method: 'POST', body: JSON.stringify(payload) }, () => mockApi.createFaculty(payload)),
  deleteFaculty: (id: number) =>
    request(`/api/faculties/${id}`, { method: 'DELETE' }, () => mockApi.deleteFaculty(id)),

  getBylaws: () => request<{ items: BylawItem[]; total: number }>('/api/bylaws', undefined, () => mockApi.getBylaws()),
  createBylaw: (payload: Omit<BylawItem, 'id'>) =>
    request<BylawItem>('/api/bylaws', { method: 'POST', body: JSON.stringify(payload) }, () => mockApi.createBylaw(payload)),
  updateBylaw: (id: number, payload: Omit<BylawItem, 'id'>) =>
    request<BylawItem>(`/api/bylaws/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, () => mockApi.updateBylaw(id, payload)),
  deleteBylaw: (id: number) =>
    request(`/api/bylaws/${id}`, { method: 'DELETE' }, () => mockApi.deleteBylaw(id)),

  getReports: () => request<ReportsData>('/api/reports', undefined, () => mockApi.getReports()),
}
