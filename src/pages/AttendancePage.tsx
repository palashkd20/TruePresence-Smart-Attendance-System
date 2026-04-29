import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import "./AttendancePage.css";
import { scrollToSection } from "../utils/navScroll";
import API from "../api/axios";
import { useAuth } from "../Context/Context";

import topLogo from "../assets/tp-top-logo.png";
import orangePoster from "../assets/attendance-poster-orange.png";
import qrTicket from "../assets/attendance-qr-ticket.png";
import leftTicket from "../assets/attendance-ticket-left.png";
import rightTicket from "../assets/attendance-ticket-right.png";
import ticket3 from "../assets/ticket3.png";
import ticket4 from "../assets/ticket4.png";

const UI = {
  pageScale: 1,
  shellMaxWidth: 1720,
  shellPaddingX: 18,
  shellPaddingY: 10,
  topLogoWidth: 115,
  topLogoHeight: 72,
  navGap: 78,
  navFontSize: 20,
  navRightMargin: 48,
  navIndicatorWidth: 130,
  navIndicatorHeight: 14,
  navIndicatorTop: -18,
  navIndicatorLeftOffset: 0,
  leftPanelWidth: "47%",
  rightPanelWidth: "53%",
  posterWidth: 660,
  posterHeight: 850,
  posterTop: -100,
  posterLeft: 150,
  qrTicketWidth: 540,
  qrTicketTop: 75,
  qrTicketLeft: 60,
  qrTicketRotate: 3,
  qrBoxWidth: 270,
  qrBoxTop: 245,
  qrBoxLeft: 365,
  clockTop: 155,
  clockLeft: 40,
  ticketsViewportWidth: 2050,
  bottomTicketsWrapTop: 500,
  bottomTicketsLeft: -640,
  ticketGap: 24,
  ticketLoopDuration: 30,
};

const navItems = ["Home", "Login", "Dashboard", "Attendance", "Analytic"];
const ticketConfigs = [
  { src: leftTicket, width: 420, x: 0, y: 0, rotate: 0 },
  { src: rightTicket, width: 420, x: 0, y: 0, rotate: 0 },
  { src: ticket3, width: 420, x: 0, y: 20, rotate: 0 },
  { src: ticket4, width: 420, x: 0, y: -6, rotate: 0 },
];

type StoredSession = {
  scanUrl: string;
  session: {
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
  };
};

function secondsLeft(expiryTime?: string) {
  if (!expiryTime) return 0;
  return Math.max(0, Math.floor((new Date(expiryTime).getTime() - Date.now()) / 1000));
}

function formatCountdown(total: number) {
  const m = Math.floor(total / 60).toString().padStart(2, "0");
  const s = (total % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function readStoredAttendanceSession(): StoredSession | null {
  const raw = localStorage.getItem("tp_active_attendance_session");
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as StoredSession;
    if (!parsed?.scanUrl || !parsed?.session?.sessionId) return null;
    return parsed;
  } catch {
    return null;
  }
}

function TicketOverlay({ data }: { data: StoredSession | null }) {
  const session = data?.session;
  return (
    <div className="ticket-overlay">
      <div className="ticket-black-big">{session?.date || "DATE"}<br />{session?.timeSlot || "TIME"}</div>
      <div className="ticket-black-meta"><span>{session?.teacherName || "PROFESSOR"}</span><span>{session?.subject || "SUBJECT"}</span></div>
      <div className="ticket-black-rightcol"><span>{session?.sessionId || "SESSION ID"}</span><span>{session?.date || "DATE"}</span><span>{session?.classroom || "CLASS"}</span><span>{session?.sections?.join(", ") || "SEC"}</span></div>
      <div className="ticket-black-barcode-text">TRUE PRESENCE</div>
    </div>
  );
}

export default function AttendancePage() {
  const { token } = useAuth();
  const [activeNav, setActiveNav] = useState("Attendance");
  const [data, setData] = useState<StoredSession | null>(null);
  const [left, setLeft] = useState(0);
  const [presentCount, setPresentCount] = useState(0);
  const [allowedCount, setAllowedCount] = useState(0);

  const duplicatedTickets = useMemo(() => [...ticketConfigs, ...ticketConfigs, ...ticketConfigs], []);

  useEffect(() => {
    const applySession = (sessionData: StoredSession | null) => {
      if (!sessionData) {
        setData(null);
        setLeft(0);
        setPresentCount(0);
        setAllowedCount(0);
        return;
      }

      setData(sessionData);
      setLeft(secondsLeft(sessionData.session.expiryTime));
    };

    applySession(readStoredAttendanceSession());

    const handleSessionUpdate = (event: Event) => {
      const customEvent = event as CustomEvent<StoredSession>;
      applySession(customEvent.detail || readStoredAttendanceSession());
    };

    const handleStorageUpdate = (event: StorageEvent) => {
      if (event.key === "tp_active_attendance_session") {
        applySession(readStoredAttendanceSession());
      }
    };

    window.addEventListener("tp-attendance-session-updated", handleSessionUpdate);
    window.addEventListener("storage", handleStorageUpdate);

    return () => {
      window.removeEventListener("tp-attendance-session-updated", handleSessionUpdate);
      window.removeEventListener("storage", handleStorageUpdate);
    };
  }, []);

  useEffect(() => {
    if (!data?.session.expiryTime) return;
    const id = window.setInterval(() => setLeft(secondsLeft(data.session.expiryTime)), 1000);
    return () => window.clearInterval(id);
  }, [data]);

  useEffect(() => {
    if (!data?.session.sessionId || !token) return;
    async function loadLive() {
      try {
        const res = await API.get(
          `/attendance/live/${data.session.sessionId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setPresentCount(res.data.presentCount || 0);
        setAllowedCount(res.data.allowedCount || 0);
      } catch {
        // keep old count if backend is temporarily unreachable
      }
    }
    loadLive();
    const id = window.setInterval(loadLive, 3000);
    return () => window.clearInterval(id);
  }, [data, token]);

  return (
    <div className="attendance-page">
      <div className="attendance-shell" style={{ maxWidth: UI.shellMaxWidth, paddingLeft: UI.shellPaddingX, paddingRight: UI.shellPaddingX, paddingTop: UI.shellPaddingY, paddingBottom: UI.shellPaddingY }}>
        <div className="attendance-scale" style={{ transform: `scale(${UI.pageScale})` }}>
          <header className="attendance-topbar">
            <div className="attendance-topbar-left"><img src={topLogo} alt="TruePresence logo" style={{ width: UI.topLogoWidth, height: UI.topLogoHeight, objectFit: "contain" }} /></div>
            <nav className="attendance-nav" style={{ gap: UI.navGap, marginRight: UI.navRightMargin }}>
              {navItems.map((item) => {
                const isActive = activeNav === item;
                return (
                  <button key={item} onClick={() => { setActiveNav(item); scrollToSection(item); }} className="attendance-nav-button" type="button">
                    {isActive && <motion.div layoutId="attendance-nav-indicator" className="attendance-nav-indicator" transition={{ type: "spring", stiffness: 380, damping: 28 }} style={{ width: UI.navIndicatorWidth, height: UI.navIndicatorHeight, top: UI.navIndicatorTop, left: "50%", transform: `translateX(calc(-50% + ${UI.navIndicatorLeftOffset}px))` }} />}
                    <span className="attendance-nav-text" style={{ fontSize: UI.navFontSize }}>{item}</span>
                  </button>
                );
              })}
            </nav>
          </header>

          <main className="attendance-main">
            <section className="attendance-left" style={{ width: UI.leftPanelWidth }}>
              <div className="attendance-poster-wrap" style={{ width: UI.posterWidth, height: UI.posterHeight, top: UI.posterTop, left: UI.posterLeft }}>
                <img src={orangePoster} alt="Orange attendance poster" className="attendance-poster-img" />
                <img src={qrTicket} alt="QR attendance ticket" className="attendance-qr-ticket" style={{ width: UI.qrTicketWidth, top: UI.qrTicketTop, left: UI.qrTicketLeft, transform: `rotate(${UI.qrTicketRotate}deg)` }} />
                <div className="attendance-real-qr" style={{ width: UI.qrBoxWidth, height: UI.qrBoxWidth, top: UI.qrBoxTop, left: UI.qrBoxLeft }}>
                  {data?.scanUrl ? <QRCodeSVG value={data.scanUrl} size={UI.qrBoxWidth - 34} level="H" includeMargin /> : <span>Generate QR from dashboard</span>}
                </div>
              </div>
            </section>

            <section className="attendance-right" style={{ width: UI.rightPanelWidth }}>
              <div className="attendance-session-panel" style={{ top: UI.clockTop, left: UI.clockLeft }}>
                <div className="attendance-countdown">{formatCountdown(left)}</div>
                <div className="attendance-session-title">{left <= 0 ? "QR EXPIRED" : "QR ACTIVE"}</div>
                <div className="attendance-session-grid">
                  <span>SUBJECT</span><b>{data?.session.subject || "-"}</b>
                  <span>SECTION</span><b>{data?.session.sections?.join(", ") || "-"}</b>
                  <span>CLASS</span><b>{data?.session.classroom || "-"}</b>
                  <span>LIVE</span><b>{presentCount}/{allowedCount}</b>
                </div>
              </div>

              <div className="attendance-bottom-tickets-viewport" style={{ width: UI.ticketsViewportWidth, top: UI.bottomTicketsWrapTop, left: UI.bottomTicketsLeft }}>
                <div className="attendance-bottom-tickets-track" style={{ gap: UI.ticketGap, animationDuration: `${UI.ticketLoopDuration}s` }}>
                  {duplicatedTickets.map((ticket, index) => (
                    <div key={index} className="attendance-ticket-card" style={{ width: ticket.width, transform: `translate(${ticket.x}px, ${ticket.y}px) rotate(${ticket.rotate}deg)` }}>
                      <img src={ticket.src} alt={`Ticket ${index + 1}`} className="attendance-bottom-ticket" />
                      <TicketOverlay data={data} />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}