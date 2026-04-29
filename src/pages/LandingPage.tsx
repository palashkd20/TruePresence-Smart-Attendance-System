import { useEffect, useState } from "react";
import { AnimatePresence, motion, useAnimation } from "framer-motion";
import { Menu, X } from "lucide-react";
import "./LandingPage.css";

import topLogo from "../assets/landing-top-logo.png";
import bottomLogo from "../assets/landing-bottom-logo.png";

import laptopClosed from "../assets/laptop-1.png";
import laptopOpen from "../assets/laptop-4.png";

import phoneImage from "../assets/landing-phone.png";
import phoneImage2 from "../assets/landing-phone-2.png";

import sideCardImage from "../assets/landing-card.png";

import iconX from "../assets/icon-x.png";
import iconInstagram from "../assets/icon-instagram.png";
import iconGmail from "../assets/icon-gmail.png";
import iconLinkedin from "../assets/icon-linkedin.png";

/* =========================
   SCREEN MEDIA FILES
========================= */
import laptopScreenVideo from "../assets/laptop-screen-video.mp4";
import laptopScreenGif2 from "../assets/laptop-screen-gif-2.gif";
import laptopScreenGif3 from "../assets/laptop-screen-gif-3.gif";

/* =========================
   PHONE SCREEN MEDIA FILES
========================= */
import phoneScreenImage from "../assets/phone-screen-image.jpg";
import phoneScreenGif from "../assets/phone-screen-gif.gif";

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

  titleTop: -10,
  titleLeft: 160,
  titleFontSize: 200,

  subTop: 177,
  subLeft: 455,
  subFontSize: 30,

  serialTop: 300,
  serialLeft: 42,
  serialFontSize: 88,

  curveWidth: 1480,
  curveHeight: 350,
  curveTop: 210,
  curveLeft: 34,

  laptopWidth: 620,
  laptopTop: 90,
  laptopLeft: 510,

  laptopRiseDistance: 260,
  laptopStartDelay: 400,
  laptopRiseDuration: 1.02,

  laptopFrameSchedule: [0, 1580],

  laptopMorphDuration: 0.92,

  laptopFrameAdjust: [
    { scale: 1, offsetX: 0, offsetY: 300 },
    { scale: 1, offsetX: 0, offsetY: 0 },
  ],

  screenTop: 130,
  screenLeft: 70,
  screenWidth: 490,
  screenHeight: 330,
  screenRadius: 14,

  phoneWidth: 440,
  phoneTop: 285,
  phoneLeft: 1218,
  phoneRotate: -6,

  /* phone start controls */
  phoneStartOffsetX: -420,
  phoneStartOffsetY: 260,
  phoneStartScale: 0.92,

  phoneOrbitRadiusX: 520,
  phoneOrbitRadiusY: 165,
  phoneOrbitDuration: 3.6,
  phoneOrbitSteps: 60,

  /* =========================
     PHONE SCREEN GIF CONTROLS
  ========================= */
  phoneScreenTop: 205,
  phoneScreenLeft: 145,
  phoneScreenWidth: 150,
  phoneScreenHeight: 150,
  phoneScreenRadius: 24,
  phoneScreenGifOpacity: 1,

  /* =========================
     PHONE SCREEN JPG CONTROLS
     Separate from GIF
  ========================= */
  phoneJpgTop: 36,
  phoneJpgLeft: 140,
  phoneJpgWidth: 190,
  phoneJpgHeight: 180,
  phoneJpgRadius: 24,
  phoneScreenImageOpacity: 1,

  phoneMediaDuration: 10000,
  phoneMediaFadeDuration: 0.8,

  quoteTop: 680,
  quoteLeft: 580,
  quoteFontSize: 18,

  sideCardWidth: 170,
  sideCardLeft: 38,
  sideCardBottom: 80,

  socialsLeft: 18,
  socialsBottom: -2,
  socialsGap: 18,
  socialIconSize: 39,

  bottomLogoWidth: 128,
  bottomLogoHeight: 128,
  bottomLogoRight: 0,
  bottomLogoBottom: -44,

  bottomLineHeight: 4,
  bottomLineLeft: 272,
  bottomLineRight: 32,
  bottomLineBottom: 8,

  displayFont: '"Bauhaus 93", "Arial Black", sans-serif',
};

function buildOrbitKeyframes(steps: number, rx: number, ry: number) {
  const xs: number[] = [];
  const ys: number[] = [];
  const scales: number[] = [];
  const rotateYs: number[] = [];
  const opacities: number[] = [];

  for (let i = 0; i <= steps; i++) {
    const angle = -(i / steps) * Math.PI * 2;
    const x = Math.cos(angle) * rx - rx;
    const y = -Math.sin(angle) * ry;

    const depth = Math.sin(angle);
    const scale = 1 - depth * 0.18;
    const opacity = depth > 0.85 ? 0.55 : 1;
    const rotY = -depth * 28;

    xs.push(x);
    ys.push(y);
    scales.push(scale);
    rotateYs.push(rotY);
    opacities.push(opacity);
  }

  return { xs, ys, scales, rotateYs, opacities };
}

import { scrollToSection } from "../utils/navScroll";

const navItems = ["HOME", "LOGIN", "DASHBOARD", "ATTENDENCE", "ANALYTIC"];

const socialItems = [
  { name: "X", icon: iconX, href: "#" },
  { name: "Instagram", icon: iconInstagram, href: "#" },
  { name: "Gmail", icon: iconGmail, href: "#" },
  { name: "LinkedIn", icon: iconLinkedin, href: "#" },
];

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("HOME");
  const [currentFrame, setCurrentFrame] = useState(0);
  const [riseStarted, setRiseStarted] = useState(false);
  const [mediaStage, setMediaStage] = useState(0);
  const [showScreenMedia, setShowScreenMedia] = useState(false);
  const [phoneImageStage, setPhoneImageStage] = useState(0);

  const [phoneVisible, setPhoneVisible] = useState(false);
  const [orbitPhase, setOrbitPhase] = useState<"idle" | "orbit" | "done">("idle");

  const [showPhoneScreenMedia, setShowPhoneScreenMedia] = useState(false);

  const phoneControls = useAnimation();

  useEffect(() => {
    const riseTimer = setTimeout(() => setRiseStarted(true), UI.laptopStartDelay);

    const frameTimers: ReturnType<typeof setTimeout>[] = [];
    UI.laptopFrameSchedule.forEach((timeMs, i) => {
      if (i === 0) return;
      frameTimers.push(
        setTimeout(() => setCurrentFrame(i), UI.laptopStartDelay + timeMs)
      );
    });

    return () => {
      clearTimeout(riseTimer);
      frameTimers.forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    const base = UI.laptopStartDelay + UI.laptopFrameSchedule[1] - 40;

    const t0 = setTimeout(() => {
      setShowScreenMedia(true);
      setMediaStage(0);
    }, base);

    const t1 = setTimeout(() => {
      setMediaStage(1);
    }, base + 7000);

    const t2 = setTimeout(() => {
      setMediaStage(2);
    }, base + 10000);

    const tPhoneIn = setTimeout(async () => {
      setPhoneVisible(true);

      await phoneControls.start({
        y: 0,
        x: 0,
        opacity: 1,
        scale: 1,
        rotate: UI.phoneRotate,
        rotateY: 0,
        transition: { duration: 0.65, ease: [0.19, 1, 0.22, 1] },
      });

      setOrbitPhase("orbit");
      const { xs, ys, scales, rotateYs, opacities } = buildOrbitKeyframes(
        UI.phoneOrbitSteps,
        UI.phoneOrbitRadiusX,
        UI.phoneOrbitRadiusY
      );

      const stepDuration = (UI.phoneOrbitDuration * 1000) / UI.phoneOrbitSteps;
      let step = 0;

      await new Promise<void>((resolve) => {
        const ticker = setInterval(() => {
          if (step >= xs.length) {
            clearInterval(ticker);
            resolve();
            return;
          }
          phoneControls.set({
            x: xs[step],
            y: ys[step],
            scale: scales[step],
            rotateY: rotateYs[step],
            opacity: opacities[step],
          });
          step++;
        }, stepDuration);
      });

      setOrbitPhase("done");
      await phoneControls.start({
        x: 0,
        y: 0,
        scale: 1,
        rotate: UI.phoneRotate,
        rotateY: 0,
        opacity: 1,
        transition: { duration: 0.55, ease: [0.19, 1, 0.22, 1] },
      });

      setPhoneImageStage(1);

      setShowPhoneScreenMedia(true);

      setTimeout(() => {
        setShowPhoneScreenMedia(false);
      }, UI.phoneMediaDuration);
    }, base + 7000);

    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(tPhoneIn);
    };
  }, [phoneControls]);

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

          <main className="landing-main">
            <div
              className="landing-title"
              style={{
                top: UI.titleTop,
                left: UI.titleLeft,
                fontSize: UI.titleFontSize,
                fontFamily: UI.displayFont,
              }}
            >
              TRUEPRESENCE
            </div>

            <div
              className="landing-subtitle"
              style={{
                top: UI.subTop,
                left: UI.subLeft,
                fontSize: UI.subFontSize,
                fontFamily: UI.displayFont,
                color: "#605F5E",
              }}
            >
              Secure. Geo-Verified. Proxy-Proof Attendance
            </div>

            <div
              className="landing-serial"
              style={{
                top: UI.serialTop,
                left: UI.serialLeft,
                fontSize: UI.serialFontSize,
                fontFamily: '"Dancing Script", cursive',
              }}
            >
              01
            </div>

            <div
              className="landing-curve-wrap"
              style={{
                width: UI.curveWidth,
                height: UI.curveHeight,
                top: UI.curveTop,
                left: UI.curveLeft,
              }}
            >
              <div className="landing-curve-glow" />
              <svg
                className="landing-curve-svg"
                viewBox="0 0 1500 360"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="landingCurveGradient" x1="10%" y1="10%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.12)" />
                    <stop offset="50%" stopColor="rgba(255,255,255,0.95)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0.12)" />
                  </linearGradient>
                  <filter id="landingCurveBlur">
                    <feGaussianBlur stdDeviation="6" />
                  </filter>
                </defs>
                <motion.path
                  d="M45,300 C260,110 590,60 840,115 C1110,174 1305,220 1465,312"
                  fill="none"
                  stroke="url(#landingCurveGradient)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  filter="url(#landingCurveBlur)"
                  animate={{ opacity: [0.45, 0.95, 0.45] }}
                  transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
                />
              </svg>
            </div>

            <motion.div
              className="landing-laptop-wrap"
              style={{
                width: UI.laptopWidth,
                top: UI.laptopTop,
                left: UI.laptopLeft,
              }}
              initial={{ y: UI.laptopRiseDistance, opacity: 0, scale: 0.9 }}
              animate={
                riseStarted
                  ? { y: 0, opacity: 1, scale: 1 }
                  : { y: UI.laptopRiseDistance, opacity: 0, scale: 0.9 }
              }
              transition={{ duration: UI.laptopRiseDuration, ease: [0.19, 1, 0.22, 1] }}
            >
              <motion.img
                src={laptopClosed}
                alt="Laptop closed"
                className="landing-laptop-frame"
                initial={false}
                animate={{
                  opacity: currentFrame === 0 ? 1 : 0,
                  x: UI.laptopFrameAdjust[0].offsetX,
                  y: currentFrame === 0 ? UI.laptopFrameAdjust[0].offsetY : UI.laptopFrameAdjust[0].offsetY - 10,
                  scale: currentFrame === 0 ? UI.laptopFrameAdjust[0].scale : UI.laptopFrameAdjust[0].scale * 1.03,
                  filter:
                    currentFrame === 0
                      ? "blur(0px) brightness(1)"
                      : "blur(7px) brightness(1.08)",
                }}
                transition={{
                  duration: UI.laptopMorphDuration,
                  ease: [0.22, 0.61, 0.36, 1],
                }}
                style={{
                  transformOrigin: "bottom center",
                  willChange: "transform, opacity, filter",
                  backfaceVisibility: "hidden",
                }}
              />

              <motion.img
                src={laptopOpen}
                alt="Laptop open"
                className="landing-laptop-frame"
                initial={false}
                animate={{
                  opacity: currentFrame === 1 ? 1 : 0,
                  x: UI.laptopFrameAdjust[1].offsetX,
                  y: currentFrame === 1 ? UI.laptopFrameAdjust[1].offsetY : UI.laptopFrameAdjust[1].offsetY + 16,
                  scale: currentFrame === 1 ? UI.laptopFrameAdjust[1].scale : UI.laptopFrameAdjust[1].scale * 0.965,
                  filter:
                    currentFrame === 1
                      ? "blur(0px) brightness(1)"
                      : "blur(9px) brightness(0.96)",
                }}
                transition={{
                  duration: UI.laptopMorphDuration,
                  ease: [0.22, 0.61, 0.36, 1],
                }}
                style={{
                  transformOrigin: "bottom center",
                  willChange: "transform, opacity, filter",
                  backfaceVisibility: "hidden",
                }}
              />

              {showScreenMedia && currentFrame === 1 && (
                <div
                  style={{
                    position: "absolute",
                    top: UI.screenTop,
                    left: UI.screenLeft,
                    width: UI.screenWidth,
                    height: UI.screenHeight,
                    borderRadius: UI.screenRadius,
                    overflow: "hidden",
                    zIndex: 3,
                    background: "#000",
                    pointerEvents: "none",
                    willChange: "transform, opacity",
                  }}
                >
                  {mediaStage === 0 && (
                    <video
                      src={laptopScreenVideo}
                      autoPlay
                      muted
                      playsInline
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    />
                  )}
                  {mediaStage === 1 && (
                    <img
                      src={laptopScreenGif2}
                      alt="Laptop screen gif 2"
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    />
                  )}
                  {mediaStage === 2 && (
                    <img
                      src={laptopScreenGif3}
                      alt="Laptop screen gif 3"
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    />
                  )}
                </div>
              )}
            </motion.div>

            <motion.div
              animate={phoneControls}
              initial={{
                y: UI.phoneStartOffsetY,
                x: UI.phoneStartOffsetX,
                opacity: 0,
                scale: UI.phoneStartScale,
                rotate: UI.phoneRotate,
                rotateY: 0,
              }}
              style={{
                position: "absolute",
                top: UI.phoneTop,
                left: UI.phoneLeft,
                width: UI.phoneWidth,
                zIndex: orbitPhase === "orbit" ? 4 : 5,
                transformStyle: "preserve-3d",
                willChange: "transform, opacity",
                display: phoneVisible ? "block" : "none",
              }}
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={phoneImageStage}
                  src={phoneImageStage === 0 ? phoneImage : phoneImage2}
                  alt="Phone"
                  className="landing-phone"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.28, ease: "easeInOut" }}
                  style={{
                    width: "100%",
                    position: "relative",
                    willChange: "transform, opacity",
                    backfaceVisibility: "hidden",
                  }}
                />
              </AnimatePresence>

              <AnimatePresence>
                {showPhoneScreenMedia && (
                  <>
                    {/* JPG - separate controls */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: UI.phoneMediaFadeDuration, ease: "easeInOut" }}
                      style={{
                        position: "absolute",
                        top: UI.phoneJpgTop,
                        left: UI.phoneJpgLeft,
                        width: UI.phoneJpgWidth,
                        height: UI.phoneJpgHeight,
                        borderRadius: UI.phoneJpgRadius,
                        overflow: "hidden",
                        zIndex: 3,
                        pointerEvents: "none",
                      }}
                    >
                      <img
                        src={phoneScreenImage}
                        alt="Phone screen image"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          display: "block",
                          opacity: UI.phoneScreenImageOpacity,
                        }}
                      />
                    </motion.div>

                    {/* GIF - existing settings untouched */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: UI.phoneMediaFadeDuration, ease: "easeInOut" }}
                      style={{
                        position: "absolute",
                        top: UI.phoneScreenTop,
                        left: UI.phoneScreenLeft,
                        width: UI.phoneScreenWidth,
                        height: UI.phoneScreenHeight,
                        borderRadius: UI.phoneScreenRadius,
                        overflow: "hidden",
                        zIndex: 3,
                        pointerEvents: "none",
                      }}
                    >
                      <img
                        src={phoneScreenGif}
                        alt="Phone screen gif"
                        style={{
                          position: "absolute",
                          inset: 0,
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          display: "block",
                          opacity: UI.phoneScreenGifOpacity,
                        }}
                      />
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </motion.div>

            <div
              className="landing-quote"
              style={{ top: UI.quoteTop, left: UI.quoteLeft, fontSize: UI.quoteFontSize }}
            >
              "Multi-layer verification that ensures real presence in real time."
            </div>

            <img
              src={sideCardImage}
              alt="Side card"
              className="landing-side-card"
              style={{ width: UI.sideCardWidth, left: UI.sideCardLeft, bottom: UI.sideCardBottom }}
            />
          </main>

          <footer className="landing-footer">
            <div
              className="landing-socials"
              style={{ left: UI.socialsLeft, bottom: UI.socialsBottom, gap: UI.socialsGap }}
            >
              {socialItems.map((item) => (
                <a key={item.name} href={item.href} className="landing-social-link" aria-label={item.name}>
                  <img src={item.icon} alt={item.name} style={{ width: UI.socialIconSize, height: UI.socialIconSize }} />
                </a>
              ))}
            </div>

            <img
              src={bottomLogo}
              alt="Bottom logo"
              className="landing-bottom-logo"
              style={{
                width: UI.bottomLogoWidth,
                height: UI.bottomLogoHeight,
                right: UI.bottomLogoRight,
                bottom: UI.bottomLogoBottom,
              }}
            />
          </footer>

          <div
            className="landing-bottom-line"
            style={{
              height: UI.bottomLineHeight,
              left: UI.bottomLineLeft,
              right: UI.bottomLineRight,
              bottom: UI.bottomLineBottom,
            }}
          />
        </div>
      </div>
    </div>
  );
}