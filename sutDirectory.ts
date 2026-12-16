import type {
  BylawItem,
  CourseItem,
  DirectoryMeta,
  FacultyItem,
  FlipQuestionItem,
  InstructorItem,
  PriorityRankItem,
  RoomMapItem,
  ScheduleEntry,
  SchedulingRuleItem,
  StudentItem,
} from '../types'

export type SutRoomType = 'LAB' | 'LEC' | 'Tutorials'

export type SutRoomSeed = {
  id: number
  name: string
  roomTypes: SutRoomType[]
  maxCap: number
  capRange: string
  sectionsCount: number
  coursesHosted: string[]
}

export const SUT_DIRECTORY_META: DirectoryMeta = {
  university: 'Elsewedy University of Technology (SUT)',
  academic_year: 'Academic Year 2026/2027 (Fall)',
  source: 'Live SIS Sections (891 scheduled sections across 94 courses)',
  generated_at: '2026-11-23 (Cairo Time)',
  unique_rooms: 81,
  buildings: 1,
  largest_room: 'A/Virtual Lecture',
  largest_capacity: 1500,
  scheduled_sections_sis: 891,
  unique_courses: 94,
  note: 'Capacities shown are teaching section capacities from SIS. Exam-specific seat capacities are not included because the SIS exam allocation page returned an error (HTTP 500). Staff names are excluded.',
}

/**
 * Exact 81 rooms/halls extracted from:
 * "University Rooms & Capacities Directory — Elsewedy University of Technology (SUT) — Academic Year 2026/2027 (Fall)"
 */
export const SUT_ROOMS_SEED: SutRoomSeed[] = [
  // Page 1 (19 rooms)
  { id: 1, name: 'A/A001', roomTypes: ['LAB', 'Tutorials'], maxCap: 28, capRange: '14–28', sectionsCount: 14, coursesHosted: ['ENT212', 'ENT313', 'EPT431'] },
  { id: 2, name: 'A/A005', roomTypes: ['LAB', 'LEC'], maxCap: 30, capRange: '28–30', sectionsCount: 14, coursesHosted: ['AAT322', 'CET111', 'CET221', 'CET351', 'EPT111', 'EPT231', 'VAT111'] },
  { id: 3, name: 'A/A006', roomTypes: ['LAB'], maxCap: 29, capRange: '28–29', sectionsCount: 10, coursesHosted: ['CET111', 'CET261', 'EPT111'] },
  { id: 4, name: 'A/A007', roomTypes: ['LAB'], maxCap: 28, capRange: '28', sectionsCount: 12, coursesHosted: ['CET111', 'CET122', 'CET214', 'EPT111'] },
  { id: 5, name: 'A/A008', roomTypes: ['LAB'], maxCap: 18, capRange: '13–18', sectionsCount: 7, coursesHosted: ['EET341', 'EPT231'] },
  { id: 6, name: 'A/A015', roomTypes: ['LAB', 'LEC', 'Tutorials'], maxCap: 64, capRange: '33–64', sectionsCount: 16, coursesHosted: ['CET231', 'CET261', 'CET321', 'CET431', 'CET433', 'EPT431', 'EPT456', 'GEN011', 'GEN111', 'GEN122', 'GEN131'] },
  { id: 7, name: 'A/A016', roomTypes: ['LAB', 'LEC'], maxCap: 60, capRange: '34–60', sectionsCount: 18, coursesHosted: ['CET111', 'CET212', 'CET213', 'CET221', 'CET231', 'CET321', 'CET332', 'EET211', 'EPT231', 'EPT441', 'EPT456', 'GEN011', 'GEN111', 'VAT211'] },
  { id: 8, name: 'A/A017', roomTypes: ['LAB', 'LEC', 'Tutorials'], maxCap: 56, capRange: '27–56', sectionsCount: 20, coursesHosted: ['CET111', 'EET111', 'EET341', 'ENT314', 'GEN011', 'GEN111', 'GEN122', 'GEN211', 'HUM133'] },
  { id: 9, name: 'A/A024', roomTypes: ['LEC', 'Tutorials'], maxCap: 28, capRange: '28', sectionsCount: 4, coursesHosted: ['CET261', 'ENT314', 'EPT231'] },
  { id: 10, name: 'A/A026', roomTypes: ['LAB'], maxCap: 28, capRange: '26–28', sectionsCount: 14, coursesHosted: ['CET211', 'CET212', 'CET213', 'CET214', 'CET231', 'CET322', 'CET433'] },
  { id: 11, name: 'A/A027', roomTypes: ['LAB'], maxCap: 28, capRange: '26–28', sectionsCount: 2, coursesHosted: ['CET211', 'CET331'] },
  { id: 12, name: 'A/A028', roomTypes: ['LAB'], maxCap: 28, capRange: '26–28', sectionsCount: 8, coursesHosted: ['CET211', 'CET231', 'CET261', 'CET331', 'CET431', 'HUM431'] },
  { id: 13, name: 'A/A029', roomTypes: ['LAB'], maxCap: 28, capRange: '28', sectionsCount: 10, coursesHosted: ['CET231', 'CET261', 'CET322', 'CET332', 'CET433', 'CET451', 'GEN211', 'HUM431'] },
  { id: 14, name: 'A/A031', roomTypes: ['LAB', 'Tutorials'], maxCap: 32, capRange: '28–32', sectionsCount: 14, coursesHosted: ['CET111', 'ENT212', 'EPT111', 'EPT453'] },
  { id: 15, name: 'A/A033', roomTypes: ['LAB'], maxCap: 32, capRange: '28–32', sectionsCount: 13, coursesHosted: ['CET111', 'ENT212', 'EPT111'] },
  { id: 16, name: 'A/A034', roomTypes: ['LAB', 'LEC', 'Tutorials'], maxCap: 64, capRange: '29–64', sectionsCount: 14, coursesHosted: ['CET321', 'CET411', 'CET431', 'CET442', 'EPT431', 'GEN011', 'GEN111', 'GEN122'] },
  { id: 17, name: 'A/A035', roomTypes: ['LEC', 'Tutorials'], maxCap: 58, capRange: '42–58', sectionsCount: 13, coursesHosted: ['CET111', 'CET214', 'CET221', 'CET321', 'EPT452', 'EPT456', 'GEN111', 'GEN122', 'GEN211'] },
  { id: 18, name: 'A/A052', roomTypes: ['LAB'], maxCap: 28, capRange: '27–28', sectionsCount: 17, coursesHosted: ['CET321'] },
  { id: 19, name: 'A/A105', roomTypes: ['LAB'], maxCap: 19, capRange: '14–19', sectionsCount: 14, coursesHosted: ['EET111', 'EET211', 'EET333'] },

  // Page 2 (23 rooms)
  { id: 20, name: 'A/A106', roomTypes: ['LAB', 'LEC'], maxCap: 30, capRange: '28–30', sectionsCount: 8, coursesHosted: ['AAT211', 'VAT131'] },
  { id: 21, name: 'A/A113', roomTypes: ['LEC'], maxCap: 91, capRange: '56–91', sectionsCount: 18, coursesHosted: ['CET111', 'CET212', 'CET214', 'CET322', 'CET331', 'CET411', 'EET111', 'ENT212', 'GEN111', 'GEN211', 'HUM121', 'HUM431', 'VAT211'] },
  { id: 22, name: 'A/A114', roomTypes: ['LAB', 'LEC', 'Tutorials'], maxCap: 99, capRange: '56–99', sectionsCount: 20, coursesHosted: ['CET211', 'CET214', 'CET221', 'CET332', 'EET341', 'ENT212', 'EPT456', 'GEN011', 'GEN122', 'GEN211', 'HUM121', 'HUM161', 'HUM163', 'HUM431'] },
  { id: 23, name: 'A/A115', roomTypes: ['LAB'], maxCap: 28, capRange: '28', sectionsCount: 11, coursesHosted: ['CET111', 'CET214', 'EPT111', 'GEN211'] },
  { id: 24, name: 'A/A116', roomTypes: ['LAB', 'LEC'], maxCap: 28, capRange: '28', sectionsCount: 10, coursesHosted: ['CET111', 'CET212', 'EPT111', 'EPT453'] },
  { id: 25, name: 'A/A117', roomTypes: ['LAB'], maxCap: 29, capRange: '28–29', sectionsCount: 12, coursesHosted: ['CET221'] },
  { id: 26, name: 'A/A122', roomTypes: ['LAB', 'LEC', 'Tutorials'], maxCap: 56, capRange: '31–56', sectionsCount: 17, coursesHosted: ['CET212', 'CET213', 'CET214', 'CET231', 'CET411', 'CET431', 'EET341', 'ENT313', 'EPT111', 'EPT241', 'GEN011', 'GEN111', 'GEN211'] },
  { id: 27, name: 'A/A123', roomTypes: ['LAB', 'LEC', 'Tutorials'], maxCap: 59, capRange: '28–59', sectionsCount: 19, coursesHosted: ['CET212', 'CET261', 'CET311', 'CET332', 'CET433', 'EET341', 'EPT111', 'GEN011', 'GEN111', 'GEN113', 'GEN211', 'HUM011', 'HUM121', 'HUM131'] },
  { id: 28, name: 'A/A124', roomTypes: ['LAB', 'LEC', 'Tutorials'], maxCap: 32, capRange: '28–32', sectionsCount: 19, coursesHosted: ['CEC001', 'CET211', 'EET432', 'EET433', 'EPT311', 'EPT431', 'GEN011', 'GEN113', 'GEN211', 'HUM115', 'HUM155'] },
  { id: 29, name: 'A/A125', roomTypes: ['LAB', 'LEC'], maxCap: 32, capRange: '28–32', sectionsCount: 12, coursesHosted: ['AAT321', 'CEC001', 'CET321', 'CET322', 'CET431', 'HUM011', 'HUM111', 'HUM115', 'HUM431'] },
  { id: 30, name: 'A/A126', roomTypes: ['LAB', 'LEC'], maxCap: 29, capRange: '28–29', sectionsCount: 8, coursesHosted: ['AAT291', 'AAT321', 'CEC001', 'HUM011', 'HUM111'] },
  { id: 31, name: 'A/A127', roomTypes: ['LAB', 'LEC', 'Tutorials'], maxCap: 29, capRange: '28–29', sectionsCount: 19, coursesHosted: ['EET111', 'EPT431', 'GEN011', 'GEN111', 'GEN211', 'HUM011', 'HUM111'] },
  { id: 32, name: 'A/A128', roomTypes: ['LAB'], maxCap: 29, capRange: '17–29', sectionsCount: 12, coursesHosted: ['CET211', 'CET212', 'CET214', 'CET322', 'CET341', 'EPT441', 'HUM431'] },
  { id: 33, name: 'A/A129', roomTypes: ['LAB', 'LEC', 'Tutorials'], maxCap: 29, capRange: '16–29', sectionsCount: 11, coursesHosted: ['CET122', 'CET151', 'CET212', 'CET213', 'CET261', 'CET331', 'CET431', 'EPT441', 'GEN122'] },
  { id: 34, name: 'A/A130', roomTypes: ['LAB', 'LEC'], maxCap: 56, capRange: '15–56', sectionsCount: 14, coursesHosted: ['CET211', 'CET212', 'CET214', 'CET231', 'CET261', 'CET365', 'CET433', 'CET451', 'EPT441', 'HUM431'] },
  { id: 35, name: 'A/A131', roomTypes: ['LAB', 'LEC'], maxCap: 28, capRange: '14–28', sectionsCount: 12, coursesHosted: ['CET211', 'CET212', 'CET214', 'CET331', 'CET332', 'CET365', 'CET433', 'EPT441', 'HUM431', 'VAT291'] },
  { id: 36, name: 'A/A132', roomTypes: ['LAB'], maxCap: 30, capRange: '26–30', sectionsCount: 14, coursesHosted: ['CET212', 'CET214', 'CET231', 'CET322', 'CET331', 'CET341', 'CET351', 'CET431', 'CET433', 'HUM431'] },
  { id: 37, name: 'A/A133', roomTypes: ['LAB', 'LEC'], maxCap: 28, capRange: '20–28', sectionsCount: 12, coursesHosted: ['CET211', 'CET212', 'CET214', 'CET261', 'CET314', 'CET322', 'CET433', 'HUM431', 'VAT291'] },
  { id: 38, name: 'A/A134', roomTypes: ['LAB', 'LEC'], maxCap: 56, capRange: '28–56', sectionsCount: 12, coursesHosted: ['AAT351', 'CET212', 'CET214', 'CET231', 'CET314', 'CET322', 'CET431', 'CET442', 'HUM431'] },
  { id: 39, name: 'A/A135', roomTypes: ['LAB'], maxCap: 28, capRange: '28', sectionsCount: 13, coursesHosted: ['CET212', 'CET214', 'CET231', 'CET261', 'CET322', 'CET351', 'CET431', 'HUM431'] },
  { id: 40, name: 'A/A136', roomTypes: ['LAB', 'Tutorials'], maxCap: 29, capRange: '27–29', sectionsCount: 18, coursesHosted: ['CET213', 'EET333', 'EPT452', 'GEN011', 'GEN122', 'GEN211', 'GEN311', 'HUM431'] },
  { id: 41, name: 'A/A137', roomTypes: ['LAB', 'LEC', 'Tutorials'], maxCap: 56, capRange: '28–56', sectionsCount: 14, coursesHosted: ['AAT291', 'EET451', 'GEN011', 'GEN111', 'GEN211'] },
  { id: 42, name: 'A/A138', roomTypes: ['LAB', 'LEC', 'Tutorials'], maxCap: 28, capRange: '28', sectionsCount: 8, coursesHosted: ['CET213', 'EPT456', 'GEN111', 'GEN211', 'HUM011', 'HUM431'] },

  // Page 3 (26 rooms)
  { id: 43, name: 'A/A139', roomTypes: ['LAB', 'Tutorials'], maxCap: 28, capRange: '27–28', sectionsCount: 10, coursesHosted: ['EET331', 'EET341', 'GEN011', 'GEN111', 'GEN211', 'GEN311'] },
  { id: 44, name: 'A/A140', roomTypes: ['LEC', 'Tutorials'], maxCap: 57, capRange: '30–57', sectionsCount: 15, coursesHosted: ['CET211', 'CET212', 'CET213', 'CET214', 'CET231', 'CET321', 'CET322', 'CET341', 'EET333', 'ENT212', 'ENT313', 'GEN011', 'GEN111', 'GEN113', 'GEN211'] },
  { id: 45, name: 'A/A141', roomTypes: ['LEC', 'Tutorials'], maxCap: 59, capRange: '35–59', sectionsCount: 16, coursesHosted: ['CET211', 'CET212', 'CET214', 'CET311', 'CET433', 'EPT241', 'GEN011', 'GEN111', 'HUM011'] },
  { id: 46, name: 'A/A152', roomTypes: ['LEC', 'Tutorials'], maxCap: 56, capRange: '28–56', sectionsCount: 9, coursesHosted: ['EET231', 'EET331', 'EPT241', 'EPT431', 'GEN111', 'GEN122', 'HUM231'] },
  { id: 47, name: 'A/A153', roomTypes: ['LEC', 'Tutorials'], maxCap: 28, capRange: '28', sectionsCount: 4, coursesHosted: ['GEN111', 'GEN211', 'HUM011'] },
  { id: 48, name: 'A/A154', roomTypes: ['LAB', 'Tutorials'], maxCap: 28, capRange: '27–28', sectionsCount: 8, coursesHosted: ['CET213', 'EET341', 'GEN122', 'GEN131', 'GEN211', 'HUM431'] },
  { id: 49, name: 'A/A155', roomTypes: ['LAB'], maxCap: 21, capRange: '14–21', sectionsCount: 6, coursesHosted: ['EPT241', 'EPT311'] },
  { id: 50, name: 'A/A160', roomTypes: ['LAB'], maxCap: 17, capRange: '16–17', sectionsCount: 28, coursesHosted: ['GEN122'] },
  { id: 51, name: 'A/A201', roomTypes: ['LAB'], maxCap: 28, capRange: '28', sectionsCount: 8, coursesHosted: ['CET111'] },
  { id: 52, name: 'A/A209', roomTypes: ['LEC'], maxCap: 91, capRange: '64–91', sectionsCount: 15, coursesHosted: ['CET111', 'CET211', 'CET212', 'CET213', 'CET261', 'CET411', 'HUM121', 'HUM131', 'HUM431', 'VAT111', 'VAT121'] },
  { id: 53, name: 'A/A210', roomTypes: ['LEC'], maxCap: 97, capRange: '56–97', sectionsCount: 16, coursesHosted: ['CET111', 'CET212', 'CET322', 'CET331', 'CET332', 'CET341', 'CET431', 'EET111', 'GEN122', 'HUM121'] },
  { id: 54, name: 'A/A211', roomTypes: ['LAB', 'LEC'], maxCap: 28, capRange: '28', sectionsCount: 15, coursesHosted: ['AAT213', 'HUM011', 'VAT211', 'VAT351', 'VAT352', 'VAT354'] },
  { id: 55, name: 'A/A212', roomTypes: ['LAB', 'LEC', 'Tutorials'], maxCap: 28, capRange: '28', sectionsCount: 12, coursesHosted: ['AAT311', 'AAT211', 'AAT212', 'AAT322', 'VAT353'] },
  { id: 56, name: 'A/A213', roomTypes: ['LAB'], maxCap: 28, capRange: '28', sectionsCount: 5, coursesHosted: ['CET111', 'EPT111'] },
  { id: 57, name: 'A/A224', roomTypes: ['LEC'], maxCap: 31, capRange: '28–31', sectionsCount: 15, coursesHosted: ['CEC001', 'HUM011', 'HUM111', 'HUM133'] },
  { id: 58, name: 'A/A225', roomTypes: ['LAB', 'LEC', 'Tutorials'], maxCap: 30, capRange: '28–30', sectionsCount: 12, coursesHosted: ['CEC001', 'EET111', 'EET451', 'EPT441', 'GEN111', 'GEN211', 'HUM011', 'HUM111'] },
  { id: 59, name: 'A/A226', roomTypes: ['LEC'], maxCap: 31, capRange: '28–31', sectionsCount: 10, coursesHosted: ['CEC001', 'HUM011', 'HUM111', 'HUM133'] },
  { id: 60, name: 'A/A227', roomTypes: ['LEC'], maxCap: 31, capRange: '28–31', sectionsCount: 11, coursesHosted: ['CEC001', 'HUM011', 'HUM133'] },
  { id: 61, name: 'A/A228', roomTypes: ['LEC', 'Tutorials'], maxCap: 30, capRange: '28–30', sectionsCount: 15, coursesHosted: ['CEC001', 'EET211', 'GEN011', 'GEN113', 'HUM011', 'HUM111'] },
  { id: 62, name: 'A/A229', roomTypes: ['LEC', 'Tutorials'], maxCap: 30, capRange: '28–30', sectionsCount: 13, coursesHosted: ['CEC001', 'EET211', 'EPT452', 'GEN011', 'GEN111', 'GEN113', 'HUM111'] },
  { id: 63, name: 'A/A230', roomTypes: ['LEC'], maxCap: 31, capRange: '28–31', sectionsCount: 10, coursesHosted: ['CEC001', 'HUM011', 'HUM111'] },
  { id: 64, name: 'A/A231', roomTypes: ['LEC'], maxCap: 56, capRange: '28–56', sectionsCount: 12, coursesHosted: ['CEC001', 'CET371', 'HUM011', 'HUM111'] },
  { id: 65, name: 'A/A233', roomTypes: ['LAB'], maxCap: 28, capRange: '27–28', sectionsCount: 13, coursesHosted: ['CET212', 'CET213', 'CET231', 'CET311', 'CET322', 'CET341', 'CET371', 'HUM431'] },
  { id: 66, name: 'A/A234', roomTypes: ['LAB'], maxCap: 29, capRange: '26–29', sectionsCount: 10, coursesHosted: ['CET211', 'CET212', 'CET213', 'CET214', 'CET311', 'CET331', 'CET411'] },
  { id: 67, name: 'A/A235', roomTypes: ['LAB', 'LEC'], maxCap: 31, capRange: '28–31', sectionsCount: 6, coursesHosted: ['CET211', 'CET212', 'CET411', 'HUM111', 'HUM115', 'HUM431'] },
  { id: 68, name: 'A/A236', roomTypes: ['LAB'], maxCap: 28, capRange: '27–28', sectionsCount: 8, coursesHosted: ['CET211', 'CET212', 'CET214', 'CET231', 'CET261', 'CET311', 'CET322'] },

  // Page 4 (13 rooms)
  { id: 69, name: 'A/A240', roomTypes: ['LEC'], maxCap: 29, capRange: '28–29', sectionsCount: 6, coursesHosted: ['CEC001', 'HUM111'] },
  { id: 70, name: 'A/A241', roomTypes: ['LEC', 'Tutorials'], maxCap: 58, capRange: '27–58', sectionsCount: 15, coursesHosted: ['CET111', 'CET212', 'CET214', 'CET231', 'CET322', 'ENT314', 'GEN011', 'GEN111', 'GEN131', 'GEN311'] },
  { id: 71, name: 'A/A242', roomTypes: ['LEC'], maxCap: 56, capRange: '29–56', sectionsCount: 11, coursesHosted: ['CET111', 'CET212', 'CET221', 'CET231', 'CET261', 'CET321', 'CET322', 'HUM131', 'HUM133', 'HUM163'] },
  { id: 72, name: 'A/A252', roomTypes: ['LAB', 'LEC'], maxCap: 56, capRange: '28–56', sectionsCount: 8, coursesHosted: ['CET111', 'CET212', 'CET322', 'GEN011', 'HUM152'] },
  { id: 73, name: 'A/A256', roomTypes: ['LEC'], maxCap: 31, capRange: '28–31', sectionsCount: 12, coursesHosted: ['CEC001', 'HUM011', 'HUM111'] },
  { id: 74, name: 'A/A257', roomTypes: ['LEC'], maxCap: 33, capRange: '28–33', sectionsCount: 6, coursesHosted: ['CEC001', 'HUM011', 'HUM115'] },
  { id: 75, name: 'A/A258', roomTypes: ['LEC', 'Tutorials'], maxCap: 56, capRange: '28–56', sectionsCount: 8, coursesHosted: ['CEC001', 'EET231', 'EET432', 'EET433', 'GEN122', 'GEN211', 'HUM111'] },
  { id: 76, name: 'A/A259', roomTypes: ['LEC', 'Tutorials'], maxCap: 30, capRange: '28–30', sectionsCount: 13, coursesHosted: ['CEC001', 'EET111', 'EPT311', 'GEN111', 'GEN131', 'GEN211', 'HUM011', 'HUM111'] },
  { id: 77, name: 'A/A260', roomTypes: ['LEC'], maxCap: 29, capRange: '28–29', sectionsCount: 3, coursesHosted: ['CEC001', 'HUM111'] },
  { id: 78, name: 'A/A263', roomTypes: ['LAB', 'Tutorials'], maxCap: 29, capRange: '28–29', sectionsCount: 8, coursesHosted: ['ENT314', 'GEN131'] },
  { id: 79, name: 'A/A265', roomTypes: ['LEC', 'Tutorials'], maxCap: 64, capRange: '28–64', sectionsCount: 12, coursesHosted: ['CET111', 'CET221', 'CET321', 'CET351', 'CET431', 'EET211', 'EPT441', 'GEN111', 'GEN211'] },
  { id: 80, name: 'A/Virtual Lab', roomTypes: ['LAB'], maxCap: 1000, capRange: '1–1000', sectionsCount: 10, coursesHosted: ['CET111', 'CET218', 'CET242', 'CET291', 'CET491', 'EET491', 'ENT291', 'ENT491', 'EPT491', 'GEN112'] },
  { id: 81, name: 'A/Virtual Lecture', roomTypes: ['LAB', 'LEC', 'Tutorials'], maxCap: 1500, capRange: '1–1500', sectionsCount: 10, coursesHosted: ['CET111', 'CET218', 'CET242', 'EET291', 'ENT291', 'EPT111', 'EPT291', 'EPT456', 'GEN112'] },
]

const DEPT_MAP: Record<string, { department: string; facultyName: string; facultyCode: string; equipment: string }> = {
  CET: { department: 'Computer & Information Tech', facultyName: 'Computer & Electronics Engineering Technology', facultyCode: 'CET', equipment: 'Workstations & Network Lab' },
  EET: { department: 'Electrical Engineering Tech', facultyName: 'Electrical & Electronic Technology', facultyCode: 'EET', equipment: 'Circuit & Power Systems Bench' },
  ENT: { department: 'Energy & Renewable Tech', facultyName: 'New & Renewable Energy Technology', facultyCode: 'ENT', equipment: 'Solar & Thermal Energy Rig' },
  EPT: { department: 'Production & Mechatronics', facultyName: 'Industrial & Production Technology', facultyCode: 'EPT', equipment: 'CNC, PLC & Robotics Lab' },
  CEC: { department: 'Computer Core & Foundations', facultyName: 'Computer & Electronics Engineering Technology', facultyCode: 'CEC', equipment: 'Programming Studio' },
  AAT: { department: 'Automotive & Autonomous Tech', facultyName: 'Autonomous & Automotive Technology', facultyCode: 'AAT', equipment: 'Autotronics Diagnostic Bay' },
  VAT: { department: 'Visual & Digital Arts Tech', facultyName: 'Visual Arts & Design Technology', facultyCode: 'VAT', equipment: 'CAD & Multimedia Studio' },
  GEN: { department: 'General Sciences & Math', facultyName: 'Basic & Applied Sciences', facultyCode: 'GEN', equipment: 'Physics & Applied Science Lab' },
  HUM: { department: 'Humanities & Languages', facultyName: 'Humanities & Management Studies', facultyCode: 'HUM', equipment: 'Interactive Seminar Audio' },
}

const COURSE_TITLES: Record<string, string> = {
  AAT211: 'Automotive Electrical Systems',
  AAT212: 'Powertrain & Chassis Diagnostics',
  AAT213: 'Vehicle Sensors & Actuators',
  AAT291: 'Autonomous Mobility Field Training',
  AAT311: 'Hybrid & Electric Vehicles',
  AAT321: 'Embedded Vehicle Control',
  AAT322: 'Mechatronics for Mobility',
  AAT351: 'Autonomous Navigation Systems',
  CEC001: 'Academic Orientation & Core Computing',
  CET111: 'Structured Programming Fundamentals',
  CET122: 'Digital Logic & Circuits',
  CET151: 'Computer Architecture Basics',
  CET211: 'Object-Oriented Programming',
  CET212: 'Data Structures & Algorithms',
  CET213: 'Database Management Systems',
  CET214: 'Computer Organization & Assembly',
  CET218: 'Web & Cloud Foundations',
  CET221: 'Discrete Mathematics & Logic',
  CET231: 'Operating Systems Principles',
  CET242: 'Software Engineering Practice',
  CET261: 'Computer Networks & Protocols',
  CET291: 'Industrial Training I (CET)',
  CET311: 'Software Design & Architecture',
  CET314: 'Microprocessors & Interfacing',
  CET321: 'Artificial Intelligence',
  CET322: 'Web Application Engineering',
  CET331: 'Systems Programming',
  CET332: 'Information & Network Security',
  CET341: 'Embedded Systems Engineering',
  CET351: 'Machine Learning Foundations',
  CET365: 'Distributed & Cloud Computing',
  CET371: 'Human-Computer Interaction',
  CET411: 'Senior Capstone Project I',
  CET431: 'Cybersecurity Operations',
  CET433: 'Mobile & IoT Systems',
  CET442: 'Big Data Analytics',
  CET451: 'Deep Learning & Vision',
  CET491: 'Industrial Training II (CET)',
  EET111: 'Electrical Circuits I',
  EET211: 'Electrical Circuits II',
  EET231: 'Electronic Devices & Circuits',
  EET291: 'Industrial Training I (EET)',
  EET331: 'Power Electronics',
  EET333: 'Electrical Machines & Drives',
  EET341: 'Control Systems Engineering',
  EET432: 'Smart Grids & Protection',
  EET433: 'High Voltage Engineering',
  EET451: 'Industrial Automation & SCADA',
  EET491: 'Industrial Training II (EET)',
  ENT212: 'Thermodynamics & Heat Transfer',
  ENT291: 'Industrial Training I (ENT)',
  ENT313: 'Solar Photovoltaic Systems',
  ENT314: 'Wind & Hydro Energy Systems',
  ENT491: 'Industrial Training II (ENT)',
  EPT111: 'Engineering Drawing & CAD',
  EPT231: 'Manufacturing Processes',
  EPT241: 'Strength of Materials',
  EPT291: 'Industrial Training I (EPT)',
  EPT311: 'Fluid Mechanics & Hydraulics',
  EPT431: 'CNC Machining & CAM',
  EPT441: 'Industrial Robotics & PLC',
  EPT452: 'Quality Control & Lean Systems',
  EPT453: 'Mechatronic System Design',
  EPT456: 'Operations & Maintenance Tech',
  EPT491: 'Industrial Training II (EPT)',
  GEN011: 'Remedial Technical Mathematics',
  GEN111: 'Engineering Mathematics I',
  GEN112: 'Engineering Physics & Virtual Labs',
  GEN113: 'Engineering Mathematics II',
  GEN122: 'Applied Physics & Mechanics',
  GEN131: 'Engineering Chemistry',
  GEN211: 'Probability & Statistics',
  GEN311: 'Numerical Methods & Optimization',
  HUM011: 'English for Academic Purposes',
  HUM111: 'Technical Communication Skills',
  HUM115: 'Critical Thinking & Ethics',
  HUM121: 'Engineering Economics',
  HUM131: 'Project Management Fundamentals',
  HUM133: 'Professional Presentation Skills',
  HUM152: 'Entrepreneurship & Innovation',
  HUM155: 'Sustainability & Society',
  HUM161: 'German Language I',
  HUM163: 'German Language II',
  HUM231: 'Industrial Safety & Standards',
  HUM431: 'Engineering Law & Contracts',
  VAT111: 'Design Fundamentals & Color',
  VAT121: 'Visual Storytelling & Typography',
  VAT131: 'Digital Illustration & 2D Media',
  VAT211: '3D Modeling & Rendering',
  VAT291: 'Studio Portfolio & Training',
  VAT351: 'UI/UX Interactive Design',
  VAT352: 'Motion Graphics & Animation',
  VAT353: 'Virtual & Augmented Media',
  VAT354: 'Digital Media Capstone',
}

function getRoomFloorAndWing(name: string): { floor: number; floorLabel: string; wing: string } {
  if (name.toLowerCase().includes('virtual')) {
    return { floor: -1, floorLabel: 'Virtual Classrooms', wing: 'Online & Hybrid Zone' }
  }
  const match = name.match(/A\/A(\d+)/i)
  const num = match ? Number(match[1]) : 100
  if (num < 100) {
    return {
      floor: 0,
      floorLabel: 'Ground & Labs Wing',
      wing: num <= 24 ? 'Ground West (A001–A024)' : 'Ground East (A026–A052)',
    }
  }
  if (num < 200) {
    return {
      floor: 1,
      floorLabel: 'First Floor',
      wing: num <= 125 ? '1F North Wing (A105–A125)' : num <= 141 ? '1F Central Wing (A126–A141)' : '1F South Wing (A152–A160)',
    }
  }
  return {
    floor: 2,
    floorLabel: 'Second Floor',
    wing: num <= 225 ? '2F North Wing (A201–A225)' : num <= 242 ? '2F Central Wing (A226–A242)' : '2F South Wing (A252–A265)',
  }
}

function primaryRoomType(types: SutRoomType[]): string {
  if (types.includes('LEC')) return 'LEC'
  if (types.includes('LAB')) return 'LAB'
  return 'Tutorial'
}

function inferRoomEquipment(seed: SutRoomSeed): string {
  if (seed.name.toLowerCase().includes('virtual')) {
    return 'LMS Live Broadcast, Recording Studio, Hybrid Conferencing'
  }
  const parts: string[] = []
  if (seed.roomTypes.includes('LEC')) parts.push(seed.maxCap >= 60 ? 'Dual Projector, Sound System, Smart Podium' : 'Projector, Whiteboard')
  if (seed.roomTypes.includes('LAB')) {
    const hasPower = seed.coursesHosted.some(c => c.startsWith('EET') || c.startsWith('EPT') || c.startsWith('ENT'))
    parts.push(hasPower ? 'Engineering Lab Benches, Test Instruments' : 'Workstations, Lab Software Suite')
  }
  if (seed.roomTypes.includes('Tutorials')) parts.push('Collaborative Tutorial Tables')
  return parts.join(' · ')
}

export function buildSutInitialRooms(): RoomMapItem[] {
  return SUT_ROOMS_SEED.map((seed, idx) => {
    const { floor, floorLabel, wing } = getRoomFloorAndWing(seed.name)
    const normalizedTypes = seed.roomTypes.map(t => (t === 'Tutorials' ? 'Tutorial' : t))
    return {
      id: seed.id,
      name: seed.name,
      building: 'Building A',
      room_type: primaryRoomType(seed.roomTypes),
      room_types: normalizedTypes,
      capacity: seed.maxCap,
      cap_range: seed.capRange,
      sis_sections: seed.sectionsCount,
      courses_hosted: [...seed.coursesHosted],
      equipment: inferRoomEquipment(seed),
      maintenance: false,
      floor,
      floor_label: floorLabel,
      wing,
      grid_x: idx % 4,
      grid_y: Math.floor(idx / 4),
      grid_w: seed.maxCap >= 56 ? 2 : 1,
      grid_h: 1,
      split_parent: '',
      sessions: [],
      session_count: 0,
      booked_hours: 0,
      utilization: 0,
    }
  })
}

export function buildSutInitialCourses(): CourseItem[] {
  const courseMap = new Map<
    string,
    {
      rooms: Set<string>
      types: Set<string>
      caps: number[]
      sections: number
    }
  >()

  for (const r of SUT_ROOMS_SEED) {
    for (const code of r.coursesHosted) {
      const entry = courseMap.get(code) || {
        rooms: new Set<string>(),
        types: new Set<string>(),
        caps: [],
        sections: 0,
      }
      entry.rooms.add(r.name)
      r.roomTypes.forEach(t => entry.types.add(t === 'Tutorials' ? 'Tutorial' : t))
      if (r.maxCap < 500) entry.caps.push(r.maxCap)
      entry.sections += 1
      courseMap.set(code, entry)
    }
  }

  const codes = Array.from(courseMap.keys()).sort()
  return codes.map((code, index) => {
    const info = courseMap.get(code)!
    const prefix = code.slice(0, 3)
    const meta = DEPT_MAP[prefix] || DEPT_MAP.GEN
    const digit = Number(code.charAt(3))
    const level = digit >= 1 && digit <= 4 ? digit : 1
    const typesArr = Array.from(info.types)
    const primaryType = typesArr.includes('LEC') ? 'LEC' : typesArr.includes('LAB') ? 'LAB' : 'Tutorial'
    const avgCap = info.caps.length ? Math.round(info.caps.reduce((a, b) => a + b, 0) / info.caps.length) : 45
    const isShared = prefix === 'GEN' || prefix === 'HUM' || prefix === 'CEC' || info.rooms.size >= 8
    const hasLab = info.types.has('LAB')
    const isVirtualOnly = Array.from(info.rooms).every(r => r.toLowerCase().includes('virtual'))

    return {
      id: index + 1,
      code,
      name: COURSE_TITLES[code] || `${prefix} Applied Technology ${code.slice(3)}`,
      credit_hours: code.endsWith('91') ? 2 : 3,
      course_type: primaryType,
      department: meta.department,
      level,
      shared: isShared,
      group_size: isVirtualOnly ? 120 : Math.max(18, Math.min(95, avgCap)),
      required_equipment: hasLab ? meta.equipment : '',
      has_lab: hasLab,
      week_pattern: 'All',
      hosted_rooms: Array.from(info.rooms),
      room_types_used: typesArr,
    }
  })
}

export function buildSutFaculties(): FacultyItem[] {
  const courses = buildSutInitialCourses()
  const byDept = new Map<string, number>()
  courses.forEach(c => byDept.set(c.department, (byDept.get(c.department) || 0) + 1))

  return [
    { id: 1, name: 'Computer & Electronics Engineering Technology', code: 'CET', departments_count: 3, students_count: 680 },
    { id: 2, name: 'Electrical & Electronic Technology', code: 'EET', departments_count: 2, students_count: 340 },
    { id: 3, name: 'Industrial, Production & Mechatronics Technology', code: 'EPT', departments_count: 2, students_count: 310 },
    { id: 4, name: 'New & Renewable Energy Technology', code: 'ENT', departments_count: 1, students_count: 190 },
    { id: 5, name: 'Autonomous & Automotive Technology', code: 'AAT', departments_count: 1, students_count: 165 },
    { id: 6, name: 'Visual Arts & Digital Design Technology', code: 'VAT', departments_count: 1, students_count: 145 },
    { id: 7, name: 'Basic Sciences & Humanities', code: 'GEN/HUM', departments_count: 2, students_count: 420 },
  ]
}

export function buildSutInstructors(): InstructorItem[] {
  return [
    { id: 1, name: 'Dr. Omar Hassan', role: 'Full-time', department: 'Computer & Information Tech', max_hours: 16, weekly_hours: 12, research_day: 3, available_days: '0,1,2,4', preferred_time: 'Morning' },
    { id: 2, name: 'Prof. Salma El-Sayed', role: 'Full-time', department: 'Computer & Information Tech', max_hours: 14, weekly_hours: 10, research_day: 4, available_days: '0,1,2,3', preferred_time: 'Morning' },
    { id: 3, name: 'Dr. Karim Nabil', role: 'Full-time', department: 'Electrical Engineering Tech', max_hours: 18, weekly_hours: 12, research_day: 2, available_days: '0,1,3,4', preferred_time: 'Any' },
    { id: 4, name: 'Eng. Mariam Tarek', role: 'Teaching Assistant', department: 'Computer & Information Tech', max_hours: 20, weekly_hours: 15, research_day: null, available_days: '0,1,2,3,4', preferred_time: 'Any' },
    { id: 5, name: 'Dr. Hossam Mansour', role: 'Full-time', department: 'Production & Mechatronics', max_hours: 16, weekly_hours: 12, research_day: 1, available_days: '0,2,3,4', preferred_time: 'Morning' },
    { id: 6, name: 'Dr. Nadia Fouad', role: 'Full-time', department: 'General Sciences & Math', max_hours: 18, weekly_hours: 14, research_day: 4, available_days: '0,1,2,3', preferred_time: 'Morning' },
    { id: 7, name: 'Eng. Youssef Adel', role: 'Teaching Assistant', department: 'Electrical Engineering Tech', max_hours: 20, weekly_hours: 14, research_day: null, available_days: '0,1,2,3,4', preferred_time: 'Afternoon' },
    { id: 8, name: 'Dr. Hala Mostafa', role: 'Part-time', department: 'Humanities & Languages', max_hours: 12, weekly_hours: 9, research_day: null, available_days: '0,2,4', preferred_time: 'Morning' },
    { id: 9, name: 'Dr. Tamer Zaki', role: 'Full-time', department: 'Energy & Renewable Tech', max_hours: 16, weekly_hours: 10, research_day: 3, available_days: '0,1,2,4', preferred_time: 'Any' },
    { id: 10, name: 'Dr. Dina Sherif', role: 'Full-time', department: 'Automotive & Autonomous Tech', max_hours: 16, weekly_hours: 11, research_day: 2, available_days: '0,1,3,4', preferred_time: 'Morning' },
    { id: 11, name: 'Eng. Nourhan Magdy', role: 'Teaching Assistant', department: 'Visual & Digital Arts Tech', max_hours: 18, weekly_hours: 12, research_day: null, available_days: '0,1,2,3,4', preferred_time: 'Any' },
    { id: 12, name: 'Dr. Khaled Reda', role: 'Full-time', department: 'Computer Core & Foundations', max_hours: 16, weekly_hours: 12, research_day: 1, available_days: '0,2,3,4', preferred_time: 'Any' },
  ]
}

export function buildSutStudents(): StudentItem[] {
  const cohorts = [
    { faculty: 'Computer & Electronics Engineering Technology', dept: 'CET', level: 1, section: 'CET-L1-A' },
    { faculty: 'Computer & Electronics Engineering Technology', dept: 'CET', level: 2, section: 'CET-L2-A' },
    { faculty: 'Computer & Electronics Engineering Technology', dept: 'CET', level: 3, section: 'CET-L3-A' },
    { faculty: 'Electrical & Electronic Technology', dept: 'EET', level: 2, section: 'EET-L2-A' },
    { faculty: 'Industrial & Production Technology', dept: 'EPT', level: 1, section: 'EPT-L1-A' },
    { faculty: 'New & Renewable Energy Technology', dept: 'ENT', level: 3, section: 'ENT-L3-A' },
    { faculty: 'Autonomous & Automotive Technology', dept: 'AAT', level: 2, section: 'AAT-L2-A' },
    { faculty: 'Visual Arts & Design Technology', dept: 'VAT', level: 2, section: 'VAT-L2-A' },
  ]
  const names = [
    'Yara Adel', 'Seif El-Din Mahmoud', 'Salma Khaled', 'Omar Sherif', 'Mariam Hesham',
    'Ziad Amr', 'Nourhan Wael', 'Ahmed Mostafa', 'Hana Tarek', 'Mostafa Ibrahim',
    'Malak Ashraf', 'Youssef Samy', 'Laila Hany', 'Kareem Hatem', 'Jana Waleed',
    'Ali Mohamed', 'Farida Ehab', 'Mohamed Ayman', 'Rana Gamal', 'Eyad Hossam',
  ]
  return names.map((name, i) => {
    const c = cohorts[i % cohorts.length]
    return {
      id: i + 1,
      student_id: `SUT2026${String(101 + i).padStart(4, '0')}`,
      name,
      faculty: c.faculty,
      department: c.dept,
      level: c.level,
      section: c.section,
      cgpa: Number((2.75 + ((i * 17) % 120) / 100).toFixed(2)),
    }
  })
}

const COLORS = ['blue', 'sand', 'green', 'rose', 'violet', 'amber']

/**
 * Generates a realistic, conflict-free initial timetable anchored directly in the
 * real SUT Building A rooms and courses from the Fall 2026/2027 PDF directory.
 */
export function buildSutInitialSchedule(
  rooms: RoomMapItem[],
  courses: CourseItem[],
  instructors: InstructorItem[],
): ScheduleEntry[] {
  const byRoomName = new Map(rooms.map(r => [r.name, r]))
  const byCourseCode = new Map(courses.map(c => [c.code, c]))
  const byInstName = new Map(instructors.map(i => [i.name, i]))

  const seeds: Array<{
    course: string
    room: string
    type: 'LEC' | 'LAB' | 'Tutorial'
    group: string
    day: number
    start: number
    duration: number
    instructor: string
    locked?: boolean
    published?: boolean
  }> = [
    { course: 'CET111', room: 'A/A113', type: 'LEC', group: 'CET-L1-G1', day: 0, start: 8.5, duration: 1.5, instructor: 'Dr. Omar Hassan', locked: true, published: true },
    { course: 'CET111', room: 'A/A006', type: 'LAB', group: 'CET-L1-S1', day: 0, start: 10.0, duration: 1.5, instructor: 'Eng. Mariam Tarek', published: true },
    { course: 'CET212', room: 'A/A209', type: 'LEC', group: 'CET-L2-G1', day: 0, start: 10.0, duration: 1.5, instructor: 'Prof. Salma El-Sayed', locked: true, published: true },
    { course: 'CET212', room: 'A/A128', type: 'LAB', group: 'CET-L2-S1', day: 0, start: 11.5, duration: 1.5, instructor: 'Eng. Mariam Tarek', published: true },
    { course: 'GEN111', room: 'A/A114', type: 'LEC', group: 'GEN-L1-All', day: 0, start: 11.5, duration: 1.5, instructor: 'Dr. Nadia Fouad', locked: true, published: true },
    { course: 'EET111', room: 'A/A210', type: 'LEC', group: 'EET-L1-G1', day: 0, start: 13.5, duration: 1.5, instructor: 'Dr. Karim Nabil', published: true },
    { course: 'EET111', room: 'A/A105', type: 'LAB', group: 'EET-L1-S1', day: 0, start: 15.0, duration: 1.5, instructor: 'Eng. Youssef Adel', published: true },
    { course: 'EPT111', room: 'A/A031', type: 'LAB', group: 'EPT-L1-S1', day: 0, start: 8.5, duration: 1.5, instructor: 'Dr. Hossam Mansour', published: true },

    { course: 'CET321', room: 'A/A015', type: 'LEC', group: 'CET-L3-G1', day: 1, start: 8.5, duration: 1.5, instructor: 'Dr. Omar Hassan', locked: true, published: true },
    { course: 'CET321', room: 'A/A052', type: 'LAB', group: 'CET-L3-S1', day: 1, start: 10.0, duration: 1.5, instructor: 'Eng. Mariam Tarek', published: true },
    { course: 'CET213', room: 'A/A122', type: 'LEC', group: 'CET-L2-G1', day: 1, start: 10.0, duration: 1.5, instructor: 'Prof. Salma El-Sayed', published: true },
    { course: 'CET213', room: 'A/A233', type: 'LAB', group: 'CET-L2-S2', day: 1, start: 11.5, duration: 1.5, instructor: 'Eng. Mariam Tarek', published: true },
    { course: 'ENT212', room: 'A/A001', type: 'LAB', group: 'ENT-L2-S1', day: 1, start: 11.5, duration: 1.5, instructor: 'Dr. Tamer Zaki', published: true },
    { course: 'HUM011', room: 'A/A224', type: 'LEC', group: 'HUM-L1-G1', day: 1, start: 13.5, duration: 1.5, instructor: 'Dr. Hala Mostafa', published: true },
    { course: 'AAT211', room: 'A/A106', type: 'LEC', group: 'AAT-L2-G1', day: 1, start: 8.5, duration: 1.5, instructor: 'Dr. Dina Sherif', published: true },
    { course: 'VAT211', room: 'A/A211', type: 'LAB', group: 'VAT-L2-S1', day: 1, start: 10.0, duration: 1.5, instructor: 'Eng. Nourhan Magdy', published: true },

    { course: 'CEC001', room: 'A/A231', type: 'LEC', group: 'CEC-L1-G1', day: 2, start: 8.5, duration: 1.5, instructor: 'Dr. Khaled Reda', locked: true, published: true },
    { course: 'GEN122', room: 'A/A160', type: 'LAB', group: 'GEN-L1-S1', day: 2, start: 10.0, duration: 1.5, instructor: 'Dr. Nadia Fouad', published: true },
    { course: 'CET261', room: 'A/A123', type: 'LEC', group: 'CET-L2-G1', day: 2, start: 11.5, duration: 1.5, instructor: 'Dr. Omar Hassan', published: true },
    { course: 'CET261', room: 'A/A028', type: 'LAB', group: 'CET-L2-S1', day: 2, start: 13.5, duration: 1.5, instructor: 'Eng. Mariam Tarek', published: true },
    { course: 'EPT431', room: 'A/A034', type: 'LAB', group: 'EPT-L4-S1', day: 2, start: 10.0, duration: 1.5, instructor: 'Dr. Hossam Mansour', published: true },
    { course: 'EET341', room: 'A/A008', type: 'LAB', group: 'EET-L3-S1', day: 2, start: 11.5, duration: 1.5, instructor: 'Eng. Youssef Adel', published: true },
    { course: 'GEN112', room: 'A/Virtual Lab', type: 'LAB', group: 'GEN-L1-V1', day: 2, start: 15.0, duration: 1.5, instructor: 'Dr. Nadia Fouad', published: true },

    { course: 'CET214', room: 'A/A140', type: 'LEC', group: 'CET-L2-G1', day: 3, start: 8.5, duration: 1.5, instructor: 'Prof. Salma El-Sayed', published: true },
    { course: 'CET214', room: 'A/A236', type: 'LAB', group: 'CET-L2-S1', day: 3, start: 10.0, duration: 1.5, instructor: 'Eng. Mariam Tarek', published: true },
    { course: 'CET431', room: 'A/A265', type: 'LEC', group: 'CET-L4-G1', day: 3, start: 11.5, duration: 1.5, instructor: 'Dr. Khaled Reda', published: true },
    { course: 'EET211', room: 'A/A228', type: 'Tutorial', group: 'EET-L2-T1', day: 3, start: 13.5, duration: 1.5, instructor: 'Dr. Karim Nabil', published: true },
    { course: 'AAT311', room: 'A/A212', type: 'LEC', group: 'AAT-L3-G1', day: 3, start: 8.5, duration: 1.5, instructor: 'Dr. Dina Sherif', published: true },
    { course: 'EPT241', room: 'A/A155', type: 'LAB', group: 'EPT-L2-S1', day: 3, start: 10.0, duration: 1.5, instructor: 'Dr. Hossam Mansour', published: true },
    { course: 'CET218', room: 'A/Virtual Lecture', type: 'LEC', group: 'CET-L2-All', day: 3, start: 15.0, duration: 1.5, instructor: 'Dr. Khaled Reda', locked: true, published: true },

    { course: 'CET322', room: 'A/A242', type: 'LEC', group: 'CET-L3-G1', day: 4, start: 8.5, duration: 1.5, instructor: 'Dr. Omar Hassan', published: true },
    { course: 'CET322', room: 'A/A135', type: 'LAB', group: 'CET-L3-S1', day: 4, start: 10.0, duration: 1.5, instructor: 'Eng. Mariam Tarek', published: true },
    { course: 'ENT314', room: 'A/A263', type: 'LAB', group: 'ENT-L3-S1', day: 4, start: 11.5, duration: 1.5, instructor: 'Dr. Tamer Zaki', published: true },
    { course: 'HUM111', room: 'A/A256', type: 'LEC', group: 'HUM-L1-G2', day: 4, start: 10.0, duration: 1.5, instructor: 'Dr. Hala Mostafa', published: true },
    { course: 'GEN211', room: 'A/A035', type: 'Tutorial', group: 'GEN-L2-T1', day: 4, start: 13.5, duration: 1.5, instructor: 'Dr. Nadia Fouad', published: true },
    { course: 'VAT351', room: 'A/A211', type: 'LAB', group: 'VAT-L3-S1', day: 4, start: 8.5, duration: 1.5, instructor: 'Eng. Nourhan Magdy', published: true },
    { course: 'EPT456', room: 'A/Virtual Lecture', type: 'LEC', group: 'EPT-L4-All', day: 4, start: 15.0, duration: 1.5, instructor: 'Dr. Hossam Mansour', published: true },
  ]

  return seeds.map((s, idx) => {
    const crs = byCourseCode.get(s.course)
    const rm = byRoomName.get(s.room)
    const inst = byInstName.get(s.instructor)
    return {
      id: idx + 1,
      course_id: crs?.id,
      course: s.course,
      title: crs?.name || s.course,
      department: crs?.department || 'Computer & Information Tech',
      level: crs?.level || 1,
      instructor_id: inst?.id,
      instructor: s.instructor,
      room_id: rm?.id,
      room: s.room,
      type: s.type,
      group: s.group,
      day: s.day,
      start: s.start,
      duration: s.duration,
      published: Boolean(s.published),
      locked: Boolean(s.locked),
      week_pattern: 'All',
      color: COLORS[idx % COLORS.length],
      has_conflict: false,
    }
  })
}

export function buildSutInitialBylaws(): BylawItem[] {
  return [
    { id: 1, name: 'Official Teaching Days (Sun–Thu)', scope: 'University Calendar', value: 'Sunday to Thursday · 08:30–16:30', active: true },
    { id: 2, name: 'SUT SIS Section Capacity Guard (H4)', scope: 'Room Allocation', value: 'Enforce Building A SIS Max Cap (17–1500)', active: true },
    { id: 3, name: 'Virtual Halls Policy (A/Virtual Lecture & Lab)', scope: 'Hybrid Delivery', value: 'Allow large cross-cohort lectures (up to 1500)', active: true },
    { id: 4, name: 'Credit Hour Pairing (H21)', scope: 'Curriculum', value: 'Schedule LEC before LAB/Tutorial for same cohort', active: true },
  ]
}

export function buildSutInitialRules(): {
  rules: SchedulingRuleItem[]
  priorities: PriorityRankItem[]
  flip_questions: FlipQuestionItem[]
} {
  const hardDefs: Array<[string, string, string, string, boolean, boolean, Record<string, any>, any[]]> = [
    ['H1', 'Core', 'No instructor double-booking at overlapping times', 'عدم تعارض مواعيد عضو هيئة التدريس', true, false, {}, []],
    ['H2', 'Core', 'No room or hall double-booking in the same slot', 'عدم حجز نفس القاعة لمحاضرتين متزامنتين', true, false, {}, []],
    ['H3', 'Core', 'No student cohort/section schedule conflict', 'عدم تعارض جدول نفس الفرقة أو السكشن', true, false, {}, []],
    ['H4', 'Capacity', 'Room SIS capacity >= enrolled student group size', 'سعة القاعة لا تقل عن عدد طلاب المجموعة', false, false, { buffer_seats: 0 }, [{ key: 'buffer_seats', label: 'Safety seat buffer', type: 'number', min: 0, max: 20, step: 1 }]],
    ['H5', 'Rooms', 'Room type must match session type (LEC / LAB / Tutorial)', 'تطابق نوع القاعة مع نوع الحصة (محاضرة/معمل/سكشن)', true, false, {}, []],
    ['H6', 'Rooms', 'Specialized lab equipment availability check', 'توافر تجهيزات المعمل المطلوبة للمقرر', false, false, {}, []],
    ['H7', 'Rooms', 'Exclude rooms marked under maintenance', 'استبعاد القاعات التي تحت الصيانة', true, false, {}, []],
    ['H8', 'Calendar', 'Schedule only within official teaching days', 'الجدولة في أيام الدراسة الرسمية فقط', false, false, { allowed_days: [0, 1, 2, 3, 4] }, [{ key: 'allowed_days', label: 'Official teaching days', type: 'days' }]],
    ['H9', 'Calendar', 'Daily teaching window boundaries (08:30–16:30)', 'نطاق ساعات العمل اليومية للجامعة', false, false, { start_hour: 8.5, end_hour: 16.5 }, [{ key: 'start_hour', label: 'Start hour', type: 'hour' }, { key: 'end_hour', label: 'End hour', type: 'hour' }]],
    ['H10', 'Calendar', 'Protect common university break / prayer slot', 'حماية فترة الراحة والصلاة الموحدة', false, false, { break_hour: 13.0 }, [{ key: 'break_hour', label: 'Break hour', type: 'hour' }]],
    ['H11', 'Instructors', 'Respect instructor available days matrix', 'الالتزام بأيام توافر المحاضر', false, false, { enforce_availability: true }, [{ key: 'enforce_availability', label: 'Enforce availability', type: 'boolean' }]],
    ['H12', 'Instructors', 'Part-time faculty restricted days enforcement', 'الالتزام بأيام المحاضرين المنتدبين', false, false, { strict_part_time: true }, [{ key: 'strict_part_time', label: 'Strict part-time check', type: 'boolean' }]],
    ['H13', 'Instructors', 'Protect faculty weekly research day', 'حماية يوم البحث العلمي لعضو هيئة التدريس', false, true, { protect_research_day: true }, [{ key: 'protect_research_day', label: 'Enforce research day', type: 'boolean' }]],
    ['H14', 'Calendar', 'No Friday or official holiday sessions', 'منع الجدولة يوم الجمعة والعطلات الرسمية', true, false, {}, []],
    ['H15', 'Curriculum', 'Respect exact session duration & credit hours', 'الالتزام بالمدة الزمنية المعتمدة للمقرر', true, false, {}, []],
    ['H16', 'Instructors', 'Weekly teaching load <= instructor max hours', 'عدم تجاوز الحد الأقصى لساعات التدريس الأسبوعية', false, false, { hard_cap_override: 0 }, [{ key: 'hard_cap_override', label: 'Global cap override (0 = per instructor)', type: 'number', min: 0, max: 30, step: 1 }]],
    ['H17', 'Curriculum', 'Exact weekly session count per course', 'الالتزام بعدد المحاضرات والسكاشن الأسبوعي للمقرر', true, false, {}, []],
    ['H18', 'Capacity', 'Virtual halls used only for eligible hybrid/large courses', 'قاعات الـ Virtual للمقررات الهجينة والكبيرة فقط', false, false, { virtual_min_group: 60 }, [{ key: 'virtual_min_group', label: 'Min group size for Virtual', type: 'number', min: 20, max: 300, step: 10 }]],
    ['H19', 'Curriculum', 'Bind lab section to same cohort day/group', 'ربط المعمل بنفس مجموعة المحاضرة', false, true, { bind_lab_to_lecture_group: true }, [{ key: 'bind_lab_to_lecture_group', label: 'Bind lab to lecture group', type: 'boolean' }]],
    ['H20', 'Rooms', 'Respect Building A zone & floor constraints', 'الالتزام بقيود مبنى A والأدوار', false, false, {}, []],
    ['H21', 'Curriculum', 'Schedule Lecture before paired Lab/Tutorial', 'جدولة المحاضرة قبل المعمل أو السكشن المرتبط بها', false, true, {}, []],
    ['H22', 'Calendar', 'Continuous multi-hour block without split gaps', 'عدم تقسيم الحصص الممتدة على فترات متباعدة', true, false, {}, []],
    ['H23', 'Governance', 'Preserve manually locked & pinned sessions', 'تثبيت الحصص المقفولة يدوياً عند إعادة التوليد', false, true, {}, []],
    ['H24', 'Rooms', 'Prevent overlapping split-room parent/child bookings', 'منع تعارض القاعات المقسمة مع القاعة الأم', false, false, {}, []],
    ['H25', 'Calendar', 'Align odd/even week alternation patterns', 'توافق حصص الأسابيع الفردية والزوجية', false, false, {}, []],
    ['H26', 'Governance', 'Preserve cross-faculty shared course slots', 'الحفاظ على مواعيد المواد المشتركة بين الكليات', false, true, {}, []],
    ['H27', 'Workload', 'Max student daily study hours limit', 'الحد الأقصى لساعات الدراسة اليومية للطالب', false, true, { max_student_daily_hours: 7.5 }, [{ key: 'max_student_daily_hours', label: 'Max hours/day (students)', type: 'number', min: 4, max: 10, step: 0.5 }]],
    ['H28', 'Workload', 'Max instructor daily teaching hours limit', 'الحد الأقصى لساعات التدريس اليومية للمحاضر', false, true, { max_inst_daily_hours: 6 }, [{ key: 'max_inst_daily_hours', label: 'Max hours/day (instructors)', type: 'number', min: 3, max: 10, step: 0.5 }]],
    ['H29', 'Governance', 'Published timetable immutability lock check', 'منع تعديل الجداول المنشورة دون إلغاء النشر', false, false, {}, []],
  ]

  const softDefs: Array<[string, string, string, string, number, boolean, Record<string, any>]> = [
    ['S1', 'Students', 'Minimize idle gaps between student classes', 'تقليل الفجوات الزمنية في جدول الطالب', 90, false, {}],
    ['S2', 'Students', 'Avoid repeating exact clash-prone pattern across levels', 'تجنب تكرار التعارضات المحتملة بين المستويات', 75, false, {}],
    ['S3', 'Rooms', 'Optimize room seat utilization (avoid oversized rooms)', 'تحسين استغلال سعة القاعة وتجنب الهدر', 85, false, { target_fill_ratio: 0.75 }],
    ['S4', 'Instructors', 'Match instructor preferred time of day', 'تفضيل أوقات التدريس المناسبة للمحاضر', 80, false, {}],
    ['S5', 'Students', 'Balance weekly session load across Sun–Thu', 'توزيع العبء الدراسي بالتساوي على أيام الأسبوع', 82, false, {}],
    ['S6', 'Rooms', 'Minimize building/floor transitions for consecutive classes', 'تقليل التنقل بين الأدوار للحصص المتتالية', 70, false, {}],
    ['S7', 'Instructors', 'Compact instructor teaching schedule into fewer days', 'تجميع جدول المحاضر في أقل عدد من الأيام', 74, false, {}],
    ['S8', 'Instructors', 'Soft preference to keep research day free', 'تفضيل إبقاء يوم البحث العلمي شاغراً', 78, true, {}],
    ['S9', 'Calendar', 'Prefer morning slots for core theoretical lectures', 'تفضيل الفترة الصباحية للمحاضرات النظرية الأساسية', 72, false, {}],
    ['S10', 'Calendar', 'Avoid late afternoon slots (after 15:00) when possible', 'تجنب الفترات المتأخرة بعد الثالثة عصراً قدر الإمكان', 68, false, {}],
    ['S11', 'Workload', 'Keep daily workload within comfortable soft ceiling', 'إبقاء العبء اليومي ضمن الحد المريح', 76, true, {}],
    ['S12', 'Rooms', 'Prefer same wing/floor for a department cohort', 'تجميع سكاشن نفس القسم في نفس الجناح أو الدور', 65, false, {}],
    ['S13', 'Students', 'Group tutorials close to related lab sessions', 'تقريب السكاشن من مواعيد المعامل المرتبطة', 64, false, {}],
    ['S14', 'Instructors', 'Avoid back-to-back 3+ continuous teaching hours', 'تجنب التدريس المتواصل لأكثر من 3 ساعات دون راحة', 71, false, {}],
    ['S15', 'Rooms', 'Balance utilization across Ground, 1st & 2nd floors', 'توازن الإشغال بين الأدوار المختلفة بمبنى A', 69, false, {}],
    ['S16', 'Curriculum', 'Soft preference for Lecture before Lab ordering', 'تفضيل ترتيب المحاضرة قبل المعمل إن أمكن', 73, true, {}],
    ['S17', 'Governance', 'Minimize timetable disruption on regeneration', 'تقليل التغييرات عند إعادة توليد الجدول', 80, false, {}],
  ]

  const rules: SchedulingRuleItem[] = [
    ...hardDefs.map(([rule_id, category, title, title_ar, core_invariant, can_flip, params, param_schema], i) => ({
      id: i + 1,
      rule_id,
      kind: 'hard' as const,
      category,
      title,
      title_ar,
      source: 'SUT Academic Bylaw',
      enabled: true,
      strictness: 'hard' as const,
      core_invariant,
      can_flip,
      paired_rule_id: null,
      weight: 100,
      params,
      param_schema,
    })),
    ...softDefs.map(([rule_id, category, title, title_ar, weight, can_flip, params], i) => ({
      id: hardDefs.length + i + 1,
      rule_id,
      kind: 'soft' as const,
      category,
      title,
      title_ar,
      source: 'SAMT Optimization Engine',
      enabled: true,
      strictness: 'soft' as const,
      core_invariant: false,
      can_flip,
      paired_rule_id: null,
      weight,
      params,
      param_schema: [],
    })),
  ]

  const priorities: PriorityRankItem[] = [
    { key: 'student_gaps', rank: 1, label: 'Minimize Student Timetable Gaps', related_rules: ['S1', 'S5'] },
    { key: 'room_fit', rank: 2, label: 'Room Capacity & Lab Equipment Fit', related_rules: ['H4', 'H5', 'S3'] },
    { key: 'instructor_prefs', rank: 3, label: 'Instructor Availability & Research Days', related_rules: ['H11', 'H13', 'S4', 'S8'] },
    { key: 'pedagogical_order', rank: 4, label: 'Lecture Before Lab Ordering', related_rules: ['H21', 'S16'] },
    { key: 'day_balance', rank: 5, label: 'Balanced Sun–Thu Campus Load', related_rules: ['S5', 'S15'] },
    { key: 'stability', rank: 6, label: 'Preserve Locked & Shared Slots', related_rules: ['H23', 'H26', 'S17'] },
  ]

  const flip_questions: FlipQuestionItem[] = [
    {
      key: 'q_research_day',
      question: 'Should instructor research days be strictly blocked?',
      question_ar: 'هل يوم البحث العلمي للمحاضر قيد إلزامي أم تفضيل مرن؟',
      rules: ['H13', 'S8'],
      hard_label: 'Strict Block (H13)',
      soft_label: 'Soft Preference (S8)',
    },
    {
      key: 'q_lecture_before_lab',
      question: 'Must every Lecture precede its paired Lab/Tutorial in the week?',
      question_ar: 'هل يجب أن تسبق المحاضرة المعمل والسكشن أسبوعياً؟',
      rules: ['H21', 'S16'],
      hard_label: 'Mandatory Order (H21)',
      soft_label: 'Prefer Order (S16)',
    },
    {
      key: 'q_daily_limits',
      question: 'Enforce strict daily maximum hour caps for students & staff?',
      question_ar: 'هل الحد الأقصى للساعات اليومية إلزامي أم مرن؟',
      rules: ['H27', 'H28', 'S11'],
      hard_label: 'Strict Cap (H27/H28)',
      soft_label: 'Soft Ceiling (S11)',
    },
    {
      key: 'q_lab_same_group',
      question: 'Bind lab sections strictly to the same lecture cohort day?',
      question_ar: 'هل يُشترط ربط المعمل بنفس مجموعة المحاضرة؟',
      rules: ['H19'],
      hard_label: 'Strict Binding (H19)',
      soft_label: 'Flexible Grouping',
    },
    {
      key: 'q_repeating_clashes',
      question: 'Prioritize zero repeating clashes across elective levels?',
      question_ar: 'ما مستوى أولوية منع التعارضات المتكررة بين المستويات؟',
      rules: ['S1', 'S2'],
      hard_label: 'High Penalty',
      soft_label: 'Standard Weight',
    },
    {
      key: 'q_pre_locked',
      question: 'Lock shared GEN/HUM/CEC and pinned sessions during generation?',
      question_ar: 'هل تبقى المواد المشتركة والمثبتة مقفولة عند إعادة التوليد؟',
      rules: ['H23', 'H26'],
      hard_label: 'Preserve Locked (H23)',
      soft_label: 'Allow Re-slot',
    },
  ]

  return { rules, priorities, flip_questions }
}
