export type ModuleKey =
  | 'overview'
  | 'timetable'
  | 'courses'
  | 'instructors'
  | 'students'
  | 'rooms'
  | 'faculties'
  | 'bylaw'
  | 'reports'

export type ScheduleEntry = {
  id: number
  course_id?: number
  course: string
  title: string
  department?: string
  level?: number
  instructor_id?: number
  instructor: string
  room_id?: number
  room: string
  type: 'LEC' | 'LAB' | 'Tutorial' | string
  group: string
  day: number
  start: number
  duration: number
  published?: boolean
  locked?: boolean
  week_pattern?: string
  color: string
  has_conflict?: boolean
}

export type HardViolation = {
  rule_id: string
  entry_id?: number | null
  course?: string
  message: string
}

export type SoftBreakdownItem = {
  rule_id: string
  title: string
  weight: number
  score: number
  status: 'optimal' | 'fair' | 'needs_review' | string
}

export type TimetableResponse = {
  items: ScheduleEntry[]
  conflicts: HardViolation[]
  hard_violation_count: number
  soft_score: number
  soft_breakdown: SoftBreakdownItem[]
  status: 'valid' | 'invalid'
}

export type GenerateResponse = {
  status: 'valid' | 'invalid'
  scheduled: number
  newly_created: number
  preserved_locked: number
  unplaced_count: number
  unplaced: Array<{
    course: string
    title: string
    session_type: string
    group: string
    reasons: string[]
  }>
  conflicts: number
  hard_violations: HardViolation[]
  soft_score: number
  soft_breakdown: SoftBreakdownItem[]
  message: string
}

export type CourseItem = {
  id: number
  code: string
  name: string
  credit_hours: number
  course_type: string
  department: string
  level: number
  shared: boolean
  group_size: number
  required_equipment: string
  has_lab: boolean
  week_pattern: string
  hosted_rooms?: string[]
  room_types_used?: string[]
}

export type InstructorItem = {
  id: number
  name: string
  role: string
  department: string
  max_hours: number
  weekly_hours: number
  assigned_hours?: number
  research_day: number | null
  available_days: string
  preferred_time: string
}

export type StudentItem = {
  id: number
  student_id: string
  name: string
  faculty: string
  department: string
  level: number
  section: string
  cgpa: number
}

export type FacultyItem = {
  id: number
  name: string
  code: string
  departments_count?: number
  students_count?: number
}

export type BylawItem = {
  id: number
  name: string
  scope: string
  value: string
  active: boolean
}

export type RoomSession = {
  id: number
  course: string
  title: string
  instructor: string
  group: string
  type: string
  day: number
  start: number
  duration: number
  locked: boolean
}

export type RoomMapItem = {
  id: number
  name: string
  building: string
  room_type: string
  room_types?: string[]
  capacity: number
  cap_range?: string
  sis_sections?: number
  courses_hosted?: string[]
  equipment: string
  maintenance: boolean
  floor: number
  floor_label: string
  wing: string
  grid_x: number
  grid_y: number
  grid_w: number
  grid_h: number
  split_parent: string
  sessions: RoomSession[]
  session_count: number
  booked_hours: number
  utilization: number
}

export type DirectoryMeta = {
  university: string
  academic_year: string
  source: string
  generated_at: string
  unique_rooms: number
  buildings: number
  largest_room: string
  largest_capacity: number
  scheduled_sections_sis: number
  unique_courses: number
  note: string
}

export type FloorSummary = {
  floor: number
  label: string
  building: string
  total_rooms: number
  available_rooms: number
  maintenance_rooms: number
  total_capacity: number
  total_sessions: number
  sis_sections?: number
  avg_utilization: number
}

export type RoomMapResponse = {
  floors: FloorSummary[]
  rooms: RoomMapItem[]
  directory_meta?: DirectoryMeta
}

export type RuleParamSchema = {
  key: string
  label: string
  type: 'boolean' | 'number' | 'select' | 'hour' | 'weekday' | 'days' | 'hour_list'
  options?: string[]
  min?: number
  max?: number
  step?: number
}

export type SchedulingRuleItem = {
  id: number
  rule_id: string
  kind: 'hard' | 'soft'
  category: string
  title: string
  title_ar: string
  source: string
  enabled: boolean
  strictness: 'hard' | 'soft'
  core_invariant: boolean
  can_flip: boolean
  paired_rule_id: string | null
  weight: number
  params: Record<string, any>
  param_schema: RuleParamSchema[]
}

export type PriorityRankItem = {
  key: string
  rank: number
  label: string
  related_rules: string[]
}

export type FlipQuestionItem = {
  key: string
  question: string
  question_ar: string
  rules: string[]
  hard_label: string
  soft_label: string
}

export type RulesResponse = {
  rules: SchedulingRuleItem[]
  priorities: PriorityRankItem[]
  flip_questions: FlipQuestionItem[]
}

export type DashboardData = {
  students: number
  instructors: number
  faculties: number
  courses: number
  rooms: number
  available_rooms: number
  maintenance_rooms: number
  scheduled_sessions: number
  unresolved_conflicts: number
  soft_score: number
  room_utilization: number
  utilization_by_type: {
    lecture: number
    lab: number
    tutorial: number
  }
  activity: Array<{ name: string; scheduled: number; conflicts: number }>
  alerts: Array<{ type: string; title: string; subtitle: string; target: ModuleKey }>
  directory_meta?: DirectoryMeta
}

export type ReportsData = {
  total_sessions: number
  locked_sessions: number
  published_sessions: number
  validation: {
    status: 'valid' | 'invalid'
    hard_violations: HardViolation[]
    hard_violation_count: number
    soft_score: number
    soft_breakdown: SoftBreakdownItem[]
    total_sessions: number
  }
  floor_utilization: Array<{ floor: string; utilization: number; sessions: number; rooms: number }>
  instructor_workload: Array<{ name: string; assigned: number; max: number; role: string }>
}
