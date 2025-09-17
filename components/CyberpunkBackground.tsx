import React, { useRef, useEffect } from 'react';

export const CyberpunkBackground: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animationFrameId = useRef<number | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = window.innerWidth;
        let height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
        
        const style = getComputedStyle(document.documentElement);
        const wireframeColor = style.getPropertyValue('--wireframe-color').trim() || '#9400D3';
        const backgroundColor = style.getPropertyValue('--background-color').trim();
        const glowColor = style.getPropertyValue('--glow-color').trim();
        
        const t = (1 + Math.sqrt(5)) / 2;

        const vertices = [
            [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
            [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
            [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]
        ];

        const edges = [
            [0, 11], [0, 5], [0, 1], [0, 7], [0, 10], [1, 5], [1, 9], [1, 7], [1, 8],
            [2, 3], [2, 4], [2, 6], [2, 11], [2, 10], [3, 4], [3, 9], [3, 8], [3, 6],
            [4, 11], [4, 5], [4, 9], [5, 9], [5, 11], [6, 10], [6, 7], [6, 8], [7, 10],
            [7, 8], [8, 9], [10, 11]
        ];
        
        let angleX = 0;
        let angleY = 0;
        let time = 0;
        const fov = 300;
        const scaleFactor = 175;

        const project = (x: number, y: number, z: number): [number, number] => {
            const scale = fov / (fov + z);
            return [width / 2 + x * scale, height / 2 + y * scale];
        };
        
        const draw = () => {
            time += 0.01;
            ctx.fillStyle = backgroundColor;
            ctx.fillRect(0, 0, width, height);

            angleX += 0.001;
            angleY += 0.002;

            const rotationX = [
                [1, 0, 0],
                [0, Math.cos(angleX), -Math.sin(angleX)],
                [0, Math.sin(angleX), Math.cos(angleX)]
            ];

            const rotationY = [
                [Math.cos(angleY), 0, Math.sin(angleY)],
                [0, 1, 0],
                [-Math.sin(angleY), 0, Math.cos(angleY)]
            ];
            
            const multiply = (matrix: number[][], vec: number[]): number[] => [
                matrix[0][0] * vec[0] + matrix[0][1] * vec[1] + matrix[0][2] * vec[2],
                matrix[1][0] * vec[0] + matrix[1][1] * vec[1] + matrix[1][2] * vec[2],
                matrix[2][0] * vec[0] + matrix[2][1] * vec[1] + matrix[2][2] * vec[2]
            ];
            
            // Draw grid
            ctx.strokeStyle = wireframeColor;
            ctx.lineWidth = 0.5;
            ctx.shadowBlur = 5 + Math.sin(time) * 3;
            ctx.shadowColor = glowColor;
            const gridSize = 50;
            const gridZ = 200 + Math.sin(time / 5) * 50; // Animate grid depth

            for(let i = -10; i <= 10; i++) {
                const rotatedStartH = multiply(rotationY, multiply(rotationX, [-10 * gridSize, i * gridSize, gridZ]));
                const rotatedEndH = multiply(rotationY, multiply(rotationX, [10 * gridSize, i * gridSize, gridZ]));
                const [startXH, startYH] = project(rotatedStartH[0], rotatedStartH[1], rotatedStartH[2]);
                const [endXH, endYH] = project(rotatedEndH[0], rotatedEndH[1], rotatedEndH[2]);
                ctx.beginPath();
                ctx.moveTo(startXH, startYH);
                ctx.lineTo(endXH, endYH);
                ctx.stroke();

                const rotatedStartV = multiply(rotationY, multiply(rotationX, [i * gridSize, -10 * gridSize, gridZ]));
                const rotatedEndV = multiply(rotationY, multiply(rotationX, [i * gridSize, 10 * gridSize, gridZ]));
                const [startXV, startYV] = project(rotatedStartV[0], rotatedStartV[1], rotatedStartV[2]);
                const [endXV, endYV] = project(rotatedEndV[0], rotatedEndV[1], rotatedEndV[2]);
                ctx.beginPath();
                ctx.moveTo(startXV, startYV);
                ctx.lineTo(endXV, endYV);
                ctx.stroke();
            }

            // Draw Icosahedron
            const projectedVertices = vertices.map(v => {
                const scaled = [v[0] * scaleFactor, v[1] * scaleFactor, v[2] * scaleFactor];
                const rotated = multiply(rotationY, multiply(rotationX, scaled));
                return project(rotated[0], rotated[1], rotated[2] + 200);
            });
            
            ctx.strokeStyle = wireframeColor;
            ctx.lineWidth = 1.5;
            ctx.shadowBlur = 15 + Math.sin(time * 1.5) * 5;
            ctx.shadowColor = glowColor;
            
            edges.forEach(edge => {
                const [p1x, p1y] = projectedVertices[edge[0]];
                const [p2x, p2y] = projectedVertices[edge[1]];
                ctx.beginPath();
                ctx.moveTo(p1x, p1y);
                ctx.lineTo(p2x, p2y);
                ctx.stroke();
            });
            
            ctx.shadowBlur = 0;

            animationFrameId.current = window.requestAnimationFrame(draw);
        };
        
        draw();
        
        const handleResize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
        };
        
        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            if (animationFrameId.current) {
                window.cancelAnimationFrame(animationFrameId.current);
            }
        };
    }, []);

    return <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full bg-[var(--background-color)]" />;
};