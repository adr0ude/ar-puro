import { useEffect, useRef } from 'react';
import { startLamp } from '../../services/lampEngine.js';

export default function Lamp({ sceneRef, blockedRef }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current || !sceneRef.current) return undefined;
    return startLamp(ref.current, sceneRef.current, () => blockedRef.current);
  }, [sceneRef, blockedRef]);
  return <canvas id="lamp" ref={ref} aria-hidden="true" />;
}
