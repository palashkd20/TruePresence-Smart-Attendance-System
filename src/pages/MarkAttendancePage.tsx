import { useEffect, useMemo, useState } from "react";
import API from "../api/axios";
import "./MarkAttendancePage.css";

type PublicSession = {
  sessionId: string;
  subject: string;
  sections: string[];
  classroom: string;
  timeSlot: string;
  date: string;
  day: string;
  month: string;
  teacherName: string;
  expiryTime: string;
  expired: boolean;
};

type StudentInfo = {
  name: string;
  universityRollNo: string;
  classRollNo?: string;
  section: string;
};

function getOrCreateDeviceId() {
  const existing = localStorage.getItem("tp_student_device_id");
  if (existing) return existing;
  const id = `device_${crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)}`;
  localStorage.setItem("tp_student_device_id", id);
  return id;
}

export default function MarkAttendancePage() {
  const sessionId = useMemo(() => new URLSearchParams(window.location.search).get("sessionId") || "", []);
  const [session, setSession] = useState<PublicSession | null>(null);
  const [student, setStudent] = useState<StudentInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({ universityRollNo: "", studentId: "", password: "" });
  const [marking, setMarking] = useState(false);

  const deviceId = useMemo(() => getOrCreateDeviceId(), []);

  useEffect(() => {
    async function boot() {
      try {
        if (!sessionId) throw new Error("No sessionId found in QR");
        const sessionRes = await API.get(`/attendance/sessions/${sessionId}`);
        setSession(sessionRes.data.session);

        const token = localStorage.getItem("tp_student_token");
        if (token) {
          try {
            const me = await API.get("/attendance/student/me", { headers: { Authorization: `Bearer ${token}` } });
            setStudent(me.data.student);
          } catch {
            localStorage.removeItem("tp_student_token");
            localStorage.removeItem("tp_student");
          }
        }
      } catch (error: any) {
        setMessage(error?.response?.data?.message || error.message || "Unable to open QR session");
      } finally {
        setLoading(false);
      }
    }
    boot();
  }, [sessionId]);

  const loginStudent = async () => {
    try {
      setMessage("");
      const res = await API.post("/attendance/student-login", { ...form, deviceId, sessionId });
      localStorage.setItem("tp_student_token", res.data.token);
      localStorage.setItem("tp_student", JSON.stringify(res.data.student));
      setStudent(res.data.student);
      setMessage("Student verified. You can mark attendance now.");
    } catch (error: any) {
      setMessage(error?.response?.data?.message || "Student verification failed");
    }
  };

  const markPresent = async () => {
    const token = localStorage.getItem("tp_student_token");
    if (!token) return setMessage("Please verify student first");
    if (!navigator.geolocation) return setMessage("GPS is not supported on this device/browser");

    setMarking(true);
    setMessage("Checking GPS location...");

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await API.post(
            "/attendance/mark",
            {
              sessionId,
              studentLat: pos.coords.latitude,
              studentLng: pos.coords.longitude,
              deviceId,
            },
            { headers: { Authorization: `Bearer ${token}` } }
          );
          setMessage(`${res.data.message}. Distance: ${res.data.distanceMeters}m`);
        } catch (error: any) {
          setMessage(error?.response?.data?.message || "Attendance rejected");
        } finally {
          setMarking(false);
        }
      },
      () => {
        setMessage("GPS permission denied. Attendance cannot be marked without location.");
        setMarking(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  if (loading) return <div className="mark-page"><div className="mark-card">Opening attendance QR...</div></div>;

  return (
    <div className="mark-page">
      <div className="mark-card">
        <h1>True Presence</h1>
        <p className="mark-subtitle">Secure QR Attendance</p>

        {session && (
          <div className="mark-session-box">
            <b>{session.subject}</b>
            <span>{session.classroom} • {session.timeSlot}</span>
            <span>Allowed section: {session.sections.join(", ")}</span>
            <span>Teacher: {session.teacherName}</span>
          </div>
        )}

        {!student ? (
          <div className="mark-form">
            <input placeholder="University Roll No" value={form.universityRollNo} onChange={(e) => setForm({ ...form, universityRollNo: e.target.value })} />
            <input placeholder="Student ID / Class Roll No" value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} />
            <input placeholder="Password / DOB" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <button type="button" onClick={loginStudent}>Verify Student</button>
          </div>
        ) : (
          <div className="mark-verified">
            <div className="mark-student-name">{student.name}</div>
            <div>{student.universityRollNo} • {student.section}</div>
            <button type="button" disabled={marking || session?.expired} onClick={markPresent}>
              {session?.expired ? "QR Expired" : marking ? "Marking..." : "Mark Present"}
            </button>
          </div>
        )}

        {message && <div className="mark-message">{message}</div>}
      </div>
    </div>
  );
}
