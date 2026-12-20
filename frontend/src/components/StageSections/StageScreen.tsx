"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import StageHero from "@/components/StageSections/StageHero";
import StageMotorsSection from "@/components/StageSections/StageMotorsSection";
import StageDetectiveSection from "@/components/StageSections/StageDetectiveSection";
import StageMissingMarkGame from "@/components/StageSections/StageMissingMarkGame";
import { ColorMixerGame } from "@/components/Games/ColorMixerGame";
import { MemoryGame } from "@/components/LetterSections/MemoryGame";
import { SpeedReadGame } from "@/components/LetterSections/SpeedReadGame";
import { SpinWheelGame } from "@/components/LetterSections/SpinWheelGame";
import { XOWordGame } from "@/components/LetterSections/XOWordGame";
import { useAppContext } from "@/context/AppContext";
import { SECTIONS, type StageType } from "@/data/letterSectionData";
import type { StageData } from "@/data/stageData";
import { speakAr } from "@/lib/speech";

interface StageScreenProps {
  stageData: StageData;
  onComplete?: () => void;
}

export default function StageScreen({ stageData, onComplete }: StageScreenProps) {
  const router = useRouter();
  const { addStars } = useAppContext();
  const [activeSection, setActiveSection] = useState(0);
  const [currentStage, setCurrentStage] = useState<StageType>(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const wordGameData = useMemo(() => ({
    xoWords: stageData.xoWords,
    cardWords: stageData.cardWords,
    splitWords: stageData.splitWords,
  }), [stageData]);

  useEffect(() => {
    if (!isFullscreen) {
      if (wrapperRef.current) {
        wrapperRef.current.style.transform = "";
        wrapperRef.current.style.width = "";
      }
      return;
    }

    const handleResize = () => {
      if (!wrapperRef.current) return;
      const winW = window.innerWidth - 40;
      const winH = window.innerHeight - 40;
      const naturalW = 1000;
      const naturalH = 700;
      const scale = Math.min(winW / naturalW, winH / naturalH, 1.5);
      wrapperRef.current.style.width = `${naturalW}px`;
      wrapperRef.current.style.transform = `scale(${scale})`;
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isFullscreen, activeSection]);

  const toggleFullscreen = () => {
    const next = !isFullscreen;
    setIsFullscreen(next);
    document.documentElement.classList.toggle("has-phaser-fs", next);
  };

  const goNext = () => {
    addStars(10);

    const isLastSectionInStage =
      activeSection === SECTIONS.length - 1 ||
      SECTIONS[activeSection + 1]?.stage !== currentStage;

    if (isLastSectionInStage && currentStage < 3) {
      setShowCelebration(true);
      window.setTimeout(() => setShowCelebration(false), 2000);
      return;
    }

    if (isLastSectionInStage && currentStage === 3) {
      onComplete?.();
      router.push("/journey/arabic");
      return;
    }

    setActiveSection((prev) => prev + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLevelUp = () => {
    addStars(50);
    if (currentStage < 3) {
      const nextStage = (currentStage + 1) as StageType;
      setCurrentStage(nextStage);
      setActiveSection(SECTIONS.findIndex((section) => section.stage === nextStage));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const filteredSections = SECTIONS.filter((section) => section.stage <= currentStage);
  const progressIndex = filteredSections.findIndex((section) => section.id === SECTIONS[activeSection]?.id);
  const progress = ((Math.max(progressIndex, 0) + 1) / filteredSections.length) * 100;
  const currentSectionStage = SECTIONS[activeSection]?.stage || 1;
  const stageTitle =
    currentStage === 1 ? "المرحلة الأولى" :
    currentStage === 2 ? "المرحلة الثانية" :
    "المرحلة الثالثة";

  return (
    <div id={`${stageData.id}-screen`} style={{ display: "block" }}>
      <div className="letter-layout stage-letter-layout">
        <div className="letter-sidebar">
          {filteredSections.map((section) => {
            const actualIndex = SECTIONS.findIndex((item) => item.id === section.id);
            const completed = activeSection > actualIndex;
            const active = activeSection === actualIndex;
            return (
              <button
                key={section.id}
                type="button"
                className={`ls-nav-item ${active ? "active" : ""} ${completed ? "completed" : ""}`}
                onClick={() => { if (actualIndex <= activeSection) setActiveSection(actualIndex); }}
                style={{ cursor: actualIndex <= activeSection ? "pointer" : "default" }}
              >
                <div className="ls-icon">
                  {completed ? (
                    <i className="fas fa-check-circle" style={{ color: "#10b981" }} />
                  ) : (
                    <i className={`fas ${section.icon}`} />
                  )}
                </div>
                <div className="ls-text">{section.title}</div>
              </button>
            );
          })}

          <Link href="/journey/arabic" className="btn-secondary stage-return-btn">
            العودة للخريطة
          </Link>
        </div>

        <div className="letter-main">
          <div className="letter-top-bar">
            <div className="lt-title">
              رحلة {stageData.title}: <span style={{ color: stageData.color, fontSize: "1.25em" }}>{stageData.symbol}</span>
              <span style={{ fontSize: "0.85em", marginRight: "12px", opacity: 0.7 }}>({stageTitle})</span>
            </div>
            <div className="lt-progress">
              <div className="lt-progress-track">
                <div className="lt-progress-fill" style={{ width: `${progress}%`, transition: "width 0.4s ease", background: stageData.color }} />
              </div>
            </div>
            <button className="fs-toggle-btn" onClick={toggleFullscreen} title="Fullscreen Mode / وضع ملء الشاشة">
              <i className="fas fa-expand-arrows-alt fs-icon-expand" />
              <i className="fas fa-compress fs-icon-compress" />
            </button>
          </div>

          <div className="letter-content-area">
            <div className={`step-section ${isFullscreen ? "fs-section-active" : ""}`} data-section={`${stageData.id}-${SECTIONS[activeSection]?.id}`} data-stage={currentSectionStage}>
              <div className="fs-content-wrapper" ref={wrapperRef}>
                {showCelebration && (
                  <div className="stage-level-overlay">
                    <div className="stage-level-card">
                      <div style={{ fontSize: "5rem", marginBottom: "20px" }}>🎉</div>
                      <h2>أحسنت! أكملت {stageTitle}</h2>
                      <p>+50 نقطة</p>
                      <button className="btn-primary" onClick={handleLevelUp}>
                        Level Up! <i className="fas fa-arrow-up" />
                      </button>
                    </div>
                  </div>
                )}

                {activeSection === 0 && <StageHero stageData={stageData} onNext={goNext} />}
                {activeSection === 1 && <StageMotorsSection stageData={stageData} onNext={goNext} />}

                {activeSection === 2 && (
                  <section className="section-content">
                    <div className="section-heading">
                      <span className="section-badge">3</span> أشكال وتراكيب {stageData.title}
                    </div>
                    <p style={{ color: "var(--text-muted)", marginBottom: "18px" }}>
                      لاحظ مكان العلامة في الكلمة، ثم اقرأ الكلمة كاملة بهدوء.
                    </p>
                    <div className="stage-pattern-grid">
                      {stageData.examples.map((word) => (
                        <button key={word} type="button" className="stage-pattern-card stage-word-button" onClick={() => speakAr(word)}>
                          {word}
                        </button>
                      ))}
                    </div>
                    <div style={{ textAlign: "center", marginTop: "28px" }}>
                      <button className="btn-primary" onClick={goNext}>التالي <i className="fas fa-arrow-left" /></button>
                    </div>
                  </section>
                )}

                {activeSection === 3 && (
                  <section className="section-content">
                    <StageDetectiveSection stageData={stageData} />
                    <div style={{ textAlign: "center", marginTop: "28px" }}>
                      <button className="btn-primary" onClick={goNext}>التالي <i className="fas fa-arrow-left" /></button>
                    </div>
                  </section>
                )}

                {activeSection === 4 && (
                  <XOWordGame words={stageData.cardWords} title={`${stageData.title} — المقاطع`} badge="5" onComplete={goNext} />
                )}

                {activeSection === 5 && (
                  <XOWordGame words={stageData.xoWords} title={`${stageData.title} — الكلمات`} badge="6" onComplete={goNext} />
                )}

                {activeSection === 6 && (
                  <section className="section-content">
                    <StageMissingMarkGame stageData={stageData} />
                    <div style={{ textAlign: "center", marginTop: "28px" }}>
                      <button className="btn-primary" onClick={goNext}>التالي <i className="fas fa-arrow-left" /></button>
                    </div>
                  </section>
                )}

                {activeSection === 7 && (
                  <XOWordGame words={stageData.splitWords} title={`${stageData.title} — التركيب`} badge="8" onComplete={goNext} />
                )}

                {activeSection === 8 && <SpinWheelGame letterData={wordGameData} onComplete={goNext} />}

                {activeSection === 9 && (
                  <section className="section-content">
                    <ColorMixerGame onComplete={goNext} />
                  </section>
                )}

                {activeSection === 10 && (
                  <section className="section-content" style={{ textAlign: "center" }}>
                    <div className="section-heading" style={{ marginBottom: "24px" }}>
                      <span className="section-badge">🥤</span> Tricky Cups — اتبع الكلمة
                    </div>
                    <div style={{ fontSize: "5rem", marginBottom: "24px" }}>🥤🥤🥤</div>
                    <p style={{ fontSize: "1.2rem", marginBottom: "32px", color: "var(--text-muted)" }}>
                      اقرأ كلمة من كلمات {stageData.title} ثم انتقل للتدريب التالي.
                    </p>
                    <button className="btn-primary" onClick={goNext}>التالي <i className="fas fa-arrow-left" /></button>
                  </section>
                )}

                {activeSection === 11 && <MemoryGame letterData={wordGameData} onComplete={goNext} />}
                {activeSection === 12 && <SpeedReadGame letterData={wordGameData} onComplete={goNext} />}

                {activeSection === 13 && (
                  <section className="section-content" style={{ textAlign: "center" }}>
                    <div className="section-heading" style={{ marginBottom: "24px" }}>
                      <span className="section-badge">📖</span> قصة {stageData.title}
                    </div>
                    <div className="stage-story-card">
                      {stageData.storyText}
                    </div>
                    <button className="btn-secondary" onClick={() => speakAr(stageData.storyText)} style={{ marginBottom: "16px" }}>
                      <i className="fas fa-volume-high" /> استمع
                    </button>
                    <div style={{ marginTop: "16px" }}>
                      <button className="btn-primary" onClick={goNext}>إنهاء المرحلة <i className="fas fa-arrow-left" /></button>
                    </div>
                  </section>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
