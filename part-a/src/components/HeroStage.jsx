import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

/*
  Decorative beans around the bottle. Depth drives how far a bean travels with the
  pointer and with scroll. Back beans sit behind the bottle, front beans in front.
*/
const BEANS = [
  { left: "4%", top: "10%", size: 13, rot: -24, depth: 0.5, dur: 7, delay: 0, layer: "back" },
  { left: "74%", top: "6%", size: 11, rot: 38, depth: 0.7, dur: 8, delay: 1.5, layer: "back" },
  { left: "82%", top: "38%", size: 9, rot: -60, depth: 0.4, dur: 9, delay: 3, layer: "back" },
  { left: "2%", top: "52%", size: 10, rot: 70, depth: 0.6, dur: 8.5, delay: 2, layer: "back" },
  { left: "70%", top: "72%", size: 22, rot: 20, depth: 1.4, dur: 6.5, delay: 0.5, blur: 2.5, layer: "front" },
  { left: "8%", top: "74%", size: 18, rot: -40, depth: 1.2, dur: 7.5, delay: 2.5, blur: 2, layer: "front" },
];

function Bean({ cfg, x, y, reduce }) {
  const beanX = useTransform(x, [-0.5, 0.5], [-cfg.depth * 38, cfg.depth * 38]);
  const beanY = useTransform(
    y,
    [0, 1],
    reduce ? [0, 0] : [cfg.depth * 70, -cfg.depth * 70]
  );

  return (
    <motion.div
      className="bean"
      style={{ left: cfg.left, top: cfg.top, width: `${cfg.size}%`, x: beanX, y: beanY }}
      initial={{ opacity: 0, scale: 0.4 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.7 + cfg.delay * 0.12, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <img
        className="bean-img"
        src="/images/bean.webp"
        alt=""
        aria-hidden="true"
        style={{
          "--rot": `${cfg.rot}deg`,
          "--dur": `${cfg.dur}s`,
          animationDelay: `-${cfg.delay}s`,
          filter: cfg.blur ? `blur(${cfg.blur}px)` : undefined,
        }}
      />
    </motion.div>
  );
}

export default function HeroStage({ image, alt, name, imageFailed, onImageError }) {
  const stageRef = useRef(null);
  const reduce = useReducedMotion();

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springX = useSpring(pointerX, { stiffness: 90, damping: 16, mass: 0.6 });
  const springY = useSpring(pointerY, { stiffness: 90, damping: 16, mass: 0.6 });
  const rotateY = useTransform(springX, [-0.5, 0.5], [-16, 16]);
  const rotateX = useTransform(springY, [-0.5, 0.5], [9, -9]);
  const glowX = useTransform(springX, [-0.5, 0.5], [-34, 34]);
  const glowY = useTransform(springY, [-0.5, 0.5], [-24, 24]);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "end start"],
  });
  const bottleY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [36, -56]);
  const splashY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [26, -22]);

  function handlePointerMove(event) {
    if (reduce || event.pointerType !== "mouse" || !stageRef.current) {
      return;
    }
    const rect = stageRef.current.getBoundingClientRect();
    pointerX.set((event.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  function handlePointerLeave() {
    pointerX.set(0);
    pointerY.set(0);
  }

  const beansFor = (layer) =>
    BEANS.filter((cfg) => cfg.layer === layer).map((cfg) => (
      <Bean
        key={`${cfg.layer}-${cfg.left}-${cfg.top}`}
        cfg={cfg}
        x={springX}
        y={scrollYProgress}
        reduce={reduce}
      />
    ));

  return (
    <motion.div
      ref={stageRef}
      className="stage"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div className="stage-glow" style={{ x: glowX, y: glowY }} aria-hidden="true" />

      <motion.img
        className="stage-splash"
        src="/images/splash.webp"
        alt=""
        aria-hidden="true"
        style={{ y: splashY }}
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 0.95, scale: 1 }}
        transition={{ delay: 0.45, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      />

      {beansFor("back")}

      <div className="stage-shadow" aria-hidden="true" />

      <motion.div className="stage-bottle" style={{ y: bottleY }}>
        <motion.div
          className="stage-reveal"
          initial={{ opacity: 0, y: 90, scale: 0.86, rotateY: -38, filter: "blur(14px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, rotateY: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.2, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div className="stage-tilt" style={{ rotateX, rotateY }}>
            <div className="bottle-sway">
              {image && !imageFailed ? (
                <div className="bottle-frame">
                  <img src={image} alt={alt || name || "Product image"} onError={onImageError} />
                </div>
              ) : (
                <div
                  className="image-fallback"
                  role="img"
                  aria-label={alt || "Product image unavailable"}
                >
                  <span>{name || "Daily Brew"}</span>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      </motion.div>

      {beansFor("front")}
    </motion.div>
  );
}
