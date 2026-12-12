import { motion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1];
const viewport = { once: true, margin: "0px 0px -12% 0px" };

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const item = {
  hidden: { opacity: 0, y: 32 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};

/** Fades and slides an element up the first time it enters the viewport. */
export function Reveal({ as = "div", delay = 0, y = 32, children, ...rest }) {
  const Tag = motion[as];
  return (
    <Tag
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewport}
      transition={{ duration: 0.75, delay, ease }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/** Container that staggers its StaggerItem children when it enters the viewport. */
export function Stagger({ as = "div", children, ...rest }) {
  const Tag = motion[as];
  return (
    <Tag
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={viewport}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export function StaggerItem({ as = "div", children, ...rest }) {
  const Tag = motion[as];
  return (
    <Tag variants={item} {...rest}>
      {children}
    </Tag>
  );
}

export function SectionHeading({ id, eyebrow, children, extra }) {
  return (
    <Reveal className="section-heading">
      <div>
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h2 id={id}>{children}</h2>
      </div>
      {extra}
    </Reveal>
  );
}
