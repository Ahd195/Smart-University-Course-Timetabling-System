import type { CourseItem, ScheduleEntry } from './types'

// املوا الخطة الحقيقية من SUT هنا. level موجود أصلا في بيانات المادة.
// مثال: CS201: { term: 1, prerequisites: ['CS101'] },
export const STUDY_PLAN: Record<string, { term: 1 | 2; prerequisites: string[] }> = {}

export function checkStudyPlan(courses: CourseItem[], sessions: ScheduleEntry[], plan = STUDY_PLAN): string[] {
  const issues = new Set<string>()
  const byCode = new Map(courses.map(c => [c.code, c]))
  const order = (code: string) => byCode.get(code)!.level * 10 + plan[code].term

  // 1) صحة البيانات: المتطلب لازم يكون موجود وقبل المادة
  for (const [code, info] of Object.entries(plan)) {
    if (!byCode.has(code)) {
      issues.add(`${code} في الخطة ومش موجودة في المواد`)
      continue
    }
    for (const pre of info.prerequisites) {
      if (!byCode.has(pre) || !plan[pre]) issues.add(`${code}: المتطلب ${pre} مش موجود في المواد أو الخطة`)
      else if (order(pre) >= order(code)) issues.add(`${code}: المتطلب ${pre} لازم يكون في ترم قبلها`)
    }
  }

  // 2) تعارض مواد نفس القسم والمستوى والترم لنفس رقم المجموعة
  const slot = (s: ScheduleEntry) => {
    const c = byCode.get(s.course)
    const g = s.group.match(/G(\d+)$/)?.[1]
    return c && plan[s.course] && g ? `${c.department}|${c.level}|${plan[s.course].term}|${g}` : null
  }
  sessions.forEach((a, i) =>
    sessions.slice(i + 1).forEach(b => {
      const overlap = a.day === b.day && a.start < b.start + b.duration && b.start < a.start + a.duration
      if (overlap && a.course !== b.course && slot(a) && slot(a) === slot(b)) {
        issues.add(`تعارض في الخطة: ${a.course} و ${b.course} (${a.group})`)
      }
    }),
  )
  return [...issues]
}
