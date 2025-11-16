export interface TableRow {
  iteration: number
  x: number
  fx: number
  error: number
}

export interface MethodResult {
  root: number | null
  iterations: number
  error: number | null
  executionTime: number
  converged: boolean
  message: string
  table?: TableRow[]
}

export interface RootMethodResult {
  methods: Record<string, MethodResult>
  comparison?: {
    bestMethod: string
    reason: string
  }
  graphBase64?: string
}

interface SolveRootMethodsParams {
  functionStr: string
  derivativeStr?: string
  intervalA: number
  intervalB: number
  x0: number
  x1: number
  tolerance: number
  maxIterations: number
  methods: string[]
  generateReport: boolean
}

class NumericalMethods {
  private functionStr: string
  private derivativeStr?: string

  constructor(functionStr: string, derivativeStr?: string) {
    this.functionStr = functionStr
    this.derivativeStr = derivativeStr
  }

  private safeEval(expr: string, xVal: number): number | null {
    try {
      if (!expr || expr.trim() === '') {
        return null
      }

      let processed = expr
        .replace(/\^/g, '**')
        .replace(/ln/g, 'Math.log')
        .replace(/sin/g, 'Math.sin')
        .replace(/cos/g, 'Math.cos')
        .replace(/tan/g, 'Math.tan')
        .replace(/exp/g, 'Math.exp')
        .replace(/sqrt/g, 'Math.sqrt')
        .replace(/abs/g, 'Math.abs')
        .replace(/pi/g, 'Math.PI')
        .replace(/\be\b/g, 'Math.E')

      const func = new Function('x', `return ${processed}`)
      const result = func(xVal)

      if (typeof result !== 'number' || !isFinite(result)) {
        return null
      }

      return result
    } catch (e) {
      console.error(`Error evaluating expression '${expr}' at x=${xVal}:`, e)
      return null
    }
  }

  f(x: number): number | null {
    return this.safeEval(this.functionStr, x)
  }

  df(x: number): number | null {
    if (!this.derivativeStr) return null
    return this.safeEval(this.derivativeStr, x)
  }

  bisection(a: number, b: number, tolerance: number, maxIterations: number): MethodResult {
    const table: TableRow[] = []
    const startTime = performance.now()

    try {
      const fa = this.f(a)
      const fb = this.f(b)

      if (fa === null || fb === null) {
        return {
          root: null,
          iterations: 0,
          error: null,
          executionTime: (performance.now() - startTime) / 1000,
          converged: false,
          message: 'Error evaluando la función en los extremos del intervalo',
        }
      }

      if (fa * fb >= 0) {
        return {
          root: null,
          iterations: 0,
          error: null,
          executionTime: (performance.now() - startTime) / 1000,
          converged: false,
          message: 'La función no cambia de signo en el intervalo dado',
        }
      }

      let iterations = 0
      let c = a
      let currentA = a
      let currentB = b
      let currentFa = fa

      while (iterations < maxIterations) {
        c = (currentA + currentB) / 2
        const fc = this.f(c)

        if (fc === null) {
          return {
            root: null,
            iterations,
            error: null,
            executionTime: (performance.now() - startTime) / 1000,
            converged: false,
            message: 'Error evaluando la función',
            table,
          }
        }

        const error = Math.abs(currentB - currentA) / 2
        iterations++

        table.push({
          iteration: iterations,
          x: c,
          fx: fc,
          error,
        })

        if (error < tolerance || Math.abs(fc) < tolerance) {
          return {
            root: c,
            iterations,
            error,
            executionTime: (performance.now() - startTime) / 1000,
            converged: true,
            message: 'Convergió exitosamente',
            table,
          }
        }

        if (currentFa * fc < 0) {
          currentB = c
        } else {
          currentA = c
          currentFa = fc
        }
      }

      return {
        root: c,
        iterations,
        error: Math.abs(currentB - currentA) / 2,
        executionTime: (performance.now() - startTime) / 1000,
        converged: false,
        message: 'Máximo número de iteraciones alcanzado',
        table,
      }
    } catch (e) {
      return {
        root: null,
        iterations: 0,
        error: null,
        executionTime: (performance.now() - startTime) / 1000,
        converged: false,
        message: `Error en bisección: ${e instanceof Error ? e.message : 'desconocido'}`,
      }
    }
  }

  falsePosition(a: number, b: number, tolerance: number, maxIterations: number): MethodResult {
    const table: TableRow[] = []
    const startTime = performance.now()

    try {
      let fa = this.f(a)
      let fb = this.f(b)

      if (fa === null || fb === null) {
        return {
          root: null,
          iterations: 0,
          error: null,
          executionTime: (performance.now() - startTime) / 1000,
          converged: false,
          message: 'Error evaluando la función en los extremos del intervalo',
        }
      }

      if (fa * fb >= 0) {
        return {
          root: null,
          iterations: 0,
          error: null,
          executionTime: (performance.now() - startTime) / 1000,
          converged: false,
          message: 'La función no cambia de signo en el intervalo dado',
        }
      }

      let iterations = 0
      let c = a
      let cPrev = a
      let currentA = a
      let currentB = b
      let currentFa = fa
      let currentFb = fb

      while (iterations < maxIterations) {
        c = currentB - (currentFb * (currentB - currentA)) / (currentFb - currentFa)
        const fc = this.f(c)

        if (fc === null) {
          return {
            root: null,
            iterations,
            error: null,
            executionTime: (performance.now() - startTime) / 1000,
            converged: false,
            message: 'Error evaluando la función',
            table,
          }
        }

        iterations++
        const error = iterations > 1 ? Math.abs(c - cPrev) : Math.abs(currentB - currentA)

        table.push({
          iteration: iterations,
          x: c,
          fx: fc,
          error,
        })

        if (error < tolerance || Math.abs(fc) < tolerance) {
          return {
            root: c,
            iterations,
            error,
            executionTime: (performance.now() - startTime) / 1000,
            converged: true,
            message: 'Convergió exitosamente',
            table,
          }
        }

        if (currentFa * fc < 0) {
          currentB = c
          currentFb = fc
        } else {
          currentA = c
          currentFa = fc
        }

        cPrev = c
      }

      return {
        root: c,
        iterations,
        error: Math.abs(c - cPrev),
        executionTime: (performance.now() - startTime) / 1000,
        converged: false,
        message: 'Máximo número de iteraciones alcanzado',
        table,
      }
    } catch (e) {
      return {
        root: null,
        iterations: 0,
        error: null,
        executionTime: (performance.now() - startTime) / 1000,
        converged: false,
        message: `Error en regla falsa: ${e instanceof Error ? e.message : 'desconocido'}`,
      }
    }
  }

  fixedPoint(x0: number, tolerance: number, maxIterations: number): MethodResult {
    const table: TableRow[] = []
    const startTime = performance.now()

    try {
      const k = 2.0
      let iterations = 0
      let x = x0

      while (iterations < maxIterations) {
        const fx = this.f(x)

        if (fx === null) {
          return {
            root: null,
            iterations,
            error: null,
            executionTime: (performance.now() - startTime) / 1000,
            converged: false,
            message: 'Error evaluando la función',
            table,
          }
        }

        const xNew = x - fx / k
        iterations++
        const error = Math.abs(xNew - x)

        table.push({
          iteration: iterations,
          x: xNew,
          fx,
          error,
        })

        if (error < tolerance || Math.abs(fx) < tolerance) {
          return {
            root: xNew,
            iterations,
            error,
            executionTime: (performance.now() - startTime) / 1000,
            converged: true,
            message: 'Convergió exitosamente',
            table,
          }
        }

        if (Math.abs(xNew) > 1e10) {
          return {
            root: null,
            iterations,
            error,
            executionTime: (performance.now() - startTime) / 1000,
            converged: false,
            message: 'El método diverge',
            table,
          }
        }

        x = xNew
      }

      return {
        root: x,
        iterations,
        error: null,
        executionTime: (performance.now() - startTime) / 1000,
        converged: false,
        message: 'Máximo número de iteraciones alcanzado',
        table,
      }
    } catch (e) {
      return {
        root: null,
        iterations: 0,
        error: null,
        executionTime: (performance.now() - startTime) / 1000,
        converged: false,
        message: `Error en punto fijo: ${e instanceof Error ? e.message : 'desconocido'}`,
      }
    }
  }

  newton(x0: number, tolerance: number, maxIterations: number): MethodResult {
    const table: TableRow[] = []
    const startTime = performance.now()

    try {
      if (!this.derivativeStr || this.derivativeStr.trim() === '') {
        return {
          root: null,
          iterations: 0,
          error: null,
          executionTime: (performance.now() - startTime) / 1000,
          converged: false,
          message: 'Se requiere la derivada para el método de Newton',
        }
      }

      let iterations = 0
      let x = x0

      while (iterations < maxIterations) {
        const fx = this.f(x)
        const dfx = this.df(x)

        if (fx === null || dfx === null) {
          return {
            root: null,
            iterations,
            error: null,
            executionTime: (performance.now() - startTime) / 1000,
            converged: false,
            message: 'Error evaluando la función o su derivada',
            table,
          }
        }

        if (Math.abs(dfx) < 1e-12) {
          return {
            root: null,
            iterations,
            error: null,
            executionTime: (performance.now() - startTime) / 1000,
            converged: false,
            message: 'Derivada muy pequeña (posible punto crítico)',
            table,
          }
        }

        const xNew = x - fx / dfx
        iterations++
        const error = Math.abs(xNew - x)

        table.push({
          iteration: iterations,
          x: xNew,
          fx,
          error,
        })

        if (error < tolerance || Math.abs(fx) < tolerance) {
          return {
            root: xNew,
            iterations,
            error,
            executionTime: (performance.now() - startTime) / 1000,
            converged: true,
            message: 'Convergió exitosamente',
            table,
          }
        }

        if (Math.abs(xNew) > 1e10) {
          return {
            root: null,
            iterations,
            error,
            executionTime: (performance.now() - startTime) / 1000,
            converged: false,
            message: 'El método diverge',
            table,
          }
        }

        x = xNew
      }

      return {
        root: x,
        iterations,
        error: null,
        executionTime: (performance.now() - startTime) / 1000,
        converged: false,
        message: 'Máximo número de iteraciones alcanzado',
        table,
      }
    } catch (e) {
      return {
        root: null,
        iterations: 0,
        error: null,
        executionTime: (performance.now() - startTime) / 1000,
        converged: false,
        message: `Error en Newton-Raphson: ${e instanceof Error ? e.message : 'desconocido'}`,
      }
    }
  }

  secant(x0: number, x1: number, tolerance: number, maxIterations: number): MethodResult {
    const table: TableRow[] = []
    const startTime = performance.now()

    try {
      let iterations = 0
      let currentX0 = x0
      let currentX1 = x1

      while (iterations < maxIterations) {
        const fx0 = this.f(currentX0)
        const fx1 = this.f(currentX1)

        if (fx0 === null || fx1 === null) {
          return {
            root: null,
            iterations,
            error: null,
            executionTime: (performance.now() - startTime) / 1000,
            converged: false,
            message: 'Error evaluando la función',
            table,
          }
        }

        if (Math.abs(fx1 - fx0) < 1e-12) {
          return {
            root: null,
            iterations,
            error: null,
            executionTime: (performance.now() - startTime) / 1000,
            converged: false,
            message: 'División por cero (puntos muy cercanos)',
            table,
          }
        }

        const x2 = currentX1 - (fx1 * (currentX1 - currentX0)) / (fx1 - fx0)
        iterations++
        const error = Math.abs(x2 - currentX1)

        table.push({
          iteration: iterations,
          x: x2,
          fx: fx1,
          error,
        })

        if (error < tolerance || Math.abs(fx1) < tolerance) {
          return {
            root: x2,
            iterations,
            error,
            executionTime: (performance.now() - startTime) / 1000,
            converged: true,
            message: 'Convergió exitosamente',
            table,
          }
        }

        if (Math.abs(x2) > 1e10) {
          return {
            root: null,
            iterations,
            error,
            executionTime: (performance.now() - startTime) / 1000,
            converged: false,
            message: 'El método diverge',
            table,
          }
        }

        currentX0 = currentX1
        currentX1 = x2
      }

      return {
        root: currentX1,
        iterations,
        error: null,
        executionTime: (performance.now() - startTime) / 1000,
        converged: false,
        message: 'Máximo número de iteraciones alcanzado',
        table,
      }
    } catch (e) {
      return {
        root: null,
        iterations: 0,
        error: null,
        executionTime: (performance.now() - startTime) / 1000,
        converged: false,
        message: `Error en secante: ${e instanceof Error ? e.message : 'desconocido'}`,
      }
    }
  }

  multipleRoots(x0: number, tolerance: number, maxIterations: number): MethodResult {
    const table: TableRow[] = []
    const startTime = performance.now()

    try {
      if (!this.derivativeStr || this.derivativeStr.trim() === '') {
        return {
          root: null,
          iterations: 0,
          error: null,
          executionTime: (performance.now() - startTime) / 1000,
          converged: false,
          message: 'Se requiere la derivada para el método de raíces múltiples',
        }
      }

      let iterations = 0
      let x = x0
      const h = 1e-8

      while (iterations < maxIterations) {
        const fx = this.f(x)
        const dfx = this.df(x)

        if (fx === null || dfx === null) {
          return {
            root: null,
            iterations,
            error: null,
            executionTime: (performance.now() - startTime) / 1000,
            converged: false,
            message: 'Error evaluando la función o su derivada',
            table,
          }
        }

        if (Math.abs(dfx) < 1e-12) {
          return {
            root: null,
            iterations,
            error: null,
            executionTime: (performance.now() - startTime) / 1000,
            converged: false,
            message: 'Derivada muy pequeña',
            table,
          }
        }

        const dfxPlus = this.df(x + h)
        const dfxMinus = this.df(x - h)

        if (dfxPlus === null || dfxMinus === null) {
          return {
            root: null,
            iterations,
            error: null,
            executionTime: (performance.now() - startTime) / 1000,
            converged: false,
            message: 'Error calculando la segunda derivada',
            table,
          }
        }

        const d2fx = (dfxPlus - dfxMinus) / (2 * h)
        const denominator = dfx ** 2 - fx * d2fx

        if (Math.abs(denominator) < 1e-12) {
          return {
            root: null,
            iterations,
            error: null,
            executionTime: (performance.now() - startTime) / 1000,
            converged: false,
            message: 'División por cero en el método modificado',
            table,
          }
        }

        const xNew = x - (fx * dfx) / denominator
        iterations++
        const error = Math.abs(xNew - x)

        table.push({
          iteration: iterations,
          x: xNew,
          fx,
          error,
        })

        if (error < tolerance || Math.abs(fx) < tolerance) {
          return {
            root: xNew,
            iterations,
            error,
            executionTime: (performance.now() - startTime) / 1000,
            converged: true,
            message: 'Convergió exitosamente',
            table,
          }
        }

        if (Math.abs(xNew) > 1e10) {
          return {
            root: null,
            iterations,
            error,
            executionTime: (performance.now() - startTime) / 1000,
            converged: false,
            message: 'El método diverge',
            table,
          }
        }

        x = xNew
      }

      return {
        root: x,
        iterations,
        error: null,
        executionTime: (performance.now() - startTime) / 1000,
        converged: false,
        message: 'Máximo número de iteraciones alcanzado',
        table,
      }
    } catch (e) {
      return {
        root: null,
        iterations: 0,
        error: null,
        executionTime: (performance.now() - startTime) / 1000,
        converged: false,
        message: `Error en raíces múltiples: ${e instanceof Error ? e.message : 'desconocido'}`,
      }
    }
  }
}

function createGraph(
  functionStr: string,
  results: Record<string, MethodResult>,
  intervalA: number,
  intervalB: number
): string | undefined {
  // Graph generation would require a server-side library or chart library
  // For now, return undefined and we can add charting later
  return undefined
}

function determineBestMethod(results: Record<string, MethodResult>): { bestMethod: string; reason: string } | undefined {
  const convergedMethods = Object.entries(results).filter(
    ([_, result]) => result.converged && result.root !== null
  )

  if (convergedMethods.length === 0) {
    return undefined
  }

  const best = convergedMethods.reduce((prev, current) => {
    const prevScore = prev[1].iterations + prev[1].executionTime * 1000
    const currentScore = current[1].iterations + current[1].executionTime * 1000
    return currentScore < prevScore ? current : prev
  })

  const [bestMethod, result] = best

  return {
    bestMethod,
    reason: `Convergió en ${result.iterations} iteraciones en ${(result.executionTime * 1000).toFixed(3)} ms con error de ${result.error?.toExponential(4) || 'N/A'}`,
  }
}

export async function solveRootMethods(params: SolveRootMethodsParams): Promise<RootMethodResult> {
  const methods = new NumericalMethods(params.functionStr, params.derivativeStr)
  const results: Record<string, MethodResult> = {}

  for (const methodId of params.methods) {
    let result: MethodResult

    switch (methodId) {
      case 'bisection':
        result = methods.bisection(params.intervalA, params.intervalB, params.tolerance, params.maxIterations)
        break
      case 'false_position':
        result = methods.falsePosition(params.intervalA, params.intervalB, params.tolerance, params.maxIterations)
        break
      case 'fixed_point':
        result = methods.fixedPoint(params.x0, params.tolerance, params.maxIterations)
        break
      case 'newton':
        result = methods.newton(params.x0, params.tolerance, params.maxIterations)
        break
      case 'secant':
        result = methods.secant(params.x0, params.x1, params.tolerance, params.maxIterations)
        break
      case 'multiple_roots':
        result = methods.multipleRoots(params.x0, params.tolerance, params.maxIterations)
        break
      default:
        continue
    }

    results[methodId] = result
  }

  const comparison = params.generateReport ? determineBestMethod(results) : undefined
  const graphBase64 = createGraph(params.functionStr, results, params.intervalA, params.intervalB)

  return {
    methods: results,
    comparison,
    graphBase64,
  }
}
