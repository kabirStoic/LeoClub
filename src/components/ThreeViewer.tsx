import { Canvas } from "@react-three/fiber";
import { 
  OrbitControls, 
  Stage, 
  useGLTF, 
  PresentationControls,
  PerspectiveCamera,
  Environment,
  ContactShadows
} from "@react-three/drei";
import { Suspense } from "react";

function Model({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} scale={2} />;
}

export function ThreeViewer({ modelUrl, autoRotate = true }: { modelUrl: string; autoRotate?: boolean }) {
  return (
    <div className="w-full h-full min-h-[400px] relative rounded-[40px] overflow-hidden bg-white/50 backdrop-blur-sm">
      <Canvas shadows camera={{ position: [0, 0, 5], fov: 45 }}>
        <Suspense fallback={null}>
          <Stage intensity={0.5} environment="city" adjustCamera={false}>
            <PresentationControls
              global
              rotation={[0, 0.3, 0]}
              polar={[-Math.PI / 3, Math.PI / 3]}
              azimuth={[-Math.PI / 1.4, Math.PI / 1.4]}
            >
              <Model url={modelUrl} />
            </PresentationControls>
          </Stage>
          <Environment preset="city" />
          <ContactShadows 
            position={[0, -1.5, 0]} 
            opacity={0.1} 
            scale={10} 
            blur={2} 
            far={4} 
          />
        </Suspense>
        {autoRotate && <OrbitControls autoRotate autoRotateSpeed={0.5} enableZoom={false} />}
      </Canvas>
      
      {/* Design Indicators */}
      <div className="absolute bottom-10 left-10 flex gap-2 pointer-events-none items-center group">
        <div className="w-2 h-2 rounded-full bg-luxury-accent animate-pulse"></div>
        <div className="text-[10px] uppercase tracking-[0.4em] text-luxury-accent font-bold">Vector_View_Active</div>
      </div>
      
      <div className="absolute -right-6 top-1/2 -translate-y-1/2 flex flex-col gap-4 pointer-events-none scale-75 lg:scale-90 opacity-20 group-hover:opacity-100 transition-opacity">
        <div className="w-12 h-12 border border-black/10 rounded-full flex items-center justify-center text-[10px] font-bold">XY</div>
        <div className="w-12 h-12 border border-black/10 rounded-full flex items-center justify-center text-[10px] font-bold">Z</div>
        <div className="w-12 h-12 border border-black/10 rounded-full flex items-center justify-center text-[10px] font-bold">ROT</div>
      </div>
    </div>
  );
}
