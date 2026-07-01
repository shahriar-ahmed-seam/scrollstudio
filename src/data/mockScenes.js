/**
 * MockData — Realistic demo scenes for the Scrollytelling Animation Studio.
 *
 * Contains several complete "stories" with multiple sections, layers,
 * and keyframes that demonstrate the full capabilities of the engine.
 */

import { EasingPresets } from '../engine/CubicBezierEasing.js';

// ═══════════════════════════════════════════════════════════════════════════
//  SCENE 1 — "Product Launch" (Apple-style product reveal)
// ═══════════════════════════════════════════════════════════════════════════
export const productLaunchScene = {
  id: 'product-launch',
  name: 'Product Launch — AirPhone Pro',
  description: 'An Apple-style scroll-driven product reveal with dynamic text, parallax, and zoom effects.',
  author: 'Editorial Design Team',
  created: '2025-11-15T10:30:00Z',
  modified: '2026-02-28T14:22:00Z',
  totalScrollHeight: 12000,

  sections: [
    {
      id: 'hero-intro',
      title: 'Hero Introduction',
      scrollRunway: 3,
      background: 'linear-gradient(180deg, #000000 0%, #0a0a0a 100%)',
    },
    {
      id: 'feature-display',
      title: 'Display Feature',
      scrollRunway: 4,
      background: '#000000',
    },
    {
      id: 'feature-camera',
      title: 'Camera System',
      scrollRunway: 4,
      background: 'linear-gradient(180deg, #000000 0%, #0d1117 100%)',
    },
    {
      id: 'feature-chip',
      title: 'A20 Bionic Chip',
      scrollRunway: 3,
      background: '#0a0a0a',
    },
    {
      id: 'pricing-cta',
      title: 'Pricing & Call to Action',
      scrollRunway: 2,
      background: 'linear-gradient(180deg, #0a0a0a 0%, #1a1a2e 100%)',
    },
  ],

  layers: [
    // ── Hero Section Layers ──────────────────────────────────────────────
    {
      id: 'hero-bg-gradient',
      name: 'Hero Background Gradient',
      sectionId: 'hero-intro',
      type: 'shape',
      initialCSS: {
        position: 'absolute', top: '0', left: '0', width: '100%', height: '100%',
        background: 'radial-gradient(ellipse at 50% 50%, #1a1a3e 0%, #000 70%)',
        zIndex: '0',
      },
      keyframes: [
        {
          scrollPercent: 0,
          easing: 'smooth',
          properties: { opacity: 1, transform: 'scale(1)' },
        },
        {
          scrollPercent: 50,
          easing: 'ease',
          properties: { opacity: 0.8, transform: 'scale(1.2)' },
        },
        {
          scrollPercent: 100,
          easing: 'easeOut',
          properties: { opacity: 0, transform: 'scale(1.5)' },
        },
      ],
    },
    {
      id: 'hero-title',
      name: 'Product Title',
      sectionId: 'hero-intro',
      type: 'text',
      content: 'AirPhone Pro',
      initialCSS: {
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        fontSize: '96px', fontWeight: '700', color: '#ffffff',
        letterSpacing: '-2px', fontFamily: 'SF Pro Display, -apple-system, sans-serif',
        textAlign: 'center', whiteSpace: 'nowrap', zIndex: '10',
      },
      keyframes: [
        {
          scrollPercent: 0,
          easing: 'scrollReveal',
          properties: {
            opacity: 0,
            transform: 'translate(-50%, -50%) translateY(60px) scale(0.8)',
          },
        },
        {
          scrollPercent: 15,
          easing: 'smooth',
          properties: {
            opacity: 1,
            transform: 'translate(-50%, -50%) translateY(0px) scale(1)',
          },
        },
        {
          scrollPercent: 60,
          easing: 'ease',
          properties: {
            opacity: 1,
            transform: 'translate(-50%, -50%) translateY(0px) scale(1)',
          },
        },
        {
          scrollPercent: 85,
          easing: 'easeIn',
          properties: {
            opacity: 0,
            transform: 'translate(-50%, -50%) translateY(-120px) scale(1.4)',
            letterSpacing: '20px',
          },
        },
      ],
    },
    {
      id: 'hero-subtitle',
      name: 'Hero Subtitle',
      sectionId: 'hero-intro',
      type: 'text',
      content: 'The future of communication. Redesigned.',
      initialCSS: {
        position: 'absolute', top: '58%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '24px', fontWeight: '300', color: 'rgba(255,255,255,0.7)',
        fontFamily: 'SF Pro Display, -apple-system, sans-serif',
        textAlign: 'center', zIndex: '10',
      },
      keyframes: [
        {
          scrollPercent: 0,
          easing: 'scrollReveal',
          properties: {
            opacity: 0,
            transform: 'translateX(-50%) translateY(40px)',
          },
        },
        {
          scrollPercent: 20,
          easing: 'smooth',
          properties: {
            opacity: 1,
            transform: 'translateX(-50%) translateY(0px)',
          },
        },
        {
          scrollPercent: 55,
          easing: 'ease',
          properties: {
            opacity: 1,
            transform: 'translateX(-50%) translateY(0px)',
          },
        },
        {
          scrollPercent: 80,
          easing: 'easeIn',
          properties: {
            opacity: 0,
            transform: 'translateX(-50%) translateY(-80px)',
          },
        },
      ],
    },
    {
      id: 'hero-phone-mockup',
      name: 'Phone Mockup',
      sectionId: 'hero-intro',
      type: 'shape',
      initialCSS: {
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '280px', height: '560px',
        borderRadius: '40px', border: '3px solid rgba(255,255,255,0.15)',
        background: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
        boxShadow: '0 0 80px rgba(100, 100, 255, 0.15), inset 0 0 40px rgba(255,255,255,0.05)',
        zIndex: '5',
      },
      keyframes: [
        {
          scrollPercent: 0,
          easing: 'springy',
          properties: {
            opacity: 0,
            transform: 'translate(-50%, -50%) translateY(200px) scale(0.6) rotateX(15deg)',
          },
        },
        {
          scrollPercent: 25,
          easing: 'smooth',
          properties: {
            opacity: 1,
            transform: 'translate(-50%, -50%) translateY(0px) scale(1) rotateX(0deg)',
          },
        },
        {
          scrollPercent: 60,
          easing: 'dramaticOut',
          properties: {
            opacity: 1,
            transform: 'translate(-50%, -50%) translateY(-20px) scale(1.05) rotateX(0deg)',
          },
        },
        {
          scrollPercent: 100,
          easing: 'easeIn',
          properties: {
            opacity: 0.3,
            transform: 'translate(-50%, -50%) translateY(-300px) scale(2.5) rotateX(0deg)',
          },
        },
      ],
    },
    {
      id: 'hero-particles-1',
      name: 'Particle Field (Left)',
      sectionId: 'hero-intro',
      type: 'shape',
      initialCSS: {
        position: 'absolute', top: '20%', left: '10%',
        width: '8px', height: '8px', borderRadius: '50%',
        background: 'rgba(100, 149, 237, 0.6)',
        boxShadow: '0 0 20px rgba(100, 149, 237, 0.4)',
        zIndex: '2',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'linear', properties: { opacity: 0, transform: 'translateY(0px)' } },
        { scrollPercent: 20, easing: 'ease', properties: { opacity: 0.8, transform: 'translateY(-30px)' } },
        { scrollPercent: 60, easing: 'ease', properties: { opacity: 0.6, transform: 'translateY(-100px)' } },
        { scrollPercent: 100, easing: 'ease', properties: { opacity: 0, transform: 'translateY(-200px)' } },
      ],
    },
    {
      id: 'hero-particles-2',
      name: 'Particle Field (Right)',
      sectionId: 'hero-intro',
      type: 'shape',
      initialCSS: {
        position: 'absolute', top: '35%', right: '15%',
        width: '6px', height: '6px', borderRadius: '50%',
        background: 'rgba(255, 107, 107, 0.5)',
        boxShadow: '0 0 15px rgba(255, 107, 107, 0.3)',
        zIndex: '2',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'linear', properties: { opacity: 0, transform: 'translateY(20px)' } },
        { scrollPercent: 30, easing: 'ease', properties: { opacity: 0.7, transform: 'translateY(-50px)' } },
        { scrollPercent: 70, easing: 'ease', properties: { opacity: 0.4, transform: 'translateY(-150px)' } },
        { scrollPercent: 100, easing: 'ease', properties: { opacity: 0, transform: 'translateY(-250px)' } },
      ],
    },

    // ── Display Feature Section ──────────────────────────────────────────
    {
      id: 'display-headline',
      name: 'Display Headline',
      sectionId: 'feature-display',
      type: 'text',
      content: 'Super Retina XDR',
      initialCSS: {
        position: 'absolute', top: '15%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '72px', fontWeight: '700', color: '#ffffff',
        fontFamily: 'SF Pro Display, -apple-system, sans-serif',
        textAlign: 'center', zIndex: '10',
      },
      keyframes: [
        {
          scrollPercent: 0,
          easing: 'scrollReveal',
          properties: { opacity: 0, transform: 'translateX(-50%) translateY(80px)' },
        },
        {
          scrollPercent: 15,
          easing: 'smooth',
          properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' },
        },
        {
          scrollPercent: 70,
          easing: 'ease',
          properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' },
        },
        {
          scrollPercent: 90,
          easing: 'easeIn',
          properties: { opacity: 0, transform: 'translateX(-50%) translateY(-60px)' },
        },
      ],
    },
    {
      id: 'display-subtext',
      name: 'Display Description',
      sectionId: 'feature-display',
      type: 'text',
      content: '6.9" all-screen OLED display. 2,000 nits peak brightness. ProMotion 120Hz.',
      initialCSS: {
        position: 'absolute', top: '25%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '20px', fontWeight: '300', color: 'rgba(255,255,255,0.65)',
        fontFamily: 'SF Pro Display, -apple-system, sans-serif',
        textAlign: 'center', maxWidth: '600px', lineHeight: '1.6', zIndex: '10',
      },
      keyframes: [
        {
          scrollPercent: 0,
          easing: 'scrollReveal',
          properties: { opacity: 0, transform: 'translateX(-50%) translateY(60px)' },
        },
        {
          scrollPercent: 20,
          easing: 'smooth',
          properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' },
        },
        {
          scrollPercent: 65,
          easing: 'ease',
          properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' },
        },
        {
          scrollPercent: 85,
          easing: 'easeIn',
          properties: { opacity: 0, transform: 'translateX(-50%) translateY(-40px)' },
        },
      ],
    },
    {
      id: 'display-screen-glow',
      name: 'Screen Glow Effect',
      sectionId: 'feature-display',
      type: 'shape',
      initialCSS: {
        position: 'absolute', top: '40%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '320px', height: '600px',
        borderRadius: '36px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        zIndex: '3',
      },
      keyframes: [
        {
          scrollPercent: 0,
          easing: 'dramaticOut',
          properties: {
            opacity: 0, transform: 'translate(-50%, -50%) scale(0.5)',
            filter: 'blur(30px) brightness(0.5)',
          },
        },
        {
          scrollPercent: 25,
          easing: 'smooth',
          properties: {
            opacity: 0.9, transform: 'translate(-50%, -50%) scale(1)',
            filter: 'blur(0px) brightness(1)',
          },
        },
        {
          scrollPercent: 50,
          easing: 'ease',
          properties: {
            opacity: 1, transform: 'translate(-50%, -50%) scale(1.02)',
            filter: 'blur(0px) brightness(1.1)',
          },
        },
        {
          scrollPercent: 75,
          easing: 'ease',
          properties: {
            opacity: 1, transform: 'translate(-50%, -50%) scale(1.3)',
            filter: 'blur(5px) brightness(1.3)',
          },
        },
        {
          scrollPercent: 100,
          easing: 'easeIn',
          properties: {
            opacity: 0, transform: 'translate(-50%, -50%) scale(2)',
            filter: 'blur(40px) brightness(2)',
          },
        },
      ],
    },
    {
      id: 'display-stat-nits',
      name: 'Nits Counter',
      sectionId: 'feature-display',
      type: 'text',
      content: '2,000 nits',
      initialCSS: {
        position: 'absolute', bottom: '20%', left: '20%',
        fontSize: '48px', fontWeight: '600', color: '#ffd700',
        fontFamily: 'SF Pro Display, -apple-system, sans-serif',
        zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-100px)' } },
        { scrollPercent: 30, easing: 'springy', properties: { opacity: 1, transform: 'translateX(0px)' } },
        { scrollPercent: 80, easing: 'ease', properties: { opacity: 1, transform: 'translateX(0px)' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, transform: 'translateX(-50px)' } },
      ],
    },
    {
      id: 'display-stat-hz',
      name: 'Refresh Rate Badge',
      sectionId: 'feature-display',
      type: 'text',
      content: '120 Hz',
      initialCSS: {
        position: 'absolute', bottom: '20%', right: '20%',
        fontSize: '48px', fontWeight: '600', color: '#00d4ff',
        fontFamily: 'SF Pro Display, -apple-system, sans-serif',
        zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(100px)' } },
        { scrollPercent: 35, easing: 'springy', properties: { opacity: 1, transform: 'translateX(0px)' } },
        { scrollPercent: 80, easing: 'ease', properties: { opacity: 1, transform: 'translateX(0px)' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, transform: 'translateX(50px)' } },
      ],
    },

    // ── Camera Section Layers ────────────────────────────────────────────
    {
      id: 'camera-headline',
      name: 'Camera Headline',
      sectionId: 'feature-camera',
      type: 'text',
      content: 'Pro Camera System',
      initialCSS: {
        position: 'absolute', top: '10%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '64px', fontWeight: '700', color: '#ffffff',
        fontFamily: 'SF Pro Display, -apple-system, sans-serif',
        textAlign: 'center', zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-50%) scale(0.8)' } },
        { scrollPercent: 12, easing: 'smooth', properties: { opacity: 1, transform: 'translateX(-50%) scale(1)' } },
        { scrollPercent: 75, easing: 'ease', properties: { opacity: 1, transform: 'translateX(-50%) scale(1)' } },
        { scrollPercent: 95, easing: 'easeIn', properties: { opacity: 0, transform: 'translateX(-50%) scale(1.1)' } },
      ],
    },
    {
      id: 'camera-lens-main',
      name: 'Main Lens (48MP)',
      sectionId: 'feature-camera',
      type: 'shape',
      initialCSS: {
        position: 'absolute', top: '50%', left: '30%',
        transform: 'translate(-50%, -50%)',
        width: '160px', height: '160px', borderRadius: '50%',
        background: 'radial-gradient(circle, #2d2d3a 0%, #1a1a2e 40%, #0f0f1a 70%, #000 100%)',
        border: '4px solid rgba(255,255,255,0.1)',
        boxShadow: '0 0 40px rgba(100,100,200,0.2), inset 0 0 60px rgba(0,0,0,0.5)',
        zIndex: '5',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'dramaticOut', properties: { opacity: 0, transform: 'translate(-50%, -50%) scale(0.3) rotate(-45deg)' } },
        { scrollPercent: 20, easing: 'springy', properties: { opacity: 1, transform: 'translate(-50%, -50%) scale(1) rotate(0deg)' } },
        { scrollPercent: 50, easing: 'ease', properties: { opacity: 1, transform: 'translate(-50%, -50%) scale(1.1) rotate(5deg)' } },
        { scrollPercent: 80, easing: 'ease', properties: { opacity: 1, transform: 'translate(-50%, -50%) scale(1) rotate(0deg)' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, transform: 'translate(-50%, -50%) scale(0.5) rotate(30deg)' } },
      ],
    },
    {
      id: 'camera-lens-ultra',
      name: 'Ultra Wide Lens (12MP)',
      sectionId: 'feature-camera',
      type: 'shape',
      initialCSS: {
        position: 'absolute', top: '35%', left: '55%',
        transform: 'translate(-50%, -50%)',
        width: '120px', height: '120px', borderRadius: '50%',
        background: 'radial-gradient(circle, #3d3d4a 0%, #2a2a3e 40%, #0f0f1a 80%)',
        border: '3px solid rgba(255,255,255,0.08)',
        boxShadow: '0 0 30px rgba(100,100,200,0.15)',
        zIndex: '5',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'dramaticOut', properties: { opacity: 0, transform: 'translate(-50%, -50%) scale(0.3) rotate(45deg)' } },
        { scrollPercent: 25, easing: 'springy', properties: { opacity: 1, transform: 'translate(-50%, -50%) scale(1) rotate(0deg)' } },
        { scrollPercent: 55, easing: 'ease', properties: { opacity: 1, transform: 'translate(-50%, -50%) scale(1.05) rotate(-3deg)' } },
        { scrollPercent: 85, easing: 'ease', properties: { opacity: 1, transform: 'translate(-50%, -50%) scale(1) rotate(0deg)' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, transform: 'translate(-50%, -50%) scale(0.5) rotate(-20deg)' } },
      ],
    },
    {
      id: 'camera-lens-tele',
      name: 'Telephoto Lens (12MP)',
      sectionId: 'feature-camera',
      type: 'shape',
      initialCSS: {
        position: 'absolute', top: '65%', left: '55%',
        transform: 'translate(-50%, -50%)',
        width: '120px', height: '120px', borderRadius: '50%',
        background: 'radial-gradient(circle, #3d3d4a 0%, #2a2a3e 40%, #0f0f1a 80%)',
        border: '3px solid rgba(255,255,255,0.08)',
        boxShadow: '0 0 30px rgba(100,100,200,0.15)',
        zIndex: '5',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'dramaticOut', properties: { opacity: 0, transform: 'translate(-50%, -50%) scale(0.3)' } },
        { scrollPercent: 30, easing: 'springy', properties: { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' } },
        { scrollPercent: 60, easing: 'ease', properties: { opacity: 1, transform: 'translate(-50%, -50%) scale(1.05)' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, transform: 'translate(-50%, -50%) scale(0.5)' } },
      ],
    },
    {
      id: 'camera-label-48mp',
      name: '48MP Label',
      sectionId: 'feature-camera',
      type: 'text',
      content: '48MP Main',
      initialCSS: {
        position: 'absolute', top: '50%', left: '12%',
        fontSize: '18px', fontWeight: '500', color: 'rgba(255,255,255,0.8)',
        fontFamily: 'SF Pro Text, -apple-system, sans-serif',
        zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-30px)' } },
        { scrollPercent: 25, easing: 'smooth', properties: { opacity: 1, transform: 'translateX(0px)' } },
        { scrollPercent: 80, easing: 'ease', properties: { opacity: 1, transform: 'translateX(0px)' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, transform: 'translateX(-20px)' } },
      ],
    },
    {
      id: 'camera-specs',
      name: 'Camera Specs Text',
      sectionId: 'feature-camera',
      type: 'text',
      content: 'Photonic Engine · Smart HDR 5 · Cinematic Mode 4K · ProRAW + ProRes',
      initialCSS: {
        position: 'absolute', bottom: '12%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '16px', fontWeight: '400', color: 'rgba(255,255,255,0.5)',
        fontFamily: 'SF Pro Text, -apple-system, sans-serif',
        textAlign: 'center', letterSpacing: '1px', zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-50%) translateY(30px)' } },
        { scrollPercent: 35, easing: 'smooth', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
        { scrollPercent: 80, easing: 'ease', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, transform: 'translateX(-50%) translateY(-20px)' } },
      ],
    },

    // ── Chip Section Layers ──────────────────────────────────────────────
    {
      id: 'chip-headline',
      name: 'Chip Headline',
      sectionId: 'feature-chip',
      type: 'text',
      content: 'A20 Bionic',
      initialCSS: {
        position: 'absolute', top: '12%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '80px', fontWeight: '700', color: '#ffffff',
        fontFamily: 'SF Pro Display, -apple-system, sans-serif',
        zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-50%) translateY(60px) scale(0.9)' } },
        { scrollPercent: 15, easing: 'smooth', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px) scale(1)' } },
        { scrollPercent: 70, easing: 'ease', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px) scale(1)' } },
        { scrollPercent: 95, easing: 'easeIn', properties: { opacity: 0, transform: 'translateX(-50%) translateY(-40px) scale(1.05)' } },
      ],
    },
    {
      id: 'chip-subtitle',
      name: 'Chip Subtitle',
      sectionId: 'feature-chip',
      type: 'text',
      content: 'The smartest chip ever in a smartphone.',
      initialCSS: {
        position: 'absolute', top: '24%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '22px', fontWeight: '300', color: 'rgba(255,255,255,0.6)',
        fontFamily: 'SF Pro Display, -apple-system, sans-serif',
        zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-50%) translateY(40px)' } },
        { scrollPercent: 20, easing: 'smooth', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
        { scrollPercent: 65, easing: 'ease', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
        { scrollPercent: 90, easing: 'easeIn', properties: { opacity: 0, transform: 'translateX(-50%) translateY(-30px)' } },
      ],
    },
    {
      id: 'chip-graphic',
      name: 'Chip 3D Graphic',
      sectionId: 'feature-chip',
      type: 'shape',
      initialCSS: {
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '200px', height: '200px', borderRadius: '24px',
        background: 'linear-gradient(135deg, #2d1b69 0%, #11998e 50%, #38ef7d 100%)',
        boxShadow: '0 0 100px rgba(56, 239, 125, 0.3), 0 0 40px rgba(17, 153, 142, 0.2)',
        zIndex: '5',
      },
      keyframes: [
        {
          scrollPercent: 0,
          easing: 'dramaticOut',
          properties: {
            opacity: 0,
            transform: 'translate(-50%, -50%) scale(0.2) rotate(-180deg)',
            filter: 'blur(20px)',
          },
        },
        {
          scrollPercent: 25,
          easing: 'springy',
          properties: {
            opacity: 1,
            transform: 'translate(-50%, -50%) scale(1) rotate(0deg)',
            filter: 'blur(0px)',
          },
        },
        {
          scrollPercent: 50,
          easing: 'ease',
          properties: {
            opacity: 1,
            transform: 'translate(-50%, -50%) scale(1.1) rotate(5deg)',
            filter: 'blur(0px)',
          },
        },
        {
          scrollPercent: 75,
          easing: 'ease',
          properties: {
            opacity: 1,
            transform: 'translate(-50%, -50%) scale(1) rotate(-5deg)',
            filter: 'blur(0px)',
          },
        },
        {
          scrollPercent: 100,
          easing: 'easeIn',
          properties: {
            opacity: 0,
            transform: 'translate(-50%, -50%) scale(0.5) rotate(90deg)',
            filter: 'blur(15px)',
          },
        },
      ],
    },
    {
      id: 'chip-stat-cpu',
      name: 'CPU Performance Badge',
      sectionId: 'feature-chip',
      type: 'text',
      content: '40% faster CPU',
      initialCSS: {
        position: 'absolute', top: '45%', left: '15%',
        fontSize: '28px', fontWeight: '600',
        color: '#38ef7d',
        fontFamily: 'SF Pro Display, -apple-system, sans-serif',
        zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-80px)' } },
        { scrollPercent: 30, easing: 'springy', properties: { opacity: 1, transform: 'translateX(0px)' } },
        { scrollPercent: 75, easing: 'ease', properties: { opacity: 1, transform: 'translateX(0px)' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, transform: 'translateX(-40px)' } },
      ],
    },
    {
      id: 'chip-stat-gpu',
      name: 'GPU Performance Badge',
      sectionId: 'feature-chip',
      type: 'text',
      content: '30% faster GPU',
      initialCSS: {
        position: 'absolute', top: '55%', right: '15%',
        fontSize: '28px', fontWeight: '600',
        color: '#11998e',
        fontFamily: 'SF Pro Display, -apple-system, sans-serif',
        zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(80px)' } },
        { scrollPercent: 35, easing: 'springy', properties: { opacity: 1, transform: 'translateX(0px)' } },
        { scrollPercent: 75, easing: 'ease', properties: { opacity: 1, transform: 'translateX(0px)' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, transform: 'translateX(40px)' } },
      ],
    },
    {
      id: 'chip-stat-neural',
      name: 'Neural Engine Badge',
      sectionId: 'feature-chip',
      type: 'text',
      content: '16-core Neural Engine',
      initialCSS: {
        position: 'absolute', bottom: '18%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '22px', fontWeight: '500',
        color: 'rgba(255,255,255,0.7)',
        fontFamily: 'SF Pro Display, -apple-system, sans-serif',
        zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-50%) translateY(40px)' } },
        { scrollPercent: 40, easing: 'smooth', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
        { scrollPercent: 80, easing: 'ease', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, transform: 'translateX(-50%) translateY(-20px)' } },
      ],
    },

    // ── Pricing / CTA Section ────────────────────────────────────────────
    {
      id: 'cta-headline',
      name: 'CTA Headline',
      sectionId: 'pricing-cta',
      type: 'text',
      content: 'Starting at $1,199',
      initialCSS: {
        position: 'absolute', top: '30%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '64px', fontWeight: '700', color: '#ffffff',
        fontFamily: 'SF Pro Display, -apple-system, sans-serif',
        textAlign: 'center', zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-50%) translateY(80px) scale(0.8)' } },
        { scrollPercent: 30, easing: 'smooth', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px) scale(1)' } },
        { scrollPercent: 100, easing: 'ease', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px) scale(1)' } },
      ],
    },
    {
      id: 'cta-button',
      name: 'Buy Button',
      sectionId: 'pricing-cta',
      type: 'shape',
      content: 'Buy Now',
      initialCSS: {
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        padding: '16px 48px',
        fontSize: '18px', fontWeight: '600', color: '#ffffff',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '30px', cursor: 'pointer',
        fontFamily: 'SF Pro Display, -apple-system, sans-serif',
        zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translate(-50%, -50%) translateY(60px) scale(0.8)' } },
        { scrollPercent: 40, easing: 'springy', properties: { opacity: 1, transform: 'translate(-50%, -50%) translateY(0px) scale(1)' } },
        { scrollPercent: 100, easing: 'ease', properties: { opacity: 1, transform: 'translate(-50%, -50%) translateY(0px) scale(1)' } },
      ],
    },
    {
      id: 'cta-footnote',
      name: 'Footnote',
      sectionId: 'pricing-cta',
      type: 'text',
      content: 'Available in Midnight, Starlight, Deep Purple, and Space Black.',
      initialCSS: {
        position: 'absolute', top: '62%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '14px', fontWeight: '400', color: 'rgba(255,255,255,0.4)',
        fontFamily: 'SF Pro Text, -apple-system, sans-serif',
        textAlign: 'center', zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-50%) translateY(30px)' } },
        { scrollPercent: 50, easing: 'smooth', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
        { scrollPercent: 100, easing: 'ease', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
      ],
    },
  ],
};


// ═══════════════════════════════════════════════════════════════════════════
//  SCENE 2 — "Climate Crisis" (NYT-style data journalism)
// ═══════════════════════════════════════════════════════════════════════════
export const climateStoryScene = {
  id: 'climate-crisis',
  name: 'The Burning Point — Climate Data Story',
  description: 'A New York Times-style interactive data story exploring global temperature rise, with animated charts and dramatic imagery.',
  author: 'Data Journalism Desk',
  created: '2025-09-20T08:00:00Z',
  modified: '2026-02-25T16:45:00Z',
  totalScrollHeight: 10000,

  sections: [
    {
      id: 'climate-opening',
      title: 'Opening Statement',
      scrollRunway: 3,
      background: 'linear-gradient(180deg, #0c1445 0%, #1a0a2e 100%)',
    },
    {
      id: 'climate-temp-rise',
      title: 'Temperature Rise Visualization',
      scrollRunway: 5,
      background: '#0c1445',
    },
    {
      id: 'climate-impact',
      title: 'Impact Stories',
      scrollRunway: 4,
      background: 'linear-gradient(180deg, #1a0a2e 0%, #2d0a0a 100%)',
    },
    {
      id: 'climate-action',
      title: 'Call to Action',
      scrollRunway: 2,
      background: 'linear-gradient(180deg, #0a2e1a 0%, #0c1445 100%)',
    },
  ],

  layers: [
    // ── Opening ──────────────────────────────────────────────────────────
    {
      id: 'climate-title',
      name: 'Main Headline',
      sectionId: 'climate-opening',
      type: 'text',
      content: 'The Burning Point',
      initialCSS: {
        position: 'absolute', top: '35%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '88px', fontWeight: '900', color: '#ff4444',
        fontFamily: '"NYT Cheltenham", Georgia, serif',
        textAlign: 'center', zIndex: '10',
        textShadow: '0 0 60px rgba(255, 68, 68, 0.4)',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-50%) translateY(100px)', color: 'rgba(255, 68, 68, 0.3)' } },
        { scrollPercent: 15, easing: 'smooth', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)', color: 'rgba(255, 68, 68, 1)' } },
        { scrollPercent: 60, easing: 'ease', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)', color: 'rgba(255, 68, 68, 1)' } },
        { scrollPercent: 90, easing: 'easeIn', properties: { opacity: 0, transform: 'translateX(-50%) translateY(-80px)', color: 'rgba(255, 200, 68, 1)' } },
      ],
    },
    {
      id: 'climate-deck',
      name: 'Deck / Subheadline',
      sectionId: 'climate-opening',
      type: 'text',
      content: 'Global temperatures have risen 1.2°C since pre-industrial times. Scientists say we have until 2030 to prevent catastrophic, irreversible change.',
      initialCSS: {
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '20px', fontWeight: '400', color: 'rgba(255,255,255,0.75)',
        fontFamily: '"NYT Imperial", Georgia, serif',
        textAlign: 'center', maxWidth: '680px', lineHeight: '1.7', zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-50%) translateY(60px)' } },
        { scrollPercent: 20, easing: 'smooth', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
        { scrollPercent: 55, easing: 'ease', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
        { scrollPercent: 85, easing: 'easeIn', properties: { opacity: 0, transform: 'translateX(-50%) translateY(-40px)' } },
      ],
    },
    {
      id: 'climate-byline',
      name: 'Byline',
      sectionId: 'climate-opening',
      type: 'text',
      content: 'By Sarah Chen and Marcus Williams · Published March 1, 2026',
      initialCSS: {
        position: 'absolute', top: '65%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '14px', fontWeight: '400', color: 'rgba(255,255,255,0.4)',
        fontFamily: '"NYT Franklin", Helvetica, sans-serif',
        textAlign: 'center', zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0 } },
        { scrollPercent: 25, easing: 'smooth', properties: { opacity: 1 } },
        { scrollPercent: 55, easing: 'ease', properties: { opacity: 1 } },
        { scrollPercent: 80, easing: 'easeIn', properties: { opacity: 0 } },
      ],
    },
    {
      id: 'climate-heat-overlay',
      name: 'Heat Gradient Overlay',
      sectionId: 'climate-opening',
      type: 'shape',
      initialCSS: {
        position: 'absolute', bottom: '0', left: '0', width: '100%', height: '40%',
        background: 'linear-gradient(0deg, rgba(255,68,68,0.15) 0%, transparent 100%)',
        zIndex: '1',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'linear', properties: { opacity: 0 } },
        { scrollPercent: 30, easing: 'ease', properties: { opacity: 1 } },
        { scrollPercent: 100, easing: 'ease', properties: { opacity: 0.5 } },
      ],
    },

    // ── Temperature Rise ─────────────────────────────────────────────────
    {
      id: 'temp-chart-axis',
      name: 'Temperature Y-Axis',
      sectionId: 'climate-temp-rise',
      type: 'shape',
      initialCSS: {
        position: 'absolute', top: '15%', left: '10%',
        width: '2px', height: '70%',
        background: 'rgba(255,255,255,0.2)',
        zIndex: '5',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'scaleY(0)' } },
        { scrollPercent: 10, easing: 'smooth', properties: { opacity: 1, transform: 'scaleY(1)' } },
        { scrollPercent: 90, easing: 'ease', properties: { opacity: 1, transform: 'scaleY(1)' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, transform: 'scaleY(0)' } },
      ],
    },
    {
      id: 'temp-bar-1850',
      name: 'Temp Bar 1850 (Baseline)',
      sectionId: 'climate-temp-rise',
      type: 'shape',
      initialCSS: {
        position: 'absolute', bottom: '18%', left: '15%',
        width: '30px', height: '0', borderRadius: '4px 4px 0 0',
        background: 'linear-gradient(0deg, #2196F3 0%, #42A5F5 100%)',
        zIndex: '6',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, height: '0px' } },
        { scrollPercent: 15, easing: 'springy', properties: { opacity: 1, height: '20px' } },
        { scrollPercent: 90, easing: 'ease', properties: { opacity: 1, height: '20px' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, height: '0px' } },
      ],
    },
    {
      id: 'temp-bar-1900',
      name: 'Temp Bar 1900 (+0.1°C)',
      sectionId: 'climate-temp-rise',
      type: 'shape',
      initialCSS: {
        position: 'absolute', bottom: '18%', left: '25%',
        width: '30px', height: '0', borderRadius: '4px 4px 0 0',
        background: 'linear-gradient(0deg, #29B6F6 0%, #4FC3F7 100%)',
        zIndex: '6',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, height: '0px' } },
        { scrollPercent: 20, easing: 'springy', properties: { opacity: 1, height: '30px' } },
        { scrollPercent: 90, easing: 'ease', properties: { opacity: 1, height: '30px' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, height: '0px' } },
      ],
    },
    {
      id: 'temp-bar-1950',
      name: 'Temp Bar 1950 (+0.3°C)',
      sectionId: 'climate-temp-rise',
      type: 'shape',
      initialCSS: {
        position: 'absolute', bottom: '18%', left: '35%',
        width: '30px', height: '0', borderRadius: '4px 4px 0 0',
        background: 'linear-gradient(0deg, #66BB6A 0%, #81C784 100%)',
        zIndex: '6',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, height: '0px' } },
        { scrollPercent: 25, easing: 'springy', properties: { opacity: 1, height: '60px' } },
        { scrollPercent: 90, easing: 'ease', properties: { opacity: 1, height: '60px' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, height: '0px' } },
      ],
    },
    {
      id: 'temp-bar-1980',
      name: 'Temp Bar 1980 (+0.5°C)',
      sectionId: 'climate-temp-rise',
      type: 'shape',
      initialCSS: {
        position: 'absolute', bottom: '18%', left: '45%',
        width: '30px', height: '0', borderRadius: '4px 4px 0 0',
        background: 'linear-gradient(0deg, #FFA726 0%, #FFB74D 100%)',
        zIndex: '6',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, height: '0px' } },
        { scrollPercent: 30, easing: 'springy', properties: { opacity: 1, height: '100px' } },
        { scrollPercent: 90, easing: 'ease', properties: { opacity: 1, height: '100px' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, height: '0px' } },
      ],
    },
    {
      id: 'temp-bar-2000',
      name: 'Temp Bar 2000 (+0.8°C)',
      sectionId: 'climate-temp-rise',
      type: 'shape',
      initialCSS: {
        position: 'absolute', bottom: '18%', left: '55%',
        width: '30px', height: '0', borderRadius: '4px 4px 0 0',
        background: 'linear-gradient(0deg, #EF5350 0%, #E57373 100%)',
        zIndex: '6',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, height: '0px' } },
        { scrollPercent: 35, easing: 'springy', properties: { opacity: 1, height: '160px' } },
        { scrollPercent: 90, easing: 'ease', properties: { opacity: 1, height: '160px' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, height: '0px' } },
      ],
    },
    {
      id: 'temp-bar-2020',
      name: 'Temp Bar 2020 (+1.1°C)',
      sectionId: 'climate-temp-rise',
      type: 'shape',
      initialCSS: {
        position: 'absolute', bottom: '18%', left: '65%',
        width: '30px', height: '0', borderRadius: '4px 4px 0 0',
        background: 'linear-gradient(0deg, #D32F2F 0%, #EF5350 100%)',
        zIndex: '6',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, height: '0px' } },
        { scrollPercent: 40, easing: 'springy', properties: { opacity: 1, height: '220px' } },
        { scrollPercent: 90, easing: 'ease', properties: { opacity: 1, height: '220px' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, height: '0px' } },
      ],
    },
    {
      id: 'temp-bar-2026',
      name: 'Temp Bar 2026 (+1.2°C)',
      sectionId: 'climate-temp-rise',
      type: 'shape',
      initialCSS: {
        position: 'absolute', bottom: '18%', left: '75%',
        width: '30px', height: '0', borderRadius: '4px 4px 0 0',
        background: 'linear-gradient(0deg, #B71C1C 0%, #D32F2F 100%)',
        boxShadow: '0 0 20px rgba(183, 28, 28, 0.5)',
        zIndex: '6',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, height: '0px' } },
        { scrollPercent: 45, easing: 'springy', properties: { opacity: 1, height: '250px' } },
        { scrollPercent: 90, easing: 'ease', properties: { opacity: 1, height: '250px' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, height: '0px' } },
      ],
    },
    {
      id: 'temp-chart-label',
      name: 'Chart Title',
      sectionId: 'climate-temp-rise',
      type: 'text',
      content: 'Global Average Temperature Anomaly (°C above baseline)',
      initialCSS: {
        position: 'absolute', top: '8%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '18px', fontWeight: '600', color: 'rgba(255,255,255,0.8)',
        fontFamily: '"NYT Franklin", Helvetica, sans-serif',
        textAlign: 'center', zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0 } },
        { scrollPercent: 10, easing: 'smooth', properties: { opacity: 1 } },
        { scrollPercent: 85, easing: 'ease', properties: { opacity: 1 } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0 } },
      ],
    },
    {
      id: 'temp-annotation',
      name: 'Annotation — Paris Agreement',
      sectionId: 'climate-temp-rise',
      type: 'text',
      content: '⚠ Paris Agreement target: +1.5°C',
      initialCSS: {
        position: 'absolute', top: '30%', right: '10%',
        fontSize: '16px', fontWeight: '500', color: '#ff9800',
        fontFamily: '"NYT Franklin", Helvetica, sans-serif',
        zIndex: '10',
        padding: '8px 16px', borderRadius: '6px',
        background: 'rgba(255, 152, 0, 0.1)',
        border: '1px solid rgba(255, 152, 0, 0.3)',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(40px)' } },
        { scrollPercent: 50, easing: 'smooth', properties: { opacity: 1, transform: 'translateX(0px)' } },
        { scrollPercent: 85, easing: 'ease', properties: { opacity: 1, transform: 'translateX(0px)' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, transform: 'translateX(20px)' } },
      ],
    },

    // ── Impact Section ───────────────────────────────────────────────────
    {
      id: 'impact-heading',
      name: 'Impact Section Title',
      sectionId: 'climate-impact',
      type: 'text',
      content: 'What +1.5°C Means',
      initialCSS: {
        position: 'absolute', top: '10%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '56px', fontWeight: '800', color: '#ffffff',
        fontFamily: '"NYT Cheltenham", Georgia, serif',
        textAlign: 'center', zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-50%) translateY(60px)' } },
        { scrollPercent: 12, easing: 'smooth', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
        { scrollPercent: 75, easing: 'ease', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
        { scrollPercent: 95, easing: 'easeIn', properties: { opacity: 0, transform: 'translateX(-50%) translateY(-40px)' } },
      ],
    },
    {
      id: 'impact-stat-1',
      name: 'Sea Level Stat',
      sectionId: 'climate-impact',
      type: 'text',
      content: '🌊 +0.77m sea level rise by 2100',
      initialCSS: {
        position: 'absolute', top: '30%', left: '15%',
        fontSize: '24px', fontWeight: '500', color: '#4fc3f7',
        fontFamily: '"NYT Franklin", Helvetica, sans-serif',
        zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-80px)' } },
        { scrollPercent: 20, easing: 'springy', properties: { opacity: 1, transform: 'translateX(0px)' } },
        { scrollPercent: 80, easing: 'ease', properties: { opacity: 1, transform: 'translateX(0px)' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, transform: 'translateX(-40px)' } },
      ],
    },
    {
      id: 'impact-stat-2',
      name: 'Species Extinction Stat',
      sectionId: 'climate-impact',
      type: 'text',
      content: '🦎 14% of species face extinction',
      initialCSS: {
        position: 'absolute', top: '42%', left: '15%',
        fontSize: '24px', fontWeight: '500', color: '#81c784',
        fontFamily: '"NYT Franklin", Helvetica, sans-serif',
        zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-80px)' } },
        { scrollPercent: 28, easing: 'springy', properties: { opacity: 1, transform: 'translateX(0px)' } },
        { scrollPercent: 80, easing: 'ease', properties: { opacity: 1, transform: 'translateX(0px)' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, transform: 'translateX(-40px)' } },
      ],
    },
    {
      id: 'impact-stat-3',
      name: 'Drought Stat',
      sectionId: 'climate-impact',
      type: 'text',
      content: '🔥 2× more frequent extreme droughts',
      initialCSS: {
        position: 'absolute', top: '54%', left: '15%',
        fontSize: '24px', fontWeight: '500', color: '#ffb74d',
        fontFamily: '"NYT Franklin", Helvetica, sans-serif',
        zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-80px)' } },
        { scrollPercent: 36, easing: 'springy', properties: { opacity: 1, transform: 'translateX(0px)' } },
        { scrollPercent: 80, easing: 'ease', properties: { opacity: 1, transform: 'translateX(0px)' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, transform: 'translateX(-40px)' } },
      ],
    },
    {
      id: 'impact-stat-4',
      name: 'Coral Reef Stat',
      sectionId: 'climate-impact',
      type: 'text',
      content: '🪸 70-90% of coral reefs destroyed',
      initialCSS: {
        position: 'absolute', top: '66%', left: '15%',
        fontSize: '24px', fontWeight: '500', color: '#ef5350',
        fontFamily: '"NYT Franklin", Helvetica, sans-serif',
        zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-80px)' } },
        { scrollPercent: 44, easing: 'springy', properties: { opacity: 1, transform: 'translateX(0px)' } },
        { scrollPercent: 80, easing: 'ease', properties: { opacity: 1, transform: 'translateX(0px)' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0, transform: 'translateX(-40px)' } },
      ],
    },
    {
      id: 'impact-globe',
      name: 'Warming Globe Visualization',
      sectionId: 'climate-impact',
      type: 'shape',
      initialCSS: {
        position: 'absolute', top: '45%', right: '15%',
        transform: 'translateY(-50%)',
        width: '250px', height: '250px', borderRadius: '50%',
        background: 'radial-gradient(circle at 40% 40%, #4fc3f7 0%, #0277bd 30%, #01579b 60%, #002f6c 100%)',
        boxShadow: '0 0 80px rgba(79, 195, 247, 0.3)',
        zIndex: '4',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'dramaticOut', properties: { opacity: 0, transform: 'translateY(-50%) scale(0.3)', backgroundColor: 'rgba(79, 195, 247, 1)' } },
        { scrollPercent: 20, easing: 'smooth', properties: { opacity: 1, transform: 'translateY(-50%) scale(1)', backgroundColor: 'rgba(79, 195, 247, 1)' } },
        { scrollPercent: 60, easing: 'ease', properties: { opacity: 1, transform: 'translateY(-50%) scale(1.05)', backgroundColor: 'rgba(255, 152, 0, 1)' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0.8, transform: 'translateY(-50%) scale(1.1)', backgroundColor: 'rgba(239, 83, 80, 1)' } },
      ],
    },

    // ── Action Section ───────────────────────────────────────────────────
    {
      id: 'action-heading',
      name: 'Action Headline',
      sectionId: 'climate-action',
      type: 'text',
      content: 'The window is closing.',
      initialCSS: {
        position: 'absolute', top: '30%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '52px', fontWeight: '800', color: '#ffffff',
        fontFamily: '"NYT Cheltenham", Georgia, serif',
        textAlign: 'center', zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-50%) translateY(60px)' } },
        { scrollPercent: 25, easing: 'smooth', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
        { scrollPercent: 100, easing: 'ease', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
      ],
    },
    {
      id: 'action-body',
      name: 'Action Body Text',
      sectionId: 'climate-action',
      type: 'text',
      content: 'Every fraction of a degree matters. The decisions made in the next four years will determine the trajectory of human civilization for centuries to come.',
      initialCSS: {
        position: 'absolute', top: '48%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '18px', fontWeight: '400', color: 'rgba(255,255,255,0.7)',
        fontFamily: '"NYT Imperial", Georgia, serif',
        textAlign: 'center', maxWidth: '600px', lineHeight: '1.8', zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-50%) translateY(40px)' } },
        { scrollPercent: 35, easing: 'smooth', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
        { scrollPercent: 100, easing: 'ease', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
      ],
    },
    {
      id: 'action-green-glow',
      name: 'Hope Green Glow',
      sectionId: 'climate-action',
      type: 'shape',
      initialCSS: {
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '400px', height: '400px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(56, 239, 125, 0.15) 0%, transparent 70%)',
        zIndex: '1',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'ease', properties: { opacity: 0, transform: 'translate(-50%, -50%) scale(0.5)' } },
        { scrollPercent: 40, easing: 'smooth', properties: { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' } },
        { scrollPercent: 100, easing: 'ease', properties: { opacity: 0.8, transform: 'translate(-50%, -50%) scale(1.5)' } },
      ],
    },
  ],
};


// ═══════════════════════════════════════════════════════════════════════════
//  SCENE 3 — "Space Exploration" (Immersive parallax journey)
// ═══════════════════════════════════════════════════════════════════════════
export const spaceJourneyScene = {
  id: 'space-journey',
  name: 'Beyond the Stars — A Journey Through Our Solar System',
  description: 'A cinematic parallax journey through space with layered depth, color transitions, and reveal animations.',
  author: 'Interactive Graphics Team',
  created: '2025-12-01T12:00:00Z',
  modified: '2026-02-27T09:15:00Z',
  totalScrollHeight: 15000,

  sections: [
    {
      id: 'space-launch',
      title: 'Launch Sequence',
      scrollRunway: 3,
      background: 'linear-gradient(180deg, #000011 0%, #000033 100%)',
    },
    {
      id: 'space-earth',
      title: 'Leaving Earth',
      scrollRunway: 3,
      background: '#000022',
    },
    {
      id: 'space-mars',
      title: 'Mars Approach',
      scrollRunway: 4,
      background: 'linear-gradient(180deg, #000022 0%, #1a0500 100%)',
    },
    {
      id: 'space-deep',
      title: 'Deep Space',
      scrollRunway: 3,
      background: '#000005',
    },
  ],

  layers: [
    // ── Launch Section ───────────────────────────────────────────────────
    {
      id: 'space-stars-bg',
      name: 'Star Field (Background)',
      sectionId: 'space-launch',
      type: 'shape',
      initialCSS: {
        position: 'absolute', top: '0', left: '0', width: '100%', height: '100%',
        background: 'radial-gradient(1px 1px at 20% 30%, white 50%, transparent 100%), radial-gradient(1px 1px at 70% 80%, white 50%, transparent 100%), radial-gradient(1px 1px at 40% 60%, white 50%, transparent 100%), radial-gradient(2px 2px at 80% 20%, rgba(255,255,255,0.8) 50%, transparent 100%), radial-gradient(1px 1px at 10% 90%, white 50%, transparent 100%)',
        zIndex: '1',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'linear', properties: { opacity: 0.3, transform: 'translateY(0px)' } },
        { scrollPercent: 50, easing: 'linear', properties: { opacity: 0.7, transform: 'translateY(-50px)' } },
        { scrollPercent: 100, easing: 'linear', properties: { opacity: 1, transform: 'translateY(-100px)' } },
      ],
    },
    {
      id: 'space-countdown-title',
      name: 'Mission Title',
      sectionId: 'space-launch',
      type: 'text',
      content: 'MISSION: BEYOND',
      initialCSS: {
        position: 'absolute', top: '25%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '72px', fontWeight: '900', color: '#ffffff',
        fontFamily: '"Space Grotesk", monospace',
        letterSpacing: '12px', textAlign: 'center', zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'typewriter', properties: { opacity: 0, transform: 'translateX(-50%) translateY(40px)', letterSpacing: '40px' } },
        { scrollPercent: 15, easing: 'smooth', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)', letterSpacing: '12px' } },
        { scrollPercent: 60, easing: 'ease', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)', letterSpacing: '12px' } },
        { scrollPercent: 90, easing: 'easeIn', properties: { opacity: 0, transform: 'translateX(-50%) translateY(-100px)', letterSpacing: '30px' } },
      ],
    },
    {
      id: 'space-countdown-sub',
      name: 'Mission Subtitle',
      sectionId: 'space-launch',
      type: 'text',
      content: 'A journey of 225 million kilometers begins with a single scroll.',
      initialCSS: {
        position: 'absolute', top: '40%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '18px', fontWeight: '300', color: 'rgba(255,255,255,0.5)',
        fontFamily: '"Space Grotesk", monospace',
        textAlign: 'center', zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-50%) translateY(30px)' } },
        { scrollPercent: 20, easing: 'smooth', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
        { scrollPercent: 55, easing: 'ease', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
        { scrollPercent: 85, easing: 'easeIn', properties: { opacity: 0, transform: 'translateX(-50%) translateY(-60px)' } },
      ],
    },
    {
      id: 'space-rocket',
      name: 'Rocket Icon',
      sectionId: 'space-launch',
      type: 'text',
      content: '🚀',
      initialCSS: {
        position: 'absolute', top: '60%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '80px', zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'ease', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px) scale(1)' } },
        { scrollPercent: 40, easing: 'accelerate', properties: { opacity: 1, transform: 'translateX(-50%) translateY(-100px) scale(1.2)' } },
        { scrollPercent: 80, easing: 'accelerate', properties: { opacity: 0.5, transform: 'translateX(-50%) translateY(-400px) scale(0.5)' } },
        { scrollPercent: 100, easing: 'accelerate', properties: { opacity: 0, transform: 'translateX(-50%) translateY(-600px) scale(0.1)' } },
      ],
    },

    // ── Earth Section ────────────────────────────────────────────────────
    {
      id: 'space-earth-globe',
      name: 'Earth (Receding)',
      sectionId: 'space-earth',
      type: 'shape',
      initialCSS: {
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '400px', height: '400px', borderRadius: '50%',
        background: 'radial-gradient(circle at 35% 35%, #4fc3f7 0%, #0277bd 30%, #01579b 60%, #002f6c 85%, #001529 100%)',
        boxShadow: '0 0 100px rgba(79, 195, 247, 0.4), inset -20px -20px 60px rgba(0,0,0,0.3)',
        zIndex: '5',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'smooth', properties: { opacity: 1, transform: 'translate(-50%, -50%) scale(1.5)' } },
        { scrollPercent: 30, easing: 'ease', properties: { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' } },
        { scrollPercent: 70, easing: 'ease', properties: { opacity: 0.8, transform: 'translate(-50%, -50%) scale(0.5)' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0.2, transform: 'translate(-50%, -50%) scale(0.1)' } },
      ],
    },
    {
      id: 'space-earth-label',
      name: 'Earth Label',
      sectionId: 'space-earth',
      type: 'text',
      content: 'Earth — Home',
      initialCSS: {
        position: 'absolute', top: '20%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '32px', fontWeight: '600', color: '#4fc3f7',
        fontFamily: '"Space Grotesk", monospace',
        textAlign: 'center', zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-50%) translateY(40px)' } },
        { scrollPercent: 15, easing: 'smooth', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
        { scrollPercent: 50, easing: 'ease', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
        { scrollPercent: 80, easing: 'easeIn', properties: { opacity: 0, transform: 'translateX(-50%) translateY(-30px)' } },
      ],
    },
    {
      id: 'space-distance-counter',
      name: 'Distance Counter',
      sectionId: 'space-earth',
      type: 'text',
      content: 'Distance from Earth',
      initialCSS: {
        position: 'absolute', bottom: '15%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '16px', fontWeight: '400', color: 'rgba(255,255,255,0.4)',
        fontFamily: '"Space Grotesk", monospace',
        textAlign: 'center', zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'ease', properties: { opacity: 0 } },
        { scrollPercent: 20, easing: 'ease', properties: { opacity: 1 } },
        { scrollPercent: 100, easing: 'ease', properties: { opacity: 0.6 } },
      ],
    },

    // ── Mars Section ─────────────────────────────────────────────────────
    {
      id: 'space-mars-globe',
      name: 'Mars (Approaching)',
      sectionId: 'space-mars',
      type: 'shape',
      initialCSS: {
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '350px', height: '350px', borderRadius: '50%',
        background: 'radial-gradient(circle at 40% 35%, #ef9a68 0%, #d84315 30%, #bf360c 60%, #8d2500 85%, #4e1600 100%)',
        boxShadow: '0 0 80px rgba(216, 67, 21, 0.3)',
        zIndex: '5',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'dramaticOut', properties: { opacity: 0, transform: 'translate(-50%, -50%) scale(0.05)' } },
        { scrollPercent: 20, easing: 'smooth', properties: { opacity: 0.5, transform: 'translate(-50%, -50%) scale(0.3)' } },
        { scrollPercent: 50, easing: 'ease', properties: { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' } },
        { scrollPercent: 80, easing: 'ease', properties: { opacity: 1, transform: 'translate(-50%, -50%) scale(1.8)' } },
        { scrollPercent: 100, easing: 'easeIn', properties: { opacity: 0.5, transform: 'translate(-50%, -50%) scale(3)' } },
      ],
    },
    {
      id: 'space-mars-label',
      name: 'Mars Label',
      sectionId: 'space-mars',
      type: 'text',
      content: 'Mars — The Red Planet',
      initialCSS: {
        position: 'absolute', top: '12%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '36px', fontWeight: '700', color: '#ef5350',
        fontFamily: '"Space Grotesk", monospace',
        textAlign: 'center', zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-50%) translateY(60px)' } },
        { scrollPercent: 20, easing: 'smooth', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
        { scrollPercent: 65, easing: 'ease', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
        { scrollPercent: 90, easing: 'easeIn', properties: { opacity: 0, transform: 'translateX(-50%) translateY(-40px)' } },
      ],
    },
    {
      id: 'space-mars-facts',
      name: 'Mars Facts',
      sectionId: 'space-mars',
      type: 'text',
      content: 'Average distance: 225M km · Gravity: 3.72 m/s² · Day length: 24h 37m',
      initialCSS: {
        position: 'absolute', bottom: '10%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '14px', fontWeight: '400', color: 'rgba(255,255,255,0.5)',
        fontFamily: '"Space Grotesk", monospace',
        textAlign: 'center', letterSpacing: '1px', zIndex: '10',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-50%) translateY(20px)' } },
        { scrollPercent: 30, easing: 'smooth', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
        { scrollPercent: 75, easing: 'ease', properties: { opacity: 1, transform: 'translateX(-50%) translateY(0px)' } },
        { scrollPercent: 95, easing: 'easeIn', properties: { opacity: 0, transform: 'translateX(-50%) translateY(-15px)' } },
      ],
    },

    // ── Deep Space ───────────────────────────────────────────────────────
    {
      id: 'space-deep-text',
      name: 'Deep Space Text',
      sectionId: 'space-deep',
      type: 'text',
      content: 'And beyond lies infinity.',
      initialCSS: {
        position: 'absolute', top: '40%', left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '48px', fontWeight: '200', color: 'rgba(255,255,255,0.6)',
        fontFamily: '"Space Grotesk", monospace',
        textAlign: 'center', zIndex: '10',
        letterSpacing: '4px',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'scrollReveal', properties: { opacity: 0, transform: 'translateX(-50%) scale(0.7)', letterSpacing: '20px' } },
        { scrollPercent: 30, easing: 'smooth', properties: { opacity: 1, transform: 'translateX(-50%) scale(1)', letterSpacing: '4px' } },
        { scrollPercent: 100, easing: 'ease', properties: { opacity: 0.5, transform: 'translateX(-50%) scale(1.1)', letterSpacing: '8px' } },
      ],
    },
    {
      id: 'space-deep-nebula',
      name: 'Nebula Glow',
      sectionId: 'space-deep',
      type: 'shape',
      initialCSS: {
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '600px', height: '600px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(103, 58, 183, 0.2) 0%, rgba(33, 150, 243, 0.1) 30%, transparent 70%)',
        zIndex: '1',
      },
      keyframes: [
        { scrollPercent: 0, easing: 'ease', properties: { opacity: 0, transform: 'translate(-50%, -50%) scale(0.3)', filter: 'blur(40px)' } },
        { scrollPercent: 40, easing: 'smooth', properties: { opacity: 1, transform: 'translate(-50%, -50%) scale(1)', filter: 'blur(20px)' } },
        { scrollPercent: 100, easing: 'ease', properties: { opacity: 0.6, transform: 'translate(-50%, -50%) scale(1.5)', filter: 'blur(30px)' } },
      ],
    },
  ],
};


// ═══════════════════════════════════════════════════════════════════════════
//  ALL SCENES — Aggregated export
// ═══════════════════════════════════════════════════════════════════════════
export const allScenes = [
  productLaunchScene,
  climateStoryScene,
  spaceJourneyScene,
];

/**
 * Get a scene by ID.
 */
export function getSceneById(id) {
  return allScenes.find(s => s.id === id) || allScenes[0];
}

/**
 * Get the default (first) scene.
 */
export function getDefaultScene() {
  return allScenes[0];
}

export default allScenes;
