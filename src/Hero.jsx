import { useMediaQuery } from "@mui/material";
import { useEffect, useState } from "react";
import Counter from "./anim/Counter";
import SwapText from "./anim/SwapText";
import {
  Zap,
  Bot,
  BrainCircuit,
  Building2,
  Database,
  ShieldCheck,
  Code2,
} from "lucide-react";

const WORDS = [
  "AI Agents",
  "Backend Systems",
  "RAG Applications",
  "Enterprise APIs",
  "AI SaaS Products",
  "Scalable Platforms",
];

const CARDS = [
  {
    label: "FastAPI + Python",
    icon: <Zap size={16} />,
    color: "#009688",
    top: "5%",
    left: "3%",
    drift: "-10px",
    tilt: "-2deg",
    delay: "0s",
    dur: "5s",
  },
  {
    label: "AI Agents",
    icon: <Bot size={16} />,
    color: "#2d5be3",
    top: "0%",
    left: "55%",
    drift: "-14px",
    tilt: "1deg",
    delay: "-2s",
    dur: "6.5s",
  },
  {
    label: "RAG + Vector DB",
    icon: <BrainCircuit size={16} />,
    color: "#7c3aed",
    top: "42%",
    left: "0%",
    drift: "-8px",
    tilt: "-1deg",
    delay: "-1s",
    dur: "5.5s",
  },
  {
    label: "Laravel ERP",
    icon: <Building2 size={16} />,
    color: "#ff2d20",
    top: "40%",
    left: "56%",
    drift: "-12px",
    tilt: "2deg",
    delay: "-3s",
    dur: "7s",
  },
  {
    label: "PostgreSQL",
    icon: <Database size={16} />,
    color: "#336791",
    top: "74%",
    left: "12%",
    drift: "-10px",
    tilt: "-0.5deg",
    delay: "-1.5s",
    dur: "6s",
  },
  {
    label: "OAuth + APIs",
    icon: <ShieldCheck size={16} />,
    color: "#10b981",
    top: "68%",
    left: "55%",
    drift: "-9px",
    tilt: "1deg",
    delay: "-2.5s",
    dur: "5.8s",
  },
  {
    label: "React + TypeScript",
    icon: <Code2 size={16} />,
    color: "#06b6d4",
    top: "22%",
    left: "28%",
    drift: "-11px",
    tilt: "-1.5deg",
    delay: "-0.5s",
    dur: "6.2s",
  },
];

const wordStyle = {
  display: "inline-block",
  backgroundImage:
    "linear-gradient(90deg, var(--accent), var(--accent-2), var(--accent))",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  backgroundClip: "text",
  transition: "opacity 0.35s ease, transform 0.35s ease",
};

const Hero = () => {
  const [wordIdx, setWordIdx] = useState(0);
  const [isFading, setIsFading] = useState(false);

  const isMobile = useMediaQuery("(max-width:578px)");

  useEffect(() => {
    const timer = setInterval(() => {
      setIsFading(true);

      setTimeout(() => {
        setWordIdx((prev) => (prev + 1) % WORDS.length);
        setIsFading(false);
      }, 350);
    }, 2800);

    return () => clearInterval(timer);
  }, []);

  return (
    <section
      id="hero"
      className="relative flex items-center justify-center overflow-hidden dot-grid"
      style={{
        background: "var(--bg)",
        paddingTop: "80px",
      }}
    >
      {/* Decorative stamps */}
      <div
        className="absolute top-20 left-46 opacity-20 font-mono-custom text-xs border-2 border-dashed border-current px-3 py-1 rotate-[-3deg]"
        style={{
          color: "var(--accent)",
          borderRadius: "4px",
        }}
      >
        AVAILABLE FOR HIRE
      </div>

      <div
        className="absolute bottom-28 right-16 opacity-15 font-mono-custom text-xs border-2 border-dashed border-current px-3 py-1 rotate-[2deg]"
        style={{
          borderRadius: "4px",
        }}
      >
        INDIA · UTC+5:30
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 pt-4 pb-20 w-full">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          {/* Left Content */}
          <div className="flex-1 text-center lg:text-left">
            {isMobile && (
              <div className="reveal-up delay-100 flex justify-center lg:justify-start mb-6">
                <span
                  className="section-label flex items-center gap-2"
                  style={{
                    borderRadius: "4px",
                  }}
                >
                  <span className="w-2 h-2 rounded-full bg-green-500 inline-block animate-pulse" />
                  Open to opportunities
                </span>
              </div>
            )}
            <div className="mb-6 flex justify-center lg:justify-start">
              <span className="section-label flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                Backend Developer • AI Engineer
              </span>
            </div>

            <h1 className="font-display leading-[0.95] mb-4">
              <span
                className="reveal-up delay-200 block font-display"
                style={{
                  fontSize: "clamp(3rem,7vw,5.5rem)",
                  color: "var(--text-primary)",
                  letterSpacing: "-0.02em",
                }}
              >
                I Build
              </span>

              <span
                className="reveal-up delay-300 block font-display"
                style={{
                  fontSize: "clamp(3rem,7vw,5.5rem)",
                  letterSpacing: "-0.02em",
                }}
              >
                <span
                  style={{
                    ...wordStyle,
                    opacity: isFading ? 0 : 1,
                    transform: isFading ? "translateY(10px)" : "translateY(0)",
                  }}
                >
                  {WORDS[wordIdx]}
                </span>
              </span>

              <span
                className="reveal-up delay-400 block font-display"
                style={{
                  fontSize: "clamp(3rem,7vw,5.5rem)",
                  color: "var(--text-primary)",
                  letterSpacing: "-0.02em",
                }}
              >
                That Scale.
              </span>
            </h1>

            <p
              className="reveal-fade delay-500 text-lg max-w-lg mx-auto lg:mx-0 mt-6 mb-8 leading-relaxed"
              style={{
                color: "var(--text-secondary)",
              }}
            >
              Backend Developer with <strong>2+ years</strong> of professional
              experience building enterprise ERP systems, scalable REST APIs,
              and AI-powered applications. Currently developing AI Agents,
              RAG-based solutions, and enterprise backend platforms using
              FastAPI, Laravel, PostgreSQL, React, and modern LLM technologies.
            </p>

            {/* Buttons */}
            <div className="reveal-fade delay-600 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              <button
                onClick={() => {
                  const el = document.getElementById("projects");
                  if (!el) return;
                  if (window.__lenis)
                    window.__lenis.scrollTo(el, { offset: -70 });
                  else el.scrollIntoView({ behavior: "smooth" });
                }}
                className="btn-primary magnetic px-8 py-4 text-base"
                style={{
                  borderRadius: "4px",
                }}
              >
                <SwapText>View My Work →</SwapText>
              </button>

              <a
                href="https://www.linkedin.com/in/amit-pathak-558971277/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline px-8 py-4 text-base flex items-center justify-center"
                style={{
                  borderRadius: "4px",
                }}
              >
                <SwapText>LinkedIn ↗</SwapText>
              </a>

              {/* Resume download — drop your file at public/resume.pdf and this works. */}
              <a
                href="https://drive.google.com/file/d/13hnBG8oahZB6I7yY8yS1Gz2fdvTYgPOs/view?usp=drive_link"
                download="Amit-Pathak-Resume.pdf"
                className="btn-outline px-8 py-4 text-base flex items-center justify-center"
                style={{
                  borderRadius: "4px",
                }}
              >
                <SwapText>Download Resume ↓</SwapText>
              </a>
            </div>

            {/* Stats */}
            <div className="reveal-fade delay-700 flex items-center gap-6 mt-10 justify-center lg:justify-start flex-wrap">
              {[
                { num: 2, suffix: "+", label: "Years Experience" },
                { num: 5, suffix: "+", label: "Production Projects" },
                { num: 3, suffix: "", label: "Enterprise Products" },
              ].map((s, i) => (
                <div
                  key={i}
                  className={`text-center lg:text-left ${
                    isMobile ? "px-2" : "px-4"
                  } ${isMobile ? "py-2" : "py-3"}`}
                  style={{
                    background: "var(--bg-white)",
                    border: "var(--border)",
                    boxShadow: "var(--shadow-sm)",
                    borderRadius: "4px",
                  }}
                >
                  <div
                    className={`font-display font-bold ${
                      isMobile ? "text-xl" : "text-3xl"
                    }`}
                  >
                    <Counter
                      to={s.num}
                      suffix={s.suffix}
                      className="grad-text"
                    />
                  </div>

                  <div
                    className="font-mono-custom text-xs mt-1"
                    style={{
                      color: "var(--text-muted)",
                    }}
                  >
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Floating Tech Cards */}
          <div className="reveal-fade delay-400 flex-shrink-0 w-full lg:w-[420px] hidden lg:block">
            <div className="relative w-full h-[480px]">
              {CARDS.map((c, i) => (
                <div
                  key={i}
                  className="absolute flex items-center gap-3 px-4 py-3"
                  style={{
                    top: c.top,
                    left: c.left,
                    background: "var(--bg-white)",
                    border: "var(--border)",
                    boxShadow: "var(--shadow-md)",
                    borderRadius: "4px",
                    animation: `heroFloat ${c.dur} ease-in-out infinite`,
                    animationDelay: c.delay,
                    "--drift": c.drift,
                    "--tilt": c.tilt,
                    minWidth: "180px",
                  }}
                >
                  <div
                    className="w-8 h-8 flex items-center justify-center text-base flex-shrink-0"
                    style={{
                      background: c.color,
                      color: "#fff",
                      border: "var(--border)",
                      boxShadow: "2px 2px 0px var(--shadow-color)",
                      borderRadius: "4px",
                    }}
                  >
                    {c.icon}
                  </div>

                  <span
                    className="font-mono-custom text-xs font-semibold"
                    style={{
                      color: "var(--text-primary)",
                    }}
                  >
                    {c.label}
                  </span>
                </div>
              ))}

              {/* Center Decoration */}
              <div
                className="absolute top-[48%] left-[28%] w-20 h-20 flex items-center justify-center font-display text-4xl"
                style={{
                  background: "var(--accent)",
                  border: "var(--border)",
                  boxShadow: "var(--shadow-lg)",
                  color: "white",
                  borderRadius: "4px",
                }}
              >
                {"</>"}
              </div>

              <div
                className="absolute top-[8%] right-[8%] w-14 h-14 flex items-center justify-center font-display text-3xl"
                style={{
                  background: "var(--accent)",
                  border: "var(--border)",
                  boxShadow: "var(--shadow-lg)",
                  color: "white",
                  borderRadius: "4px",
                }}
              >
                {"</>"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
