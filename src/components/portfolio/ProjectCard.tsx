'use client'

import Image from 'next/image'
import { ExternalLink, Github, ArrowUpRight } from 'lucide-react'
import { motion } from 'framer-motion'
import type { Project } from '@/types'

interface Props {
  project: Project
  index?: number
}

export function ProjectCard({ project, index = 0 }: Props) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="card-hover overflow-hidden group"
    >
      <div className="relative aspect-[16/10] bg-neutral-100 overflow-hidden">
        {project.imageUrl ? (
          <Image
            src={project.imageUrl}
            alt={project.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-brand-50 to-neutral-100">
            <span className="font-display text-5xl text-brand-300">{project.title[0]}</span>
          </div>
        )}
        {project.featured && (
          <span className="absolute top-3 left-3 badge-brand backdrop-blur-sm bg-white/90">
            ★ Featured
          </span>
        )}
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="min-w-0">
            <p className="eyebrow text-[10px] mb-1">{project.category}</p>
            <h3 className="font-display text-xl text-neutral-900 group-hover:text-brand-700 transition-colors line-clamp-1">
              {project.title}
            </h3>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-icon"
                aria-label="GitHub"
              >
                <Github size={16} />
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-icon"
                aria-label="Live"
              >
                <ExternalLink size={16} />
              </a>
            )}
          </div>
        </div>

        <p className="text-sm text-neutral-600 leading-relaxed mb-4 line-clamp-2">
          {project.description}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {project.techStack?.slice(0, 4).map((tech) => (
            <span key={tech} className="badge-neutral">
              {tech}
            </span>
          ))}
          {(project.techStack?.length ?? 0) > 4 && (
            <span className="badge-neutral text-neutral-500">
              +{(project.techStack?.length ?? 0) - 4}
            </span>
          )}
        </div>
      </div>
    </motion.article>
  )
}

/**
 * Larger horizontal card used on the homepage Featured section.
 */
export function ProjectCardWide({ project, index = 0 }: Props) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ delay: index * 0.06, duration: 0.4 }}
      className="card-hover overflow-hidden group"
    >
      <div className="grid md:grid-cols-5">
        <div className="relative aspect-[16/10] md:aspect-auto md:col-span-2 bg-neutral-100 overflow-hidden">
          {project.imageUrl ? (
            <Image
              src={project.imageUrl}
              alt={project.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 768px) 100vw, 40vw"
            />
          ) : (
            <div className="w-full h-full min-h-[200px] flex items-center justify-center bg-gradient-to-br from-brand-50 to-neutral-100">
              <span className="font-display text-6xl text-brand-300">{project.title[0]}</span>
            </div>
          )}
        </div>
        <div className="md:col-span-3 p-6 md:p-8 flex flex-col">
          <p className="eyebrow mb-2">{project.category}</p>
          <h3 className="font-display text-2xl text-neutral-900 mb-3 group-hover:text-brand-700 transition-colors">
            {project.title}
          </h3>
          <p className="text-sm text-neutral-600 leading-relaxed mb-5">{project.description}</p>

          <div className="flex flex-wrap gap-1.5 mb-5">
            {project.techStack?.slice(0, 6).map((tech) => (
              <span key={tech} className="badge-neutral">
                {tech}
              </span>
            ))}
          </div>

          <div className="mt-auto flex items-center gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                Visit <ArrowUpRight size={14} />
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <Github size={14} /> Code
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  )
}
