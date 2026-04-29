import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Eye, EyeOff } from "lucide-react";
import "./LandingPage.css";

import topLogo from "../assets/landing-top-logo.png";

import girl1 from "../assets/girl.png";
import girl2 from "../assets/girl2.png";
import girl3 from "../assets/girl3.png";
import girl4 from "../assets/girl4.png";

import spotlightImg from "../assets/spotlight.png";

import prof1 from "../assets/prof1.jpg";
import prof2 from "../assets/prof2.jpg";
import prof3 from "../assets/prof3.jpg";
import prof4 from "../assets/prof4.jpg";
import prof5 from "../assets/prof5.jpg";
import prof6 from "../assets/prof6.jpg";
import prof7 from "../assets/prof7.jpg";
import prof8 from "../assets/prof8.jpg";
import prof9 from "../assets/prof9.jpg";

import { scrollToSection } from "../utils/navScroll";
import { useAuth } from "../Context/Context";
const UI = {
  pageScale: 1,

  shellMaxWidth: 1720,
  shellPaddingX: 18,
  shellPaddingTop: 12,
  shellPaddingBottom: 18,

  topLogoWidth: 126,
  topLogoHeight: 78,

  navGap: 30,
  navFontSize: 16,
  navRightMargin: 10,

  navActiveWidth: 112,
  navActiveHeight: 42,
  navActiveRadius: 14,
  navActiveColor: "#EB0F5C",

  menuButtonSize: 60,
  menuLeft: 8,
  menuTop: 2,
  menuButtonRadius: 12,

  dropdownTop: 76,
  dropdownLeft: 12,
  dropdownWidth: 260,
  dropdownRadius: 26,
  dropdownItemFontSize: 18,
  dropdownItemGap: 18,
};

const navItems = ["HOME", "LOGIN", "DASHBOARD", "ATTENDENCE", "ANALYTIC"];

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("HOME");
  const [showPassword, setShowPassword] = useState(false);

  // Auth States
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const girlImages = [girl1, girl2, girl3, girl4];
  const [currentGirl, setCurrentGirl] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentGirl((prev) => (prev + 1) % girlImages.length);
    }, 10000);
    return () => clearInterval(interval);
  }, [girlImages.length]);

  const downwardShiftImages = [girl2, girl3];
  const currentImage = girlImages[currentGirl];
  const isDownwardShift = downwardShiftImages.includes(currentImage);

  const professors = [
    { img: prof1, name: "Prof. Lavanya Nair", deg: "PHD" },
    { img: prof2, name: "Prof. Vikram Singh", deg: "MS" },
    { img: prof3, name: "Prof. Karan Malhotra", deg: "M.TECH" },
    { img: prof4, name: "Prof. Shalini Menon", deg: "MBA" },
    { img: prof5, name: "Prof. Devansh Kapoor", deg: "PhD AI" },
    { img: prof6, name: "Prof. Niharika Sen", deg: "MSc DS" },
    { img: prof7, name: "Prof. Aakash Verma", deg: "PhD ML" },
    { img: prof8, name: "Prof. Jennifer Winget", deg: "MBA Tech" },
    { img: prof9, name: "Prof. Anika Desai", deg: "M.Tech" },
  ];

  const loopData = [...professors, ...professors];

  const handleLogin = async () => {
    setError("");
    if (!username.trim() || !password.trim()) {
      setError("Please enter username and password");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/professor/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Login failed");
      } else {
        login(data.token, data.professor);
        // Small delay so DOM sections render, then scroll
        setTimeout(() => scrollToSection("DASHBOARD"), 100);
      }
    } catch {
      setError("Cannot reach server. Is backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="landing-page">
      <div
        className="landing-shell"
        style={{
          maxWidth: UI.shellMaxWidth,
          paddingLeft: UI.shellPaddingX,
          paddingRight: UI.shellPaddingX,
          paddingTop: UI.shellPaddingTop,
          paddingBottom: UI.shellPaddingBottom,
        }}
      >
        <div
          className="landing-scale"
          style={{ transform: `scale(${UI.pageScale})` }}
        >
          {/* ===== ORIGINAL PREVIOUS NAVBAR KEPT ===== */}
          <header className="landing-topbar">
            <div className="landing-topbar-left">
              <button
                type="button"
                className="landing-menu-btn"
                onClick={() => setMenuOpen((v) => !v)}
                style={{
                  width: UI.menuButtonSize,
                  height: UI.menuButtonSize,
                  marginLeft: UI.menuLeft,
                  marginTop: UI.menuTop,
                  borderRadius: UI.menuButtonRadius,
                }}
              >
                {menuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>

              <img
                src={topLogo}
                alt="Top logo"
                className="landing-top-logo"
                style={{ width: UI.topLogoWidth, height: UI.topLogoHeight }}
              />
            </div>

            <nav
              className="landing-nav"
              style={{ gap: UI.navGap, marginRight: UI.navRightMargin }}
            >
              {navItems.map((item) => (
                <div
                  key={item}
                  className="landing-nav-item-wrap"
                  onClick={() => { setActiveNav(item); scrollToSection(item); }}
                >
                  {item === activeNav && (
                    <motion.div
                      layoutId="nav-active-pill"
                      className="landing-nav-active"
                      style={{
                        width: UI.navActiveWidth,
                        height: UI.navActiveHeight,
                        borderRadius: UI.navActiveRadius,
                        backgroundColor: UI.navActiveColor,
                      }}
                      transition={{ type: "spring", stiffness: 380, damping: 34 }}
                    />
                  )}
                  <span
                    className="landing-nav-text"
                    style={{ fontSize: UI.navFontSize }}
                  >
                    {item}
                  </span>
                </div>
              ))}
            </nav>
          </header>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -12, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.97 }}
                transition={{ duration: 0.2 }}
                className="landing-dropdown"
                style={{
                  top: UI.dropdownTop,
                  left: UI.dropdownLeft,
                  width: UI.dropdownWidth,
                  borderRadius: UI.dropdownRadius,
                }}
              >
                <div
                  className="landing-dropdown-inner"
                  style={{ gap: UI.dropdownItemGap }}
                >
                  {navItems.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className="landing-dropdown-item"
                      style={{ fontSize: UI.dropdownItemFontSize }}
                      onClick={() => {
                        setActiveNav(item);
                        scrollToSection(item);
                        setMenuOpen(false);
                      }}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ===== REST OF NEW CODE ADDED ===== */}
          <main className="w-full h-[100vh] flex overflow-hidden relative bg-black text-white">
            {/* LEFT SIDE */}
            <div className="w-[65%] relative flex flex-col justify-center items-center h-full">
              <div className="absolute top-[15%] left-[12%] text-[140px] flex gap-50 welcome-font z-10">
                <span>Welcome</span>
                <span>Back !</span>
              </div>

              <img
                key={currentGirl}
                src={currentImage}
                alt="girl"
                className="absolute left-1/2 -translate-x-1/2 object-contain z-0 fade-img"
                style={{
                  height: isDownwardShift ? "500px" : "700px",
                  top: isDownwardShift ? "80px" : "-80px",
                }}
              />

              <div className="absolute bottom-16 w-full overflow-hidden z-10">
                <div className="flex items-center justify-center gap-6">
                  <div className="h-[190px] w-[2px] bg-white/50"></div>

                  <div className="w-[620px] overflow-hidden">
                    <div className="slider-track">
                      {loopData.map((p, i) => (
                        <div key={i} className="text-center flex-shrink-0 w-[150px] mx-4">
                          <img
                            src={p.img}
                            alt={p.name}
                            className="w-[150px] h-[190px] object-cover rounded-lg"
                          />
                          <p className="text-sm mt-2 whitespace-nowrap">{p.name}</p>
                          <p className="text-pink-400 text-xs">{p.deg}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="h-[190px] w-[2px] bg-white/50"></div>
                </div>
              </div>

              <div className="absolute bottom-4 left-10 flex gap-4 z-10">
                <img src="/icons/x.png" alt="X" className="w-10" />
                <img src="/icons/insta.png" alt="Instagram" className="w-10" />
                <img src="/icons/gmail.png" alt="Gmail" className="w-10" />
                <img src="/icons/linkedin.png" alt="LinkedIn" className="w-10" />
              </div>
            </div>

            {/* RIGHT SIDE LOGIN */}
            <div className="w-[35%] relative flex items-center justify-center h-full">
              <img
                src={spotlightImg}
                alt="spotlight"
                className="absolute inset-0 w-full h-full object-cover opacity-90"
              />

              <div className="z-10 w-[70%] relative h-full flex flex-col justify-start pt-28">
                <h2 className="text-[50px] mb-6 login-font">Login</h2>

                <div className="space-y-8">
                  <input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="User name"
                    className="w-full bg-transparent border-b border-white pb-2 text-lg input-font focus:outline-none"
                  />

                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password"
                      className="w-full bg-transparent border-b border-white pb-2 text-lg input-font focus:outline-none"
                      onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                    />
                    <button
                      type="button"
                      className="absolute right-0 top-1"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff /> : <Eye />}
                    </button>
                  </div>
                </div>

                {error && (
                  <p style={{ color: "#ff6b6b", fontSize: 13, marginTop: 8 }}>{error}</p>
                )}

                <div className="mt-10 text-center">
                  <p className="text-sm mb-3">Or sign in with</p>

                  <div className="w-full h-px bg-white/30 mb-4"></div>

                  <div className="flex justify-center gap-6">
                    <img
                      src="/icons/linkedin.png"
                      alt="LinkedIn"
                      className="w-10 cursor-pointer hover:scale-110 transition"
                    />
                    <img
                      src="/icons/google.png"
                      alt="Google"
                      className="w-10 cursor-pointer hover:scale-110 transition"
                    />
                    <img
                      src="/icons/facebook.png"
                      alt="Facebook"
                      className="w-10 cursor-pointer hover:scale-110 transition"
                    />
                  </div>
                </div>

                <button 
                  onClick={handleLogin}
                  disabled={loading}
                  className="mt-10 py-3 rounded-full border glow-btn"
                  style={{ opacity: loading ? 0.6 : 1, cursor: loading ? "not-allowed" : "pointer" }}
                >
                  {loading ? "LOGGING IN..." : "LOGIN"}
                </button>

                <p
                  className="absolute bottom-6 w-full text-center text-sm tracking-widest"
                  style={{ color: "#C6B198" }}
                >
                  CONFIRM YOUR PRESENCE
                </p>
              </div>
            </div>
          </main>

          <style>{`
            .welcome-font { font-family: 'Niagara'; }
            .login-font { font-family: 'Niagara'; }
            .input-font { font-family: 'Mogra'; }

            .fade-img {
              animation: fadeIn 0.8s ease-in-out;
            }

            @keyframes fadeIn {
              from { opacity: 0; transform: translateY(10px) translateX(-50%); }
              to { opacity: 1; transform: translateY(0) translateX(-50%); }
            }

            .slider-track {
              display: flex;
              width: max-content;
              animation: scrollLoop 30s linear infinite;
            }

            @keyframes scrollLoop {
              0% { transform: translateX(0); }
              100% { transform: translateX(-50%); }
            }

            .glow-btn {
              border: 1px solid #C6B198;
              color: #C6B198;
              position: relative;
              overflow: hidden;
            }

            .glow-btn::before {
              content: "";
              position: absolute;
              inset: 0;
              background: linear-gradient(90deg, transparent, #C6B198, transparent);
              opacity: 0;
            }

            .glow-btn:hover::before {
              opacity: 1;
              animation: glowMove 1.5s linear infinite;
            }

            @keyframes glowMove {
              0% { transform: translateX(-100%); }
              100% { transform: translateX(100%); }
            }
          `}</style>
        </div>
      </div>
    </div>
  );
}