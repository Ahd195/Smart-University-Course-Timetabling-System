import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Cpu,
  DoorOpen,
  Layers,
  Monitor,
  Plus,
  Search,
  Trash2,
  Users,
  Wrench,
  X,
} from 'lucide-react'
import { api } from '../api'
import type { DirectoryMeta, FloorSummary, RoomMapItem, RoomSession } from '../types'

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday']
const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu']
const STANDARD_SLOTS = [
  { start: 8.5, end: 10.0, label: '08:30 – 10:00' },
  { start: 10.0, end: 11.5, label: '10:00 – 11:30' },
  { start: 11.5, end: 13.0, label: '11:30 – 13:00' },
  { start: 13.5, end: 15.0, label: '13:30 – 15:00' },
  { start: 15.0, end: 16.5, label: '15:00 – 16:30' },
]

function formatHour(hour: number) {
  const whole = Math.floor(hour)
  const mins = Math.round((hour - whole) * 60)
  return `${String(whole).padStart(2, '0')}:${String(mins).padStart(2, '0')}`
}

function overlapsSlot(s: RoomSession, slotStart: number, slotEnd: number) {
  return s.start < slotEnd && slotStart < s.start + s.duration
}

type InfoMode = 'both' | 'scheduled' | 'availability'

export function RoomMapPage({ onNotify }: { onNotify: (msg: string, tone?: 'ok' | 'err') => void }) {
  const [floors, setFloors] = useState<FloorSummary[]>([])
  const [rooms, setRooms] = useState<RoomMapItem[]>([])
  const [directoryMeta, setDirectoryMeta] = useState<DirectoryMeta | null>(null)
  const [selectedFloor, setSelectedFloor] = useState<number>(1)
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [infoMode, setInfoMode] = useState<InfoMode>('both')
  const [inspectMode, setInspectMode] = useState<'week' | 'slot'>('week')
  const [inspectDay, setInspectDay] = useState(0)
  const [inspectSlot, setInspectSlot] = useState(8.5)
  const [loading, setLoading] = useState(true)
  const [addOpen, setAddOpen] = useState(false)

  const loadMap = async () => {
    setLoading(true)
    try {
      const data = await api.getRoomMap()
      setFloors(data.floors)
      setRooms(data.rooms)
      setDirectoryMeta(data.directory_meta || null)
      if (data.floors.length && !data.floors.some(f => f.floor === selectedFloor)) {
        setSelectedFloor(data.floors[0].floor)
      }
    } catch (err: any) {
      onNotify(err.message || 'Failed to load room map', 'err')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadMap()
  }, [])

  const floorRooms = useMemo(() => {
    return rooms.filter(r => {
      if (r.floor !== selectedFloor) return false
      if (typeFilter) {
        const wanted = typeFilter.toUpperCase()
        const types = (r.room_types && r.room_types.length ? r.room_types : [r.room_type]).map(t => t.toUpperCase())
        if (!types.includes(wanted)) return false
      }
      if (search) {
        const hay = `${r.name} ${r.wing} ${r.equipment} ${r.room_type} ${(r.room_types || []).join(' ')} ${(r.courses_hosted || []).join(' ')}`.toLowerCase()
        if (!hay.includes(search.toLowerCase())) return false
      }
      return true
    })
  }, [rooms, selectedFloor, typeFilter, search])

  const wings = useMemo(() => {
    const map = new Map<string, RoomMapItem[]>()
    floorRooms.forEach(r => {
      map.set(r.wing, [...(map.get(r.wing) || []), r])
    })
    return Array.from(map.entries())
  }, [floorRooms])

  const selectedRoom = useMemo(() => rooms.find(r => r.id === selectedRoomId) || null, [rooms, selectedRoomId])
  const currentFloorSummary = floors.find(f => f.floor === selectedFloor)

  const toggleMaintenance = async (room: RoomMapItem) => {
    try {
      await api.patchRoom(room.id, { maintenance: !room.maintenance })
      onNotify(`${room.name} marked as ${!room.maintenance ? 'Under Maintenance' : 'Available'}`, 'ok')
      await loadMap()
    } catch (err: any) {
      onNotify(err.message || 'Could not update room status', 'err')
    }
  }

  const removeRoom = async (room: RoomMapItem) => {
    try {
      await api.deleteRoom(room.id)
      setSelectedRoomId(null)
      onNotify(`Removed room ${room.name}`, 'ok')
      await loadMap()
    } catch (err: any) {
      onNotify(err.message || 'Could not delete room', 'err')
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
      <div className="page-heading">
        <div>
          <p className="eyebrow">ELSEWEDY UNIVERSITY OF TECHNOLOGY (SUT) · FALL 2026/2027</p>
          <h1>Rooms & Floor Map</h1>
          <p className="heading-subtitle">
            Building A & Virtual Halls directory — real-time occupancy, SIS capacities, hosted courses, and free slot availability
          </p>
        </div>
        <div className="heading-actions">
          <button className="primary" onClick={() => setAddOpen(true)}>
            <Plus size={16} /> Add room
          </button>
        </div>
      </div>

      {directoryMeta && (
        <section className="panel sut-directory-strip" aria-label="SUT Directory Summary">
          <div className="sut-kpi-row">
            <div className="sut-kpi-pill">
              <strong>{directoryMeta.unique_rooms}</strong>
              <span>Unique Rooms / Halls</span>
            </div>
            <div className="sut-kpi-pill">
              <strong>{directoryMeta.buildings}</strong>
              <span>Building (Building A)</span>
            </div>
            <div className="sut-kpi-pill">
              <strong>{directoryMeta.largest_capacity}</strong>
              <span>Largest ({directoryMeta.largest_room})</span>
            </div>
            <div className="sut-kpi-pill">
              <strong>{directoryMeta.scheduled_sections_sis}</strong>
              <span>SIS Sections · {directoryMeta.unique_courses} Courses</span>
            </div>
          </div>
          <p className="sut-directory-note">
            Source: {directoryMeta.source} · Generated {directoryMeta.generated_at}. {directoryMeta.note}
          </p>
        </section>
      )}

      {/* REQ-04: Floor Selection Cards */}
      <section className="floor-cards-grid" aria-label="Floor selection">
        {floors.map(floor => {
          const active = floor.floor === selectedFloor
          return (
            <button
              key={floor.floor}
              type="button"
              className={`floor-card ${active ? 'selected' : ''}`}
              onClick={() => setSelectedFloor(floor.floor)}
            >
              <div className="floor-card-top">
                <div className={`metric-icon ${floor.floor === -1 ? 'violet' : floor.floor === 0 ? 'green' : floor.floor === 2 ? 'sand' : 'blue'}`}>
                  {floor.floor === -1 ? <Monitor size={18} /> : <Layers size={18} />}
                </div>
                <span className="floor-badge">{floor.building}</span>
              </div>
              <strong>{floor.label}</strong>
              <div className="floor-card-stats">
                <span>{floor.available_rooms}/{floor.total_rooms} available</span>
                <span>{floor.sis_sections ? `${floor.sis_sections} SIS sections` : `${floor.total_sessions} sessions`}</span>
              </div>
              <div className="floor-util-bar">
                <i style={{ width: `${Math.min(100, floor.avg_utilization)}%` }} />
              </div>
              <small>{floor.total_sessions} timetable sessions · {floor.total_capacity.toLocaleString()} max seats</small>
            </button>
          )
        })}
      </section>

      {/* Toolbar: Search, Display Mode (Scheduled / Availability / Both), and Live Slot Inspector */}
      <section className="room-map-toolbar panel">
        <div className="room-toolbar-row">
          <label className="table-search">
            <Search size={16} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search room code, course (e.g. CET111), wing, equipment..."
            />
          </label>
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
            <option value="">All room types</option>
            <option value="LEC">Lecture Halls (LEC)</option>
            <option value="LAB">Laboratories (LAB)</option>
            <option value="Tutorial">Tutorial Rooms</option>
          </select>

          <div className="segmented-control" role="group" aria-label="Room info display mode">
            <button className={infoMode === 'both' ? 'selected' : ''} onClick={() => setInfoMode('both')}>
              Both
            </button>
            <button className={infoMode === 'scheduled' ? 'selected' : ''} onClick={() => setInfoMode('scheduled')}>
              Scheduled
            </button>
            <button className={infoMode === 'availability' ? 'selected' : ''} onClick={() => setInfoMode('availability')}>
              Availability
            </button>
          </div>
        </div>

        <div className="room-toolbar-row slot-inspector-row">
          <div className="segmented-control" role="group" aria-label="Map inspection mode">
            <button className={inspectMode === 'week' ? 'selected' : ''} onClick={() => setInspectMode('week')}>
              Full Week View
            </button>
            <button className={inspectMode === 'slot' ? 'selected' : ''} onClick={() => setInspectMode('slot')}>
              Live Time-Slot Check
            </button>
          </div>

          {inspectMode === 'slot' && (
            <div className="slot-picker-inline">
              <select value={inspectDay} onChange={e => setInspectDay(Number(e.target.value))}>
                {DAYS.map((d, i) => (
                  <option key={d} value={i}>{d}</option>
                ))}
              </select>
              <select value={inspectSlot} onChange={e => setInspectSlot(Number(e.target.value))}>
                {STANDARD_SLOTS.map(slot => (
                  <option key={slot.start} value={slot.start}>{slot.label}</option>
                ))}
              </select>
              <span className="slot-hint">Showing room status on {DAYS[inspectDay]} at {formatHour(inspectSlot)}</span>
            </div>
          )}

          <div className="map-legend">
            <span><i className="dot free" /> Available</span>
            <span><i className="dot busy" /> Scheduled</span>
            <span><i className="dot maint" /> Maintenance</span>
          </div>
        </div>
      </section>

      {/* Main Blueprint Area + Selected Room Inspector */}
      <section className={`room-workspace ${selectedRoom ? 'with-drawer' : ''}`}>
        <div className="panel floor-blueprint">
          <div className="panel-head">
            <div>
              <h2>{currentFloorSummary?.label || 'Floor Blueprint'}</h2>
              <p>
                {floorRooms.length} rooms shown · Click any room card to inspect full weekly timetable, days, and free slots
              </p>
            </div>
            <Building2 size={18} style={{ color: 'var(--muted)' }} />
          </div>

          {loading ? (
            <div className="empty-schedule">Loading floor map...</div>
          ) : !wings.length ? (
            <div className="empty-schedule">No rooms match your filter on this floor.</div>
          ) : (
            <div className="wings-stack">
              {wings.map(([wingName, wingRooms]) => (
                <div className="wing-zone" key={wingName}>
                  <div className="wing-header">
                    <span>{wingName}</span>
                    <small>{wingRooms.length} rooms</small>
                  </div>
                  <div className="floor-room-grid">
                    {wingRooms.map(room => {
                      const activeSessionAtSlot =
                        inspectMode === 'slot'
                          ? room.sessions.find(
                              s => s.day === inspectDay && overlapsSlot(s, inspectSlot, inspectSlot + 1.5),
                            )
                          : undefined

                      const bookedDays = new Set(room.sessions.map(s => s.day))
                      const totalStandardSlots = DAYS.length * STANDARD_SLOTS.length
                      const bookedSlotCount = DAYS.reduce((acc, _, dIdx) => {
                        return (
                          acc +
                          STANDARD_SLOTS.filter(sl =>
                            room.sessions.some(s => s.day === dIdx && overlapsSlot(s, sl.start, sl.end)),
                          ).length
                        )
                      }, 0)
                      const freeSlotCount = Math.max(0, totalStandardSlots - bookedSlotCount)

                      const statusClass = room.maintenance
                        ? 'is-maint'
                        : inspectMode === 'slot'
                          ? activeSessionAtSlot
                            ? 'is-occupied'
                            : 'is-free'
                          : room.session_count > 0
                            ? 'has-sessions'
                            : 'is-free'

                      return (
                        <button
                          key={room.id}
                          type="button"
                          onClick={() => setSelectedRoomId(room.id)}
                          className={`map-room-tile ${statusClass} ${selectedRoomId === room.id ? 'selected' : ''}`}
                          style={room.grid_w > 1 ? { gridColumn: 'span 2' } : undefined}
                        >
                          <div className="room-tile-top">
                            <strong>{room.name}</strong>
                            <div className="room-type-pills">
                              {(room.room_types && room.room_types.length ? room.room_types : [room.room_type]).map(rt => (
                                <span key={rt} className={`type-pill ${rt.toLowerCase()}`}>{rt}</span>
                              ))}
                            </div>
                          </div>

                          <div className="room-tile-meta">
                            <span>
                              <Users size={12} /> Max {room.capacity}
                              {room.cap_range && room.cap_range !== String(room.capacity) ? ` (${room.cap_range})` : ''}
                            </span>
                            {typeof room.sis_sections === 'number' && room.sis_sections > 0 && (
                              <span className="split-tag">{room.sis_sections} SIS sec</span>
                            )}
                          </div>

                          {room.courses_hosted && room.courses_hosted.length > 0 && (
                            <div className="room-hosted-row">
                              {room.courses_hosted.slice(0, 3).map(code => (
                                <span key={code} className="hosted-chip">{code}</span>
                              ))}
                              {room.courses_hosted.length > 3 && (
                                <span className="hosted-chip more">+{room.courses_hosted.length - 3}</span>
                              )}
                            </div>
                          )}

                          {room.equipment && (
                            <div className="room-tile-equip">
                              <Cpu size={11} /> <span>{room.equipment}</span>
                            </div>
                          )}

                          {/* REQ-05: Useful scheduling details (associated days, time slots, availability) */}
                          {room.maintenance ? (
                            <div className="room-status-pill maint">
                              <Wrench size={12} /> Under Maintenance
                            </div>
                          ) : inspectMode === 'slot' ? (
                            activeSessionAtSlot ? (
                              <div className="room-status-pill occupied">
                                <CalendarClock size={12} /> {activeSessionAtSlot.course} · {activeSessionAtSlot.group}
                              </div>
                            ) : (
                              <div className="room-status-pill free">
                                <CheckCircle2 size={12} /> Free at {formatHour(inspectSlot)}
                              </div>
                            )
                          ) : (
                            <div className="room-tile-schedule-info">
                              {(infoMode === 'both' || infoMode === 'scheduled') && (
                                <>
                                  <div className="day-dots" title="Booked days (Sun–Thu)">
                                    {DAYS_SHORT.map((d, idx) => (
                                      <i key={d} className={bookedDays.has(idx) ? 'on' : ''}>{d[0]}</i>
                                    ))}
                                    <span>{room.session_count} sessions ({room.booked_hours}h)</span>
                                  </div>
                                  {room.sessions.slice(0, 2).map(s => (
                                    <div className="mini-slot-chip" key={s.id}>
                                      {DAYS_SHORT[s.day]} {formatHour(s.start)} · <b>{s.course}</b>
                                    </div>
                                  ))}
                                  {room.sessions.length > 2 && (
                                    <small className="more-slots">+{room.sessions.length - 2} more scheduled</small>
                                  )}
                                </>
                              )}
                              {(infoMode === 'both' || infoMode === 'availability') && (
                                <div className="avail-summary">
                                  <CheckCircle2 size={12} /> {freeSlotCount} free slots ({100 - Math.round(room.utilization)}% open)
                                </div>
                              )}
                            </div>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Interactive Room Detail Drawer */}
        {selectedRoom && (
          <aside className="panel room-detail-drawer" aria-label="Selected room details">
            <div className="panel-head">
              <div>
                <h2>{selectedRoom.name}</h2>
                <p>{selectedRoom.floor_label} · {selectedRoom.wing}</p>
              </div>
              <button className="icon-button" onClick={() => setSelectedRoomId(null)} aria-label="Close room details">
                <X size={17} />
              </button>
            </div>

            <div className="room-drawer-body">
              <div className="room-specs-grid">
                <div>
                  <span>Room Type(s)</span>
                  <strong>{(selectedRoom.room_types && selectedRoom.room_types.length ? selectedRoom.room_types : [selectedRoom.room_type]).join(' · ')}</strong>
                </div>
                <div>
                  <span>Max Capacity</span>
                  <strong>{selectedRoom.capacity} seats</strong>
                </div>
                <div>
                  <span>Cap. Range (SIS)</span>
                  <strong>{selectedRoom.cap_range || `${selectedRoom.capacity}`}</strong>
                </div>
                <div>
                  <span>SIS Sections</span>
                  <strong>{selectedRoom.sis_sections ?? selectedRoom.session_count} sections</strong>
                </div>
              </div>

              {selectedRoom.courses_hosted && selectedRoom.courses_hosted.length > 0 && (
                <div className="drawer-equip-box drawer-hosted-box">
                  <span>Courses Hosted ({selectedRoom.courses_hosted.length})</span>
                  <div className="room-hosted-row" style={{ marginTop: 6 }}>
                    {selectedRoom.courses_hosted.map(code => (
                      <span key={code} className="hosted-chip">{code}</span>
                    ))}
                  </div>
                </div>
              )}

              {selectedRoom.equipment && (
                <div className="drawer-equip-box">
                  <span>Equipment & Software</span>
                  <p>{selectedRoom.equipment}</p>
                </div>
              )}

              <div className="drawer-actions-row">
                <button
                  className={selectedRoom.maintenance ? 'primary' : 'secondary'}
                  onClick={() => toggleMaintenance(selectedRoom)}
                >
                  <Wrench size={14} />
                  {selectedRoom.maintenance ? 'Restore to Available' : 'Mark Maintenance'}
                </button>
                <button className="secondary danger-text" onClick={() => removeRoom(selectedRoom)} title="Delete room">
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="drawer-matrix">
                <h3>Weekly Days & Time Slots</h3>
                <p className="heading-subtitle">Scheduled lectures and free availability windows</p>
                {DAYS.map((dayName, dIdx) => {
                  const daySessions = selectedRoom.sessions.filter(s => s.day === dIdx)
                  return (
                    <div className="drawer-day-block" key={dayName}>
                      <div className="drawer-day-title">
                        <strong>{dayName}</strong>
                        <span>{daySessions.length} booked</span>
                      </div>
                      <div className="drawer-slots-list">
                        {STANDARD_SLOTS.map(slot => {
                          const hit = daySessions.find(s => overlapsSlot(s, slot.start, slot.end))
                          if (hit) {
                            if (infoMode === 'availability') return null
                            return (
                              <div className="drawer-slot busy" key={slot.label}>
                                <Clock3 size={12} />
                                <span>{formatHour(hit.start)}–{formatHour(hit.start + hit.duration)}</span>
                                <b>{hit.course} · {hit.group}</b>
                                <small>{hit.instructor}</small>
                              </div>
                            )
                          }
                          if (infoMode === 'scheduled') return null
                          return (
                            <div className="drawer-slot free" key={slot.label}>
                              <CheckCircle2 size={12} />
                              <span>{slot.label}</span>
                              <b>Available</b>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </aside>
        )}
      </section>

      {addOpen && (
        <AddRoomModal
          defaultFloor={selectedFloor}
          onClose={() => setAddOpen(false)}
          onCreated={async () => {
            setAddOpen(false)
            onNotify('New room added to campus floor map', 'ok')
            await loadMap()
          }}
          onError={msg => onNotify(msg, 'err')}
        />
      )}
    </motion.div>
  )
}

function AddRoomModal({
  defaultFloor,
  onClose,
  onCreated,
  onError,
}: {
  defaultFloor: number
  onClose: () => void
  onCreated: () => void
  onError: (msg: string) => void
}) {
  const [name, setName] = useState('')
  const [building, setBuilding] = useState('Building A')
  const [roomType, setRoomType] = useState('LEC')
  const [capacity, setCapacity] = useState(60)
  const [equipment, setEquipment] = useState('Projector')
  const [floor, setFloor] = useState(defaultFloor)
  const [wing, setWing] = useState('East Wing')
  const [submitting, setSubmitting] = useState(false)

  const floorLabel =
    floor === -1 ? 'Virtual Classrooms' : floor === 0 ? 'Ground & Labs Wing' : floor === 2 ? 'Second Floor' : 'First Floor'

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setSubmitting(true)
    try {
      await api.createRoom({
        name: name.trim(),
        building,
        room_type: roomType,
        capacity: Number(capacity),
        equipment,
        maintenance: false,
        floor: Number(floor),
        floor_label: floorLabel,
        wing,
        split_parent: '',
      })
      onCreated()
    } catch (err: any) {
      onError(err.message || 'Failed to add room')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <form className="modal-card" onMouseDown={e => e.stopPropagation()} onSubmit={submit}>
        <div className="modal-head">
          <div>
            <p className="eyebrow">CAMPUS FACILITIES</p>
            <h2>Add New Room</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="modal-body form-grid">
          <label>
            <span>Room ID / Name</span>
            <input required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. A/A140" />
          </label>
          <label>
            <span>Room Type</span>
            <select value={roomType} onChange={e => setRoomType(e.target.value)}>
              <option value="LEC">Lecture Hall (LEC)</option>
              <option value="LAB">Laboratory (LAB)</option>
              <option value="Tutorial">Tutorial Room</option>
            </select>
          </label>
          <label>
            <span>Floor</span>
            <select value={floor} onChange={e => setFloor(Number(e.target.value))}>
              <option value={1}>First Floor</option>
              <option value={2}>Second Floor</option>
              <option value={0}>Ground & Labs Wing</option>
              <option value={-1}>Virtual Classrooms</option>
            </select>
          </label>
          <label>
            <span>Wing / Zone</span>
            <input value={wing} onChange={e => setWing(e.target.value)} />
          </label>
          <label>
            <span>Building</span>
            <input value={building} onChange={e => setBuilding(e.target.value)} />
          </label>
          <label>
            <span>Seat Capacity</span>
            <input type="number" min={10} max={2000} value={capacity} onChange={e => setCapacity(Number(e.target.value))} />
          </label>
          <label className="full-span">
            <span>Equipment & Software</span>
            <input value={equipment} onChange={e => setEquipment(e.target.value)} placeholder="Projector, Computer Lab, Circuit Bench..." />
          </label>
        </div>
        <div className="modal-foot">
          <button type="button" className="secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary" disabled={submitting}>
            <DoorOpen size={15} /> {submitting ? 'Saving...' : 'Create room'}
          </button>
        </div>
      </form>
    </div>
  )
}
