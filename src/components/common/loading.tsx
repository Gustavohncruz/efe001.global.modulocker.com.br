import type { FC } from 'react'
import { Overlay } from './overlay'

const Spinner: FC<{ active: boolean }> = ({ active }) => (
  <Overlay open={active} layer="loading" backdropClassName="bg-black/40">
    <div className="relative h-8 w-8 animate-spin rounded-full border-4 border-[#FF6500] border-t-transparent" />
  </Overlay>
)

const Loading: FC<{ active: boolean }> = ({ active }) => (
  <Overlay open={active} layer="loading" backdropClassName="bg-black/70">
    <div className="cube-wrapper relative">
      <div className="cube">
        <div className="cube-face cube-front" />
        <div className="cube-face cube-back" />
        <div className="cube-face cube-right" />
        <div className="cube-face cube-left" />
        <div className="cube-face cube-top" />
        <div className="cube-face cube-bottom" />
      </div>

      <style>{`
        .cube-wrapper {
          perspective: 200px;
        }

        .cube {
          width: 50px;
          height: 50px;
          position: relative;
          transform-style: preserve-3d;
          animation: cube-spin 1.5s infinite ease-in-out;
        }

        .cube-face {
          position: absolute;
          width: 50px;
          height: 50px;
          background: linear-gradient(135deg, #FF6500 0%, #FF6500 100%);
          border: 2px solid #FFF;
          outline: 3px solid #000;
          opacity: 0.9;
        }

        .cube-front  { transform: translateZ(25px); }
        .cube-back   { transform: rotateY(180deg) translateZ(25px); }
        .cube-right  { transform: rotateY(90deg) translateZ(25px); }
        .cube-left   { transform: rotateY(-90deg) translateZ(25px); }
        .cube-top    { transform: rotateX(90deg) translateZ(25px); }
        .cube-bottom { transform: rotateX(-90deg) translateZ(25px); }

        @keyframes cube-spin {
          0% {
            transform: rotateX(0deg) rotateY(0deg);
          }
          100% {
            transform: rotateX(360deg) rotateY(360deg);
          }
        }
      `}</style>
    </div>
  </Overlay>
)

export { Loading, Spinner }
