const PROTECTED_SECTIONS = ["dashboard", "attendance", "analytic"];

export function scrollToSection(navLabel: string) {
  const key = navLabel.toLowerCase();

  // Check if section is protected
  if (PROTECTED_SECTIONS.includes(key)) {
    const token = localStorage.getItem("sams_token");
    if (!token) {
      // Redirect to login instead
      const loginEl = document.getElementById("section-login");
      loginEl?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
  }

  const NAV_SECTION_MAP: Record<string, string> = {
    home: "section-home",
    login: "section-login",
    dashboard: "section-dashboard",
    attendence: "section-attendance",
    attendience: "section-attendance",
    attendance: "section-attendance",
    analytic: "section-analytic",
  };

  const sectionId = NAV_SECTION_MAP[key];
  if (!sectionId) return;
  const el = document.getElementById(sectionId);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}