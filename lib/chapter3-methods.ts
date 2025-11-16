export interface MethodResult {
  result: number | null
  error: number | null
  polynomial?: string
  message: string
}

export interface InterpolationResult {
  methods: Record<string, MethodResult>
  comparison?: {
    bestMethod: string
    reason: string
  }
  graphBase64?: string
}

interface SolveInterpolationParams {
  xs: number[]
  ys: number[]
  xEval: number
  yReal?: number
  methods: string[]
  generateReport: boolean
}

// Vandermonde method
function vandermonde(xs: number[], ys: number[], x: number): { result: number; polynomial: string } {
  const n = xs.length
  
  // Build Vandermonde matrix
  const A: number[][] = []
  for (let i = 0; i < n; i++) {
    const row: number[] = []
    for (let j = 0; j < n; j++) {
      row.push(Math.pow(xs[i], j))
    }
    A.push(row)
  }
  
  // Solve system using Gaussian elimination
  const augmented = A.map((row, i) => [...row, ys[i]])
  
  // Forward elimination
  for (let i = 0; i < n; i++) {
    // Partial pivoting
    let maxRow = i
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(augmented[k][i]) > Math.abs(augmented[maxRow][i])) {
        maxRow = k
      }
    }
    [augmented[i], augmented[maxRow]] = [augmented[maxRow], augmented[i]]
    
    // Eliminate column
    for (let k = i + 1; k < n; k++) {
      const factor = augmented[k][i] / augmented[i][i]
      for (let j = i; j <= n; j++) {
        augmented[k][j] -= factor * augmented[i][j]
      }
    }
  }
  
  // Back substitution
  const coeffs = new Array(n).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    coeffs[i] = augmented[i][n]
    for (let j = i + 1; j < n; j++) {
      coeffs[i] -= augmented[i][j] * coeffs[j]
    }
    coeffs[i] /= augmented[i][i]
  }
  
  // Evaluate polynomial at x
  let result = 0
  for (let i = 0; i < n; i++) {
    result += coeffs[i] * Math.pow(x, i)
  }
  
  // Build polynomial string
  const terms = coeffs.map((c, i) => {
    if (Math.abs(c) < 1e-10) return null
    const coefStr = Math.abs(c).toFixed(4)
    const sign = c >= 0 ? '+' : '-'
    if (i === 0) return `${c >= 0 ? '' : '-'}${coefStr}`
    if (i === 1) return `${sign} ${coefStr}x`
    return `${sign} ${coefStr}x^${i}`
  }).filter(t => t !== null)
  
  const polynomial = terms.join(' ').replace(/^\+ /, '')
  
  return { result, polynomial }
}

// Newton's divided differences
function newton(xs: number[], ys: number[], x: number): { result: number; polynomial: string } {
  const n = xs.length
  const coefs = [...ys]
  
  // Calculate divided differences
  for (let j = 1; j < n; j++) {
    for (let i = n - 1; i >= j; i--) {
      coefs[i] = (coefs[i] - coefs[i - 1]) / (xs[i] - xs[i - j])
    }
  }
  
  // Evaluate using Horner's method
  let result = coefs[n - 1]
  for (let i = n - 2; i >= 0; i--) {
    result = result * (x - xs[i]) + coefs[i]
  }
  
  // Build polynomial string (simplified)
  const polynomial = `Newton form with coefficients: [${coefs.map(c => c.toFixed(4)).join(', ')}]`
  
  return { result, polynomial }
}

// Lagrange interpolation
function lagrange(xs: number[], ys: number[], x: number): { result: number; polynomial: string } {
  const n = xs.length
  let result = 0
  
  for (let i = 0; i < n; i++) {
    let term = ys[i]
    for (let j = 0; j < n; j++) {
      if (i !== j) {
        term *= (x - xs[j]) / (xs[i] - xs[j])
      }
    }
    result += term
  }
  
  // Build polynomial string (simplified)
  const polynomial = `Lagrange form with ${n} basis polynomials`
  
  return { result, polynomial }
}

// Linear spline
function splineLinear(xs: number[], ys: number[], x: number): { result: number; polynomial: string } {
  // Find the interval containing x
  for (let i = 0; i < xs.length - 1; i++) {
    if (x >= xs[i] && x <= xs[i + 1]) {
      const slope = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i])
      const result = ys[i] + slope * (x - xs[i])
      const polynomial = `Linear segment: y = ${ys[i].toFixed(4)} + ${slope.toFixed(4)}(x - ${xs[i]})`
      return { result, polynomial }
    }
  }
  
  // Extrapolation
  if (x < xs[0]) {
    const slope = (ys[1] - ys[0]) / (xs[1] - xs[0])
    const result = ys[0] + slope * (x - xs[0])
    return { result, polynomial: `Extrapolated from first segment` }
  } else {
    const n = xs.length
    const slope = (ys[n - 1] - ys[n - 2]) / (xs[n - 1] - xs[n - 2])
    const result = ys[n - 1] + slope * (x - xs[n - 1])
    return { result, polynomial: `Extrapolated from last segment` }
  }
}

// Cubic spline (natural)
function splineCubic(xs: number[], ys: number[], x: number): { result: number; polynomial: string } {
  const n = xs.length
  
  // Natural cubic spline: solve for second derivatives
  const h = new Array(n - 1)
  const alpha = new Array(n - 1)
  
  for (let i = 0; i < n - 1; i++) {
    h[i] = xs[i + 1] - xs[i]
  }
  
  for (let i = 1; i < n - 1; i++) {
    alpha[i] = (3 / h[i]) * (ys[i + 1] - ys[i]) - (3 / h[i - 1]) * (ys[i] - ys[i - 1])
  }
  
  // Solve tridiagonal system
  const l = new Array(n).fill(1)
  const mu = new Array(n).fill(0)
  const z = new Array(n).fill(0)
  
  for (let i = 1; i < n - 1; i++) {
    l[i] = 2 * (xs[i + 1] - xs[i - 1]) - h[i - 1] * mu[i - 1]
    mu[i] = h[i] / l[i]
    z[i] = (alpha[i] - h[i - 1] * z[i - 1]) / l[i]
  }
  
  const c = new Array(n).fill(0)
  const b = new Array(n - 1)
  const d = new Array(n - 1)
  
  for (let j = n - 2; j >= 0; j--) {
    c[j] = z[j] - mu[j] * c[j + 1]
    b[j] = (ys[j + 1] - ys[j]) / h[j] - h[j] * (c[j + 1] + 2 * c[j]) / 3
    d[j] = (c[j + 1] - c[j]) / (3 * h[j])
  }
  
  // Find interval and evaluate
  for (let i = 0; i < n - 1; i++) {
    if (x >= xs[i] && x <= xs[i + 1]) {
      const dx = x - xs[i]
      const result = ys[i] + b[i] * dx + c[i] * dx * dx + d[i] * dx * dx * dx
      const polynomial = `Cubic segment ${i + 1}: S_${i}(x)`
      return { result, polynomial }
    }
  }
  
  // Extrapolation using first or last segment
  if (x < xs[0]) {
    const dx = x - xs[0]
    const result = ys[0] + b[0] * dx + c[0] * dx * dx + d[0] * dx * dx * dx
    return { result, polynomial: `Extrapolated from first cubic segment` }
  } else {
    const i = n - 2
    const dx = x - xs[i]
    const result = ys[i] + b[i] * dx + c[i] * dx * dx + d[i] * dx * dx * dx
    return { result, polynomial: `Extrapolated from last cubic segment` }
  }
}

function determineBestMethod(
  results: Record<string, MethodResult>,
  yReal?: number
): { bestMethod: string; reason: string } | undefined {
  const validMethods = Object.entries(results).filter(
    ([_, result]) => result.result !== null
  )

  if (validMethods.length === 0) {
    return undefined
  }

  if (yReal !== undefined) {
    // Choose based on error
    const withError = validMethods.filter(([_, r]) => r.error !== null)
    if (withError.length > 0) {
      const best = withError.reduce((prev, current) => {
        return (current[1].error as number) < (prev[1].error as number) ? current : prev
      })
      
      return {
        bestMethod: best[0],
        reason: `Menor error: ${best[1].error?.toExponential(4)} (comparado con valor real y=${yReal})`,
      }
    }
  }

  // If no real value or errors, prefer cubic spline for smoothness
  const preferredOrder = ['spline_cubic', 'newton', 'lagrange', 'vandermonde', 'spline_linear']
  for (const method of preferredOrder) {
    if (validMethods.some(([m]) => m === method)) {
      const methodNames: Record<string, string> = {
        'spline_cubic': 'Proporciona la interpolación más suave',
        'newton': 'Eficiente y numéricamente estable',
        'lagrange': 'Forma explícita clara',
        'vandermonde': 'Método directo',
        'spline_linear': 'Simple y directo',
      }
      
      return {
        bestMethod: method,
        reason: methodNames[method] || 'Método recomendado',
      }
    }
  }

  return {
    bestMethod: validMethods[0][0],
    reason: 'Método disponible',
  }
}

export async function solveInterpolation(params: SolveInterpolationParams): Promise<InterpolationResult> {
  try {
    const { xs, ys, xEval, yReal, methods, generateReport } = params
    const results: Record<string, MethodResult> = {}
    
    for (const methodId of methods) {
      try {
        let methodResult: { result: number; polynomial: string }
        
        switch (methodId) {
          case 'vandermonde':
            methodResult = vandermonde(xs, ys, xEval)
            break
          case 'newton':
            methodResult = newton(xs, ys, xEval)
            break
          case 'lagrange':
            methodResult = lagrange(xs, ys, xEval)
            break
          case 'spline_linear':
            methodResult = splineLinear(xs, ys, xEval)
            break
          case 'spline_cubic':
            methodResult = splineCubic(xs, ys, xEval)
            break
          default:
            continue
        }
        
        const error = yReal !== undefined ? Math.abs(methodResult.result - yReal) : null
        
        results[methodId] = {
          result: methodResult.result,
          error,
          polynomial: methodResult.polynomial,
          message: 'Interpolación exitosa',
        }
      } catch (err) {
        results[methodId] = {
          result: null,
          error: null,
          message: `Error: ${err instanceof Error ? err.message : 'desconocido'}`,
        }
      }
    }
    
    const comparison = generateReport ? determineBestMethod(results, yReal) : undefined
    
    return {
      methods: results,
      comparison,
    }
  } catch (err) {
    throw new Error(`Error en interpolación: ${err instanceof Error ? err.message : 'desconocido'}`)
  }
}
