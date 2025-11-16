'use client'

import { useState } from 'react'
import { ChapterLayout } from '@/components/chapter-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AlertCircle, Calculator, Download } from 'lucide-react'
import { solveRootMethods } from '@/lib/chapter1-methods'
import type { RootMethodResult } from '@/lib/chapter1-methods'
import { GraphVisualizer } from '@/components/graph-visualizer'
import { InfoCard } from '@/components/info-card'

export default function Chapter1Page() {
  const [functionStr, setFunctionStr] = useState('x^3 - 2*x - 5')
  const [derivativeStr, setDerivativeStr] = useState('3*x^2 - 2')
  const [intervalA, setIntervalA] = useState('1')
  const [intervalB, setIntervalB] = useState('3')
  const [x0, setX0] = useState('2')
  const [x1, setX1] = useState('2.5')
  const [tolerance, setTolerance] = useState('0.0001')
  const [maxIterations, setMaxIterations] = useState('100')
  const [selectedMethods, setSelectedMethods] = useState<string[]>(['bisection', 'newton'])
  const [results, setResults] = useState<RootMethodResult | null>(null)
  const [error, setError] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [generateReport, setGenerateReport] = useState(true)

  const methods = [
    { id: 'bisection', name: 'Bisección', requiresInterval: true },
    { id: 'false_position', name: 'Regla Falsa', requiresInterval: true },
    { id: 'fixed_point', name: 'Punto Fijo', requiresX0: true },
    { id: 'newton', name: 'Newton-Raphson', requiresX0: true, requiresDerivative: true },
    { id: 'secant', name: 'Secante', requiresTwoPoints: true },
    { id: 'multiple_roots', name: 'Raíces Múltiples', requiresX0: true, requiresDerivative: true },
  ]

  const handleMethodToggle = (methodId: string) => {
    setSelectedMethods(prev =>
      prev.includes(methodId)
        ? prev.filter(m => m !== methodId)
        : [...prev, methodId]
    )
  }

  const handleCalculate = async () => {
    setError('')
    setResults(null)
    setLoading(true)

    try {
      if (!functionStr.trim()) {
        throw new Error('Debe ingresar una función')
      }

      if (selectedMethods.length === 0) {
        throw new Error('Debe seleccionar al menos un método')
      }

      const needsDerivative = selectedMethods.some(m => 
        methods.find(method => method.id === m)?.requiresDerivative
      )

      if (needsDerivative && !derivativeStr.trim()) {
        throw new Error('Los métodos seleccionados requieren la derivada')
      }

      const result = await solveRootMethods({
        functionStr,
        derivativeStr: derivativeStr || undefined,
        intervalA: parseFloat(intervalA),
        intervalB: parseFloat(intervalB),
        x0: parseFloat(x0),
        x1: parseFloat(x1),
        tolerance: parseFloat(tolerance),
        maxIterations: parseInt(maxIterations),
        methods: selectedMethods,
        generateReport,
      })

      setResults(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  const downloadResults = () => {
    if (!results) return
    
    const text = `Resultados - Métodos de Búsqueda de Raíces
Función: ${functionStr}
Derivada: ${derivativeStr || 'N/A'}
Tolerancia: ${tolerance}
Iteraciones máximas: ${maxIterations}

${Object.entries(results.methods).map(([method, data]) => `
Método: ${methods.find(m => m.id === method)?.name || method}
Raíz: ${data.root?.toFixed(8) || 'No convergió'}
Iteraciones: ${data.iterations}
Error: ${data.error?.toFixed(8) || 'N/A'}
Tiempo de ejecución: ${(data.executionTime * 1000).toFixed(3)} ms
Estado: ${data.converged ? 'Convergió' : 'No convergió'}
Mensaje: ${data.message}
`).join('\n')}

${results.comparison ? `
MEJOR MÉTODO: ${methods.find(m => m.id === results.comparison?.bestMethod)?.name}
Razón: ${results.comparison.reason}
` : ''}`

    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `resultados_capitulo1_${new Date().getTime()}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <ChapterLayout
      chapterNumber={1}
      title="Métodos de Búsqueda de Raíces"
      description="Encuentra raíces de funciones algebraicas usando diferentes métodos numéricos"
    >
      <div className="mb-6">
        <InfoCard title="Información importante">
          <ul className="space-y-1">
            <li>• Use notación matemática estándar: +, -, *, /, ^ para potencias</li>
            <li>• Funciones disponibles: sin, cos, tan, exp, ln, sqrt, abs</li>
            <li>• Constantes: pi, e</li>
            <li>• La aplicación generará gráficas y tablas de iteraciones automáticamente</li>
          </ul>
        </InfoCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Configuración</CardTitle>
              <CardDescription>Ingrese los parámetros del problema</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="function">Función f(x)</Label>
                <Input
                  id="function"
                  value={functionStr}
                  onChange={(e) => setFunctionStr(e.target.value)}
                  placeholder="x^3 - 2*x - 5"
                  className="font-mono"
                />
                <p className="text-xs text-muted-foreground">
                  Use: +, -, *, /, ^, sin, cos, tan, exp, ln, sqrt, abs, pi, e
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="derivative">Derivada f'(x) (opcional)</Label>
                <Input
                  id="derivative"
                  value={derivativeStr}
                  onChange={(e) => setDerivativeStr(e.target.value)}
                  placeholder="3*x^2 - 2"
                  className="font-mono"
                />
                <p className="text-xs text-muted-foreground">
                  Requerida para Newton-Raphson y Raíces Múltiples
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="intervalA">Intervalo a</Label>
                  <Input
                    id="intervalA"
                    type="number"
                    step="any"
                    value={intervalA}
                    onChange={(e) => setIntervalA(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="intervalB">Intervalo b</Label>
                  <Input
                    id="intervalB"
                    type="number"
                    step="any"
                    value={intervalB}
                    onChange={(e) => setIntervalB(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="x0">Valor inicial x₀</Label>
                  <Input
                    id="x0"
                    type="number"
                    step="any"
                    value={x0}
                    onChange={(e) => setX0(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="x1">Valor inicial x₁</Label>
                  <Input
                    id="x1"
                    type="number"
                    step="any"
                    value={x1}
                    onChange={(e) => setX1(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tolerance">Tolerancia</Label>
                  <Input
                    id="tolerance"
                    type="number"
                    step="any"
                    value={tolerance}
                    onChange={(e) => setTolerance(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxIterations">Iteraciones máx.</Label>
                  <Input
                    id="maxIterations"
                    type="number"
                    value={maxIterations}
                    onChange={(e) => setMaxIterations(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label>Métodos a ejecutar</Label>
                {methods.map((method) => (
                  <div key={method.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={method.id}
                      checked={selectedMethods.includes(method.id)}
                      onCheckedChange={() => handleMethodToggle(method.id)}
                    />
                    <label
                      htmlFor={method.id}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {method.name}
                    </label>
                  </div>
                ))}
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="generateReport"
                  checked={generateReport}
                  onCheckedChange={(checked) => setGenerateReport(checked as boolean)}
                />
                <label
                  htmlFor="generateReport"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                >
                  Generar informe comparativo
                </label>
              </div>

              <Button
                onClick={handleCalculate}
                disabled={loading}
                className="w-full"
                size="lg"
              >
                <Calculator className="mr-2 h-5 w-5" />
                {loading ? 'Calculando...' : 'Calcular'}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {results && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Visualización Gráfica</CardTitle>
                </CardHeader>
                <CardContent>
                  <GraphVisualizer
                    functionStr={functionStr}
                    points={Object.entries(results.methods)
                      .filter(([_, data]) => data.root !== null && data.converged)
                      .map(([method, data]) => ({
                        x: data.root!,
                        y: 0,
                        label: methods.find(m => m.id === method)?.name.split(' ')[0],
                      }))}
                    xRange={[parseFloat(intervalA) - 1, parseFloat(intervalB) + 1]}
                    title={`f(x) = ${functionStr}`}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Resultados</CardTitle>
                    <Button onClick={downloadResults} variant="outline" size="sm">
                      <Download className="mr-2 h-4 w-4" />
                      Descargar
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue={Object.keys(results.methods)[0]} className="w-full">
                    <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6">
                      {Object.keys(results.methods).map((methodId) => (
                        <TabsTrigger key={methodId} value={methodId} className="text-xs">
                          {methods.find(m => m.id === methodId)?.name.split(' ')[0] || methodId}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                    {Object.entries(results.methods).map(([methodId, data]) => (
                      <TabsContent key={methodId} value={methodId} className="space-y-4">
                        <div className="rounded-lg border p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <h3 className="font-semibold">
                              {methods.find(m => m.id === methodId)?.name}
                            </h3>
                            <span className={`text-sm px-2 py-1 rounded ${
                              data.converged
                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
                                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100'
                            }`}>
                              {data.converged ? 'Convergió' : 'No convergió'}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <p className="text-muted-foreground">Raíz encontrada</p>
                              <p className="font-mono font-semibold">
                                {data.root !== null ? data.root.toFixed(8) : 'N/A'}
                              </p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Iteraciones</p>
                              <p className="font-semibold">{data.iterations}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Error</p>
                              <p className="font-mono font-semibold">
                                {data.error !== null ? data.error.toExponential(4) : 'N/A'}
                              </p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Tiempo de ejecución</p>
                              <p className="font-semibold">
                                {(data.executionTime * 1000).toFixed(3)} ms
                              </p>
                            </div>
                          </div>

                          <div className="pt-2 border-t">
                            <p className="text-sm text-muted-foreground">{data.message}</p>
                          </div>

                          {data.table && data.table.length > 0 && (
                            <div className="pt-2">
                              <h4 className="font-semibold mb-2 text-sm">Tabla de Iteraciones</h4>
                              <div className="overflow-x-auto">
                                <table className="w-full text-sm border-collapse">
                                  <thead>
                                    <tr className="border-b">
                                      <th className="text-left p-2">Iter</th>
                                      <th className="text-left p-2">x</th>
                                      <th className="text-left p-2">f(x)</th>
                                      <th className="text-left p-2">Error</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {data.table.slice(0, 10).map((row, idx) => (
                                      <tr key={idx} className="border-b">
                                        <td className="p-2">{row.iteration}</td>
                                        <td className="p-2 font-mono">{row.x.toFixed(6)}</td>
                                        <td className="p-2 font-mono">{row.fx.toFixed(6)}</td>
                                        <td className="p-2 font-mono">{row.error.toExponential(2)}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                                {data.table.length > 10 && (
                                  <p className="text-xs text-muted-foreground mt-2">
                                    Mostrando 10 de {data.table.length} iteraciones
                                  </p>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </TabsContent>
                    ))}
                  </Tabs>
                </CardContent>
              </Card>

              {results.comparison && generateReport && (
                <Card className="border-primary/50 bg-primary/5">
                  <CardHeader>
                    <CardTitle className="text-primary">Informe Comparativo</CardTitle>
                    <CardDescription>
                      Análisis automático del mejor método según los criterios establecidos
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="rounded-lg bg-background p-4 border-2 border-primary">
                        <h3 className="font-semibold text-lg mb-2">
                          Mejor Método: {methods.find(m => m.id === results.comparison?.bestMethod)?.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {results.comparison.reason}
                        </p>
                      </div>

                      <div className="grid gap-3">
                        <h4 className="font-semibold text-sm">Comparación de métricas:</h4>
                        {Object.entries(results.methods)
                          .filter(([_, data]) => data.converged)
                          .sort((a, b) => a[1].iterations - b[1].iterations)
                          .map(([methodId, data], idx) => (
                            <div
                              key={methodId}
                              className={`flex items-center justify-between p-3 rounded-lg border ${
                                idx === 0 ? 'border-primary bg-primary/10' : 'border-border'
                              }`}
                            >
                              <span className="font-medium">
                                {idx + 1}. {methods.find(m => m.id === methodId)?.name}
                              </span>
                              <div className="flex gap-4 text-sm">
                                <span className="text-muted-foreground">
                                  {data.iterations} iter
                                </span>
                                <span className="text-muted-foreground">
                                  {(data.executionTime * 1000).toFixed(2)} ms
                                </span>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </div>
    </ChapterLayout>
  )
}
