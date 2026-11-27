import React, { useState, useEffect, useCallback, useRef } from "react";
import Navbar from "./components/Navbar";
import ProjectCard from "./components/ProjectCard";
import MorimoriProjectPage from "./components/MorimoriProjectPage";
import CounterProjectPage from "./components/CounterProjectPage";
import DisbatchProjectPage from "./components/DisbatchProjectPage";
import SpecifyProjectPage from "./components/SpecifyProjectPage";
import IllubotProjectPage from "./components/IllubotProjectPage";
import AiVideoProjectPage from "./components/AiVideoProjectPage";
import PathfindingProjectPage from "./components/PathfindingProjectPage";
import Preloader from "./components/Preloader";
import ScrollToTop from "./components/ScrollToTop";
import RevealOnScroll from "./components/RevealOnScroll";
import ImageViewer from "./components/ImageViewer";
import ResumeMenu from "./components/ResumeMenu";
import {
  PERSONAL_INFO,
  PROJECTS,
  SKILLS,
  EXPERIENCES,
} from "./constants";
import {
  Github,
  Linkedin,
  ChevronDown,
  ExternalLink,
  Expand,
} from "lucide-react";

type PortfolioView =
  | "portfolio"
  | "morimori"
  | "counter"
  | "disbatch"
  | "specify"
  | "illubot"
  | "ai-video"
  | "pathfinding";

const BASE_PATH = window.location.pathname.startsWith("/ilmn25")
  ? "/ilmn25"
  : "";

const PROJECT_VIEWS: Record<string, PortfolioView> = {
  morimori: "morimori",
  counter: "counter",
  disbatch: "disbatch",
  specify: "specify",
  illubot: "illubot",
  "ai-video": "ai-video",
  pathfinding: "pathfinding",
};

const App: React.FC = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [view, setView] = useState<PortfolioView>("portfolio");
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showAllExperiences, setShowAllExperiences] = useState(false);
  const [selectedExperienceImage, setSelectedExperienceImage] = useState<
    string | null
  >(null);
  const scrollTimeoutRef = useRef<number | null>(null);

  const socialIconClass =
    "relative p-3 bg-white hover:bg-slate-50 rounded-full transition-all duration-200 border border-slate-200 text-slate-900 hover:shadow-md active:scale-95 group";

  const getCleanPath = useCallback(() => {
    const path = window.location.pathname;
    const cleanPath = BASE_PATH ? path.replace(BASE_PATH, "") : path;
    return cleanPath.replace(/^\//, "").split("?")[0];
  }, []);

  const handleRouting = useCallback(
    (isManual: boolean = false) => {
      const path = getCleanPath();
      const parts = path.split("/");
      const mainRoute = parts[0];
      const subRoute = parts[1];

      if (PROJECT_VIEWS[mainRoute]) {
        setView(PROJECT_VIEWS[mainRoute]);
        window.scrollTo({ top: 0, behavior: "instant" });
      } else {
        // If we were in a project view, switch back to portfolio
        const wasInProject = view !== "portfolio";
        setView("portfolio");

        const sections = ["hero", "about", "skills", "experience", "projects"];
        const targetId = sections.includes(mainRoute)
          ? mainRoute
          : mainRoute === "" || !mainRoute
            ? "hero"
            : null;

        if (targetId) {
          const scrollAction = () => {
            const element = document.getElementById(targetId);
            if (element) {
              const offset = 80;
              const elementPosition =
                element.getBoundingClientRect().top + window.pageYOffset;
              const offsetPosition = elementPosition - offset;
              window.scrollTo({
                top: targetId === "hero" ? 0 : offsetPosition,
                behavior: "smooth",
              });
            }
          };

          if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);

          // If we are already on the portfolio page and just navigating between sections,
          // do it instantly. Only delay if we are just switching back from a project view
          // to give the DOM a chance to render the home sections.
          if (wasInProject) {
            scrollTimeoutRef.current = window.setTimeout(scrollAction, 150);
          } else {
            scrollAction();
          }
        }
      }
    },
    [getCleanPath, view],
  );

  const navigate = useCallback(
    (path: string, targetView: PortfolioView = "portfolio") => {
      const targetPath = path.startsWith("/") ? path : `/${path}`;
      const fullPath = BASE_PATH + targetPath;

      if (window.location.pathname === fullPath) {
        handleRouting(true);
      } else {
        window.history.pushState({}, "", fullPath);
        handleRouting(true);
      }
      // Optimization: avoid state update if view is identical
      setView((prev) => (prev !== targetView ? targetView : prev));
    },
    [handleRouting],
  );

  useEffect(() => {
    if (isLoaded) {
      handleRouting();
    }
  }, [isLoaded, handleRouting]);

  useEffect(() => {
    (window as any).__isTransitioning = isTransitioning;
    window.dispatchEvent(
      new CustomEvent("websitetransition", { detail: isTransitioning })
    );
  }, [isTransitioning]);

  useEffect(() => {
    const onPopState = () => handleRouting();
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    };
  }, [handleRouting]);

  const executeCoolTransition = useCallback(
    (callback: () => void, isSectionTarget: boolean = false) => {
      if (isTransitioning) return;

      const currentY = window.scrollY;
      const totalHeight = document.documentElement.scrollHeight;
      const viewportHeight = window.innerHeight;
      const maxScroll = totalHeight - viewportHeight;

      if (maxScroll <= 0) {
        setIsTransitioning(true);
        setTimeout(() => {
          callback();
          setIsTransitioning(false);
        }, 250);
        return;
      }

      const distanceToTop = currentY;
      const distanceToBottom = maxScroll - currentY;
      const target = distanceToTop > distanceToBottom ? 0 : totalHeight;

      setIsTransitioning(true);
      window.scrollTo({ top: target, behavior: "smooth" });

      setTimeout(() => {
        callback();

        requestAnimationFrame(() => {
          if (!isSectionTarget) {
            window.scrollTo(0, 0);
          }

          setTimeout(() => {
            if (!isSectionTarget) {
              window.scrollTo({ top: 0, behavior: "instant" });
            }
            setIsTransitioning(false);
          }, 50);
        });
      }, 420);
    },
    [isTransitioning],
  );

  const scrollToSection = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: string,
  ) => {
    e.preventDefault();
    const cleanId = id === "hero" ? "" : id;

    if (view === "portfolio") {
      navigate(`/${cleanId}`, "portfolio");
    } else {
      executeCoolTransition(() => {
        navigate(`/${cleanId}`, "portfolio");
      }, true);
    }

    if (e.currentTarget) e.currentTarget.blur();
  };

  const handleProjectClick = (projectId: string) => {
    if (projectId === "ilmnnn-website") {
      window.open("https://ilmn25.github.io/store/", "_blank");
      return;
    }

    if (projectId === "illustrations") {
      window.open("https://ilmnn.net/illustrations/colored", "_blank");
      return;
    }

    const targetView = PROJECT_VIEWS[projectId] || "portfolio";
    const targetPath = `/${projectId}`;

    executeCoolTransition(() => {
      navigate(targetPath, targetView);
    });
  };

  const renderView = () => {
    const backAction = () => {
      executeCoolTransition(() => {
        navigate("/", "portfolio");
      });
    };

    switch (view) {
      case "morimori":
        return (
          <MorimoriProjectPage
            onBack={backAction}
            onOpenPathfinding={() =>
              executeCoolTransition(() =>
                navigate("/pathfinding", "pathfinding"),
              )
            }
          />
        );
      case "pathfinding":
        return (
          <PathfindingProjectPage
            onBack={() =>
              executeCoolTransition(() => navigate("/morimori", "morimori"))
            }
          />
        );
      case "counter":
        return <CounterProjectPage onBack={backAction} />;
      case "disbatch":
        return <DisbatchProjectPage onBack={backAction} />;
      case "specify":
        return <SpecifyProjectPage onBack={backAction} />;
      case "illubot":
        return <IllubotProjectPage onBack={backAction} />;
      case "ai-video":
        return <AiVideoProjectPage onBack={backAction} />;
      default:
        return null;
    }
  };

  const featuredExperiences = EXPERIENCES.filter((exp) => exp.featured);
  const hasHiddenExperiences = featuredExperiences.length < EXPERIENCES.length;
  const visibleExperiences =
    showAllExperiences || !hasHiddenExperiences
      ? EXPERIENCES
      : featuredExperiences;

  if (!isLoaded) {
    return <Preloader onComplete={() => setIsLoaded(true)} />;
  }

  return (
    <>
      <Navbar
        scrollToSection={scrollToSection}
        onProjectClick={handleProjectClick}
        basePath={BASE_PATH}
      />

      <div
        className={`min-h-screen text-slate-900 transition-all duration-500 cubic-bezier(0.2, 1, 0.3, 1) ${isTransitioning ? "opacity-30 blur-md scale-[0.98] pointer-events-none" : "opacity-100"}`}
      >
        {view !== "portfolio" ? (
          <>
            {renderView()}
            <ScrollToTop
              className={view === "illustrations" ? "hidden md:block" : ""}
            />
            <footer className="py-12 border-t border-slate-200 bg-white">
              <div className="max-w-6xl mx-auto px-8 md:px-12 lg:px-16 text-center">
                <p className="text-slate-400 text-sm font-mono mt-8 leading-relaxed">
                  &copy; {new Date().getFullYear()} {PERSONAL_INFO.name}.
                </p>
              </div>
            </footer>
          </>
        ) : (
          <>
            <header
              id="hero"
              className="min-h-screen pt-24 pb-12 px-8 md:px-12 lg:px-16 flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100/30"
            >
              <div className="max-w-6xl mx-auto grid grid-cols-1 gap-12 items-center">
                <div className="flex flex-col items-center md:items-start text-center md:text-left">
                  <RevealOnScroll direction="scale" delay={100}>
                    <div className="w-40 h-40 rounded-full mb-8 shadow-2xl shadow-slate-200 bg-slate-100 flex items-center justify-center overflow-hidden">
                      <img
                        src={(PERSONAL_INFO as any).avatar}
                        alt={PERSONAL_INFO.name}
                        fetchPriority="high"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </RevealOnScroll>

                  <RevealOnScroll direction="up" delay={200}>
                    <h1 className="text-4xl md:text-5xl font-extrabold mb-2 text-slate-900">
                      {PERSONAL_INFO.name}{" "}
                      <span className="text-slate-500 text-lg md:text-xl font-mono font-normal ml-2">
                        @ilmn25
                      </span>
                    </h1>
                  </RevealOnScroll>

                  <RevealOnScroll direction="up" delay={300}>
                    <div className="max-w-xl text-slate-600 text-base space-y-1 leading-relaxed font-mono mb-4">
                      <p>{PERSONAL_INFO.birthday}</p>
                      <div className="hidden md:block">
                        <p>{(PERSONAL_INFO as any).degree}</p>
                        <p>{(PERSONAL_INFO as any).uni} {(PERSONAL_INFO as any).uniPeriod}</p>
                      </div>
                      <div className="md:hidden">
                        <p>{(PERSONAL_INFO as any).degreeMobile}</p>
                        <p>{(PERSONAL_INFO as any).uni}</p>
                        <p>{(PERSONAL_INFO as any).uniPeriod}</p>
                      </div>
                    </div>
                  </RevealOnScroll>

                  <RevealOnScroll direction="up" delay={400}>
                    <div className="text-slate-400 font-mono mb-4 text-xs md:text-sm tracking-widest overflow-hidden whitespace-nowrap">
                      {PERSONAL_INFO.decoration}
                    </div>
                  </RevealOnScroll>

                  <RevealOnScroll direction="up" delay={500}>
                    <div className="max-w-xl text-slate-600 text-base mb-8 space-y-1 leading-relaxed font-mono">
                      <div className="hidden md:block">
                        <p>
                          {(PERSONAL_INFO as any).description1} {(PERSONAL_INFO as any).description2} {(PERSONAL_INFO as any).description3}
                        </p>
                      </div>
                      <div className="md:hidden">
                        <p>{(PERSONAL_INFO as any).description1}</p>
                        <p>{(PERSONAL_INFO as any).description2}</p>
                        <p>{(PERSONAL_INFO as any).description3}</p>
                      </div>
                    </div>
                  </RevealOnScroll>

                  <RevealOnScroll direction="up" delay={600}>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-10">
                      <ResumeMenu
                        triggerClassName={socialIconClass}
                      />
                      <a
                        href={PERSONAL_INFO.social.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="GitHub Profile"
                        className={socialIconClass}
                      >
                        <Github className="w-6 h-6" />
                      </a>
                      <a
                        href={PERSONAL_INFO.social.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="LinkedIn Profile"
                        className={socialIconClass}
                      >
                        <Linkedin className="w-6 h-6" />
                      </a>
                    </div>
                  </RevealOnScroll>

                </div>
              </div>
            </header>

            <section
              id="about"
              className="py-16 bg-slate-50 border-b border-slate-100 scroll-mt-20 overflow-hidden"
            >
              <div className="max-w-4xl mx-auto px-8 md:px-12 lg:px-16">
                <RevealOnScroll direction="up" delay={200}> 
                  <div className="text-slate-600 text-sm md:text-base leading-relaxed font-mono space-y-4 text-center md:text-left">
                    <p>
                      I'm Keyman Kwan, a final-year Computer Science student at PolyU. My previous experiences include working across software engineering, cloud deployment, devops, automation and AI. 
                    </p>
                    <p>
                      Since I was 13, I've self-studied programming during my free time to build things like{" "}
                      <a
                        href="https://www.youtube.com/playlist?list=PLXXvPQF4gVCJqsgMnnApdT6NRaJmpM-3a"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline decoration-slate-300 hover:decoration-slate-500 transition-colors"
                      >
                        small apps and games
                      </a>
                      , which shaped how I approach building things from scratch today. 
                    </p>
                    <p>
                      In the future, I hope to work somewhere where I can not only actualize my skills by delivering production systems toward meaningful goals, but also continue improving as an engineer.
                    </p>
                  </div>
                </RevealOnScroll>
              </div>
            </section>

            <section
              id="skills"
              className="py-12 bg-white border-b border-slate-100 scroll-mt-20 overflow-hidden"
            >
              <div className="max-w-6xl mx-auto px-8 md:px-12 lg:px-16">
                <RevealOnScroll
                  direction="up"
                  className="text-center mb-8 max-w-3xl mx-auto"
                >
                  <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900">
                    Skills
                  </h2>
                </RevealOnScroll>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  {SKILLS.map((group, i) => (
                    <RevealOnScroll
                      key={i}
                      direction={i % 2 === 0 ? "left" : "right"}
                      delay={i * 100}
                    >
                      <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 hover:border-slate-200 transition-all duration-300 hover:shadow-lg hover:shadow-slate-500/5 h-full">
                        <h3 className="text-slate-900 font-bold text-sm mb-4 uppercase tracking-wider border-b border-slate-200/40 pb-1.5">
                          {group.category}
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                          {group.skills.map((skill, j) => (
                            <span
                              key={j}
                              className="px-2.5 py-1 bg-white rounded text-xs text-slate-600 border border-slate-200/50 font-medium"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </RevealOnScroll>
                  ))}
                </div>
              </div>
            </section>

            <section
              id="experience"
              className="py-12 bg-slate-50 border-b border-slate-100 scroll-mt-20 overflow-hidden"
            >
              <div className="max-w-4xl mx-auto px-8 md:px-12 lg:px-16">
                <RevealOnScroll
                  direction="up"
                  className="text-center mb-12 max-w-3xl mx-auto"
                >
                  <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900">
                    Work Experience
                  </h2>
                  {hasHiddenExperiences && (
                    <button
                      type="button"
                      onClick={() => setShowAllExperiences((prev) => !prev)}
                      aria-expanded={showAllExperiences}
                      className="mt-5 inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300 hover:shadow-md active:scale-95 transition-all text-sm font-bold uppercase tracking-wider"
                    >
                      {showAllExperiences
                        ? "Show featured only"
                        : "Show all"}
                      <ChevronDown
                        className={`w-5 h-5 transition-transform duration-300 ${
                          showAllExperiences ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  )}
                </RevealOnScroll>
                <div className="relative border-l-2 border-slate-100 ml-4 space-y-6">
                  {visibleExperiences.map((exp, i) => (
                    <RevealOnScroll
                      key={`${exp.company}-${exp.role}`}
                      direction="right"
                      delay={Math.min(i, 3) * 75}
                      fast
                      className="relative pl-10"
                    >
                      <div className={`absolute left-[-9px] top-1 w-4 h-4 rounded-full border-4 border-white ${
                        exp.active || exp.period.includes("Present")
                          ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)] animate-pulse"
                          : "bg-slate-900"
                      }`}></div>
                      <div className="relative bg-white p-6 rounded-xl border border-slate-200 hover:border-slate-300 transition-all duration-300 hover:shadow-lg hover:shadow-slate-500/5 flex flex-col h-full">
                        <div className="flex justify-between items-start gap-4 mb-1.5">
                          <span className="text-slate-400 font-mono text-xs">
                            {exp.period.includes("Present") ? (
                              <>
                                {exp.period.split("Present")[0]}
                                <span className="text-green-500 font-bold">
                                  Present
                                </span>
                              </>
                            ) : (
                              exp.period
                            )}
                          </span>
                          {exp.type && (
                            <span className="shrink-0 bg-slate-50 text-slate-500 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-slate-100">
                              {exp.type}
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mb-0.5">
                          {exp.role}
                        </h3>
                        <p className="text-slate-600 font-semibold text-sm mb-3 leading-normal">
                          {exp.company}
                        </p>
                        {exp.tags && exp.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mb-4">
                            {exp.tags.map((tag) => (
                              <span
                                key={tag}
                                className="text-[9px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-full bg-slate-50 border border-slate-100 text-slate-500"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                        <ul className="space-y-1.5 mb-6">
                          {exp.description.map((item, j) => (
                            <li
                              key={j}
                              className="text-slate-600 text-xs flex gap-2 leading-relaxed"
                            >
                              <span className="text-slate-300 font-bold">
                                •
                              </span>
                              {item}
                            </li>
                          ))}
                        </ul>
                        {exp.images && exp.images.length > 0 && (
                          <div
                            className={`grid gap-3 mb-4 ${
                              exp.images.length > 1
                                ? "grid-cols-1 sm:grid-cols-2"
                                : "grid-cols-1"
                            }`}
                          >
                            {exp.images.map((image) => (
                              <button
                                key={image.src}
                                type="button"
                                onClick={() =>
                                  setSelectedExperienceImage(image.src)
                                }
                                aria-label={`View photo: ${image.alt}`}
                                className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-slate-200 bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/20"
                              >
                                <img
                                  src={image.src}
                                  alt={image.alt}
                                  loading="lazy"
                                  decoding="async"
                                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                                />
                                <span className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/10 transition-colors duration-300" />
                                <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-white/90 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-600 opacity-0 shadow-sm backdrop-blur transition-opacity duration-300 group-hover:opacity-100">
                                  <Expand className="w-3 h-3" />
                                  View
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                        {exp.links && exp.links.length > 0 && (
                          <div className="flex flex-wrap gap-3 mt-auto pt-4 border-t border-slate-50">
                            {exp.links.map((link, j) => {
                              const isInternal = link.url.startsWith("/");
                              return (
                                <a
                                  key={j}
                                  href={
                                    isInternal
                                      ? `${BASE_PATH}${link.url}`
                                      : link.url
                                  }
                                  target={isInternal ? undefined : "_blank"}
                                  rel={
                                    isInternal
                                      ? undefined
                                      : "noopener noreferrer"
                                  }
                                  onClick={(e) => {
                                    if (!isInternal) return;
                                    e.preventDefault();
                                    handleProjectClick(
                                      link.url.slice(1).split("/")[0],
                                    );
                                  }}
                                  className="flex items-center gap-1.5 text-xs font-bold text-slate-900 hover:text-slate-600 transition-all"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  {link.label}
                                </a>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </RevealOnScroll>
                  ))}
                </div>
              </div>
            </section>

            <section
              id="projects"
              className="py-12 px-8 md:px-12 lg:px-16 scroll-mt-20 bg-white overflow-hidden"
            >
              <div className="max-w-6xl mx-auto">
                <RevealOnScroll
                  direction="up"
                  className="text-center mb-8 max-w-3xl mx-auto"
                >
                  <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900">
                    Featured Projects
                  </h2>
                </RevealOnScroll>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {PROJECTS.map((project, index) => (
                    <RevealOnScroll
                      key={project.id}
                      direction={index % 2 === 0 ? "left" : "right"}
                      delay={100}
                    >
                      <ProjectCard
                        project={project}
                        onClick={() => handleProjectClick(project.id)}
                      />
                    </RevealOnScroll>
                  ))}
                </div>
              </div>
            </section>

            <ScrollToTop />
            <ImageViewer
              src={selectedExperienceImage}
              onClose={() => setSelectedExperienceImage(null)}
            />
            <footer className="py-10 border-t border-slate-100 bg-white">
              <div className="max-w-6xl mx-auto px-8 md:px-12 lg:px-16 text-center">
                <p className="text-slate-400 text-xs font-mono tracking-widest">
                  &copy; {new Date().getFullYear()}{" "}
                  {PERSONAL_INFO.name.toUpperCase()}
                </p>
              </div>
            </footer>
          </>
        )}
      </div>
    </>
  );
};

export default App;
