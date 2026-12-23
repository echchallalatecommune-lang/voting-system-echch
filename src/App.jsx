import { useEffect, useReducer, useState } from 'react'
import AttendancePage from './components/AttendancePage'
import VotingPage from './components/VotingPage'
import SummaryPage from './components/SummaryPage'
import Navigation from './components/Navigation'
import TimerControls from './components/TimerControls'
import SessionSetup from './components/SessionSetup'
import PrintMinutes from './components/PrintMinutes'
import './index.css'

const LOCAL_STORAGE_KEY = 'council-session-data'

const initialMembers = [
  { id: 1, name: 'أحمد داوود', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 2, name: 'فتاح المجدوب', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 3, name: 'يونس الروكي', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 4, name: 'محمد عسلي', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 5, name: 'محمد حورية', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 6, name: 'مروان هلالي', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 7, name: 'حمزة  كريش', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 8, name: 'أحمد مقدمي', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 9, name: 'شيماء مسكي', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 10, name: 'الميلودي الرك', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 11, name: 'حسن البحار', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 12, name: 'أحمد الزربي', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 13, name: 'أحمد حوري', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 14, name: 'يوسف جبران', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 15, name: 'حليم عبد الهادي', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 16, name: 'سعيد التدلاوي', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 17, name: 'منير باهي', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 18, name: 'أحمد شهبون', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 19, name: 'نور الدين ولد الغالية', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 20, name: 'محمد ازريزع', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 21, name: 'عمر سطور', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 22, name: 'نادية اجلادو', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 23, name: 'فتيحة كجاوي', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 24, name: 'حليمة ابهالة', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 25, name: 'فاطمة الزهراء العريان', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 26, name: 'نزهة حمراء', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 27, name: 'حنان الخال', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 28, name: 'ثورية الرطباوي', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 29, name: 'فتيحة جلال', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 30, name: 'بديعة الركي', present: false, checkInTimes: [], exitTimes: [], votes: {} },
  { id: 31, name: 'محجوبة تاج الدين', present: false, checkInTimes: [], exitTimes: [], votes: {} },
]

const initialAgendas = []

const createAttendanceEvent = (member, type, timestamp, id) => ({
  id,
  memberId: member.id,
  memberName: member.name,
  type,
  timestamp,
})

const attendanceReducer = (state, action) => {
  switch (action.type) {
    case 'markPresent': {
      const member = state.members.find((item) => item.id === action.memberId)
      if (!member || member.present) return state

      return {
        ...state,
        members: state.members.map((item) => {
          if (item.id !== action.memberId) return item
          const checkInTimes = item.checkInTimes ?? []
          const timestamp = Math.max(action.timestamp, (checkInTimes.at(-1) ?? 0) + 1)
          return { ...item, present: true, checkInTimes: [...checkInTimes, timestamp] }
        }),
        events: [...state.events, createAttendanceEvent(member, 'joined', action.timestamp, action.eventId)],
      }
    }
    case 'markAbsent': {
      if (!state.members.some((item) => item.id === action.memberId && item.present)) return state
      return {
        ...state,
        members: state.members.map((item) =>
          item.id === action.memberId ? { ...item, present: false } : item,
        ),
      }
    }
    case 'markLeft': {
      const member = state.members.find((item) => item.id === action.memberId)
      if (!member || !member.present) return state

      return {
        ...state,
        members: state.members.map((item) => {
          if (item.id !== action.memberId) return item
          const exitTimes = item.exitTimes ?? []
          const timestamp = Math.max(action.timestamp, (exitTimes.at(-1) ?? 0) + 1)
          return { ...item, present: false, exitTimes: [...exitTimes, timestamp] }
        }),
        events: [...state.events, createAttendanceEvent(member, 'left', action.timestamp, action.eventId)],
      }
    }
    case 'takeWord': {
      const member = state.members.find((item) => item.id === action.memberId)
      if (!member || !member.present) return state
      return {
        ...state,
        events: [...state.events, createAttendanceEvent(member, 'tookWord', action.timestamp, action.eventId)],
      }
    }
    case 'vote': {
      const memberIds = new Set(action.memberIds)
      if (!state.members.some((member) => memberIds.has(member.id) && member.present)) return state

      return {
        ...state,
        members: state.members.map((member) => {
          if (!memberIds.has(member.id) || !member.present) return member
          const previousVote = member.votes?.[action.agendaId]
          const history = member.voteHistory?.[action.agendaId] ?? []
          // Keep an audit trail whenever a vote replaces an earlier one.
          const nextHistory =
            previousVote && previousVote !== action.value
              ? [
                  ...history,
                  { value: previousVote, at: member.voteTimes?.[action.agendaId] ?? action.timestamp },
                ]
              : history
          const keepTime = previousVote === action.value && member.voteTimes?.[action.agendaId]

          return {
            ...member,
            votes: { ...member.votes, [action.agendaId]: action.value },
            voteTimes: {
              ...member.voteTimes,
              [action.agendaId]: keepTime || action.timestamp,
            },
            voteHistory: { ...member.voteHistory, [action.agendaId]: nextHistory },
          }
        }),
      }
    }
    case 'replace':
      return { members: action.members, events: action.events }
    case 'reset':
      return { members: initialMembers, events: [] }
    default:
      return state
  }
}

const locales = {
  ar: {
    attendance: 'الحضور',
    voting: 'التصويت',
    summary: 'الملخص',
    status: 'الحالة',
    present: 'حاضر',
    absent: 'غائب',
    leftRoom: 'غادر القاعة',
    checkIn: 'وقت الحضور',
    exit: 'وقت المغادرة',
    noMembers: 'لا يوجد أعضاء بعد',
    tookWord: 'أخذ الكلمة',
    eventReport: 'سجل الأحداث',
    noEvents: 'لا توجد أحداث بعد',
    joinedMeeting: 'انضم إلى الاجتماع',
    leftMeeting: 'غادر الاجتماع',
    votedEvent: 'صوّت',
    addAgenda: 'أضف نقطة جدول',
    addAgendaPlaceholder: 'اكتب نقطة جدول جديدة',
    noAgenda: 'لا توجد نقاط جدول بعد',
    currentVote: 'التصويت الحالي',
    noVote: 'لم يصوت',
    totalPresent: 'إجمالي الحاضرين',
    totalAbsent: 'إجمالي الغائبين',
    leftMembers: 'الأعضاء الذين غادروا',
    noOneLeft: 'لم يغادر أحد',
    yes: 'نعم',
    no: 'لا',
    abstain: 'امتناع',
    sessionTimer: 'الساعة',
    start: 'ابدأ',
    stop: 'أوقف',
    resetSession: 'إعادة ضبط الجلسة',
    languageLabel: 'اللغة',
    sessionSetupTitle: 'إعداد جلسة جديدة',
    sessionName: 'عنوان الدورة',
    agendaTitle: 'جدول الأعمال',
    remove: 'إزالة',
    startSession: 'ابدأ الجلسة',
    exportJson: 'تصدير JSON',
    importJson: 'استيراد JSON',
    importJsonPlaceholder: 'ألصق البيانات JSON هنا',
    importSuccess: 'تم الاستيراد بنجاح',
    importError: 'خطأ في البيانات JSON',
    copySuccess: 'تم نسخ البيانات إلى الحافظة',
    downloadJson: 'تحميل ملف JSON',
    printMinutes: 'طباعة المحضر',
    quorumTitle: 'النصاب القانوني',
    quorumPresent: 'الحاضرون',
    quorumRequired: 'المطلوب',
    quorumOk: 'النصاب متحقق',
    quorumNotOk: 'النصاب غير متحقق',
    quorumLock: 'تثبيت النصاب عند الافتتاح',
    quorumLocked: 'النصاب مثبت عند الافتتاح',
    quorumNote:
      'المادة 42: يحتسب النصاب عند افتتاح الدورة بأكثر من نصف الأعضاء المزاولين مهامهم، ولا يؤثر عليه انسحاب الأعضاء بعد ذلك.',
    result: 'النتيجة',
    accepted: 'مقبول',
    rejected: 'مرفوض',
    tie: 'تعادل — يرجح جانب الرئيس',
    noVotesYet: 'لم يتم التصويت بعد',
    votesCast: 'الأصوات المعبر عنها',
    absoluteMajority: 'الأغلبية المطلقة',
    voteChanges: 'تغييرات التصويت',
    changedVote: 'غيّر صوته',
    votingRule:
      'المادة 43: تتخذ المقررات بالأغلبية المطلقة للأصوات المعبر عنها (نعم ولا، دون احتساب الامتناع). في حالة التعادل يرجح الجانب الذي صوت معه الرئيس.',
    dangerZoneTitle: 'إعادة الضبط',
    dangerZoneNote: 'هذا يحذف بيانات الجلسة كلها من هذا المتصفح نهائيا.',
    confirmReset: 'هل أنت متأكد من إعادة ضبط الجلسة؟ سيتم حذف جميع البيانات.',
    sessionDate: 'تاريخ الدورة',
    none: 'لا أحد',
    minutesTitle: 'محضر جلسة مجلس الجماعة',
    minutesDraft: 'مسودة معدّة آليا — تحتاج مراجعة وتوقيع الرئيس وكاتب المجلس قبل تسجيلها في سجل المحاضر.',
    openedAt: 'وقت الافتتاح',
    closedAt: 'وقت الاختتام',
    duration: 'المدة',
    president: 'الرئيس',
    secretary: 'كاتب المجلس',
    memberName: 'الاسم',
    votesFor: 'مع',
    votesAgainst: 'ضد',
    abstained: 'ممتنع',
    notVoted: 'لم يصوت',
    importFile: 'اختر ملف JSON',
    close: 'إغلاق',
    copyToClipboard: 'نسخ إلى الحافظة',
    exportTitle: 'تصدير البيانات JSON',
    importTitle: 'استيراد البيانات JSON',
    quorumAboveHalf: 'أكثر من النصف',
    quorumBelowHalf: 'أقل من النصف',
    manualCheck: 'تحقق يدويا',
    quorumSessionsNote:
      'هذا الحساب يخص الجلسة الأولى. المادة 42: الدعوة الثانية بالشرط نفسه، وإلا تأجلت الجلسة؛ والموعد الموالي بعد التأجيل ينعقد كيفما كان عدد الحاضرين. المادة 37: الدورة الاستثنائية بطلب من العامل، وإذا لم يكتمل النصاب تؤجل إلى اليوم الموالي من أيام العمل وتنعقد كيفما كان عدد الحاضرين. التطبيق لا يبت في قانونية الجلسة؛ وهذه الأرقام للاستئناس، والقرار لك.',
    specialMajorityLabel: 'قضية من القضايا الخمسة (المادة 43)',
    specialMajorityNote:
      'القضايا الخمس: برنامج العمل، إحداث شركات التنمية المحلية، طرق تدبير المرافق العمومية، الشراكة مع القطاع الخاص، العقود المتعلقة بممارسة الاختصاصات المشتركة. التصويت الأول: الأغلبية المطلقة للأعضاء المزاولين مهامهم. وإذا لم تتحقق، تقرر الجلسة الثانية بالأغلبية المطلقة للأصوات المعبر عنها. لا يحسب التطبيق النتيجة في هذه الحالة؛ حددها يدويا.',
    resultManual: 'تحقق يدويا',
    guestsTitle: 'الحاضرون بدون حق التصويت',
    guestName: 'الاسم',
    guestInstitution: 'الجهة / المؤسسة',
    guestRole: 'الصفة',
    addGuest: 'أضف',
    removeGuest: 'حذف',
    noGuests: 'لا يوجد حاضرون بدون حق التصويت',
    guestsPresentCount: 'حاضرون بدون حق التصويت',
    guestMissingName: 'اكتب الاسم أولا',
    withoutVote: 'بدون حق التصويت',
    guestKind: 'الفئة',
    kindExternal: 'مصلحة خارجية',
    kindEmployee: 'موظف',
    externalSection: 'حاضرون بصفة استشارية',
    employeeSection: 'الموظفون الحاضرون',
    guestWordCount: 'عدد المداخلات',
  },
}

function App() {
  const loadInitialState = () => {
    if (typeof localStorage === 'undefined') return null
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw)
    } catch (error) {
      console.warn('localStorage parse fail', error)
      return null
    }
  }

  const saved = loadInitialState() || {}

  const [attendance, dispatchAttendance] = useReducer(attendanceReducer, {
    members: saved.members ?? initialMembers,
    events: saved.events ?? [],
  })
  const { members, events } = attendance
  const [agendas, setAgendas] = useState(saved.agendas ?? initialAgendas)
  const [currentPage, setCurrentPage] = useState(saved.currentPage ?? 'setup')
  const [timerSeconds, setTimerSeconds] = useState(saved.timerSeconds ?? 0)
  const [timerRunning, setTimerRunning] = useState(saved.timerRunning ?? false)
  const [sessionName, setSessionName] = useState(saved.sessionName ?? '')
  const [timerStartTime, setTimerStartTime] = useState(saved.timerStartTime ?? null)
  const [timerStopTime, setTimerStopTime] = useState(saved.timerStopTime ?? null)
  const [quorum, setQuorum] = useState(saved.quorum ?? null)
  const [guests, setGuests] = useState(saved.guests ?? [])
  const [showExportModal, setShowExportModal] = useState(false)
  const [exportDataText, setExportDataText] = useState('')
  const [showImportModal, setShowImportModal] = useState(false)
  const [importDataText, setImportDataText] = useState('')

  const localeStrings = locales.ar

  useEffect(() => {
    const payload = {
      members,
      agendas,
      timerSeconds,
      timerRunning,
      sessionName,
      currentPage,
      timerStartTime,
      timerStopTime,
      quorum,
      guests,
      events,
    }
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload))
  }, [members, agendas, timerSeconds, timerRunning, sessionName, currentPage, timerStartTime, timerStopTime, quorum, guests, events])

  useEffect(() => {
    if (!timerRunning || !timerStartTime) return
    const timerId = setInterval(() => {
      setTimerSeconds(Math.floor((Date.now() - timerStartTime) / 1000))
    }, 1000)
    return () => clearInterval(timerId)
  }, [timerRunning, timerStartTime])

  const markPresent = (memberId) => {
    dispatchAttendance({ type: 'markPresent', memberId, timestamp: Date.now(), eventId: Date.now() + Math.random() })
  }

  const markAbsent = (memberId) => {
    dispatchAttendance({ type: 'markAbsent', memberId })
  }

  const markLeft = (memberId) => {
    dispatchAttendance({ type: 'markLeft', memberId, timestamp: Date.now(), eventId: Date.now() + Math.random() })
  }

  const takeWord = (memberId) => {
    dispatchAttendance({ type: 'takeWord', memberId, timestamp: Date.now(), eventId: Date.now() + Math.random() })
  }

  const addAgenda = (title) => {
    setAgendas((prev) => [...prev, { id: Date.now(), title, specialMajority: false }])
  }

  const toggleSpecialMajority = (agendaId) => {
    setAgendas((prev) =>
      prev.map((agenda) =>
        agenda.id === agendaId ? { ...agenda, specialMajority: !agenda.specialMajority } : agenda,
      ),
    )
  }

  const vote = (memberIds, agendaId, value) => {
    dispatchAttendance({ type: 'vote', memberIds, agendaId, value, timestamp: Date.now(), eventId: Date.now() })
  }

  const addGuest = (guest) => {
    const name = String(guest.name ?? '').trim()
    if (!name) return false
    setGuests((prev) => [
      ...prev,
      {
        id: `guest-${Date.now()}-${prev.length}`,
        name,
        kind: guest.kind === 'employee' ? 'employee' : 'external',
        institution: String(guest.institution ?? '').trim(),
        role: String(guest.role ?? '').trim(),
        present: false,
        checkInTimes: [],
        exitTimes: [],
        wordTakes: [],
      },
    ])
    return true
  }

  const removeGuest = (guestId) => {
    setGuests((prev) => prev.filter((guest) => guest.id !== guestId))
  }

  const markGuestPresent = (guestId) => {
    setGuests((prev) =>
      prev.map((guest) => {
        if (guest.id !== guestId || guest.present) return guest
        const checkInTimes = guest.checkInTimes ?? []
        const timestamp = Math.max(Date.now(), (checkInTimes.at(-1) ?? 0) + 1)
        return { ...guest, present: true, checkInTimes: [...checkInTimes, timestamp] }
      }),
    )
  }

  const markGuestLeft = (guestId) => {
    setGuests((prev) =>
      prev.map((guest) => {
        if (guest.id !== guestId || !guest.present) return guest
        const exitTimes = guest.exitTimes ?? []
        const timestamp = Math.max(Date.now(), (exitTimes.at(-1) ?? 0) + 1)
        return { ...guest, present: false, exitTimes: [...exitTimes, timestamp] }
      }),
    )
  }

  // Guests take the floor only while present; the entry is a timestamp in the
  // guest's own log, so it never touches votes, quorum or the members' events.
  const recordGuestWord = (guestId) => {
    setGuests((prev) =>
      prev.map((guest) => {
        if (guest.id !== guestId || !guest.present) return guest
        const wordTakes = guest.wordTakes ?? []
        const timestamp = Math.max(Date.now(), (wordTakes.at(-1) ?? 0) + 1)
        return { ...guest, wordTakes: [...wordTakes, timestamp] }
      }),
    )
  }

  const recordQuorum = () => {
    setQuorum({
      count: members.filter((member) => member.present).length,
      total: members.length,
      at: Date.now(),
    })
  }

  const buildExportData = () => ({
    members,
    agendas,
    timerSeconds,
    timerRunning,
    sessionName,
    currentPage,
    timerStartTime,
    timerStopTime,
    quorum,
    guests,
    events,
    exportedAt: Date.now(),
  })

  const exportData = () => {
    setExportDataText(JSON.stringify(buildExportData(), null, 2))
    setShowExportModal(true)
  }

  const downloadJson = () => {
    const data = buildExportData()
    const jsonString = JSON.stringify(data, null, 2)
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')
    link.href = url
    link.download = `جلسة-${(sessionName || 'مجلس').trim().replace(/\s+/g, '-')}-${stamp}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const openImportModal = () => {
    setImportDataText('')
    setShowImportModal(true)
  }

  const applyImport = (jsonString) => {
    try {
      const data = JSON.parse(jsonString)

      if (!data.members || !Array.isArray(data.members)) {
        throw new Error('Invalid members data')
      }

      dispatchAttendance({ members: data.members || initialMembers, events: data.events || [], type: 'replace' })
      setAgendas(data.agendas || initialAgendas)
      setTimerSeconds(data.timerSeconds || 0)
      setTimerRunning(data.timerRunning || false)
      setSessionName(data.sessionName || '')
      setCurrentPage(data.currentPage || 'setup')
      setTimerStartTime(data.timerStartTime || null)
      setTimerStopTime(data.timerStopTime || null)
      setQuorum(data.quorum ?? null)
      setGuests(Array.isArray(data.guests) ? data.guests : [])

      alert(localeStrings.importSuccess)
      return true
    } catch (error) {
      console.error('Import error:', error)
      alert(localeStrings.importError)
      return false
    }
  }

  const handleImportFile = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (applyImport(String(reader.result))) {
        setShowImportModal(false)
      }
    }
    reader.readAsText(file, 'utf-8')
    event.target.value = ''
  }

  const resetSession = () => {
    if (!window.confirm(localeStrings.confirmReset)) return
    dispatchAttendance({ type: 'reset' })
    setAgendas(initialAgendas)
    setSessionName('')
    setCurrentPage('setup')
    setTimerSeconds(0)
    setTimerRunning(false)
    setTimerStartTime(null)
    setTimerStopTime(null)
    setQuorum(null)
    setGuests([])
    localStorage.removeItem(LOCAL_STORAGE_KEY)
  }

  const sessionDate = timerStartTime || quorum?.at || null

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 py-6 px-3 sm:px-5 lg-px-10">
      <div className="no-print">
        <header className="max-w-7xl mx-auto mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">نظام متابعة الحضور والتصويت لجماعة الشلالات</h1>
          {sessionName.trim() && (
            <div className="mt-3 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700">
              <span className="font-semibold">دورة:</span> {sessionName}
            </div>
          )}
        </header>

        <main className="max-w-7xl mx-auto space-y-4">
          {currentPage !== 'setup' && (
            <>
              <Navigation currentPage={currentPage} onNavigate={setCurrentPage} localeStrings={localeStrings} />

              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-end">
                <button onClick={exportData} className="btn btn-primary">
                  {localeStrings.exportJson}
                </button>
                <button onClick={downloadJson} className="btn btn-secondary">
                  {localeStrings.downloadJson}
                </button>
                <button onClick={openImportModal} className="btn btn-secondary">
                  {localeStrings.importJson}
                </button>
                <button onClick={() => window.print()} className="btn btn-success">
                  {localeStrings.printMinutes}
                </button>
              </div>

              <TimerControls
                timerSeconds={timerSeconds}
                timerStartTime={timerStartTime}
                timerStopTime={timerStopTime}
                timerRunning={timerRunning}
                onStart={() => {
                  setTimerRunning(true)
                  if (!timerStartTime) {
                    setTimerStartTime(Date.now())
                  }
                }}
                onStop={() => {
                  setTimerRunning(false)
                  setTimerStopTime(Date.now())
                }}
                localeStrings={localeStrings}
              />
            </>
          )}

          {currentPage === 'setup' && (
            <SessionSetup
              sessionName={sessionName}
              setSessionName={setSessionName}
              agendas={agendas}
              setAgendas={setAgendas}
              onContinue={() => setCurrentPage('attendance')}
              openImportModal={openImportModal}
              localeStrings={localeStrings}
            />
          )}

          {currentPage === 'attendance' && (
            <AttendancePage
              members={members}
              quorum={quorum}
              guests={guests}
              onRecordQuorum={recordQuorum}
              onAddGuest={addGuest}
              onRemoveGuest={removeGuest}
              onGuestPresent={markGuestPresent}
              onGuestLeft={markGuestLeft}
              onGuestTakeWord={recordGuestWord}
              onMarkPresent={markPresent}
              onMarkAbsent={markAbsent}
              onMarkLeft={markLeft}
              onTakeWord={takeWord}
              localeStrings={localeStrings}
            />
          )}

          {currentPage === 'voting' && (
            <VotingPage
              members={members}
              agendas={agendas}
              onAddAgenda={addAgenda}
              onToggleSpecialMajority={toggleSpecialMajority}
              onVote={vote}
              localeStrings={localeStrings}
            />
          )}

          {currentPage === 'summary' && (
            <SummaryPage
              members={members}
              agendas={agendas}
              events={events}
              timerStartTime={timerStartTime}
              timerStopTime={timerStopTime}
              timerSeconds={timerSeconds}
              quorum={quorum}
              guests={guests}
              localeStrings={localeStrings}
            />
          )}

          {currentPage !== 'setup' && (
            <div className="danger-zone mt-4">
              <div className="font-semibold text-rose-700 mb-1">{localeStrings.dangerZoneTitle}</div>
              <p className="hint mb-2">{localeStrings.dangerZoneNote}</p>
              <button onClick={resetSession} className="btn btn-danger">
                {localeStrings.resetSession}
              </button>
            </div>
          )}
        </main>
      </div>

      <PrintMinutes
        members={members}
        agendas={agendas}
        sessionName={sessionName}
        sessionDate={sessionDate}
        timerStartTime={timerStartTime}
        timerStopTime={timerStopTime}
        timerSeconds={timerSeconds}
        quorum={quorum}
        guests={guests}
        localeStrings={localeStrings}
      />

      {showExportModal && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-panel">
            <h3 className="text-lg font-semibold mb-4">{localeStrings.exportTitle}</h3>
            <textarea value={exportDataText} readOnly className="modal-textarea" />
            <div className="flex gap-3 mt-4 flex-col sm:flex-row">
              <button
                onClick={() => {
                  navigator.clipboard
                    .writeText(exportDataText)
                    .then(() => alert(localeStrings.copySuccess))
                    .catch(() => alert('يرجى نسخ البيانات يدوياً (Ctrl+A ثم Ctrl+C)'))
                }}
                className="btn btn-primary"
              >
                {localeStrings.copyToClipboard}
              </button>
              <button onClick={downloadJson} className="btn btn-success">
                {localeStrings.downloadJson}
              </button>
              <button onClick={() => setShowExportModal(false)} className="btn btn-secondary">
                {localeStrings.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {showImportModal && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-panel">
            <h3 className="text-lg font-semibold mb-4">{localeStrings.importTitle}</h3>
            <input type="file" accept="application/json,.json" onChange={handleImportFile} className="mb-3 block" />
            <textarea
              value={importDataText}
              onChange={(e) => setImportDataText(e.target.value)}
              className="modal-textarea"
              placeholder={localeStrings.importJsonPlaceholder}
            />
            <div className="flex gap-3 mt-4 flex-col sm:flex-row">
              <button
                onClick={() => {
                  if (applyImport(importDataText)) {
                    setShowImportModal(false)
                  }
                }}
                className="btn btn-primary"
              >
                {localeStrings.importJson}
              </button>
              <button onClick={() => setShowImportModal(false)} className="btn btn-secondary">
                {localeStrings.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
