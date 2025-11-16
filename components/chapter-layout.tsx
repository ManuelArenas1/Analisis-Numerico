import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft, HelpCircle } from 'lucide-react'
import { ReactNode } from 'react'

interface ChapterLayoutProps {
  children: ReactNode
  title: string
  description: string
  chapterNumber: number
}

export function ChapterLayout({ children, title, description, chapterNumber }: ChapterLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Link href="/">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver al Inicio
            </Button>
          </Link>
          <Link href="/help">
            <Button variant="outline">
              <HelpCircle className="mr-2 h-4 w-4" />
              Ayuda
            </Button>
          </Link>
        </div>

        <div className="mb-8">
          <div className="flex items-baseline gap-3 mb-2">
            <span className="text-sm font-semibold text-primary">
              CAPÍTULO {chapterNumber}
            </span>
          </div>
          <h1 className="text-4xl font-bold mb-2 text-balance">{title}</h1>
          <p className="text-lg text-muted-foreground text-balance">{description}</p>
        </div>

        {children}
      </div>
    </div>
  )
}
