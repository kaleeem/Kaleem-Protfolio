
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';

const Experience: React.FC = () => {
  const [activeTab, setActiveTab] = useState('role1');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const experienceData = [
    {
      id: 'role1',
      company: 'Fluxon',
      role: 'Software Engineer Intern',
      period: 'Oct 2025 – Dec 2025',
      points: [
        'Built a Slack-integrated internal content platform that enabled teams to generate blog drafts directly from conversations.',
        'Developed AI-assisted content refinement workflows with preview and review capabilities to improve content quality.',
        'Integrated a rich-text editing experience with image management and cloud storage support.',
        'Implemented collaboration features including inline comments and emoji reactions to enhance team feedback and engagement.',
      ],
    },
    {
      id: 'role2',
      company: 'Full Stack Development',
      role: 'Full Stack Developer',
      period: '2023 – Present',
      points: [
        'Built and deployed multiple full-stack applications using React, Next.js, Node.js, Express, and MongoDB.',
        'Developed authentication systems, REST APIs, and database-driven applications with a focus on scalability and security.',
        'Worked on AI-powered solutions, productivity tools, and real-world web platforms from concept to deployment.',
        'Continuously explored modern technologies and best practices to deliver efficient and user-friendly products.',
      ],
    },
    {
      id: 'role3',
      company: 'Advanced Web Development Bootcamp',
      role: 'Hackathon Winner',
      period: 'Sep 2025',
      points: [
        'Participated in an intensive 5-day web development bootcamp and hackathon focused on solving real-world problems.',
        'Collaborated with a team to design and develop FeedTheNeed, a platform connecting donors with people in need.',
        'Secured 1st Place for Best Product and Best Idea among competing teams through strong technical execution and innovation.',
        'The performance during the hackathon resulted in an internship opportunity and valuable industry exposure.',
      ],
    },
  ];

  const activeExperience =
    experienceData.find((exp) => exp.id === activeTab) ?? experienceData[0];

  const revealVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  };

  const renderExperienceContent = (
    exp: (typeof experienceData)[number]
  ) => (
    <motion.div
      key={exp.id}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.4 }}
      className="space-y-4 sm:space-y-6"
    >
      <h3 className="text-xl sm:text-2xl font-bold text-white leading-snug break-words">
        {exp.role}
      </h3>

      <p className="font-mono text-moonstone text-sm">
        {exp.period}
      </p>

      <ul className="space-y-3 sm:space-y-4">
        {exp.points.map((point, i) => (
          <li
            key={i}
            className="flex items-start gap-3 sm:gap-4 text-white text-base sm:text-lg leading-relaxed"
          >
            <span className="text-moonstone mt-1.5 flex-shrink-0">
              •
            </span>
            <span className="break-words">{point}</span>
          </li>
        ))}
      </ul>
    </motion.div>
  );

  return (
    <section
      id="journey"
      className="py-12 sm:py-16 lg:py-24 max-w-6xl mx-auto px-0 lg:px-6 min-w-0"
    >
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-100px' }}
        variants={revealVariants}
        className="mb-10 sm:mb-12 lg:mb-20 border-b border-white/10 pb-4"
      >
        <h2 className="text-lg sm:text-xl lg:text-2xl font-bold tracking-[0.2em] sm:tracking-[0.3em] text-[#aaa] uppercase">
          MY JOURNEY
        </h2>
      </motion.div>

      {/* Mobile */}
      <div className="lg:hidden flex flex-col gap-6">
        <button
          type="button"
          onClick={() => setIsDrawerOpen(true)}
          className="w-full flex items-center gap-3 min-h-11 px-4 py-3 rounded-xl border border-moonstone-border/20 bg-moonstone-dim text-left transition-colors duration-300"
          aria-expanded={isDrawerOpen}
          aria-haspopup="listbox"
        >
          <span className="flex-1 text-sm font-bold text-white break-words leading-snug">
            {activeExperience.company}
          </span>

          <ChevronDown
            size={18}
            className="flex-shrink-0 text-moonstone"
            aria-hidden="true"
          />
        </button>

        <AnimatePresence>
          {isDrawerOpen && (
            <>
              <motion.button
                type="button"
                aria-label="Close company list"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-40 bg-black/50 lg:hidden"
                onClick={() => setIsDrawerOpen(false)}
              />

              <motion.div
                role="listbox"
                aria-label="Select company"
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{
                  type: 'spring',
                  damping: 28,
                  stiffness: 320,
                }}
                className="fixed bottom-0 left-0 right-0 z-50 lg:hidden rounded-t-2xl border-t border-white/10 bg-arctic-void px-4 pt-3 pb-8 max-h-[75vh] overflow-y-auto"
              >
                <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-5" />

                <p className="text-[10px] uppercase tracking-[0.3em] text-white/40 font-mono mb-4 px-1">
                  Select experience
                </p>

                <div className="flex flex-col gap-2">
                  {experienceData.map((exp) => (
                    <button
                      key={exp.id}
                      type="button"
                      role="option"
                      aria-selected={activeTab === exp.id}
                      onClick={() => {
                        setActiveTab(exp.id);
                        setIsDrawerOpen(false);
                      }}
                      className={`w-full text-left min-h-11 px-4 py-3 rounded-xl border transition-all duration-300 break-words ${activeTab === exp.id
                        ? 'bg-moonstone text-zinc-950 font-bold border-moonstone'
                        : 'bg-transparent border-moonstone-border/20 text-white'
                        }`}
                    >
                      <span className="text-sm leading-snug">
                        {exp.company}
                      </span>

                      <span
                        className={`block text-xs mt-1 ${activeTab === exp.id
                          ? 'text-zinc-700'
                          : 'text-white/50'
                          }`}
                      >
                        {exp.period}
                      </span>
                    </button>
                  ))}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {renderExperienceContent(activeExperience)}
        </AnimatePresence>
      </div>

      {/* Desktop */}
      <div className="hidden lg:flex gap-24">
        <div className="flex flex-col w-1/3 gap-3">
          {experienceData.map((exp) => (
            <button
              key={exp.id}
              onClick={() => setActiveTab(exp.id)}
              className={`btn-shine text-left px-6 py-4 rounded-xl border transition-all duration-300 ${activeTab === exp.id
                ? 'bg-moonstone text-zinc-950 font-bold border-moonstone'
                : 'bg-transparent border-moonstone-border/20 text-white hover:bg-white'
                }`}
            >
              {exp.company}
            </button>
          ))}
        </div>

        <div className="w-2/3 min-h-[300px]">
          <AnimatePresence mode="wait">
            {renderExperienceContent(activeExperience)}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default Experience;
