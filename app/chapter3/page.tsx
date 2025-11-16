'use client'

import { useState } from 'react'
import { ChapterLayout } from '../components/chapter-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Checkbox } from '../components/ui/checkbox'
import { Alert, AlertDescription } from '../components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import { AlertCircle, TrendingUp, Download, Plus, Trash2 } from 'lucide-react'
import { solveInterpolation } from '../lib/chapter3-methods'
import type { InterpolationResult } from '../lib/chapter3-methods'
import GraphVisualizer from '../components/graph-visualizer'

interface DataPoint {
  x: string
  y: string
}

export default function Chapter3Page() {
  const [dataPoints, setDataPoints] = useState<DataPoint[]>([
    { x: '0', y: '1' },
    { x: '1', y: '2' },
    { x: '2', y: '5' },
    { x: '3', y: '10' },
  ])
  const [xEval, setXEval] = useState('1.5')
  const [yReal, setYReal] = useState('')
  const [selectedMethods, setSelectedMethods] = useState<string[]>(['newton', 'lagrange'])
  const [results, setResults] = useState<InterpolationResult | null>(null)
  const [error, setError] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [generateReport, setGenerateReport] = useState(true)

  const methods = [
    { id: 'vandermonde', name: 'Vandermonde' },
    { id: 'newton', name: 'Newton Interpolante' },
    { id: 'lagrange', name: 'Lagrange' },
    { id: 'spline_linear', name: 'Spline Lineal' },
    { id: 'spline_cubic', name: 'Spline Cúbico' },
  ]

  const handleMethodToggle = (methodId: string) => {
    setSelectedMethods(prev =>
      prev.includes(methodId)
        ? prev.filter(m => m !== methodId)
        : [...prev, methodId]
    )
  }

  const addDataPoint = () => {
    if (dataPoints.length < 8) {
      setDataPoints([...dataPoints, { x: '', y: '' }])
    }
  }

  const removeDataPoint = (index: number) => {
    if (dataPoints.length > 2) {
      setDataPoints(dataPoints.filter((_, i) => i !== index))
    }
  }

  const updateDataPoint = (index: number, field: 'x' | 'y', value: string) => {
    const newPoints = [...dataPoints]
    newPoints[index][field] = value
    setDataPoints(newPoints)
  }

  const handleCalculate = async () => {
    setError('')
    setResults(null)
    setLoading(true)

    try {
      // Validate data points
      const validPoints = dataPoints.filter(p => p.x.trim() !== '' && p.y.trim() !== '')
      
      if (validPoints.length < 2) {
        throw new Error('Debe ingresar al menos 2 puntos de datos')
      }

      const xs = validPoints.map(p => parseFloat(p.x))
      const ys = validPoints.map(p => parseFloat(p.y))

      // Check for NaN
      if (xs.some(isNaN) || ys.some(isNaN)) {
        throw new Error('Todos los valores deben ser números válidos')
      }

      // Check for duplicate x values
      const xSet = new Set(xs)
      if (xSet.size !== xs.length) {
        throw new Error('El vector X no puede tener valores repetidos')
      }

      if (selectedMethods.length === 0) {
        throw new Error('Debe seleccionar al menos un método')
      }

      if (xEval.trim() === '' || isNaN(parseFloat(xEval))) {
        throw new Error('Debe ingresar un valor válido para x a evaluar')
      }

      const result = await solveInterpolation({
        xs,
        ys,
        xEval: parseFloat(xEval),
        yReal: yReal.trim() !== '' ? parseFloat(yReal) : undefined,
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
    
    const text = `Resultados - Métodos de Interpolación
Puntos de datos:
${dataPoints.filter(p => p.x && p.y).map((p, i) => `  Punto ${i + 1}: (${p.x}, ${p.y})`).join('\n')}

Valor a evaluar: x = ${xEval}
${yReal ? `Valor real: y = ${yReal}` : ''}

${Object.entries(results.methods).map(([method, data]) => `
Método: ${methods.find(m => m.id === method)?.name || method}
Resultado: y(${xEval}) = ${data.result?.toFixed(8) || 'Error'}
${data.error !== null ? `Error: ${data.error.toExponential(4)}` : ''}
${data.polynomial ? `Polinomio: ${data.polynomial}` : ''}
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
    a.download = `resultados_capitulo3_${new Date().getTime()}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <ChapterLayout
      chapterNumber={3}
      title="Métodos de Interpolación"
      description="Encuentra polinomios que pasan por un conjunto de puntos dados"
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Configuración</CardTitle>
              <CardDescription>Ingrese los puntos de datos y parámetros</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Puntos de datos (máx. 8)</Label>
                  <Button
                    onClick={addDataPoint}
                    disabled={dataPoints.length >= 8}
                    size="sm"
                    variant="outline"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Agregar
                  </Button>
                </div>
                
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                  {dataPoints.map((point, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground w-8">#{index + 1}</span>
                      <div className="flex-1 grid grid-cols-2 gap-2">
                        <Input
                          type="number"
                          step="any"
                          placeholder="x"
                          value={point.x}
                          onChange={(e) => updateDataPoint(index, 'x', e.target.value)}
                          className="text-sm"
                        />
                        <Input
                          type="number"
                          step="any"
                          placeholder="y"
                          value={point.y}
                          onChange={(e) => updateDataPoint(index, 'y', e.target.value)}
                          className="text-sm"
                        />
                      </div>
                      <Button
                        onClick={() => removeDataPoint(index)}
                        disabled={dataPoints.length <= 2}
                        size="sm"
                        variant="ghost"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
                
                <p className="text-xs text-muted-foreground">
                  Los valores de x no pueden repetirse
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="xEval">Valor a evaluar (x)</Label>
                <Input
                  id="xEval"
                  type="number"
                  step="any"
                  value={xEval}
                  onChange={(e) => setXEval(e.target.value)}
                  placeholder="1.5"
                />
                <p className="text-xs text-muted-foreground">
                  Punto donde se evaluará el polinomio interpolante
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="yReal">Valor real y (opcional)</Label>
                <Input
                  id="yReal"
                  type="number"
                  step="any"
                  value={yReal}
                  onChange={(e) => setYReal(e.target.value)}
                  placeholder="Dejar vacío si no se conoce"
                />
                <p className="text-xs text-muted-foreground">
                  Para calcular el error de interpolación
                </p>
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
                <TrendingUp className="mr-2 h-5 w-5" />
                {loading ? 'Calculando...' : 'Interpolar'}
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
                    functionStr={`Interpolation of ${dataPoints.filter(p => p.x && p.y).length} points`}
                    points={dataPoints
                      .filter(p => p.x && p.y)
                      .map((p, i) => ({
                        x: parseFloat(p.x),
                        y: parseFloat(p.y),
                        label: `P${i + 1}`,
                      }))}
                    xRange={[
                      Math.min(...dataPoints.filter(p => p.x).map(p => parseFloat(p.x))) - 1,
                      Math.max(...dataPoints.filter(p => p.x).map(p => parseFloat(p.x))) + 1,
                    ]}
                    title="Puntos de Interpolación"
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
                    <TabsList className="grid w-full grid-cols-3 lg:grid-cols-5">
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
                              data.result !== null
                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
                                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100'
                            }`}>
                              {data.result !== null ? 'Exitoso' : 'Error'}
                            </span>
                          </div>
                          
                          {data.result !== null && (
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <p className="text-muted-foreground">Resultado y({xEval})</p>
                                <p className="font-mono font-semibold text-lg">
                                  {data.result.toFixed(8)}
                                </p>
                              </div>
                              {data.error !== null && (
                                <div>
                                  <p className="text-muted-foreground">Error</p>
                                  <p className="font-mono font-semibold">
                                    {data.error.toExponential(4)}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}

                          {data.polynomial && (
                            <div className="pt-2 border-t">
                              <h4 className="font-semibold mb-2 text-sm">Polinomio interpolante:</h4>
                              <div className="bg-muted p-3 rounded-lg">
                                <p className="font-mono text-sm break-all">
                                  P(x) = {data.polynomial}
                                </p>
                              </div>
                            </div>
                          )}

                          <div className="pt-2 border-t">
                            <p className="text-sm text-muted-foreground">{data.message}</p>
                          </div>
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
                        <h4 className="font-semibold text-sm">Comparación de resultados:</h4>
                        {Object.entries(results.methods)
                          .filter(([_, data]) => data.result !== null)
                          .sort((a, b) => {
                            if (a[1].error === null && b[1].error === null) return 0
                            if (a[1].error === null) return 1
                            if (b[1].error === null) return -1
                            return a[1].error - b[1].error
                          })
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
                                <span className="text-muted-foreground font-mono">
                                  y = {data.result?.toFixed(6)}
                                </span>
                                {data.error !== null && (
                                  <span className="text-muted-foreground">
                                    error: {data.error.toExponential(2)}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                      </div>

                      <div className="pt-2 space-y-2">
                        <h4 className="font-semibold text-sm">Características de los métodos:</h4>
                        <ul className="text-sm space-y-1 text-muted-foreground">
                          <li className="flex gap-2">
                            <span>•</span>
                            <span><strong>Vandermonde, Newton, Lagrange:</strong> Generan el mismo polinomio interpolante</span>
                          </li>
                          <li className="flex gap-2">
                            <span>•</span>
                            <span><strong>Splines:</strong> Usan polinomios por tramos, más suaves para muchos puntos</span>
                          </li>
                          <li className="flex gap-2">
                            <span>•</span>
                            <span><strong>Spline Cúbico:</strong> Proporciona la interpolación más suave y natural</span>
                          </li>
                        </ul>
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
