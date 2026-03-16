import { useRef, useEffect, useCallback } from 'react';
import type { Point, Stroke } from '../recognition/types';
import './DrawingCanvas.css';

interface DrawingCanvasProps {
  strokes: Stroke[];
  onStrokeComplete: (stroke: Stroke) => void;
  onTap?: () => void;
  disabled?: boolean;
  guideCharacter?: string;
  showGuide?: boolean;
  inkColor?: string;
}

/** Draw a single stroke with ink-brush taper (thick start → thin end). */
function drawInkStroke(ctx: CanvasRenderingContext2D, points: Point[], color: string) {
  if (points.length < 2) return;
  const maxWidth = 6;
  const minWidth = 1.5;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 1; i < points.length; i++) {
    const t = i / (points.length - 1); // 0 at start, 1 at end
    ctx.lineWidth = maxWidth - (maxWidth - minWidth) * t;
    ctx.beginPath();
    ctx.moveTo(points[i - 1]!.x, points[i - 1]!.y);
    ctx.lineTo(points[i]!.x, points[i]!.y);
    ctx.stroke();
  }
}

export function DrawingCanvas({ strokes, onStrokeComplete, onTap, disabled = false, guideCharacter, showGuide = true, inkColor }: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const currentStroke = useRef<Point[]>([]);
  const isDrawing = useRef(false);
  const hasMoved = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const getCanvasPoint = useCallback((e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  }, []);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (showGuide) {
      // Draw guide character
      if (guideCharacter) {
        ctx.fillStyle = 'rgba(200, 200, 200, 0.3)';
        ctx.font = `${Math.floor(canvas.width * 0.7)}px "Noto Sans JP", "Hiragino Sans", "Yu Gothic", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(guideCharacter, canvas.width / 2, canvas.height / 2);
      }

      // Draw grid lines
      ctx.strokeStyle = 'rgba(200, 200, 200, 0.3)';
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(canvas.width / 2, 0);
      ctx.lineTo(canvas.width / 2, canvas.height);
      ctx.moveTo(0, canvas.height / 2);
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw completed strokes with ink-brush taper
    const strokeColor = inkColor ?? '#1a1a2e';
    for (const stroke of strokes) {
      drawInkStroke(ctx, stroke, strokeColor);
    }

    // Draw current in-progress stroke
    if (currentStroke.current.length >= 2) {
      drawInkStroke(ctx, currentStroke.current, inkColor ?? '#4a6fa5');
    }
  }, [strokes, guideCharacter, showGuide, inkColor]);

  // Resize canvas to match container (square, fitting available space)
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const resize = () => {
      const size = Math.min(container.clientWidth, container.clientHeight, 500);
      canvas.width = size;
      canvas.height = size;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      redraw();
    };

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [redraw]);

  // Redraw whenever strokes change
  useEffect(() => {
    redraw();
  }, [redraw]);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.setPointerCapture(e.pointerId);
    }
    isDrawing.current = true;
    hasMoved.current = false;
    currentStroke.current = [getCanvasPoint(e)];
  }, [disabled, getCanvasPoint]);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current || disabled) return;
    e.preventDefault();
    hasMoved.current = true;
    currentStroke.current.push(getCanvasPoint(e));
    redraw();
  }, [disabled, getCanvasPoint, redraw]);

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current) return;
    e.preventDefault();
    isDrawing.current = false;
    if (!hasMoved.current && currentStroke.current.length <= 1) {
      // This was a tap, not a stroke
      currentStroke.current = [];
      onTap?.();
      return;
    }
    if (currentStroke.current.length > 0) {
      onStrokeComplete([...currentStroke.current]);
    }
    currentStroke.current = [];
  }, [onStrokeComplete, onTap]);

  return (
    <div className="drawing-canvas-container" ref={containerRef}>
      <canvas
        ref={canvasRef}
        className="drawing-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        data-testid="drawing-canvas"
      />
    </div>
  );
}
