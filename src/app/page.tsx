'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, Github, Linkedin, Mail, ExternalLink, Code2, Layers, Zap } from 'lucide-react'
import { About, Project } from '@/types'

export default function HomePage() {
  const [about, setAbout] = useState<About | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const { scrollY } = useScroll()
  const heroY = useTransform(scrollY, [0, 500], [0, -100])

  useEffect(() => {
    async function fetchData() {
      try {
        const [aboutRes, projectsRes] = await Promise.all([
          fetch('/api/about'),
          fetch('/api/projects?featured=true&status=published'),
        ])
        const aboutData = await aboutRes.json()
        const projectsData = await projectsRes.json()
        if (aboutData.success) setAbout(aboutData.data)
        if (projectsData.success) setProjects(projectsData.data.slice(0, 3))
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  }

  return (
    <main className="bg-surface-dark min-h-screen noise-overlay">
      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-ink-800/40 backdrop-blur-md bg-surface-dark/80">
        <div className="container-main flex items-center justify-between h-16">
          <Link href="/" className="font-mono text-accent font-medium text-sm tracking-widest uppercase">
            {about?.name?.split(' ')[0] ?? 'Portfolio'}<span className="text-ink-400">.</span>
          </Link>
          <div className="hidden md:flex items-center gap-8">
            {['Projects', 'About', 'Contact'].map((item) => (
              <Link
                key={item}
                href={`/#${item.toLowerCase()}`}
                className="font-body text-sm text-ink-300 hover:text-accent transition-colors"
              >
                {item}
              </Link>
            ))}
          </div>
          <Link href="/admin/login" className="btn-secondary text-xs px-4 py-2">
            Admin
          </Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative min-h-screen flex items-center bg-grid pt-16">
        {/* Glow blob */}
        <div className="absolute top-1/3 left-1/4 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-accent-warm/5 rounded-full blur-[100px] pointer-events-none" />

        <motion.div
          style={{ y: heroY }}
          className="container-main relative z-10 py-32"
        >
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="max-w-4xl"
          >
            <motion.p variants={itemVariants} className="section-label mb-6">
              ✦ Available for work
            </motion.p>

            <motion.h1
              variants={itemVariants}
              className="font-display text-6xl md:text-8xl lg:text-9xl text-surface-DEFAULT leading-none mb-8"
            >
              {loading ? (
                <span className="opacity-30">Loading...</span>
              ) : (
                <>
                  {about?.name ?? 'Developer'}<span className="text-accent">.</span>
                </>
              )}
            </motion.h1>

            <motion.div variants={itemVariants} className="flex items-center gap-4 mb-8">
              <div className="h-px w-12 bg-accent" />
              <p className="font-mono text-sm text-ink-300 tracking-wide">
                {about?.title ?? 'Full-Stack Developer'}
              </p>
            </motion.div>

            <motion.p
              variants={itemVariants}
              className="font-body text-lg text-ink-300 max-w-2xl leading-relaxed mb-12"
            >
              {about?.shortBio ?? 'Building digital experiences with modern web technologies. Passionate about clean code, performance, and exceptional user experiences.'}
            </motion.p>

            <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-4">
              <Link href="/#projects" className="btn-primary">
                View Projects <ArrowRight size={16} />
              </Link>
              <Link href="/#contact" className="btn-secondary">
                Get in Touch
              </Link>
            </motion.div>

            <motion.div variants={itemVariants} className="flex items-center gap-4 mt-12">
              {about?.socials?.map((social) => (
                <a
                  key={social.platform}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full border border-ink-700 flex items-center justify-center
                             text-ink-400 hover:border-accent hover:text-accent transition-all duration-200"
                >
                  {social.platform === 'github' && <Github size={16} />}
                  {social.platform === 'linkedin' && <Linkedin size={16} />}
                  {social.platform === 'email' && <Mail size={16} />}
                </a>
              ))}
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-40">
          <span className="font-mono text-xs text-ink-400 tracking-widest">SCROLL</span>
          <div className="w-px h-12 bg-gradient-to-b from-ink-400 to-transparent" />
        </div>
      </section>

      {/* STATS */}
      <section className="border-y border-ink-800/40 bg-surface-card/50">
        <div className="container-main py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: 'Projects Completed', value: projects.length + '+' },
              { label: 'Years Experience', value: '3+' },
              { label: 'Technologies', value: '20+' },
              { label: 'Happy Clients', value: '10+' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="font-display text-4xl text-accent">{stat.value}</p>
                <p className="font-body text-xs text-ink-400 mt-1 tracking-wide">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROJECTS */}
      <section id="projects" className="py-32">
        <div className="container-main">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-end justify-between mb-16"
          >
            <div>
              <p className="section-label mb-4">Selected Work</p>
              <h2 className="section-title">Featured<br />Projects<span className="text-accent">.</span></h2>
            </div>
            <Link href="/projects" className="btn-ghost hidden md:flex">
              All Projects <ArrowRight size={14} />
            </Link>
          </motion.div>

          <div className="space-y-8">
            {projects.map((project, i) => (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group card-dark p-8 hover:border-accent/30 transition-all duration-300 cursor-pointer"
              >
                <div className="flex flex-col md:flex-row gap-8">
                  {project.imageUrl && (
                    <div className="w-full md:w-64 h-48 rounded-xl overflow-hidden flex-shrink-0 bg-surface-elevated">
                      <Image
                        src={project.imageUrl}
                        alt={project.title}
                        width={256}
                        height={192}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <span className="font-mono text-xs text-accent/60 tracking-widest uppercase">
                          {project.category}
                        </span>
                        <h3 className="font-display text-2xl text-surface-DEFAULT mt-1">
                          {project.title}
                        </h3>
                      </div>
                      <div className="flex gap-3">
                        {project.githubUrl && (
                          <a href={project.githubUrl} target="_blank" rel="noopener noreferrer"
                             className="text-ink-400 hover:text-accent transition-colors"
                             onClick={(e) => e.stopPropagation()}>
                            <Github size={18} />
                          </a>
                        )}
                        {project.liveUrl && (
                          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer"
                             className="text-ink-400 hover:text-accent transition-colors"
                             onClick={(e) => e.stopPropagation()}>
                            <ExternalLink size={18} />
                          </a>
                        )}
                      </div>
                    </div>
                    <p className="font-body text-sm text-ink-300 leading-relaxed mb-4">
                      {project.description}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {project.techStack?.slice(0, 5).map((tech) => (
                        <span key={tech} className="badge-muted">{tech}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link href="/projects" className="btn-secondary">
              View All Projects <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* SKILLS */}
      <section className="py-32 bg-surface-card/30 border-y border-ink-800/40">
        <div className="container-main">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-16"
          >
            <p className="section-label mb-4">Expertise</p>
            <h2 className="section-title">Skills &<br />Technologies<span className="text-accent">.</span></h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: <Code2 size={24} />,
                title: 'Frontend Development',
                skills: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
              },
              {
                icon: <Layers size={24} />,
                title: 'Backend Development',
                skills: ['Node.js', 'Python', 'PostgreSQL', 'MongoDB', 'Redis'],
              },
              {
                icon: <Zap size={24} />,
                title: 'Tools & Infrastructure',
                skills: ['Docker', 'AWS', 'Vercel', 'Firebase', 'Git'],
              },
            ].map((category, i) => (
              <motion.div
                key={category.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card-dark p-6"
              >
                <div className="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center mb-4">
                  {category.icon}
                </div>
                <h3 className="font-body font-semibold text-surface mb-4">{category.title}</h3>
                <div className="flex flex-wrap gap-2">
                  {category.skills.map((skill) => (
                    <span key={skill} className="badge-muted">{skill}</span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="py-32">
        <div className="container-main">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <p className="section-label mb-4">About Me</p>
              <h2 className="section-title mb-6">
                Passionate<br />Developer<span className="text-accent">.</span>
              </h2>
              <p className="font-body text-ink-300 leading-relaxed mb-6">
                {about?.bio ?? 'I\'m a full-stack developer who loves building elegant solutions to complex problems. With a focus on performance, accessibility, and great user experiences.'}
              </p>
              {about?.location && (
                <p className="font-mono text-sm text-ink-400 mb-6">
                  📍 {about.location} · {about.availability}
                </p>
              )}
              <div className="flex gap-4">
                <Link href={`mailto:${about?.email}`} className="btn-primary">
                  <Mail size={16} /> Contact Me
                </Link>
                {about?.resumeUrl && (
                  <a href={about.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                    Download CV
                  </a>
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="relative aspect-square max-w-sm mx-auto">
                <div className="absolute inset-0 bg-accent/10 rounded-3xl rotate-6" />
                <div className="absolute inset-0 bg-surface-card rounded-3xl border border-ink-700 overflow-hidden">
                  {about?.avatarUrl ? (
                    <Image
                      src={about.avatarUrl}
                      alt={about.name}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="font-display text-8xl text-accent">
                        {about?.name?.[0] ?? 'D'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="py-32 bg-surface-card/30 border-t border-ink-800/40">
        <div className="container-main text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <p className="section-label mb-4">Get In Touch</p>
            <h2 className="font-display text-5xl md:text-7xl text-surface-DEFAULT mb-6">
              Let&apos;s Work<br />Together<span className="text-accent">.</span>
            </h2>
            <p className="font-body text-ink-300 max-w-xl mx-auto mb-12">
              Have a project in mind? I&apos;d love to hear about it. Send me a message and let&apos;s create something great together.
            </p>
            <Link href={`mailto:${about?.email ?? 'hello@example.com'}`} className="btn-primary text-base px-8 py-4">
              <Mail size={18} /> Send Email <ArrowRight size={16} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-ink-800/40 py-8">
        <div className="container-main flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-mono text-xs text-ink-500">
            © {new Date().getFullYear()} {about?.name ?? 'Developer'}. All rights reserved.
          </p>
          <p className="font-mono text-xs text-ink-600">
            Built with Next.js · Firebase · Cloudinary
          </p>
        </div>
      </footer>
    </main>
  )
}
