import { useRef, useEffect, useCallback } from 'react';
import type { Point, Stroke } from '../recognition/types';
import './DrawingCanvas.css';

interface DrawingCanvasProps {
  strokes: Stroke[];
  onStrokeComplete: (stroke: Stroke) => void;
  disabled?: boolean;
  guideCharacter?: string;
}

export function DrawingCanvas({ strokes, onStrokeComplete, disabled = false, guideCharacter }: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const currentStroke = useRef<Point[]>([]);
  const isDrawing = useRef(false);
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

    // Draw completed strokes
    ctx.strokeStyle = '#1a1a2e';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const stroke of strokes) {
      if (stroke.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(stroke[0]!.x, stroke[0]!.y);
      for (let i = 1; i < stroke.length; i++) {
        ctx.lineTo(stroke[i]!.x, stroke[i]!.y);
      }
      ctx.stroke();
    }

    // Draw current in-progress stroke
    if (currentStroke.current.length >= 2) {
      ctx.strokeStyle = '#4a6fa5';
      ctx.beginPath();
      ctx.moveTo(currentStroke.current[0]!.x, currentStroke.current[0]!.y);
      for (let i = 1; i < currentStroke.current.length; i++) {
        ctx.lineTo(currentStroke.current[i]!.x, currentStroke.current[i]!.y);
      }
      ctx.stroke();
    }
  }, [strokes, guideCharacter]);

  // Resize canvas to match container
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const resize = () => {
      const size = Math.min(container.clientWidth, 400);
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
    currentStroke.current = [getCanvasPoint(e)];
  }, [disabled, getCanvasPoint]);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current || disabled) return;
    e.preventDefault();
    currentStroke.current.push(getCanvasPoint(e));
    redraw();
  }, [disabled, getCanvasPoint, redraw]);

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current) return;
    e.preventDefault();
    isDrawing.current = false;
    if (currentStroke.current.length > 0) {
      onStrokeComplete([...currentStroke.current]);
    }
    currentStroke.current = [];
  }, [onStrokeComplete]);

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
