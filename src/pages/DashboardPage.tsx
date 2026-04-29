import { useMemo, useRef, useState, useEffect } from "react";
import {
  Menu,
  ChevronDown,
  RotateCcw,
  User,
  BookUser,
  ShieldCheck,
  X,
  LogOut,
} from "lucide-react";
import "./DashboardPage.css";
import { scrollToSection } from "../utils/navScroll";
import topLogo from "../assets/tp-top-logo.png";
import professorImage from "../assets/professor.png";
import subjectFolderImage from "../assets/subject-folder.png";
import { useAuth } from "../Context/Context";

/* =========================
   CONTROLS
   ========================= */
const UI = {
  shellScale: 1,

  topbarPadX: 18,
  topbarPadY: 16,
  mainPadX: 16,
  mainPadTop: 10,
  mainPadBottom: 10,
  mainGap: 18,

  leftColWidth: 250,
  rightColWidth: 220,

  logoWidth: 80,
  logoHeight: 80,

  titleSize: 200,
  titleLineHeight: 0.92,
  titleMoveX: -20,
  titleMoveY: -5,

  profileCardWidth: 350,
  profileCardHeight: 520,
  profileMoveX: 10,
  profileMoveY: 0,

  timerSize: 200,
  timerFont: 70,
  timerMoveX: 40,
  timerMoveY: -200,

  qrTextSize: 60,
  qrMoveX: 40,
  qrMoveY: -200,
  rosterWidth: 900,
  rosterHeight: 420,
  rosterMoveX: -15,
  rosterMoveY: -5,

  calendarSize: 360,
  calendarMoveX: -80,
  calendarMoveY: 5,
  calendarTitleSize: 20,
  calendarMonthSize: 18,
  calendarWeekdaySize: 12,
  calendarDateSize: 14,
  calendarDateCircle: 30,

  subjectCardWidth: 450,
  subjectCardHeight: 450,
  subjectMoveX: -90,
  subjectMoveY: -50,

  rightTextMoveX: -90,
  rightTextMoveY: 30,

  verticalTextMoveX: -30,
  verticalTextMoveY: 250,

  timerControlsMoveX: -50,
  timerControlsMoveY: 30,

  generateBtnMoveX: -900,
  generateBtnMoveY: -160,

  coordinatesBtnMoveX: 100,
  coordinatesBtnMoveY: 30,
};

const timeSlots = [
  "08:00 - 09:00",
  "09:00 - 10:00",
  "10:00 - 11:00",
  "11:00 - 12:00",
  "12:00 - 01:00",
  "01:00 - 02:00",
  "02:00 - 03:00",
  "03:00 - 04:00",
  "04:00 - 05:00",
  "05:00 - 06:00",
];

const sections = [
  "A", "B", "C", "D", "E", "F", "G", "H",
  "ML-1", "ML-2", "DS-1", "DS-2", "AI", "ARQ", "CYBER",
];

const classRooms = [
  "CR-1","CR-2","CR-3","CR-4","CR-5","CR-6","CR-7","CR-8",
  "CR-9","CR-10","CR-11","CR-12",
  "LT-1","LT-2","LT-3","LT-4","LT-5","LT-6",
  "LT-7","LT-8","LT-9","LT-10","LT-11","LT-12",
];

const subjects = [
  "Compiler Design",
  "Software Engineering",
  "Computer Networks-II",
  "Full Stack Web Development",
  "Career Skills",
  "Devops on Cloud",
  "Machine Learning",
];

const months = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
const weekdays = ["MON","TUE","WED","THU","FRI","SAT","SUN"];
const navItems = ["Home","Login","Dashboard","Attendance","Analytic"];

type Student = {
  _id: string;
  name: string;
  universityRollNo: string;
  classRollNo: string;
  section: string;
  branch: string;
  yearSem: number;
  email: string;
};

/* ─── FrostedSelect ─────────────────────────────── */
function FrostedSelect({
  label, value, options, onChange,
}: {
  label: string; value: string; options: string[]; onChange: (v: string) => void;
}) {
  return (
    <div className="tp-top-capsule tp-frosted">
      <span className="tp-top-capsule-label">{label}</span>
      <div className="tp-top-capsule-value-wrap tp-frosted-inner">
        <select value={value} onChange={(e) => onChange(e.target.value)} className="tp-top-capsule-value">
          {options.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <ChevronDown size={13} className="tp-top-capsule-icon" />
      </div>
    </div>
  );
}

/* ─── SectionMultiSelect ────────────────────────── */
function SectionMultiSelect({
  label, selected, options, onChange,
}: {
  label: string; selected: string[]; options: string[]; onChange: (values: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (!boxRef.current) return;
      if (!boxRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleOption = (option: string) => {
    if (selected.includes(option)) onChange(selected.filter((item) => item !== option));
    else onChange([...selected, option]);
  };

  const displayText =
    selected.length === 0 ? "Select"
    : selected.length <= 2 ? selected.join(", ")
    : `${selected.slice(0, 2).join(", ")} +${selected.length - 2}`;

  return (
    <div className="tp-top-capsule tp-multi tp-frosted tp-section-select" ref={boxRef}>
      <span className="tp-top-capsule-label">{label}</span>
      <button type="button" className="tp-top-capsule-multi-btn tp-frosted-inner" onClick={() => setOpen((prev) => !prev)}>
        <span>{displayText}</span>
        <ChevronDown size={13} className={`tp-top-capsule-icon-static ${open ? "rotate" : ""}`} />
      </button>
      {open && (
        <div className="tp-section-panel tp-frosted-menu">
          {options.map((option) => {
            const active = selected.includes(option);
            return (
              <button key={option} type="button" className={`tp-section-item ${active ? "active" : ""}`} onClick={() => toggleOption(option)}>
                <span className={`tp-section-radio ${active ? "active" : ""}`} />
                <span>{option}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ─── ProfileMiniCard ───────────────────────────── */
function ProfileMiniCard({
  name,
  designation,
  department,
  profilePic,
  totalAllStudents,
  selectedSectionsCount,
}: {
  name: string;
  designation?: string;
  department?: string;
  profilePic?: string;
  totalAllStudents: number;
  selectedSectionsCount: number;
}) {
  return (
    <div
      className="tp-profile-card"
      style={{
        width: UI.profileCardWidth,
        height: UI.profileCardHeight,
        transform: `translate(${UI.profileMoveX}px, ${UI.profileMoveY}px)`,
      }}
    >
     <img
  src={
    profilePic && profilePic.startsWith("/profile-pics")
      ? profilePic
      : "/profile-pics/default.png"
  }
  alt="Professor"
  className="tp-profile-image"
  onError={(e) => {
    (e.currentTarget as HTMLImageElement).src = "/profile-pics/default.png";
  }}
/>
      <div className="tp-profile-overlay" />
      <div className="tp-profile-content">
        <div className="tp-profile-name-row">
          <div className="tp-profile-name">{name}</div>
          <ShieldCheck size={18} fill="currentColor" />
        </div>

        <div className="tp-profile-bio">
          {designation && <span>{designation}</span>}
          {department && <span> · {department}</span>}
          {!designation && !department && "Professor"}
        </div>

        <div className="tp-profile-bottom">
          <div className="tp-profile-stats">
            <span><User size={12} /> {totalAllStudents}</span>
            <span><BookUser size={12} /> {selectedSectionsCount}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── CalendarWidget ────────────────────────────── */
function CalendarWidget({ selectedDate, setSelectedDate }: { selectedDate: Date; setSelectedDate: (date: Date) => void; }) {
  const [selectedWeekday, setSelectedWeekday] = useState("SUN");

  const selectedMonth = selectedDate.getMonth();
  const selectedDay = selectedDate.getDate();

  const daysInMonth = useMemo(() => new Date(2026, selectedMonth + 1, 0).getDate(), [selectedMonth]);

  const firstDayIndex = useMemo(() => {
    const jsDay = new Date(2026, selectedMonth, 1).getDay();
    return jsDay === 0 ? 6 : jsDay - 1;
  }, [selectedMonth]);

  const calendarCells = useMemo(() => {
    const leadingBlanks = Array.from({ length: firstDayIndex }, (_, i) => ({ key: `blank-${i}`, value: null as number | null }));
    const dayCells = Array.from({ length: daysInMonth }, (_, i) => ({ key: `day-${i + 1}`, value: i + 1 }));
    return [...leadingBlanks, ...dayCells];
  }, [firstDayIndex, daysInMonth]);

  return (
    <div className="tp-calendar-card" style={{ width: UI.calendarSize, height: UI.calendarSize, transform: `translate(${UI.calendarMoveX}px, ${UI.calendarMoveY}px)` }}>
      <div className="tp-calendar-top">
        <span className="tp-calendar-title" style={{ fontSize: UI.calendarTitleSize }}>ACTIVE DAY</span>
        <div className="tp-calendar-month-wrap">
          <select
            value={selectedMonth}
            onChange={(e) => {
              const nextMonth = Number(e.target.value);
              const maxDays = new Date(2026, nextMonth + 1, 0).getDate();
              setSelectedDate(new Date(2026, nextMonth, Math.min(selectedDay, maxDays)));
            }}
            className="tp-calendar-month"
            style={{ fontSize: UI.calendarMonthSize }}
          >
            {months.map((month, index) => <option key={month} value={index}>{month}</option>)}
          </select>
          <ChevronDown size={12} />
        </div>
      </div>

      <div className="tp-calendar-weekdays">
        {weekdays.map((day) => (
          <button key={day} type="button" className={`tp-weekday-btn ${selectedWeekday === day ? "active" : ""}`} onClick={() => setSelectedWeekday(day)} style={{ fontSize: UI.calendarWeekdaySize }}>
            {day}
          </button>
        ))}
      </div>

      <div className="tp-calendar-grid">
        {calendarCells.map((cell) =>
          cell.value === null ? (
            <div key={cell.key} className="tp-calendar-empty-cell" />
          ) : (
            <button
              key={cell.key}
              className={selectedDay === cell.value ? "active" : ""}
              onClick={() => setSelectedDate(new Date(2026, selectedMonth, cell.value!))}
              type="button"
              style={{ fontSize: UI.calendarDateSize, width: UI.calendarDateCircle, height: UI.calendarDateCircle }}
            >
              {cell.value}
            </button>
          )
        )}
      </div>
    </div>
  );
}

/* ─── StudentRoster ─────────────────────────────── */
function StudentRoster({
  students, progressPercent, selectedCount, totalAllStudents, loading, selectedSections,
}: {
  students: Student[];
  progressPercent: number;
  selectedCount: number;
  totalAllStudents: number;
  loading: boolean;
  selectedSections: string[];
}) {
  return (
    <div className="tp-roster-shell" style={{ width: UI.rosterWidth, height: UI.rosterHeight, transform: `translate(${UI.rosterMoveX}px, ${UI.rosterMoveY}px)` }}>
      <div className="tp-roster-top-notch" />
      <div className="tp-roster-board">
        <div className="tp-roster-progress-rail">
          <div className="tp-roster-progress-fill" style={{ height: `${progressPercent}%` }} />
          <div className="tp-roster-progress-text">{selectedCount}/{totalAllStudents}</div>
        </div>

        <div className="tp-roster-inner">
          <div className="tp-roster-header">
            <span className="tp-roster-chip">Student</span>
            <h3>Student Roster</h3>
            <span className="tp-roster-chip">ID</span>
          </div>

          <div className="tp-roster-list">
            <table className="w-full">
              <tbody>
                {loading ? (
                  <tr><td colSpan={4} style={{ textAlign: "center", padding: 20, opacity: 0.5 }}>Loading students...</td></tr>
                ) : students.length === 0 ? (
                  <tr><td colSpan={4} style={{ textAlign: "center", padding: 20, opacity: 0.5 }}>
                    {selectedSections.length === 0 ? "Select a section to load students" : "No students found"}
                  </td></tr>
                ) : (
                  students.map((s) => (
                    <tr key={s._id} className="tp-roster-row">
                      <td className="tp-roster-row-left">
                        <div className="flex flex-col">
                          <span>{s.name}</span>
                          <small>{s.section}</small>
                        </div>
                      </td>
                      <td style={{ textAlign: "right" }}>{s.universityRollNo}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── TimerCircle ───────────────────────────────── */
function TimerCircle({ displaySeconds, blink }: { displaySeconds: number; blink: boolean }) {
  const timerText =
    displaySeconds === 0 ? "00"
    : displaySeconds < 60 ? String(displaySeconds).padStart(2, "0")
    : `${String(Math.floor(displaySeconds / 60)).padStart(2, "0")}:${String(displaySeconds % 60).padStart(2, "0")}`;

  return (
    <div className="tp-timer-circle" style={{ width: UI.timerSize, height: UI.timerSize, transform: `translate(${UI.timerMoveX}px, ${UI.timerMoveY}px)` }}>
      <span className={`tp-timer-digit ${blink ? "tp-timer-digit-blink" : ""}`} style={{ fontSize: UI.timerFont }}>
        {timerText}
      </span>
    </div>
  );
}

/* ─── SubjectModal ──────────────────────────────── */
function SubjectModal({ open, onClose, selectedSubject, setSelectedSubject }: {
  open: boolean; onClose: () => void; selectedSubject: string; setSelectedSubject: (value: string) => void;
}) {
  if (!open) return null;
  return (
    <div className="tp-modal-backdrop">
      <div className="tp-modal-card tp-frosted-menu">
        <div className="tp-modal-header">
          <h3>Select Subject</h3>
          <button type="button" onClick={onClose} className="tp-modal-close"><X size={18} /></button>
        </div>
        <div className="tp-subject-list">
          {subjects.map((subject) => (
            <button key={subject} type="button" className={`tp-subject-option ${selectedSubject === subject ? "active" : ""}`}
              onClick={() => { setSelectedSubject(subject); onClose(); }}>
              {subject}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── CoordinatesModal ──────────────────────────── */
function CoordinatesModal({ open, onClose, latitude, setLatitude, longitude, setLongitude, radius, setRadius }: {
  open: boolean; onClose: () => void;
  latitude: string; setLatitude: (v: string) => void;
  longitude: string; setLongitude: (v: string) => void;
  radius: string; setRadius: (v: string) => void;
}) {
  if (!open) return null;
  return (
    <div className="tp-modal-backdrop">
      <div className="tp-modal-card tp-frosted-menu tp-coordinate-card">
        <div className="tp-modal-header">
          <h3>Coordinates</h3>
          <button type="button" onClick={onClose} className="tp-modal-close"><X size={18} /></button>
        </div>
        <div className="tp-coordinate-form">
          <label><span>Latitude</span><input value={latitude} onChange={(e) => setLatitude(e.target.value)} placeholder="Enter latitude" /></label>
          <label><span>Longitude</span><input value={longitude} onChange={(e) => setLongitude(e.target.value)} placeholder="Enter longitude" /></label>
          <label><span>Range in meter</span><input value={radius} onChange={(e) => setRadius(e.target.value)} placeholder="Enter range" /></label>
          <button type="button" className="tp-save-btn" onClick={onClose}>Save</button>
        </div>
      </div>
    </div>
  );
}

/* ─── DashboardPage (main) ──────────────────────── */
export default function DashboardPage() {
  const { professor, token, logout } = useAuth();

  const [selectedSections, setSelectedSections] = useState<string[]>([]);
  const [selectedClass, setSelectedClass] = useState("LT-7");
  const [selectedSlot, setSelectedSlot] = useState("08:00 - 09:00");
  const [activeNav, setActiveNav] = useState("Home");
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [coordinatesOpen, setCoordinatesOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [radius, setRadius] = useState("");
  const [timerDraft, setTimerDraft] = useState(0);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [generatingSession, setGeneratingSession] = useState(false);
  const [displaySeconds, setDisplaySeconds] = useState(0);
  const [blink, setBlink] = useState(false);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);

  useEffect(() => {
    if (selectedSections.length === 0) { setAllStudents([]); return; }
    const fetchStudents = async () => {
      setStudentsLoading(true);
      try {
        const res = await fetch("http://localhost:5000/api/students/by-sections", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ sections: selectedSections }),
        });
        const data = await res.json();
        if (res.ok) setAllStudents(data);
      } catch (err) {
        console.error("Failed to fetch students:", err);
      } finally {
        setStudentsLoading(false);
      }
    };
    fetchStudents();
  }, [selectedSections, token]);

  const professorName = professor?.name ?? "Professor";
  const rosterStudents = allStudents;
  const totalAllStudents = allStudents.length;
  const progressPercent = totalAllStudents === 0 ? 0 : (rosterStudents.length / totalAllStudents) * 100;

  const increaseTimer = () => setTimerDraft((prev) => { const next = Math.min(600, prev + 1); setDisplaySeconds(next); return next; });
  const decreaseTimer = () => setTimerDraft((prev) => { const next = Math.max(0, prev - 1); setDisplaySeconds(next); return next; });
  const applyTimer = (value?: number) => { const next = typeof value === "number" ? value : timerDraft; setTimerDraft(next); setDisplaySeconds(next); setBlink(true); };
  const refreshTimer = () => { setTimerDraft(0); setDisplaySeconds(0); setBlink(false); };

  const getProfessorToken = () => {
    return (
      token ||
      localStorage.getItem("token") ||
      localStorage.getItem("professorToken") ||
      localStorage.getItem("authToken") ||
      localStorage.getItem("tp_token") ||
      ""
    );
  };

  const handleGenerateSession = async () => {
    const professorToken = getProfessorToken();

    console.log("Generate clicked");
    console.log({
      selectedSubject,
      selectedSections,
      selectedClass,
      selectedSlot,
      selectedDate,
      latitude,
      longitude,
      radius,
      displaySeconds,
      tokenFromContext: token,
      tokenFromLocalStorage: localStorage.getItem("token"),
      professorTokenFromLocalStorage: localStorage.getItem("professorToken"),
      authTokenFromLocalStorage: localStorage.getItem("authToken"),
    });

    if (!professorToken) {
      alert("Login token missing. Please logout and login again.");
      return;
    }

    if (!selectedSubject.trim()) {
      alert("Select subject first");
      return;
    }

    if (!Array.isArray(selectedSections) || selectedSections.length === 0) {
      alert("Select at least one section");
      return;
    }

    if (!selectedClass.trim()) {
      alert("Select classroom");
      return;
    }

    if (!selectedSlot.trim()) {
      alert("Select time slot");
      return;
    }

    const latNumber = Number(latitude);
    const lngNumber = Number(longitude);
    const rangeNumber = Number(radius);

    if (!Number.isFinite(latNumber) || !Number.isFinite(lngNumber)) {
      alert("Enter valid latitude and longitude");
      return;
    }

    if (!Number.isFinite(rangeNumber) || rangeNumber <= 0) {
      alert("Enter valid range in meters");
      return;
    }

    if (!Number.isFinite(displaySeconds) || displaySeconds <= 0) {
      alert("Set QR timer first");
      return;
    }

    try {
      setGeneratingSession(true);

      const day = selectedDate.toLocaleDateString("en-US", { weekday: "short" });
      const month = selectedDate.toLocaleDateString("en-US", { month: "short" });
      const date = selectedDate.toISOString().slice(0, 10);

      const payload = {
        subject: selectedSubject,
        sections: selectedSections,
        classroom: selectedClass,
        timeSlot: selectedSlot,
        date,
        day,
        month,
        latitude: latNumber,
        longitude: lngNumber,
        range: rangeNumber,
        timerSeconds: displaySeconds,
      };

      console.log("Creating QR session payload:", payload);

      const response = await fetch("http://localhost:5000/api/attendance/sessions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${professorToken}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => null);

      console.log("QR session response status:", response.status);
      console.log("QR session response data:", data);

      if (!response.ok) {
        throw new Error(data?.message || `Failed to create QR session. Status: ${response.status}`);
      }

      const attendancePayload = {
        scanUrl: data.scanUrl,
        session: data.session,
      };

      localStorage.setItem("tp_active_attendance_session", JSON.stringify(attendancePayload));
      window.dispatchEvent(new CustomEvent("tp-attendance-session-updated", { detail: attendancePayload }));

      console.log("Saved active attendance session:", attendancePayload);
      scrollToSection("Attendance");
    } catch (error: any) {
      console.error("QR session error full:", error);
      alert(error?.message || "Failed to create QR session");
    } finally {
      setGeneratingSession(false);
    }
  };

  return (
    <div className="tp-dashboard-root">
      <div className="tp-dashboard-shell" style={{ minHeight: "100vh", transform: `scale(${UI.shellScale})` }}>

        {/* ── TOPBAR ── */}
        <header className="tp-dashboard-topbar" style={{ padding: `${UI.topbarPadY}px ${UI.topbarPadX}px 6px ${UI.topbarPadX}px` }}>
          <div className="tp-top-left">
            <button className="tp-menu-btn" type="button"><Menu size={25} /></button>
            <img src={topLogo} alt="True Presence" style={{ width: UI.logoWidth, height: UI.logoHeight, objectFit: "contain" }} />
          </div>

          <div className="tp-top-center tp-top-center-left">
            <FrostedSelect label="TIME • SLOT" value={selectedSlot} options={timeSlots} onChange={setSelectedSlot} />
            <SectionMultiSelect label="SECTION" selected={selectedSections} options={sections} onChange={setSelectedSections} />
            <FrostedSelect label="CLASS •" value={selectedClass} options={classRooms} onChange={setSelectedClass} />
          </div>

          <nav className="tp-top-nav">
            {navItems.map((item) => (
              <button key={item} type="button" className={`tp-nav-btn ${activeNav === item ? "active" : ""}`}
                onClick={() => { setActiveNav(item); scrollToSection(item); }}>
                {item}
              </button>
            ))}
            <button
              type="button"
              onClick={() => { logout(); scrollToSection("HOME"); }}
              style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", color: "white", borderRadius: 8, padding: "6px 14px", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}
            >
              <LogOut size={14} /> Logout
            </button>
          </nav>
        </header>

        {/* ── MAIN GRID ── */}
        <main className="tp-main-grid" style={{ gridTemplateColumns: `${UI.leftColWidth}px 1fr ${UI.rightColWidth}px`, gap: UI.mainGap, padding: `${UI.mainPadTop}px ${UI.mainPadX}px ${UI.mainPadBottom}px ${UI.mainPadX}px` }}>

          {/* LEFT */}
          <section className="tp-left-column">
            <ProfileMiniCard
              name={professorName}
              designation={professor?.designation}
              department={professor?.department}
              profilePic={professor?.profilePic}
              totalAllStudents={totalAllStudents}
              selectedSectionsCount={selectedSections.length}
            />
            <div className="tp-qr-timer-block">
              <TimerCircle displaySeconds={displaySeconds} blink={blink} />
              <div className="tp-qr-text" style={{ fontSize: UI.qrTextSize, transform: `translate(${UI.qrMoveX}px, ${UI.qrMoveY}px)` }}>QR</div>
            </div>
          </section>

          {/* CENTER */}
          <section className="tp-center-column">
            <div className="tp-main-title" style={{ fontSize: UI.titleSize, lineHeight: UI.titleLineHeight, transform: `translate(${UI.titleMoveX}px, ${UI.titleMoveY}px)` }}>
              TRUE&nbsp;&nbsp;PRESENCE
            </div>
            <StudentRoster
              students={rosterStudents}
              progressPercent={progressPercent}
              selectedCount={rosterStudents.length}
              totalAllStudents={totalAllStudents}
              loading={studentsLoading}
              selectedSections={selectedSections}
            />
            <div className="tp-bottom-controls">
              <div className="tp-timer-controls" style={{ transform: `translate(${UI.timerControlsMoveX}px, ${UI.timerControlsMoveY}px)` }}>
                <button type="button" onClick={decreaseTimer}><span>&lt;</span></button>
                <button type="button" className="set" onClick={() => applyTimer()}><span>SET</span></button>
                <button type="button" onClick={increaseTimer}><span>+</span></button>
                <button type="button" className="mode" onClick={() => applyTimer(30)}><span>SHORT</span></button>
                <button type="button" className="mode" onClick={() => applyTimer(300)}><span>LONG</span></button>
                <button type="button" className="mode" onClick={refreshTimer}><span><RotateCcw size={14} style={{ marginRight: 4 }} />REFRESH</span></button>
              </div>
              <button className="tp-outline-btn" type="button" onClick={() => setCoordinatesOpen(true)} style={{ transform: `translate(${UI.coordinatesBtnMoveX}px, ${UI.coordinatesBtnMoveY}px)` }}>
                COORDINATES
              </button>
              <button className="tp-generate-btn" type="button" onClick={handleGenerateSession} disabled={generatingSession} style={{ transform: `translate(${UI.generateBtnMoveX}px, ${UI.generateBtnMoveY}px)`, opacity: generatingSession ? 0.65 : 1 }}>
                {generatingSession ? "GENERATING..." : "GENERATE"}
              </button>
            </div>
          </section>

          {/* RIGHT */}
          <section className="tp-right-column">
            <CalendarWidget selectedDate={selectedDate} setSelectedDate={setSelectedDate} />
            <div className="tp-right-big-text" style={{ transform: `translate(${UI.rightTextMoveX}px, ${UI.rightTextMoveY}px)` }}>
              <div>TRUE PRESENCE</div>
            </div>
            <button type="button" className="tp-subject-image-btn" onClick={() => setSubjectModalOpen(true)}
              style={{ width: UI.subjectCardWidth, height: UI.subjectCardHeight, transform: `translate(${UI.subjectMoveX}px, ${UI.subjectMoveY}px)` }}>
              <img src={subjectFolderImage} alt="Subjects" />
            </button>
            <div className="tp-selected-subject">{selectedSubject || "No subject selected"}</div>
            <div className="tp-vertical-right-text" style={{ transform: `translate(${UI.verticalTextMoveX}px, ${UI.verticalTextMoveY}px)` }}>
              STARTS HERE
            </div>
          </section>
        </main>
      </div>

      <SubjectModal open={subjectModalOpen} onClose={() => setSubjectModalOpen(false)} selectedSubject={selectedSubject} setSelectedSubject={setSelectedSubject} />
      <CoordinatesModal open={coordinatesOpen} onClose={() => setCoordinatesOpen(false)} latitude={latitude} setLatitude={setLatitude} longitude={longitude} setLongitude={setLongitude} radius={radius} setRadius={setRadius} />
    </div>
  );
}
