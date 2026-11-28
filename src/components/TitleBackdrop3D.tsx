import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { getClubById, getStadiumById } from '../data/database';
import { createFootballBallMesh, createFootballerRig, animateHumanRig } from '../engine/playerModel';
import { buildStadiumScene } from '../engine/stadiumBuilder';
import { attachRoomEnvironment, createConfiguredRenderer, detectSoftwareWebGL, scheduleAfterDraw } from '../engine/webglSetup';

interface TitleBackdrop3DProps {
  stadiumId?: string;
}

export default function TitleBackdrop3D({ stadiumId = 'std_cairo' }: TitleBackdrop3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createConfiguredRenderer(el, isSoftwareGl, 'high');
    const scene = new THREE.Scene();
    const envTex = attachRoomEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(
      46,
      (el.clientWidth || window.innerWidth) / (el.clientHeight || window.innerHeight),
      0.5,
      450
    );

    const stadium = getStadiumById(stadiumId);
    const homeClub = getClubById('egy_ahly');
    const awayClub = getClubById('egy_zamalek');

    const stadiumHandle = buildStadiumScene({
      scene,
      renderer,
      stadium,
      homeClub,
      awayClub,
      weather: 'clear',
      timeOfDay: 'night',
      season: 'spring',
    });

    // Showcase players warming up near center circle
    const p1 = createFootballerRig({
      kit: homeClub.homeKit,
      jerseyNumber: 10,
      skinTone: '#c68642',
      hairStyle: 'fade',
      hairColor: '#111827',
      bootColor: '#facc15',
    });
    const p2 = createFootballerRig({
      kit: awayClub.homeKit,
      jerseyNumber: 25,
      skinTone: '#e0ac69',
      hairStyle: 'short',
      hairColor: '#111827',
      bootColor: '#38bdf8',
    });
    const ball = createFootballBallMesh();
    scene.add(p1.root, p2.root, ball);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let timerId = 0;
    let disposed = false;

    const onResize = () => {
      if (!el || disposed) return;
      const w = el.clientWidth || window.innerWidth;
      const h = el.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const tick = () => {
      if (disposed) return;
      const rawDt = clock.getDelta();
      const dt = Math.min(rawDt, 0.05);
      const t = clock.getElapsedTime();

      // Cinematic drone orbit over the stadium
      const angle = t * 0.14;
      camera.position.set(
        Math.cos(angle) * 44,
        17 + Math.sin(t * 0.25) * 3.2,
        Math.sin(angle) * 56
      );
      camera.lookAt(0, 2.2, 0);

      // Gentle player jog & ball pass loop
      const passPhase = (t * 0.9) % (Math.PI * 2);
      p1.root.position.set(-4.5, 0, Math.sin(t * 0.6) * 2.5);
      p1.root.rotation.y = Math.PI / 2;
      animateHumanRig(p1, 'run', t * 6.5, 0.45, dt);

      p2.root.position.set(4.5, 0, -Math.sin(t * 0.6) * 2.5);
      p2.root.rotation.y = -Math.PI / 2;
      animateHumanRig(p2, 'run', t * 6.5 + 1.5, 0.45, dt);

      const bx = Math.sin(passPhase) * 3.8;
      ball.position.set(bx, 0.24 + Math.abs(Math.cos(passPhase)) * 0.35, 0);
      ball.rotation.z -= dt * 4;

      stadiumHandle.updateAtmosphere(t, 0.35, dt, 'clear');
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          timerId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      window.removeEventListener('resize', onResize);
      stadiumHandle.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, [stadiumId]);

  return <div ref={containerRef} className="fixed inset-0 w-full h-full pointer-events-none" />;
}
