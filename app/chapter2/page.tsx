'use client'

import { useState } from 'react'
import { ChapterLayout } from '../components/chapter-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.tsx'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Checkbox } from '../components/ui/checkbox'
import { Alert, AlertDescription } from '../components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { AlertCircle, Network, Download, Info } from 'lucide-react'
import { solveLinearSystems } from '../lib/chapter2-methods'
import type { LinearSystemResult } from '../lib/chapter2-methods'

export default function Chapter2Page() {
  const [matrixSize, setMatrixSize] = useState('3')
  const [matrixA, setMatrixA] = useState('[[4, -1, 0], [-1, 4, -1], [0, -1, 4]]')
  const [vectorB, setVectorB] = useState('[15, 10, 10]')
  const [vectorX0, setVectorX0] = useState('[0, 0, 0]')
  const [tolerance, setTolerance] = useState('0.0001')
  const [maxIterations, setMaxIterations] = useState('100')
  const [omega, setOmega] = useState('1.25')
  const [errorType, setErrorType] = useState('relative')
  const [selectedMethods, setSelectedMethods] = useState<string[]>(['jacobi', 'gauss_seidel'])
  const [results, setResults] = useState<LinearSystemResult | null>(null)
  const [error, setError] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [generateReport, setGenerateReport] = useState(true)

  const methods = [
    { id: 'jacobi', name: 'Jacobi' },
    { id: 'gauss_seidel', name: 'Gauss-Seidel' },
    { id: 'sor', name: 'SOR' },
  ]

  const handleMethodToggle = (methodId: string) => {
    setSelectedMethods(prev =>
      prev.includes(methodId)
        ? prev.filter(m => m !== methodId)
        : [...prev, methodId]
    )
  }

  const handleMatrixSizeChange = (size: string) => {
    setMatrixSize(size)
    const n = parseInt(size)
    
    // Generate default matrix and vectors
    const defaultMatrix = Array(n).fill(0).map((_, i) => 
      Array(n).fill(0).map((_, j) => {
        if (i === j) return 4
        if (Math.abs(i - j) === 1) return -1
        return 0
      })
    )
    
    setMatrixA(JSON.stringify(defaultMatrix))
    setVectorB(JSON.stringify(Array(n).fill(10)))
    setVectorX0(JSON.stringify(Array(n).fill(0)))
  }

  const handleCalculate = async () => {
    setError('')
    setResults(null)
    setLoading(true)

    try {
      if (!matrixA.trim() || !vectorB.trim() || !vectorX0.trim()) {
        throw new Error('Debe ingresar la matriz A, el vector b y el vector inicial x0')
      }

      if (selectedMethods.length === 0) {
        throw new Error('Debe seleccionar al menos un método')
      }

      const result = await solveLinearSystems({
        matrixA,
        vectorB,
        vectorX0,
        tolerance: parseFloat(tolerance),
        maxIterations: parseInt(maxIterations),
        omega: parseFloat(omega),
        errorType: errorType as 'absolute' | 'relative',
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
    
    const text = `Resultados - Sistemas de Ecuaciones Lineales
Matriz A: ${matrixA}
Vector b: ${vectorB}
Vector inicial x0: ${vectorX0}
Tolerancia: ${tolerance}
Iteraciones máximas: ${maxIterations}
Tipo de error: ${errorType}
${selectedMethods.includes('sor') ? `Omega (ω): ${omega}` : ''}

${Object.entries(results.methods).map(([method, data]) => `
Método: ${methods.find(m => m.id === method)?.name || method}
Solución: ${data.solution ? JSON.stringify(data.solution.map(x => x.toFixed(6))) : 'No convergió'}
Iteraciones: ${data.iterations}
Radio espectral: ${data.spectralRadius.toFixed(6)}
¿Converge?: ${data.converges ? 'Sí' : 'No'}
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
    a.download = `resultados_capitulo2_${new Date().getTime()}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <ChapterLayout
      chapterNumber={2}
      title="Sistemas de Ecuaciones Lineales"
      description="Resuelve sistemas de ecuaciones lineales usando métodos iterativos"
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Configuración</CardTitle>
              <CardDescription>Ingrese los parámetros del sistema lineal</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="matrixSize">Tamaño de la matriz</Label>
                <Select value={matrixSize} onValueChange={handleMatrixSizeChange}>
                  <SelectTrigger id="matrixSize">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[2, 3, 4, 5, 6, 7].map(size => (
                      <SelectItem key={size} value={size.toString()}>
                        {size}x{size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="matrixA">Matriz A</Label>
                <textarea
                  id="matrixA"
                  value={matrixA}
                  onChange={(e) => setMatrixA(e.target.value)}
                  placeholder="[[4, -1, 0], [-1, 4, -1], [0, -1, 4]]"
                  className="w-full min-h-[80px] px-3 py-2 text-sm rounded-md border border-input bg-background font-mono"
                />
                <p className="text-xs text-muted-foreground">
                  Formato: [[a11, a12, ...], [a21, a22, ...], ...]
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="vectorB">Vector b</Label>
                <Input
                  id="vectorB"
                  value={vectorB}
                  onChange={(e) => setVectorB(e.target.value)}
                  placeholder="[15, 10, 10]"
                  className="font-mono"
                />
                <p className="text-xs text-muted-foreground">
                  Formato: [b1, b2, b3, ...]
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="vectorX0">Vector inicial x₀</Label>
                <Input
                  id="vectorX0"
                  value={vectorX0}
                  onChange={(e) => setVectorX0(e.target.value)}
                  placeholder="[0, 0, 0]"
                  className="font-mono"
                />
                <p className="text-xs text-muted-foreground">
                  Punto de partida para las iteraciones
                </p>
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

              <div className="space-y-2">
                <Label htmlFor="errorType">Tipo de error</Label>
                <Select value={errorType} onValueChange={setErrorType}>
                  <SelectTrigger id="errorType">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="absolute">Error Absoluto</SelectItem>
                    <SelectItem value="relative">Error Relativo</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {selectedMethods.includes('sor') && (
                <div className="space-y-2">
                  <Label htmlFor="omega">Parámetro ω (omega) para SOR</Label>
                  <Input
                    id="omega"
                    type="number"
                    step="0.01"
                    value={omega}
                    onChange={(e) => setOmega(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Rango típico: 0 {'<'} ω {'<'} 2 (óptimo cerca de 1.0-1.5)
                  </p>
                </div>
              )}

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
                <Network className="mr-2 h-5 w-5" />
                {loading ? 'Calculando...' : 'Resolver Sistema'}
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
                    <TabsList className="grid w-full grid-cols-3">
                      {Object.keys(results.methods).map((methodId) => (
                        <TabsTrigger key={methodId} value={methodId}>
                          {methods.find(m => m.id === methodId)?.name}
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
                              <p className="text-muted-foreground">Iteraciones</p>
                              <p className="font-semibold">{data.iterations}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Radio espectral</p>
                              <p className="font-mono font-semibold">
                                {data.spectralRadius.toFixed(6)}
                              </p>
                            </div>
                          </div>

                          <Alert className={data.converges ? 'bg-green-50 dark:bg-green-950' : 'bg-yellow-50 dark:bg-yellow-950'}>
                            <Info className="h-4 w-4" />
                            <AlertDescription>
                              {data.converges
                                ? `El método converge (radio espectral < 1)`
                                : `El método puede no converger (radio espectral ≥ 1)`}
                            </AlertDescription>
                          </Alert>

                          {data.solution && (
                            <div>
                              <h4 className="font-semibold mb-2 text-sm">Solución encontrada:</h4>
                              <div className="bg-muted p-3 rounded-lg font-mono text-sm">
                                {data.solution.map((val, idx) => (
                                  <div key={idx}>
                                    x<sub>{idx + 1}</sub> = {val.toFixed(8)}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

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
                                      {data.solution && data.solution.map((_, idx) => (
                                        <th key={idx} className="text-left p-2">
                                          x<sub>{idx + 1}</sub>
                                        </th>
                                      ))}
                                      <th className="text-left p-2">Error</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {data.table.slice(0, 10).map((row, idx) => (
                                      <tr key={idx} className="border-b">
                                        <td className="p-2">{row.iteration}</td>
                                        {row.x.map((val, xIdx) => (
                                          <td key={xIdx} className="p-2 font-mono">
                                            {val.toFixed(6)}
                                          </td>
                                        ))}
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
                                  {data.iterations} iteraciones
                                </span>
                                <span className="text-muted-foreground">
                                  ρ = {data.spectralRadius.toFixed(4)}
                                </span>
                              </div>
                            </div>
                          ))}
                      </div>

                      <Alert>
                        <Info className="h-4 w-4" />
                        <AlertDescription>
                          El mejor método se determina por menor número de iteraciones y menor radio espectral entre los métodos que convergieron.
                        </AlertDescription>
                      </Alert>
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
