import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Calculator, Network, TrendingUp, HelpCircle } from 'lucide-react'

export default function HomePage() {
  const chapters = [
    {
      number: 1,
      title: 'Métodos de Búsqueda de Raíces',
      description: 'Bisección, Regla Falsa, Punto Fijo, Newton-Raphson, Secante y Raíces Múltiples',
      icon: Calculator,
      href: '/chapter1',
      color: 'text-blue-600 dark:text-blue-400',
    },
    {
      number: 2,
      title: 'Sistemas de Ecuaciones Lineales',
      description: 'Métodos iterativos: Jacobi, Gauss-Seidel y SOR',
      icon: Network,
      href: '/chapter2',
      color: 'text-green-600 dark:text-green-400',
    },
    {
      number: 3,
      title: 'Interpolación',
      description: 'Vandermonde, Newton, Lagrange, Spline Lineal y Cúbico',
      icon: TrendingUp,
      href: '/chapter3',
      color: 'text-orange-600 dark:text-orange-400',
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4 py-8">
        <header className="mb-12 text-center">
          <h1 className="mb-4 text-5xl font-bold tracking-tight text-balance">
            Métodos Numéricos
          </h1>
          <p className="text-xl text-muted-foreground text-balance">
            Aplicación interactiva para análisis numérico computacional
          </p>
          <Link href="/help">
            <Button variant="outline" className="mt-4" size="lg">
              <HelpCircle className="mr-2 h-5 w-5" />
              Sistema de Ayuda
            </Button>
          </Link>
        </header>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-12">
          {chapters.map((chapter) => {
            const Icon = chapter.icon
            return (
              <Link key={chapter.number} href={chapter.href}>
                <Card className="h-full transition-all hover:shadow-lg hover:scale-[1.02] cursor-pointer">
                  <CardHeader>
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-lg bg-muted ${chapter.color}`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-2">
                          Capítulo {chapter.number}
                        </CardTitle>
                        <CardDescription className="text-base font-semibold text-foreground">
                          {chapter.title}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {chapter.description}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>

        <Card className="bg-muted/50">
          <CardHeader>
            <CardTitle>Características de la Aplicación</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-3 sm:grid-cols-2">
              <li className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span className="text-sm">Visualización gráfica de resultados</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span className="text-sm">Tablas de iteraciones detalladas</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span className="text-sm">Informes comparativos automáticos</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span className="text-sm">Sistema de ayuda contextual</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span className="text-sm">Validación y prevención de errores</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span className="text-sm">Soporte para funciones algebraicas complejas</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
