import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { ArrowLeft } from 'lucide-react'

export default function HelpPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Link href="/">
          <Button variant="outline" className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver al Inicio
          </Button>
        </Link>

        <h1 className="text-4xl font-bold mb-4">Sistema de Ayuda</h1>
        <p className="text-muted-foreground mb-8">
          Guía completa para usar la aplicación de métodos numéricos
        </p>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Capítulo 1: Métodos de Búsqueda de Raíces</CardTitle>
              <CardDescription>Cómo usar los métodos de búsqueda de raíces</CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="functions">
                  <AccordionTrigger>¿Cómo ingresar funciones?</AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2 text-sm">
                      <p>Puede usar las siguientes operaciones y funciones:</p>
                      <ul className="list-disc pl-6 space-y-1">
                        <li><code className="bg-muted px-1 rounded">+, -, *, /</code> - Operaciones básicas</li>
                        <li><code className="bg-muted px-1 rounded">^</code> - Potencia (ejemplo: x^2)</li>
                        <li><code className="bg-muted px-1 rounded">sin(x), cos(x), tan(x)</code> - Funciones trigonométricas</li>
                        <li><code className="bg-muted px-1 rounded">exp(x)</code> - Exponencial (e^x)</li>
                        <li><code className="bg-muted px-1 rounded">ln(x)</code> - Logaritmo natural</li>
                        <li><code className="bg-muted px-1 rounded">sqrt(x)</code> - Raíz cuadrada</li>
                        <li><code className="bg-muted px-1 rounded">abs(x)</code> - Valor absoluto</li>
                        <li><code className="bg-muted px-1 rounded">pi, e</code> - Constantes matemáticas</li>
                      </ul>
                      <p className="mt-2"><strong>Ejemplos:</strong></p>
                      <ul className="list-disc pl-6 space-y-1">
                        <li>x^3 - 2*x - 5</li>
                        <li>sin(x) - x/2</li>
                        <li>exp(x) - 3*x^2</li>
                        <li>ln(x) + x^2 - 3</li>
                      </ul>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="derivatives">
                  <AccordionTrigger>¿Cómo calcular derivadas?</AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2 text-sm">
                      <p>Para métodos como Newton-Raphson y Raíces Múltiples, necesita ingresar la derivada:</p>
                      <ul className="list-disc pl-6 space-y-1">
                        <li>Si f(x) = x^3 - 2*x - 5, entonces f'(x) = 3*x^2 - 2</li>
                        <li>Si f(x) = sin(x) - x/2, entonces f'(x) = cos(x) - 0.5</li>
                        <li>Si f(x) = exp(x) - 3*x^2, entonces f'(x) = exp(x) - 6*x</li>
                      </ul>
                      <p className="mt-2"><strong>Reglas básicas de derivación:</strong></p>
                      <ul className="list-disc pl-6 space-y-1">
                        <li>d/dx(x^n) = n*x^(n-1)</li>
                        <li>d/dx(sin(x)) = cos(x)</li>
                        <li>d/dx(cos(x)) = -sin(x)</li>
                        <li>d/dx(exp(x)) = exp(x)</li>
                        <li>d/dx(ln(x)) = 1/x</li>
                      </ul>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="intervals">
                  <AccordionTrigger>¿Cómo elegir intervalos?</AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2 text-sm">
                      <p>Para métodos como Bisección y Regla Falsa:</p>
                      <ul className="list-disc pl-6 space-y-1">
                        <li>El intervalo [a, b] debe contener un cambio de signo</li>
                        <li>f(a) y f(b) deben tener signos opuestos</li>
                        <li>Grafique la función primero si no está seguro</li>
                      </ul>
                      <p className="mt-2">Para métodos como Newton, Secante y Punto Fijo:</p>
                      <ul className="list-disc pl-6 space-y-1">
                        <li>Elija un valor inicial x0 cercano a la raíz esperada</li>
                        <li>Observe la gráfica para encontrar buenos puntos de partida</li>
                      </ul>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="errors">
                  <AccordionTrigger>Tipos de error</AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2 text-sm">
                      <ul className="list-disc pl-6 space-y-1">
                        <li><strong>Error Absoluto:</strong> |valor_real - valor_aproximado|</li>
                        <li><strong>Error Relativo:</strong> |error_absoluto / valor_real|</li>
                        <li><strong>Tolerancia:</strong> Error máximo aceptable (ejemplo: 0.0001)</li>
                      </ul>
                      <p className="mt-2">Use tolerancias más pequeñas para mayor precisión, pero necesitará más iteraciones.</p>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Capítulo 2: Sistemas de Ecuaciones Lineales</CardTitle>
              <CardDescription>Métodos iterativos para sistemas lineales</CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="matrices">
                  <AccordionTrigger>¿Cómo ingresar matrices?</AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2 text-sm">
                      <p>Las matrices se ingresan usando la notación de Python/NumPy:</p>
                      <p className="mt-2"><strong>Formato de matriz A:</strong></p>
                      <code className="block bg-muted p-2 rounded text-xs">
                        [[a11, a12, a13], [a21, a22, a23], [a31, a32, a33]]
                      </code>
                      <p className="mt-2"><strong>Formato de vector b:</strong></p>
                      <code className="block bg-muted p-2 rounded text-xs">
                        [b1, b2, b3]
                      </code>
                      <p className="mt-2"><strong>Ejemplo de sistema 3x3:</strong></p>
                      <code className="block bg-muted p-2 rounded text-xs">
                        A: [[4, -1, 0], [-1, 4, -1], [0, -1, 4]]<br />
                        b: [15, 10, 10]<br />
                        x0: [0, 0, 0]
                      </code>
                      <p className="mt-2">Puede usar matrices de hasta 7x7.</p>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="convergence">
                  <AccordionTrigger>Radio espectral y convergencia</AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2 text-sm">
                      <p>El radio espectral determina si un método iterativo converge:</p>
                      <ul className="list-disc pl-6 space-y-1">
                        <li>Si radio espectral {'<'} 1: El método converge</li>
                        <li>Si radio espectral ≥ 1: El método puede no converger</li>
                      </ul>
                      <p className="mt-2">La aplicación calcula y muestra automáticamente el radio espectral para cada método.</p>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="sor-parameter">
                  <AccordionTrigger>Parámetro ω en SOR</AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2 text-sm">
                      <p>El parámetro de relajación ω afecta la convergencia del método SOR:</p>
                      <ul className="list-disc pl-6 space-y-1">
                        <li>0 {'<'} ω {'<'} 1: Sub-relajación (convergencia más lenta pero más estable)</li>
                        <li>ω = 1: Equivalente a Gauss-Seidel</li>
                        <li>1 {'<'} ω {'<'} 2: Sobre-relajación (convergencia más rápida si se elige bien)</li>
                      </ul>
                      <p className="mt-2">Valores típicos están entre 1.0 y 1.5. Experimente para encontrar el óptimo.</p>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Capítulo 3: Interpolación</CardTitle>
              <CardDescription>Métodos de interpolación polinomial</CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="data-points">
                  <AccordionTrigger>¿Cómo ingresar puntos de datos?</AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2 text-sm">
                      <p>Ingrese pares de puntos (x, y):</p>
                      <ul className="list-disc pl-6 space-y-1">
                        <li>Los valores de x NO pueden repetirse</li>
                        <li>Puede ingresar entre 2 y 8 puntos de datos</li>
                        <li>Los puntos no necesitan estar ordenados</li>
                      </ul>
                      <p className="mt-2"><strong>Ejemplo:</strong></p>
                      <code className="block bg-muted p-2 rounded text-xs">
                        Punto 1: x=0, y=1<br />
                        Punto 2: x=1, y=2<br />
                        Punto 3: x=2, y=5<br />
                        Punto 4: x=3, y=10
                      </code>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="methods-comparison">
                  <AccordionTrigger>Comparación de métodos</AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2 text-sm">
                      <ul className="list-disc pl-6 space-y-1">
                        <li><strong>Vandermonde:</strong> Resuelve un sistema lineal. Puede ser inestable con muchos puntos.</li>
                        <li><strong>Newton:</strong> Usa diferencias divididas. Eficiente y estable.</li>
                        <li><strong>Lagrange:</strong> Forma explícita del polinomio. Fácil de entender.</li>
                        <li><strong>Spline Lineal:</strong> Conecta puntos con líneas rectas. Simple pero no suave.</li>
                        <li><strong>Spline Cúbico:</strong> Usa polinomios cúbicos. Suave y natural.</li>
                      </ul>
                      <p className="mt-2">La aplicación compara automáticamente todos los métodos y muestra el mejor.</p>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>

          <Card className="bg-muted/50">
            <CardHeader>
              <CardTitle>Consejos Generales</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Siempre revise los mensajes de error para entender qué salió mal</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Use el informe automático para comparar métodos y elegir el mejor</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Las gráficas ayudan a visualizar el comportamiento de los métodos</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Guarde los resultados importantes tomando capturas de pantalla</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
