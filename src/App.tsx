import { useEffect } from "react";
import LandingPage from "./pages/LandingPage";
import TeacherLogin from "./pages/TeacherLogin";
import DashboardPage from "./pages/DashboardPage";
import AttendancePage from "./pages/AttendancePage";
import MarkAttendancePage from "./pages/MarkAttendancePage";
import { useAuth } from "./Context/Context";

export default function App() {
  if (window.location.pathname === "/mark-attendance") return <MarkAttendancePage />;

  const { isLoggedIn } = useAuth();

  // When auth state changes, scroll to correct section
  useEffect(() => {
    if (!isLoggedIn) {
      // If logged out, scroll back to landing
      const el = document.getElementById("section-home");
      el?.scrollIntoView({ behavior: "smooth" });
    }
  }, [isLoggedIn]);

  return (
    <div style={{ overflowX: "hidden" }}>
      {/* Always visible */}
      <section id="section-home">
        <LandingPage />
      </section>

      {/* Always visible — login lives here */}
      <section id="section-login">
        <TeacherLogin />
      </section>

      {/* Only render protected pages after login */}
      {isLoggedIn && (
        <>
          <section id="section-dashboard">
            <DashboardPage />
          </section>

          <section id="section-attendance">
            <AttendancePage />
          </section>

          <section
            id="section-analytic"
            style={{
              minHeight: "100vh",
              background: "#0a0a0a",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <h1
              style={{
                color: "white",
                fontFamily: "RockSalt, cursive",
                fontSize: 32,
                opacity: 0.4,
              }}
            >
              ANALYTIC — COMING SOON
            </h1>
          </section>
        </>
      )}
    </div>
  );
}