import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { InfoIcon } from 'lucide-react'
import { ReactNode } from 'react'

interface InfoCardProps {
  title: string
  children: ReactNode
  icon?: ReactNode
}

export function InfoCard({ title, children, icon }: InfoCardProps) {
  return (
    <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          {icon || <InfoIcon className="h-4 w-4 text-blue-600" />}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        {children}
      </CardContent>
    </Card>
  )
}
