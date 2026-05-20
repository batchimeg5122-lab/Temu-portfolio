'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Github,
  Linkedin,
  Mail,
  Twitter,
  Globe,
  Sparkles,
  Code2,
  Layers,
  Wrench,
  MapPin,
} from 'lucide-react'
import { SiteNav } from '@/components/layout/SiteNav'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { ProjectCardWide } from '@/components/portfolio/ProjectCard'
import { ContactForm } from '@/components/portfolio/ContactForm'
import { ProjectCardSkeleton } from '@/components/ui/Skeleton'
import { Avatar } from '@/components/ui/Avatar'
import type { About, Project } from '@/types'

import type { LucideIcon } from 'lucide-react'

const socialIcons: Record<string, LucideIcon> = {
  github: Github,
  linkedin: Linkedin,
  twitter: Twitter,
  email: Mail,
  website: Globe,
}

const SKILL_GROUPS = [
  {
    icon: Code2,
    title: 'Frontend',
    description: 'Modern, accessible interfaces with strong UX foundations.',
    items: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
  },
  {
    icon: Layers,
    title: 'Backend',
    description: 'Reliable APIs and data layers for products that scale.',
    items: ['Node.js', 'Python', 'PostgreSQL', 'MongoDB', 'Firebase'],
  },
  {
    icon: Wrench,
    title: 'Tooling',
    description: 'Workflow, deployment, and developer experience.',
    items: ['Docker', 'AWS', 'Vercel', 'GitHub Actions', 'Cloudinary'],
  },
]

export default function HomePage() {
  const [about, setAbout] = useState<About | null>(null)
  const [featured, setFeatured] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [aRes, pRes] = await Promise.all([
          fetch('/api/about').then((r) => r.json()),
          fetch('/api/projects?featured=true&status=published').then((r) => r.json()),
        ])
        if (aRes.success) setAbout(aRes.data)
        if (pRes.success) setFeatured((pRes.data as Project[]).slice(0, 3))
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const brandName = about?.name?.split(' ')[0] ?? 'Portfolio'

  return (
    <main className="min-h-screen bg-neutral-50">
      <SiteNav brandName={brandName} />

      {/* ====== HERO ====== */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
        {/* Dot grid backdrop */}
        <div className="absolute inset-0 bg-dot-grid bg-dot-grid opacity-50 pointer-events-none" />
        {/* Soft blobs */}
        <div className="absolute top-20 right-1/4 w-[420px] h-[420px] bg-brand-100 rounded-full blur-[120px] opacity-50 pointer-events-none" />

        <div className="container-app relative">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl"
          >
            <p className="eyebrow inline-flex items-center gap-2 mb-5">
              <Sparkles size={12} /> Available for new projects
            </p>

            <h1 className="display-1 mb-6">
              {about?.name ?? 'A developer'} {' '}
            </h1>

            <p className="text-lg text-neutral-600 leading-relaxed max-w-2xl mb-8">
              {about?.shortBio ??
                'Full-stack developer focused on clean code, intentional design, and shipping things that feel as good to use as they are to look at.'}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link href="/projects" className="btn-primary">
                See my work <ArrowRight size={16} />
              </Link>
              <Link href="#contact" className="btn-secondary">
                Get in touch
              </Link>
            </div>

            {/* Social row */}
            {about?.socials && about.socials.length > 0 && (
              <div className="flex items-center gap-2 mt-10">
                {about.socials.map((s) => {
                  const Icon = socialIcons[s.platform] ?? Globe
                  return (
                    <a
                      key={s.platform}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-icon border border-neutral-200 bg-white shadow-soft"
                      aria-label={s.platform}
                    >
                      <Icon size={16} />
                    </a>
                  )
                })}
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* ====== STATS BAR ====== */}
      <section className="border-y border-neutral-200 bg-white">
        <div className="container-app py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: 'Projects shipped', value: `${featured.length || 8}+` },
              { label: 'Years of experience', value: '3+' },
              { label: 'Technologies', value: '20+' },
              { label: 'Happy clients', value: '10+' },
            ].map((s) => (
              <div key={s.label}>
                <p className="font-display text-3xl text-neutral-900">{s.value}</p>
                <p className="text-xs text-neutral-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====== FEATURED WORK ====== */}
      <section id="work" className="py-20 md:py-28">
        <div className="container-app">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-12">
            <div>
              <p className="eyebrow mb-2">Selected work</p>
              <h2 className="display-2">Recent projects</h2>
            </div>
            <Link
              href="/projects"
              className="btn-ghost self-start md:self-auto"
            >
              View all <ArrowRight size={14} />
            </Link>
          </div>

          <div className="space-y-6">
            {loading
              ? [0, 1, 2].map((i) => <ProjectCardSkeleton key={i} />)
              : featured.map((p, i) => <ProjectCardWide key={p.id} project={p} index={i} />)}

            {!loading && featured.length === 0 && (
              <p className="text-neutral-500 text-center py-12">
                No featured projects yet. Check back soon.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ====== SKILLS ====== */}
      <section className="py-20 md:py-28 bg-white border-y border-neutral-200">
        <div className="container-app">
          <div className="max-w-2xl mb-12">
            <p className="eyebrow mb-2">What I do</p>
            <h2 className="display-2">Skills & toolkit</h2>
            <p className="text-neutral-600 mt-3">
              A pragmatic stack chosen for what ships well and ages gracefully.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {SKILL_GROUPS.map((group, i) => {
              const Icon = group.icon
              return (
                <motion.div
                  key={group.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="card p-6"
                >
                  <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center mb-4">
                    <Icon size={20} />
                  </div>
                  <h3 className="font-display text-xl text-neutral-900 mb-2">{group.title}</h3>
                  <p className="text-sm text-neutral-600 mb-4 leading-relaxed">
                    {group.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((it) => (
                      <span key={it} className="badge-neutral">
                        {it}
                      </span>
                    ))}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ====== ABOUT ====== */}
      <section id="about" className="py-20 md:py-28">
        <div className="container-app">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <p className="eyebrow mb-2">About</p>
              <h2 className="display-2 mb-6">
                Building <span className="text-brand-600 italic">things</span> people enjoy using.
              </h2>
              <p className="text-neutral-600 leading-relaxed mb-4">
                {about?.bio ??
                  "I'm a full-stack developer who cares about details — interaction design, performance, accessibility, and the small things that add up to a great experience."}
              </p>
              {about?.location && (
                <p className="inline-flex items-center gap-1.5 text-sm text-neutral-500 mb-6">
                  <MapPin size={14} /> {about.location}
                  {about.availability && (
                    <>
                      <span className="text-neutral-300 mx-1">·</span>
                      <span className="text-brand-600 font-medium">{about.availability}</span>
                    </>
                  )}
                </p>
              )}
              <div className="flex flex-wrap gap-3">
                <Link href="#contact" className="btn-primary">
                  <Mail size={16} /> Reach out
                </Link>
                {about?.resumeUrl && (
                  <a
                    href={about.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                  >
                    Download CV
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-square max-w-sm mx-auto">
                <div className="absolute -inset-4 bg-brand-100 rounded-3xl rotate-3" />
                <div className="relative w-full h-full rounded-3xl overflow-hidden bg-white border border-neutral-200 shadow-medium">
                  {about?.avatarUrl ? (
                    <Image
                      src={about.avatarUrl}
                      alt={about.name}
                      fill
                      sizes="400px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Avatar name={about?.name ?? 'D'} size="xl" className="!w-32 !h-32 !text-5xl" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====== CONTACT ====== */}
      <section id="contact" className="py-20 md:py-28 bg-white border-t border-neutral-200">
        <div className="container-narrow">
          <div className="text-center mb-10">
            <p className="eyebrow mb-2">Contact</p>
            <h2 className="display-2 mb-4">Let&apos;s start a conversation.</h2>
            <p className="text-neutral-600 max-w-xl mx-auto">
              Send a message and I&apos;ll reply in a private thread you can re-open anytime.
            </p>
          </div>

          <ContactForm />
        </div>
      </section>

      <SiteFooter about={about} />
    </main>
  )
}
