import { useCallback, useEffect, useRef, useState } from "react";

import About from "@/components/About/About";
import BottomNav from "@/components/BottomNav/BottomNav";
import Education from "@/components/Education/Education";
import Experience from "@/components/Experience/Experience";
import Hero from "@/components/Hero/Hero";
import PlayerBar from "@/components/PlayerBar/PlayerBar";
import ProjectModal from "@/components/ProjectModal/ProjectModal";
import Projects from "@/components/Projects/Projects";
import Sidebar from "@/components/Sidebar/Sidebar";
import Skills from "@/components/Skills/Skills";
import TopBar from "@/components/TopBar/TopBar";
import { navItems } from "@/data";
import { useI18n } from "@/hooks/useI18n";
import type { SectionId } from "@/types/portfolio";
import "./Portfolio.scss";

const Portfolio = () => {
  const { copy } = useI18n();
  const [activeId, setActiveId] = useState<SectionId>("home");
  const [scrolled, setScrolled] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const topBarRef = useRef<HTMLElement>(null);
  // A section picked in the menu stays marked until the user scrolls: on tall
  // screens the last ones can't reach the top, so the position doesn't tell
  // which of them it was.
  const isPickedRef = useRef(false);

  const handleNavigate = useCallback((id: SectionId) => {
    const container = scrollRef.current;
    const target = document.getElementById(id);
    if (!container || !target) return;

    isPickedRef.current = true;
    setActiveId(id);

    // The top bar floats over the scroll content (position: absolute) and
    // turns opaque once scrolled, so its real height — not a guessed
    // constant — has to be cleared or it covers the section title.
    const topBarHeight = topBarRef.current?.offsetHeight ?? 0;
    const gap = 16;

    container.scrollTo({
      top: target.offsetTop - topBarHeight - gap,
      behavior: "smooth",
    });
  }, []);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const onScroll = () => {
      const { scrollTop, clientHeight, scrollHeight } = container;
      setScrolled(scrollTop > 240);
      if (isPickedRef.current) return;

      // The current section is the last one that got past the middle of the
      // panel. The cap keeps that line near the top on tall screens, where
      // several sections fit at once.
      const line = scrollTop + Math.min(clientHeight / 2, 400);
      const isAtEnd =
        scrollTop > 0 && scrollTop + clientHeight >= scrollHeight - 1;
      const current = [...navItems].reverse().find(({ id }) => {
        const section = document.getElementById(id);
        return section && (isAtEnd || section.offsetTop <= line);
      });
      if (current) setActiveId(current.id);
    };
    const onUserInput = () => {
      isPickedRef.current = false;
    };

    const listeners = new AbortController();
    const options = { passive: true, signal: listeners.signal };
    onScroll();
    container.addEventListener("scroll", onScroll, options);
    ["wheel", "touchmove", "pointerdown", "keydown"].forEach((type) =>
      window.addEventListener(type, onUserInput, options),
    );

    return () => listeners.abort();
  }, []);

  return (
    <div className="portfolio">
      <div className="portfolio__body">
        <Sidebar activeId={activeId} onNavigate={handleNavigate} />

        <div className="portfolio__stage">
          <TopBar ref={topBarRef} activeId={activeId} scrolled={scrolled} />

          <main className="portfolio__scroll custom-scroll" ref={scrollRef}>
            <Hero />

            <div className="portfolio__sections">
              <About />
              <Experience />
              <Projects />
              <Skills />
              <Education />
            </div>

            <footer className="portfolio__footer">
              © {new Date().getFullYear()} Lucas Butto · {copy.footer.text}
            </footer>
          </main>
        </div>
      </div>

      <PlayerBar onNavigate={handleNavigate} />
      <BottomNav activeId={activeId} onNavigate={handleNavigate} />
      <ProjectModal />
    </div>
  );
};

export default Portfolio;
