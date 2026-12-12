import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/** Decorative coffee bean that drifts and turns as the page scrolls past it. */
export default function ParallaxBean({ className = "", speed = 1, rotate = 0 }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(
    scrollYProgress,
    [0, 1],
    reduce ? [0, 0] : [90 * speed, -90 * speed]
  );
  const turn = useTransform(
    scrollYProgress,
    [0, 1],
    reduce ? [rotate, rotate] : [rotate - 28, rotate + 28]
  );

  return (
    <motion.img
      ref={ref}
      src="/images/bean.webp"
      alt=""
      aria-hidden="true"
      loading="lazy"
      className={`parallax-bean ${className}`}
      style={{ y, rotate: turn }}
    />
  );
}
