'use client'

import { useEffect, useRef } from 'react'

interface GraphVisualizerProps {
  functionStr: string
  points?: Array<{ x: number; y: number; label?: string }>
  xRange: [number, number]
  yRange?: [number, number]
  title?: string
}

export const GraphVisualizer = ({ functionStr, points = [], xRange, yRange, title }: GraphVisualizerProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height

    // Clear canvas
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)

    const padding = 60
    const graphWidth = width - 2 * padding
    const graphHeight = height - 2 * padding

    // Determine y range if not provided
    let actualYRange = yRange
    if (!actualYRange) {
      const yValues: number[] = []
      for (let i = 0; i <= 200; i++) {
        const x = xRange[0] + (i / 200) * (xRange[1] - xRange[0])
        try {
          const y = evaluateFunction(functionStr, x)
          if (isFinite(y)) yValues.push(y)
        } catch (e) {
          // Skip invalid points
        }
      }
      const minY = Math.min(...yValues, ...points.map(p => p.y))
      const maxY = Math.max(...yValues, ...points.map(p => p.y))
      const rangeY = maxY - minY
      actualYRange = [minY - rangeY * 0.1, maxY + rangeY * 0.1]
    }

    // Helper functions
    const toScreenX = (x: number) => padding + ((x - xRange[0]) / (xRange[1] - xRange[0])) * graphWidth
    const toScreenY = (y: number) => height - padding - ((y - actualYRange[0]) / (actualYRange[1] - actualYRange[0])) * graphHeight

    // Draw axes
    ctx.strokeStyle = '#000000'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(padding, height - padding)
    ctx.lineTo(width - padding, height - padding)
    ctx.moveTo(padding, height - padding)
    ctx.lineTo(padding, padding)
    ctx.stroke()

    // Draw grid
    ctx.strokeStyle = '#e0e0e0'
    ctx.lineWidth = 1
    for (let i = 0; i <= 10; i++) {
      const x = padding + (i / 10) * graphWidth
      ctx.beginPath()
      ctx.moveTo(x, padding)
      ctx.lineTo(x, height - padding)
      ctx.stroke()

      const y = padding + (i / 10) * graphHeight
      ctx.beginPath()
      ctx.moveTo(padding, y)
      ctx.lineTo(width - padding, y)
      ctx.stroke()
    }

    // Draw function
    ctx.strokeStyle = '#2563eb'
    ctx.lineWidth = 2
    ctx.beginPath()
    let firstPoint = true

    for (let i = 0; i <= 200; i++) {
      const x = xRange[0] + (i / 200) * (xRange[1] - xRange[0])
      try {
        const y = evaluateFunction(functionStr, x)
        if (isFinite(y) && y >= actualYRange[0] && y <= actualYRange[1]) {
          const screenX = toScreenX(x)
          const screenY = toScreenY(y)
          if (firstPoint) {
            ctx.moveTo(screenX, screenY)
            firstPoint = false
          } else {
            ctx.lineTo(screenX, screenY)
          }
        }
      } catch (e) {
        firstPoint = true
      }
    }
    ctx.stroke()

    // Draw x=0 and y=0 lines
    ctx.strokeStyle = '#666666'
    ctx.lineWidth = 1
    ctx.setLineDash([5, 5])
    
    if (xRange[0] <= 0 && xRange[1] >= 0) {
      const x0 = toScreenX(0)
      ctx.beginPath()
      ctx.moveTo(x0, padding)
      ctx.lineTo(x0, height - padding)
      ctx.stroke()
    }
    
    if (actualYRange[0] <= 0 && actualYRange[1] >= 0) {
      const y0 = toScreenY(0)
      ctx.beginPath()
      ctx.moveTo(padding, y0)
      ctx.lineTo(width - padding, y0)
      ctx.stroke()
    }
    ctx.setLineDash([])

    // Draw points
    points.forEach((point, idx) => {
      const screenX = toScreenX(point.x)
      const screenY = toScreenY(point.y)

      ctx.fillStyle = ['#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'][idx % 5]
      ctx.beginPath()
      ctx.arc(screenX, screenY, 6, 0, 2 * Math.PI)
      ctx.fill()
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 2
      ctx.stroke()

      if (point.label) {
        ctx.fillStyle = '#000000'
        ctx.font = '12px sans-serif'
        ctx.fillText(point.label, screenX + 10, screenY - 10)
      }
    })

    // Draw axis labels
    ctx.fillStyle = '#000000'
    ctx.font = '14px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('x', width - padding + 20, height - padding + 5)
    ctx.save()
    ctx.translate(padding - 30, height / 2)
    ctx.rotate(-Math.PI / 2)
    ctx.fillText('y', 0, 0)
    ctx.restore()

    // Draw title
    if (title) {
      ctx.font = 'bold 16px sans-serif'
      ctx.fillText(title, width / 2, padding - 20)
    }

    // Draw scale labels
    ctx.font = '12px sans-serif'
    ctx.textAlign = 'center'
    for (let i = 0; i <= 5; i++) {
      const x = xRange[0] + (i / 5) * (xRange[1] - xRange[0])
      const screenX = toScreenX(x)
      ctx.fillText(x.toFixed(1), screenX, height - padding + 20)
    }

    ctx.textAlign = 'right'
    for (let i = 0; i <= 5; i++) {
      const y = actualYRange[0] + (i / 5) * (actualYRange[1] - actualYRange[0])
      const screenY = toScreenY(y)
      ctx.fillText(y.toFixed(1), padding - 10, screenY + 5)
    }
  }, [functionStr, points, xRange, yRange, title])

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={500}
      className="w-full h-auto border rounded-lg bg-white"
    />
  )
}

function evaluateFunction(expr: string, xVal: number): number {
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
  return func(xVal)
}

export default GraphVisualizer
