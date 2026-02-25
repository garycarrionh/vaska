import { useEffect, useRef } from 'react';

interface Ingredient {
  x: number;
  y: number;
  size: number;
  rotation: number;
  speedX: number;
  speedY: number;
  rotationSpeed: number;
  opacity: number;
  type: 'egg' | 'milk' | 'cheese' | 'sugar' | 'vanilla';
}

export function CheeseBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ingredients = useRef<Ingredient[]>([]);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Initialize ingredients
    const initIngredients = () => {
      ingredients.current = [];
      const types: Ingredient['type'][] = ['egg', 'milk', 'cheese', 'sugar', 'vanilla'];
      
      for (let i = 0; i < 20; i++) {
        ingredients.current.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: 25 + Math.random() * 35,
          rotation: Math.random() * Math.PI * 2,
          speedX: (Math.random() - 0.5) * 0.4,
          speedY: (Math.random() - 0.5) * 0.4,
          rotationSpeed: (Math.random() - 0.5) * 0.015,
          opacity: 0.04 + Math.random() * 0.04,
          type: types[Math.floor(Math.random() * types.length)],
        });
      }
    };

    initIngredients();

    const drawEgg = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, rotation: number, opacity: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.globalAlpha = opacity;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1.5;
      
      // Draw egg shape
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.6, size * 0.8, 0, 0, Math.PI * 2);
      ctx.stroke();
      
      ctx.restore();
    };

    const drawMilk = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, rotation: number, opacity: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.globalAlpha = opacity;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1.5;
      
      // Draw milk carton/bottle shape
      ctx.beginPath();
      ctx.moveTo(-size * 0.4, -size * 0.6);
      ctx.lineTo(size * 0.4, -size * 0.6);
      ctx.lineTo(size * 0.5, size * 0.4);
      ctx.lineTo(-size * 0.5, size * 0.4);
      ctx.closePath();
      ctx.stroke();
      
      // Milk drop
      ctx.beginPath();
      ctx.arc(size * 0.3, size * 0.7, size * 0.15, 0, Math.PI * 2);
      ctx.stroke();
      
      ctx.restore();
    };

    const drawCheese = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, rotation: number, opacity: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.globalAlpha = opacity;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1.5;
      
      // Draw cheese wedge
      ctx.beginPath();
      ctx.moveTo(0, -size / 2);
      ctx.lineTo(size / 2, size / 4);
      ctx.lineTo(-size / 2, size / 4);
      ctx.closePath();
      ctx.stroke();
      
      // Cheese holes
      ctx.beginPath();
      ctx.arc(-size / 6, 0, size / 8, 0, Math.PI * 2);
      ctx.stroke();
      
      ctx.beginPath();
      ctx.arc(size / 6, -size / 8, size / 10, 0, Math.PI * 2);
      ctx.stroke();
      
      ctx.restore();
    };

    const drawSugar = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, rotation: number, opacity: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.globalAlpha = opacity;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1.5;
      
      // Draw sugar cube
      ctx.beginPath();
      ctx.rect(-size / 2, -size / 2, size, size);
      ctx.stroke();
      
      // Sugar crystals (small dots)
      for (let i = 0; i < 5; i++) {
        const cx = (Math.random() - 0.5) * size * 0.8;
        const cy = (Math.random() - 0.5) * size * 0.8;
        ctx.beginPath();
        ctx.arc(cx, cy, 2, 0, Math.PI * 2);
        ctx.fillStyle = '#000000';
        ctx.fill();
      }
      
      ctx.restore();
    };

    const drawVanilla = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, rotation: number, opacity: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.globalAlpha = opacity;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1.5;
      
      // Draw vanilla pod
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.25, size * 0.7, 0, 0, Math.PI * 2);
      ctx.stroke();
      
      // Lines on vanilla pod
      ctx.beginPath();
      ctx.moveTo(-size * 0.1, -size * 0.5);
      ctx.lineTo(-size * 0.1, size * 0.5);
      ctx.stroke();
      
      ctx.beginPath();
      ctx.moveTo(size * 0.1, -size * 0.5);
      ctx.lineTo(size * 0.1, size * 0.5);
      ctx.stroke();
      
      ctx.restore();
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ingredients.current.forEach((ingredient) => {
        // Update position
        ingredient.x += ingredient.speedX;
        ingredient.y += ingredient.speedY;
        ingredient.rotation += ingredient.rotationSpeed;

        // Wrap around screen
        if (ingredient.x < -ingredient.size) ingredient.x = canvas.width + ingredient.size;
        if (ingredient.x > canvas.width + ingredient.size) ingredient.x = -ingredient.size;
        if (ingredient.y < -ingredient.size) ingredient.y = canvas.height + ingredient.size;
        if (ingredient.y > canvas.height + ingredient.size) ingredient.y = -ingredient.size;

        // Draw based on type
        switch (ingredient.type) {
          case 'egg':
            drawEgg(ctx, ingredient.x, ingredient.y, ingredient.size, ingredient.rotation, ingredient.opacity);
            break;
          case 'milk':
            drawMilk(ctx, ingredient.x, ingredient.y, ingredient.size, ingredient.rotation, ingredient.opacity);
            break;
          case 'cheese':
            drawCheese(ctx, ingredient.x, ingredient.y, ingredient.size, ingredient.rotation, ingredient.opacity);
            break;
          case 'sugar':
            drawSugar(ctx, ingredient.x, ingredient.y, ingredient.size, ingredient.rotation, ingredient.opacity);
            break;
          case 'vanilla':
            drawVanilla(ctx, ingredient.x, ingredient.y, ingredient.size, ingredient.rotation, ingredient.opacity);
            break;
        }
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ background: 'transparent' }}
    />
  );
}
