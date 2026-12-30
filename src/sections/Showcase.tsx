import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Github, ExternalLink } from 'lucide-react';

interface Project {
  id: number;
  name: string;
  description: string;
  stack: string[];
  image: string | null;
  github: string | null;
  live: string | null;
}

const projects: Project[] = [
  {
    id: 4,
    name: "Style-Edit",
    description: "Designed and developed a modern, responsive e-commerce website for a clothing business, featuring product browsing across Men, Women, and Kids categories, dynamic product listings, admin-side product and image management, multi-product cart functionality, and a streamlined WhatsApp-based ordering experience.",
    stack: ["Next.js", "React.js", "TypeScript", "Tailwind CSS", "Supabase"],
    image: "/images/StyleEdit.jpg",
    github: null,
    live: "https://style-edit-store.vercel.app/",
  },
  {
    id: 1,
    name: "CodeGenie",
    description: "An AI-powered browser-based development environment that allows users to create, edit, and run projects directly in the browser without local setup. Features include an interactive code editor, project templates, secure authentication, file management, and an integrated AI assistant for code generation, debugging, and smart development support.",
    stack: ["Next.js", "TypeScript", "MongoDB", "Prisma", "NextAuth", "AI Integration"],
    image: "/images/CodeGenie.jpg",
    github: null,
    live: "https://code-genie-chi.vercel.app/",
  },
  {
    id: 5,
    name: "Talent Market Scout",
    description: "An AI-powered talent market research agent built using LangGraph that analyzes hiring requirements, gathers relevant job market data, and generates structured talent market insights. Features an intelligent multi-step workflow with clarification handling, parallel analysis, relevance filtering, and automated market brief generation.",
    stack: ["LangGraph", "LangChain", "Python", "Gemini", "Adzuna API", "Pydantic", "Streamlit"],
    image: "/images/TalentMarketScout.png",
    github: null,
    live: "https://talent-market-scout-agent-m7ela6xnnghiyqcpv5kckw.streamlit.app/",
  },
  {
    id: 3,
    name: "FeedTheNeed",
    description: "A charity-focused platform developed during a 5-day intensive hackathon to connect donors with individuals and communities in need. The platform streamlines donation management, request fulfillment, administrative approvals, and role-based workflows while ensuring transparency and accountability throughout the process.",
    stack: ["MongoDB", "Express.js", "React", "Node.js", "JWT"],
    image: "/images/FeedTheNeed.png",
    github: "https://github.com/kaleeem/FeedTheNeed",
    live: null,
  },
  {
    id: 2,
    name: "OutreachFlow AI",
    description: "An automated outreach platform that transforms a single company domain into a complete prospecting pipeline. The system discovers similar companies, identifies decision-makers, enriches verified contact information, generates personalized outreach messages, and automates email delivery. Built with reliability features including retry handling, rate-limit recovery, fallback mechanisms, validation checkpoints, and monitoring dashboards.",
    stack: ["Python", "CLI", "Automation", "API Integrations", "Email Automation", "Lead Generation", "AI"],
    image: "/images/OutreachAi.png",
    github: "https://github.com/kaleeem/SubSpace-OutReach",
    live: null,
  },
];

const Showcase: React.FC = () => {
  const [activeProject, setActiveProject] = React.useState(0);
  const project = projects[activeProject];

  return (
    <section
      id="works"
      className="max-w-6xl mx-auto px-0 lg:px-6 py-12 sm:py-16 lg:py-0 min-w-0"
      style={{ overflow: 'clip' }}
    >
      {/*DESKTOP*/}
      <div className="hidden lg:flex" style={{ alignItems: 'flex-start' }}>

        {/* LEFT — Sticky Info Panel */}
        <div
          className="w-[45%] flex flex-col"
          style={{ position: 'sticky', top: 0, height: '100vh' }}
        >
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={{
              hidden: { opacity: 0, y: 30 },
              visible: {
                opacity: 1,
                y: 0,
                transition: {
                  duration: 0.8,
                  ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
                },
              },
            }}
            className="flex-shrink-0 pt-16 pb-4 border-b border-white/10"
          >
            <div className="flex items-center justify-between pr-8">
              <h2 className="text-xl md:text-2xl font-bold tracking-[0.3em] text-[#aaa] uppercase font-poppins">
                PET PROJECTS
              </h2>
              <span className="text-xs text-white/30 tracking-widest uppercase font-mono">
                / PORTFOLIO
              </span>
            </div>
          </motion.div>

          <div className="flex-1 flex flex-col justify-start pt-16 pr-12">
            <div className="flex flex-col">

              {/* Ticker Counter */}
              <div className="flex items-center text-sm tracking-[0.3em] text-white/40 font-mono mb-3">
                <span>[</span>
                <div className="overflow-hidden flex items-center justify-center px-3" style={{ height: '1.4em' }}>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeProject}
                      initial={{ y: 24 }}
                      animate={{
                        y: 0,
                        transition: {
                          duration: 0.3,
                          ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
                        },
                      }}
                      exit={{ y: -24, transition: { duration: 0.15, ease: 'easeIn' } }}
                      className="whitespace-nowrap"
                    >
                      0{activeProject + 1}
                    </motion.div>
                  </AnimatePresence>
                </div>
                <span>/</span>
                <span className="px-3">{String(projects.length).padStart(2, '0')}</span>
                <span>]</span>
              </div>

              {/* Title */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`title-${activeProject}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.4, ease: 'easeOut' } }}
                  exit={{ opacity: 0, transition: { duration: 0.2, ease: 'easeIn' } }}
                >
                  <h3 className="mb-4 text-2xl xl:text-3xl font-bold text-white tracking-tight uppercase leading-tight max-w-[90%] break-words">
                    {project.name}
                  </h3>
                </motion.div>
              </AnimatePresence>

              {/* Description */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`desc-${activeProject}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.6, ease: 'easeOut' } }}
                  exit={{ opacity: 0, transition: { duration: 0.25, ease: 'easeIn' } }}
                >
                  <p className="mb-6 text-sm text-white/60 leading-relaxed max-w-[380px]">
                    {project.description}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Stack Tags */}
              <div className="pt-2">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`tags-${activeProject}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      transition: {
                        duration: 0.4,
                        ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
                      },
                    }}
                    exit={{ opacity: 0, y: -6, transition: { duration: 0.2 } }}
                    className="flex flex-wrap gap-2"
                  >
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="text-[10px] tracking-widest text-white/50 border border-white/20 px-3 py-1 uppercase rounded-full font-medium hover:-translate-y-0.5 hover:shadow-md hover:shadow-white/5 transition-all duration-300 cursor-default"
                      >
                        {tech}
                      </span>
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>

            </div>
          </div>
        </div>

        {/* RIGHT — Image Column */}
        <div className="w-[55%]">
          {projects.map((item, index) => (
            <motion.div
              key={item.id}
              className="flex items-center justify-end px-8"
              style={{ minHeight: '100vh' }}
              onViewportEnter={() => setActiveProject(index)}
              viewport={{ amount: 0.5 }}
            >
              <div className="relative w-full max-w-[500px]">
                <div className="absolute -inset-3 border border-moonstone/20 rounded-2xl" />
                <div className="relative z-10 w-full rounded-xl overflow-hidden shadow-2xl bg-zinc-900/20 backdrop-blur-3xl border border-white/5 flex items-center justify-center">

                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-full h-auto block" />
                  ) : (
                    <div className="w-full h-64 bg-neutral-900/50 flex items-center justify-center">
                      <span className="text-white/5 text-[10px] tracking-widest uppercase">No Preview Available</span>
                    </div>
                  )}

                  {/* Desktop Hover Overlay */}
                  {(item.github !== null || item.live !== null) && (
                    <div className="absolute inset-0 z-30 flex items-center justify-center gap-3 bg-black/40 opacity-0 hover:opacity-100 transition-opacity duration-300 backdrop-blur-[2px]">
                      {item.github !== null && (
                        <a
                          href={item.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md transform translate-y-2 hover:translate-y-0 transition-transform duration-300"
                        >
                          <Github size={18} className="text-white" />
                          <span className="text-[10px] font-bold text-white tracking-[0.2em] uppercase">GitHub</span>
                        </a>
                      )}
                      {item.live !== null && (
                        <a
                          href={item.live}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md transform translate-y-2 hover:translate-y-0 transition-transform duration-300"
                        >
                          <ExternalLink size={18} className="text-white" />
                          <span className="text-[10px] font-bold text-white tracking-[0.2em] uppercase">Live</span>
                        </a>
                      )}
                    </div>
                  )}

                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* MOBILE */}
      <div className="flex lg:hidden flex-col items-center w-full min-w-0 text-center">

        {/* Heading */}
        <div className="w-full pb-4 border-b border-white/10">
          <div className="flex items-center justify-between gap-3 min-w-0">
            <h2 className="text-lg sm:text-xl font-bold tracking-[0.2em] sm:tracking-[0.3em] text-[#aaa] uppercase font-poppins truncate">
              PET PROJECTS
            </h2>
            <span className="text-[10px] sm:text-xs text-white/30 tracking-widest uppercase font-mono flex-shrink-0">
              / PORTFOLIO
            </span>
          </div>
        </div>

        {/* Cards */}
        <div className="flex flex-col items-center gap-12 sm:gap-16 pt-10 sm:pt-12 w-full">
          {projects.map((item, index) => (
            <article key={item.id} className="flex flex-col items-center gap-5 sm:gap-6 min-w-0 w-full max-w-lg mx-auto">

              <div className="flex flex-col items-center gap-3 sm:gap-4">
                <div className="text-xs tracking-[0.2em] sm:tracking-[0.3em] text-white/40 font-mono">
                  [ 0{index + 1} / {String(projects.length).padStart(2, '0')} ]
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight uppercase leading-snug break-words">
                  {item.name}
                </h3>
              </div>

              {item.image !== null && (
                <div className="relative w-full min-w-0 max-w-full mx-auto">
                  <div className="absolute -inset-1.5 sm:-inset-2 border border-moonstone/10 rounded-xl pointer-events-none" />
                  <div className="relative z-10 w-full rounded-lg overflow-hidden shadow-xl bg-zinc-900/20 backdrop-blur-3xl border border-white/5">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-auto max-w-full block object-contain"
                    />
                  </div>
                </div>
              )}

              <p className="text-sm sm:text-base text-white/60 leading-relaxed break-words">
                {item.description}
              </p>

              <div className="flex flex-wrap justify-center gap-2">
                {item.stack.map((tech) => (
                  <span
                    key={tech}
                    className="text-[10px] tracking-widest text-white/50 border border-white/20 px-3 py-1.5 uppercase rounded-full font-medium"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {(item.github !== null || item.live !== null) && (
                <div className="flex flex-wrap justify-center gap-3 pt-1">
                  {item.github !== null && (
                    <a
                      href={item.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 min-h-11 px-5 rounded-full bg-white/10 border border-white/20 text-white/80 hover:text-white hover:bg-white/15 transition-colors duration-300"
                    >
                      <Github size={18} aria-hidden="true" />
                      <span className="text-[10px] font-bold tracking-[0.2em] uppercase">GitHub</span>
                    </a>
                  )}
                  {item.live !== null && (
                    <a
                      href={item.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 min-h-11 px-5 rounded-full bg-white/10 border border-white/20 text-white/80 hover:text-white hover:bg-white/15 transition-colors duration-300"
                    >
                      <ExternalLink size={18} aria-hidden="true" />
                      <span className="text-[10px] font-bold tracking-[0.2em] uppercase">Live</span>
                    </a>
                  )}
                </div>
              )}

            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Showcase;