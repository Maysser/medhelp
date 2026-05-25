import * as React from "react";
import { useEffect, useRef } from "react";

// =====================================================
// NetworkBackground - Animation reseau cellulaire
// =====================================================
// Effet visuel : des points flottants connectes par des
// lignes lorsqu'ils sont proches.
//
// Couleur adaptable via la prop "color".
// Inspire des reseaux neuronaux et structures cellulaires.
// =====================================================

interface INetworkBackgroundProps {
  nodeCount?: number;           // Nombre de points (defaut: 50)
  connectionDistance?: number;  // Distance max pour connecter (defaut: 150)
  color?: string;               // Couleur des points et lignes
  speed?: number;               // Vitesse des points (defaut: 0.3)
}

// Type pour un noeud
interface INode {
  x: number;
  y: number;
  vx: number;  // velocite X
  vy: number;  // velocite Y
  radius: number;
}

// Helper : convertir couleur hex en rgb (pour les transparences)
const hexToRgb = (hex: string): string => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return "0, 120, 212";  // bleu par defaut si erreur
  const r = parseInt(result[1], 16);
  const g = parseInt(result[2], 16);
  const b = parseInt(result[3], 16);
  return r + ", " + g + ", " + b;
};

// =====================================================
// COMPOSANT PRINCIPAL
// =====================================================
export const NetworkBackground: React.FC<INetworkBackgroundProps> = ({
  nodeCount = 50,
  connectionDistance = 150,
  color = "#0078D4",
  speed = 0.3
}) => {
  // References pour acceder au DOM
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const nodesRef = useRef<INode[]>([]);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Convertir la couleur hex en rgb pour les transparences
    const rgbColor = hexToRgb(color);

    // -----------------------------------------------------
    // INITIALISATION DU CANVAS
    // -----------------------------------------------------
    const initCanvas = (): void => {
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };

    // -----------------------------------------------------
    // CREATION DES NOEUDS (positions et vitesses aleatoires)
    // -----------------------------------------------------
    const initNodes = (): void => {
      const nodes: INode[] = [];
      for (let i = 0; i < nodeCount; i++) {
        nodes.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * speed,
          vy: (Math.random() - 0.5) * speed,
          radius: Math.random() * 3 + 1  // entre 1 et 4 pixels
        });
      }
      nodesRef.current = nodes;
    };

    initCanvas();
    initNodes();

    // -----------------------------------------------------
    // BOUCLE D'ANIMATION (60 FPS)
    // -----------------------------------------------------
    const animate = (): void => {
      // Effacer tout le canvas a chaque frame
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const nodes = nodesRef.current;

      // 1. DESSINER LES LIGNES entre noeuds proches
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          // Si les noeuds sont proches, on les connecte
          if (distance < connectionDistance) {
            // Plus c'est proche, plus la ligne est opaque
            const opacity = (1 - distance / connectionDistance) * 0.3;
            ctx.strokeStyle = "rgba(" + rgbColor + ", " + opacity + ")";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }

      // 2. DESSINER LES NOEUDS et les bouger
      nodes.forEach((node) => {
        // Mettre a jour la position
        node.x += node.vx;
        node.y += node.vy;

        // Rebondir sur les bords
        if (node.x < 0 || node.x > canvas.width) node.vx *= -1;
        if (node.y < 0 || node.y > canvas.height) node.vy *= -1;

        // Garder dans les limites du canvas
        node.x = Math.max(0, Math.min(canvas.width, node.x));
        node.y = Math.max(0, Math.min(canvas.height, node.y));

        // Dessiner le point central
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.6;
        ctx.fill();

        // Dessiner le halo lumineux autour du point
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius * 2, 0, Math.PI * 2);
        const gradient = ctx.createRadialGradient(
          node.x, node.y, 0,
          node.x, node.y, node.radius * 2
        );
        gradient.addColorStop(0, "rgba(" + rgbColor + ", 0.3)");
        gradient.addColorStop(1, "rgba(" + rgbColor + ", 0)");
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      // Demander la prochaine frame
      animationRef.current = requestAnimationFrame(animate);
    };

    // Demarrer l'animation
    animate();

    // -----------------------------------------------------
    // GESTION DU REDIMENSIONNEMENT
    // -----------------------------------------------------
    const handleResize = (): void => {
      initCanvas();
      initNodes();
    };
    window.addEventListener("resize", handleResize);

    // -----------------------------------------------------
    // CLEANUP au demontage du composant
    // -----------------------------------------------------
    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener("resize", handleResize);
    };
  }, [nodeCount, connectionDistance, color, speed]);

  return (
    <div
      ref={containerRef}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: "hidden",
        pointerEvents: "none",  // ne bloque pas les clics
        zIndex: 0
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: "100%",
          height: "100%",
          display: "block"
        }}
      />
    </div>
  );
};
