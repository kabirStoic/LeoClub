import { useEffect, useRef, useState } from 'react';
import { Pose, Results } from '@mediapipe/pose';
import { Camera } from '@mediapipe/camera_utils';
import { drawConnectors, drawLandmarks } from '@mediapipe/drawing_utils';
import { Camera as CameraIcon, Shirt, RefreshCw, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export default function ARTryOn() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [selectedItem, setSelectedItem] = useState(0);

  const ITEMS = [
    { name: 'CYBER HOODIE', color: 'rgba(0, 255, 204, 0.3)' },
    { name: 'GRAVITY BOMBER', color: 'rgba(255, 0, 204, 0.3)' },
    { name: 'LIQUID TEE', color: 'rgba(255, 255, 255, 0.3)' }
  ];

  useEffect(() => {
    if (!isCameraActive) return;

    const pose = new Pose({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`,
    });

    pose.setOptions({
      modelComplexity: 1,
      smoothLandmarks: true,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    const onResults = (results: Results) => {
      if (!canvasRef.current) return;
      const canvasCtx = canvasRef.current.getContext('2d');
      if (!canvasCtx) return;

      canvasCtx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      canvasCtx.drawImage(results.image, 0, 0, canvasRef.current.width, canvasRef.current.height);

      if (results.poseLandmarks) {
        // Simple AR Overlay: Drawing a bounding box for "clothing"
        const leftShoulder = results.poseLandmarks[11];
        const rightShoulder = results.poseLandmarks[12];
        const midShoulderX = (leftShoulder.x + rightShoulder.x) / 2;
        const midShoulderY = (leftShoulder.y + rightShoulder.y) / 2;
        const shoulderWidth = Math.abs(leftShoulder.x - rightShoulder.x);

        // Draw clothing proxy
        canvasCtx.fillStyle = ITEMS[selectedItem].color;
        canvasCtx.strokeStyle = '#00ffcc';
        canvasCtx.lineWidth = 2;
        
        const width = shoulderWidth * canvasRef.current.width * 2;
        const height = width * 1.2;
        const x = (midShoulderX * canvasRef.current.width) - (width / 2);
        const y = (midShoulderY * canvasRef.current.height) - (height * 0.1);

        canvasCtx.beginPath();
        canvasCtx.roundRect(x, y, width, height, 20);
        canvasCtx.fill();
        canvasCtx.stroke();

        // Draw text
        canvasCtx.fillStyle = '#white';
        canvasCtx.font = 'bold 20px Outfit';
        canvasCtx.fillText(`LEO PROTOTYPE: ${ITEMS[selectedItem].name}`, x + 20, y + 40);
        
        // Landmarks for debugging (optional)
        // drawLandmarks(canvasCtx, results.poseLandmarks, {color: '#FF0000', lineWidth: 2});
      }
    };

    pose.onResults(onResults);

    const camera = new Camera(videoRef.current!, {
      onFrame: async () => {
        await pose.send({ image: videoRef.current! });
      },
      width: 1280,
      height: 720,
    });
    camera.start();

    return () => {
      camera.stop();
      pose.close();
    };
  }, [isCameraActive, selectedItem]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 min-h-[80vh] flex flex-col">
      <div className="mb-10 space-y-4">
        <h1 className="text-5xl font-bold tracking-tighter">VIRTUAL ATELIER</h1>
        <p className="text-luxury-white/60 text-sm tracking-widest uppercase">Augmented Reality Try-On Prototype</p>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-10">
        <div className="lg:col-span-3 aspect-video glass rounded-3xl overflow-hidden relative bg-black">
          {!isCameraActive ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center space-y-6">
              <div className="w-24 h-24 bg-luxury-accent/20 rounded-full flex items-center justify-center animate-pulse">
                <CameraIcon className="text-luxury-accent" size={40} />
              </div>
              <p className="text-luxury-white/60 text-center max-w-sm">
                Enable your camera to start the LEO AR experience. Body tracking will align virtual garments to your frame.
              </p>
              <button 
                onClick={() => setIsCameraActive(true)}
                className="bg-luxury-white text-luxury-black font-bold px-8 py-3 tracking-widest hover:bg-luxury-accent transition-colors"
              >
                INITIALIZE SENSORS
              </button>
            </div>
          ) : (
            <canvas ref={canvasRef} className="w-full h-full object-cover" width={1280} height={720} />
          )}
          <video ref={videoRef} className="hidden" />
          
          <AnimatePresence>
            {isCameraActive && (
               <motion.div 
                 initial={{ opacity: 0, x: -20 }}
                 animate={{ opacity: 1, x: 0 }}
                 className="absolute bottom-8 left-8 flex space-x-4 bg-black/40 backdrop-blur-md p-4 rounded-2xl border border-white/10"
               >
                 <div className="flex items-center space-x-2">
                   <div className="w-2 h-2 bg-luxury-accent rounded-full animate-ping" />
                   <span className="text-[10px] font-bold tracking-widest">REAL-TIME TRACKING ACTIVE</span>
                 </div>
               </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-6">
          <h3 className="text-xs font-bold tracking-[0.3em] uppercase opacity-40">Select Garment</h3>
          <div className="space-y-4">
            {ITEMS.map((item, i) => (
              <button 
                key={i}
                onClick={() => setSelectedItem(i)}
                className={cn(
                  "w-full text-left p-6 rounded-2xl transition-all border",
                  selectedItem === i ? "bg-luxury-accent text-luxury-black border-luxury-accent" : "glass hover:bg-white/10 border-white/5"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold tracking-tight">{item.name}</span>
                  <Shirt size={18} />
                </div>
              </button>
            ))}
          </div>
          
          <div className="p-6 glass rounded-2xl border-white/5 space-y-4 opacity-60">
            <h4 className="text-[10px] font-bold tracking-widest uppercase">System Specs</h4>
            <div className="flex justify-between text-[10px]">
              <span>LANDMARK PRECISION</span>
              <span className="text-luxury-accent underline">HIGH</span>
            </div>
            <div className="flex justify-between text-[10px]">
              <span>LATENCY</span>
              <span>12MS</span>
            </div>
          </div>

          <button 
            onClick={() => setIsCameraActive(false)}
            className="w-full border border-white/10 py-4 text-xs font-bold tracking-widest hover:bg-white/5"
          >
            TERMINATE SESSION
          </button>
        </div>
      </div>
    </div>
  );
}
