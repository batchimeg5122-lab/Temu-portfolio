'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Upload, Trash2, Copy, Check, Film, Image as ImageIcon } from 'lucide-react'
import toast from 'react-hot-toast'
import { useDropzone } from 'react-dropzone'
import { useAuth } from '@/hooks/useAuth'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { Spinner } from '@/components/ui/Spinner'
import { formatFileSize, formatShortDate } from '@/lib/utils'
import type { MediaFile } from '@/types'

export default function AdminMediaPage() {
  const { getAuthHeaders } = useAuth()
  const [media, setMedia] = useState<MediaFile[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const headers = await getAuthHeaders()
      const res = await fetch('/api/upload', { headers })
      const json = await res.json()
      if (json.success) setMedia(json.data)
    } catch {
      toast.error('Failed to load media')
    } finally {
      setLoading(false)
    }
  }, [getAuthHeaders])

  useEffect(() => {
    load()
  }, [load])

  const onDrop = useCallback(
    async (files: File[]) => {
      if (!files.length) return
      setUploading(true)
      for (const file of files) {
        try {
          const fd = new FormData()
          fd.append('file', file)
          fd.append('folder', 'portfolio/media')
          const headers = await getAuthHeaders()
          const res = await fetch('/api/upload', { method: 'POST', headers, body: fd })
          const json = await res.json()
          if (json.success) {
            // optimistic add (Cloudinary returns slightly different shape)
            await load()
            toast.success(`${file.name} uploaded`)
          } else {
            toast.error(`${file.name}: ${json.error}`)
          }
        } catch {
          toast.error(`Failed: ${file.name}`)
        }
      }
      setUploading(false)
    },
    [getAuthHeaders, load],
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [], 'video/*': [] },
    multiple: true,
  })

  async function copyUrl(url: string, id: string) {
    await navigator.clipboard.writeText(url)
    setCopied(id)
    toast.success('URL copied')
    setTimeout(() => setCopied(null), 1800)
  }

  async function handleDelete(file: MediaFile) {
    if (!confirm(`Delete "${file.publicId}"?`)) return
    setDeleting(file.id)
    try {
      const headers = await getAuthHeaders()
      const res = await fetch(`/api/upload/${encodeURIComponent(file.publicId)}`, {
        method: 'DELETE',
        headers,
      })
      const json = await res.json()
      if (json.success) {
        setMedia((prev) => prev.filter((m) => m.id !== file.id))
        if (selected === file.id) setSelected(null)
        toast.success('Deleted')
      } else {
        toast.error(json.error)
      }
    } finally {
      setDeleting(null)
    }
  }

  const selectedFile = media.find((m) => m.id === selected)

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="display-3 mb-1">Media library</h1>
        <p className="text-sm text-neutral-500">
          {media.length} files stored in Cloudinary
        </p>
      </div>

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={
          isDragActive
            ? 'border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all mb-6 border-brand-500 bg-brand-50'
            : 'border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all mb-6 border-neutral-200 hover:border-brand-300 hover:bg-brand-50/30'
        }
      >
        <input {...getInputProps()} />
        {uploading ? (
          <div className="flex flex-col items-center gap-2">
            <Spinner size={26} className="text-brand-600" />
            <p className="text-sm text-neutral-500">Uploading…</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <Upload className={isDragActive ? 'text-brand-600' : 'text-neutral-400'} size={26} />
            <p className="text-sm font-medium text-neutral-900">
              {isDragActive ? 'Drop files here' : 'Drag & drop or click to upload'}
            </p>
            <p className="text-[11px] text-neutral-400">Images and videos · up to 10MB each</p>
          </div>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-5">
        {/* Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {Array.from({ length: 12 }).map((_, i) => (
                <Skeleton key={i} className="aspect-square" />
              ))}
            </div>
          ) : media.length === 0 ? (
            <EmptyState
              icon={ImageIcon}
              title="No media yet"
              description="Drag files into the box above to start your library."
            />
          ) : (
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {media.map((file, i) => (
                <motion.button
                  key={file.id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.02 }}
                  type="button"
                  onClick={() => setSelected(selected === file.id ? null : file.id)}
                  className={
                    selected === file.id
                      ? 'relative aspect-square rounded-xl overflow-hidden cursor-pointer transition-all ring-2 ring-brand-600 ring-offset-2 ring-offset-neutral-50'
                      : 'relative aspect-square rounded-xl overflow-hidden cursor-pointer transition-all hover:ring-2 hover:ring-brand-200 hover:ring-offset-2 hover:ring-offset-neutral-50'
                  }
                >
                  <div className="w-full h-full bg-neutral-100">
                    {file.resourceType === 'image' ? (
                      <Image src={file.secureUrl} alt={file.publicId} fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-neutral-400">
                        <Film size={26} />
                      </div>
                    )}
                  </div>
                  {/* Hover actions */}
                  <div className="absolute inset-0 bg-neutral-900/0 hover:bg-neutral-900/50 transition-colors group flex items-center justify-center gap-1.5 opacity-0 hover:opacity-100">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        copyUrl(file.secureUrl, file.id)
                      }}
                      className="w-8 h-8 rounded-lg bg-white text-neutral-700 hover:bg-brand-600 hover:text-white transition-colors flex items-center justify-center"
                      type="button"
                    >
                      {copied === file.id ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDelete(file)
                      }}
                      disabled={deleting === file.id}
                      className="w-8 h-8 rounded-lg bg-white text-neutral-700 hover:bg-red-600 hover:text-white transition-colors flex items-center justify-center"
                      type="button"
                    >
                      {deleting === file.id ? <Spinner /> : <Trash2 size={14} />}
                    </button>
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </div>

        {/* Detail */}
        {selectedFile && (
          <motion.aside
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:w-72 shrink-0 card p-4 self-start lg:sticky lg:top-20"
          >
            <div className="aspect-square rounded-xl overflow-hidden bg-neutral-100 mb-4 relative">
              {selectedFile.resourceType === 'image' ? (
                <Image
                  src={selectedFile.secureUrl}
                  alt={selectedFile.publicId}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-neutral-400">
                  <Film size={36} />
                </div>
              )}
            </div>
            <p className="text-xs font-mono text-neutral-700 break-all mb-3">
              {selectedFile.publicId}
            </p>
            <div className="divider mb-3" />
            <ul className="space-y-1 text-xs text-neutral-500">
              <li>Size: {formatFileSize(selectedFile.bytes)}</li>
              {selectedFile.width && (
                <li>
                  Dimensions: {selectedFile.width}×{selectedFile.height}
                </li>
              )}
              <li>Format: {selectedFile.format?.toUpperCase()}</li>
              <li>Added: {formatShortDate(selectedFile.createdAt)}</li>
            </ul>
            <button
              onClick={() => copyUrl(selectedFile.secureUrl, selectedFile.id)}
              className="btn-primary w-full text-xs py-2 mt-4"
            >
              {copied === selectedFile.id ? (
                <>
                  <Check size={12} /> Copied
                </>
              ) : (
                <>
                  <Copy size={12} /> Copy URL
                </>
              )}
            </button>
          </motion.aside>
        )}
      </div>
    </div>
  )
}
