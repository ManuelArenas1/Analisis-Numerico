export interface TableRow {
  iteration: number
  x: number[]
  error: number
}

export interface MethodResult {
  solution: number[] | null
  iterations: number
  spectralRadius: number
  converges: boolean
  converged: boolean
  message: string
  table?: TableRow[]
}

export interface LinearSystemResult {
  methods: Record<string, MethodResult>
  comparison?: {
    bestMethod: string
    reason: string
  }
}

interface SolveLinearSystemsParams {
  matrixA: string
  vectorB: string
  vectorX0: string
  tolerance: number
  maxIterations: number
  omega: number
  errorType: 'absolute' | 'relative'
  methods: string[]
  generateReport: boolean
}

// Matrix operations
function multiplyMatrixVector(matrix: number[][], vector: number[]): number[] {
  return matrix.map(row => 
    row.reduce((sum, val, idx) => sum + val * vector[idx], 0)
  )
}

function subtractVectors(a: number[], b: number[]): number[] {
  return a.map((val, idx) => val - b[idx])
}

function addVectors(a: number[], b: number[]): number[] {
  return a.map((val, idx) => val + b[idx])
}

function vectorNorm(vector: number[], type: 'inf' | '2' = 'inf'): number {
  if (type === 'inf') {
    return Math.max(...vector.map(Math.abs))
  } else {
    return Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0))
  }
}

function spectralRadius(matrix: number[][]): number {
  // Simplified spectral radius calculation using power iteration
  const n = matrix.length
  let v = Array(n).fill(1)
  
  for (let iter = 0; iter < 100; iter++) {
    v = multiplyMatrixVector(matrix, v)
    const norm = vectorNorm(v, '2')
    v = v.map(x => x / norm)
  }
  
  const Av = multiplyMatrixVector(matrix, v)
  const eigenvalue = Av.reduce((sum, val, idx) => sum + val * v[idx], 0)
  
  return Math.abs(eigenvalue)
}

function jacobiMethod(
  A: number[][],
  b: number[],
  x0: number[],
  tolerance: number,
  maxIterations: number,
  errorType: 'absolute' | 'relative'
): MethodResult {
  const n = A.length
  const table: TableRow[] = []
  
  try {
    // Extract D, L, U
    const D = Array(n).fill(0).map((_, i) => 
      Array(n).fill(0).map((_, j) => i === j ? A[i][j] : 0)
    )
    const L = Array(n).fill(0).map((_, i) => 
      Array(n).fill(0).map((_, j) => i > j ? -A[i][j] : 0)
    )
    const U = Array(n).fill(0).map((_, i) => 
      Array(n).fill(0).map((_, j) => i < j ? -A[i][j] : 0)
    )
    
    // Calculate iteration matrix T = D^(-1)(L + U)
    const LplusU = L.map((row, i) => row.map((val, j) => val + U[i][j]))
    const T = LplusU.map((row, i) => row.map((val, j) => val / D[i][i]))
    
    // Calculate C = D^(-1)b
    const C = b.map((val, i) => val / D[i][i])
    
    // Calculate spectral radius
    const rho = spectralRadius(T)
    const converges = rho < 1
    
    let x = [...x0]
    let error = tolerance + 1
    let iterations = 0
    
    while (error > tolerance && iterations < maxIterations) {
      const xNew = addVectors(multiplyMatrixVector(T, x), C)
      
      if (errorType === 'relative') {
        const diff = subtractVectors(xNew, x)
        error = vectorNorm(diff) / Math.max(vectorNorm(xNew), 1e-10)
      } else {
        error = vectorNorm(subtractVectors(xNew, x))
      }
      
      x = xNew
      iterations++
      
      table.push({
        iteration: iterations,
        x: [...x],
        error,
      })
    }
    
    const converged = error <= tolerance
    
    return {
      solution: converged ? x : null,
      iterations,
      spectralRadius: rho,
      converges,
      converged,
      message: converged 
        ? `Convergió exitosamente en ${iterations} iteraciones`
        : `No convergió después de ${iterations} iteraciones`,
      table,
    }
  } catch (err) {
    return {
      solution: null,
      iterations: 0,
      spectralRadius: 0,
      converges: false,
      converged: false,
      message: `Error en método de Jacobi: ${err instanceof Error ? err.message : 'desconocido'}`,
    }
  }
}

function gaussSeidelMethod(
  A: number[][],
  b: number[],
  x0: number[],
  tolerance: number,
  maxIterations: number,
  errorType: 'absolute' | 'relative'
): MethodResult {
  const n = A.length
  const table: TableRow[] = []
  
  try {
    // Extract D, L, U
    const D = Array(n).fill(0).map((_, i) => 
      Array(n).fill(0).map((_, j) => i === j ? A[i][j] : 0)
    )
    const L = Array(n).fill(0).map((_, i) => 
      Array(n).fill(0).map((_, j) => i > j ? -A[i][j] : 0)
    )
    const U = Array(n).fill(0).map((_, i) => 
      Array(n).fill(0).map((_, j) => i < j ? -A[i][j] : 0)
    )
    
    // Calculate T = (D-L)^(-1)U
    // For simplicity, we'll compute this iteratively
    const DminusL = D.map((row, i) => row.map((val, j) => val + L[i][j]))
    
    // Simplified spectral radius estimation
    const rho = spectralRadius(U.map((row, i) => row.map((val, j) => val / DminusL[i][i])))
    const converges = rho < 1
    
    let x = [...x0]
    let error = tolerance + 1
    let iterations = 0
    
    while (error > tolerance && iterations < maxIterations) {
      const xOld = [...x]
      
      for (let i = 0; i < n; i++) {
        let sum = b[i]
        for (let j = 0; j < n; j++) {
          if (j !== i) {
            sum -= A[i][j] * x[j]
          }
        }
        x[i] = sum / A[i][i]
      }
      
      if (errorType === 'relative') {
        const diff = subtractVectors(x, xOld)
        error = vectorNorm(diff) / Math.max(vectorNorm(x), 1e-10)
      } else {
        error = vectorNorm(subtractVectors(x, xOld))
      }
      
      iterations++
      
      table.push({
        iteration: iterations,
        x: [...x],
        error,
      })
    }
    
    const converged = error <= tolerance
    
    return {
      solution: converged ? x : null,
      iterations,
      spectralRadius: rho,
      converges,
      converged,
      message: converged 
        ? `Convergió exitosamente en ${iterations} iteraciones`
        : `No convergió después de ${iterations} iteraciones`,
      table,
    }
  } catch (err) {
    return {
      solution: null,
      iterations: 0,
      spectralRadius: 0,
      converges: false,
      converged: false,
      message: `Error en método de Gauss-Seidel: ${err instanceof Error ? err.message : 'desconocido'}`,
    }
  }
}

function sorMethod(
  A: number[][],
  b: number[],
  x0: number[],
  tolerance: number,
  maxIterations: number,
  omega: number,
  errorType: 'absolute' | 'relative'
): MethodResult {
  const n = A.length
  const table: TableRow[] = []
  
  try {
    // Extract D, L, U
    const D = Array(n).fill(0).map((_, i) => 
      Array(n).fill(0).map((_, j) => i === j ? A[i][j] : 0)
    )
    const L = Array(n).fill(0).map((_, i) => 
      Array(n).fill(0).map((_, j) => i > j ? -A[i][j] : 0)
    )
    const U = Array(n).fill(0).map((_, i) => 
      Array(n).fill(0).map((_, j) => i < j ? -A[i][j] : 0)
    )
    
    // Simplified spectral radius estimation for SOR
    const rho = Math.abs(omega - 1) // Rough approximation
    const converges = omega > 0 && omega < 2
    
    let x = [...x0]
    let error = tolerance + 1
    let iterations = 0
    
    while (error > tolerance && iterations < maxIterations) {
      const xOld = [...x]
      
      for (let i = 0; i < n; i++) {
        let sum = b[i]
        for (let j = 0; j < n; j++) {
          if (j !== i) {
            sum -= A[i][j] * x[j]
          }
        }
        x[i] = (1 - omega) * xOld[i] + (omega / A[i][i]) * sum
      }
      
      if (errorType === 'relative') {
        const diff = subtractVectors(x, xOld)
        error = vectorNorm(diff) / Math.max(vectorNorm(x), 1e-10)
      } else {
        error = vectorNorm(subtractVectors(x, xOld))
      }
      
      iterations++
      
      table.push({
        iteration: iterations,
        x: [...x],
        error,
      })
    }
    
    const converged = error <= tolerance
    
    return {
      solution: converged ? x : null,
      iterations,
      spectralRadius: rho,
      converges,
      converged,
      message: converged 
        ? `Convergió exitosamente en ${iterations} iteraciones con ω=${omega}`
        : `No convergió después de ${iterations} iteraciones`,
      table,
    }
  } catch (err) {
    return {
      solution: null,
      iterations: 0,
      spectralRadius: 0,
      converges: false,
      converged: false,
      message: `Error en método SOR: ${err instanceof Error ? err.message : 'desconocido'}`,
    }
  }
}

function determineBestMethod(results: Record<string, MethodResult>): { bestMethod: string; reason: string } | undefined {
  const convergedMethods = Object.entries(results).filter(
    ([_, result]) => result.converged && result.solution !== null
  )

  if (convergedMethods.length === 0) {
    return undefined
  }

  const best = convergedMethods.reduce((prev, current) => {
    const prevScore = prev[1].iterations + prev[1].spectralRadius * 10
    const currentScore = current[1].iterations + current[1].spectralRadius * 10
    return currentScore < prevScore ? current : prev
  })

  const [bestMethod, result] = best

  return {
    bestMethod,
    reason: `Convergió en ${result.iterations} iteraciones con radio espectral ρ=${result.spectralRadius.toFixed(4)}`,
  }
}

export async function solveLinearSystems(params: SolveLinearSystemsParams): Promise<LinearSystemResult> {
  try {
    const A = JSON.parse(params.matrixA) as number[][]
    const b = JSON.parse(params.vectorB) as number[]
    const x0 = JSON.parse(params.vectorX0) as number[]
    
    // Validate inputs
    if (!Array.isArray(A) || !Array.isArray(b) || !Array.isArray(x0)) {
      throw new Error('Formato de entrada inválido')
    }
    
    const n = A.length
    if (A.some(row => row.length !== n)) {
      throw new Error('La matriz A debe ser cuadrada')
    }
    
    if (b.length !== n || x0.length !== n) {
      throw new Error('Los vectores b y x0 deben tener la misma dimensión que la matriz A')
    }
    
    if (n < 2 || n > 7) {
      throw new Error('El tamaño de la matriz debe estar entre 2 y 7')
    }
    
    const results: Record<string, MethodResult> = {}
    
    for (const methodId of params.methods) {
      let result: MethodResult
      
      switch (methodId) {
        case 'jacobi':
          result = jacobiMethod(A, b, x0, params.tolerance, params.maxIterations, params.errorType)
          break
        case 'gauss_seidel':
          result = gaussSeidelMethod(A, b, x0, params.tolerance, params.maxIterations, params.errorType)
          break
        case 'sor':
          result = sorMethod(A, b, x0, params.tolerance, params.maxIterations, params.omega, params.errorType)
          break
        default:
          continue
      }
      
      results[methodId] = result
    }
    
    const comparison = params.generateReport ? determineBestMethod(results) : undefined
    
    return {
      methods: results,
      comparison,
    }
  } catch (err) {
    throw new Error(`Error procesando el sistema: ${err instanceof Error ? err.message : 'desconocido'}`)
  }
}
