import { motion } from "framer-motion";
import {
  FiArrowLeft,
  FiArrowRight,
  FiArrowUpRight,
  FiStar,
} from "react-icons/fi";
import { useRef, useState } from "react";

// Import the local images from the assets folder
import pratikImg from "../../assets/pratik.png";
import shreyaImg from "../../assets/shreya.png";
import rojaImg from "../../assets/roja.png";
import saloniImg from "../../assets/saloni.png";
import ishaImg from "../../assets/isha.png";
import dennisImg from "../../assets/dennis.png";
import grishaImg from "../../assets/grisha.png";
import sushonaImg from "../../assets/sushona.png";
import jagernaImg from "../../assets/jagerna.png";
import pawanImg from "../../assets/pawan.png";

const EASE = [0.22, 1, 0.36, 1];

const TESTIMONIALS = [
  {
    quote: "Turning big ideas into action. We are building a community where every member can thrive and innovate.",
    name: "Pratik Dhital",
    role: "President",
    year: "2025",
    image: pratikImg,
    tag: "LEADERSHIP",
  },
  {
    quote: "Leading with confidence and supporting teamwork. Together, we can achieve incredible things.",
    name: "Shreya Karna",
    role: "Vice President",
    year: "2025",
    image: shreyaImg,
    tag: "LEADERSHIP",
  },
  {
    quote: "Keeping everything organized and on track to ensure the club runs smoothly every single day.",
    name: "Roja Shrestha",
    role: "Secretary",
    year: "2025",
    image: rojaImg,
    tag: "OPERATIONS",
  },
  {
    quote: "Managing tasks smoothly and supporting coordination across all our amazing teams.",
    name: "Saloni Rauniyar",
    role: "Joint Secretary",
    year: "2025",
    image: saloniImg,
    tag: "OPERATIONS",
  },
  {
    quote: "Smart financial planning and responsible management to fuel our club's growth.",
    name: "Isha Pandey",
    role: "Treasurer",
    year: "2025",
    image: ishaImg,
    tag: "FINANCE",
  },
  {
    quote: "Building strong connections and representing with impact. Spreading the word about ACIT.",
    name: "Dennis Dong",
    role: "PR Manager",
    year: "2025",
    image: dennisImg,
    tag: "PUBLIC RELATIONS",
  },
  {
    quote: "Bringing creative ideas to life with style. Designing the visual identity of our community.",
    name: "Grisha Ranjit",
    role: "Creative Lead",
    year: "2025",
    image: grishaImg,
    tag: "CREATIVE",
  },
  {
    quote: "Planning events efficiently and handling pressure calmly to make every ACIT event a success.",
    name: "Sushona Shrestha",
    role: "Event Management Lead",
    year: "2025",
    image: sushonaImg,
    tag: "EVENTS",
  },
  {
    quote: "Communicating clearly and managing operations effectively to keep our members connected.",
    name: "Jagerna Shrestha",
    role: "M&C Lead",
    year: "2025",
    image: jagernaImg,
    tag: "MEDIA",
  },
  {
    quote: "Finding insights and turning them into meaningful projects that push our club forward.",
    name: "Pawan Singh",
    role: "Research & Project Lead",
    year: "2025",
    image: pawanImg,
    tag: "RESEARCH",
  },
];

function ProfileCard({ t, i }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 35 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, delay: i * 0.08, ease: EASE }}
      className="group relative flex w-[290px] flex-none flex-col items-center overflow-hidden rounded-3xl border border-[var(--acit-border)]/60 bg-[var(--acit-surface)]/40 backdrop-blur-sm px-6 pb-7 pt-8 text-center transition-all duration-500 hover:-translate-y-2 hover:border-acit-teal/40 hover:bg-[var(--acit-surface)] hover:shadow-[0_20px_60px_rgba(0,0,0,0.16)] sm:w-[330px] sm:px-8"
    >
      {/* Top metadata */}
      <div className="flex w-full items-center justify-between">
        <span className="font-mono text-[10px] tracking-[0.2em] text-[var(--acit-muted)]">
          ACIT / {String(i + 1).padStart(2, "0")}
        </span>
        <span className="rounded-full border border-acit-teal/20 bg-acit-teal/5 px-3 py-1 font-mono text-[9px] tracking-widest text-acit-teal">
          {t.tag}
        </span>
      </div>

      {/* Circular portrait */}
      <div className="relative my-9">
        <div className="absolute -inset-3 rounded-full border border-dashed border-acit-teal/30 transition-transform duration-1000 group-hover:rotate-45" />
        <div className="absolute -inset-2 rounded-full bg-acit-teal/10 blur-xl opacity-40 transition-opacity duration-500 group-hover:opacity-100" />
        <div className="relative h-40 w-40 overflow-hidden rounded-full border-[5px] border-[var(--acit-bg)] shadow-xl ring-1 ring-acit-teal/40 sm:h-44 sm:w-44">
          <img
            src={t.image}
            alt={t.name}
            loading="lazy"
            className="h-full w-full object-cover grayscale-[30%] transition-all duration-700 group-hover:scale-110 group-hover:grayscale-0"
          />
        </div>
        <div className="absolute bottom-2 right-1 flex h-8 w-8 items-center justify-center rounded-full border-4 border-[var(--acit-surface)] bg-acit-teal text-black">
          <FiStar size={12} fill="currentColor" />
        </div>
      </div>

      {/* Profile information */}
      <div className="mb-6">
        <h3 className="font-heading text-xl font-bold tracking-tight">{t.name}</h3>
        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--acit-muted)]">
          {t.role} / {t.year}
        </p>
      </div>

      {/* Divider */}
      <div className="mb-5 flex w-full items-center gap-3">
        <span className="h-px flex-1 bg-[var(--acit-border)]" />
        <span className="font-serif text-2xl leading-none text-acit-teal">“</span>
        <span className="h-px flex-1 bg-[var(--acit-border)]" />
      </div>

      {/* Testimonial */}
      <p className="min-h-[105px] text-sm leading-7 text-[var(--acit-muted)]">{t.quote}</p>

      {/* Footer */}
      <div className="mt-7 flex w-full items-center justify-between border-t border-[var(--acit-border)] pt-5">
        <span className="font-mono text-[9px] tracking-[0.2em] text-[var(--acit-muted)]">MEMBER STORY</span>
        <FiArrowUpRight className="text-[var(--acit-muted)] transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-acit-teal" />
      </div>
    </motion.article>
  );
}

export function Testimonials() {
  const scrollRef = useRef(null);
  const [active, setActive] = useState(0);

  const scroll = (direction) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: direction === "right" ? 350 : -350,
      behavior: "smooth",
    });
  };

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const el = scrollRef.current;
    const index = Math.round(el.scrollLeft / 350);
    setActive(Math.min(index, TESTIMONIALS.length - 1));
  };

  return (
    <section className="relative z-10 overflow-hidden bg-[var(--acit-bg)] py-24">
      <div className="pointer-events-none absolute left-1/2 top-40 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-acit-teal/5 blur-[150px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: EASE }}
          className="mb-16 flex flex-col justify-between gap-8 md:flex-row md:items-end"
        >
          <div className="max-w-2xl">
            <div className="mb-6 flex items-center gap-3">
              <span className="h-px w-8 bg-acit-teal" />
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-acit-teal">
                // the people behind the progress
              </p>
            </div>

            <h2 className="font-heading text-4xl font-bold leading-[1.12] tracking-tight md:text-6xl">
              More than a club.
              <br />
              <span className="text-[var(--acit-muted)]">A community of builders.</span>
            </h2>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--acit-muted)]">
              Behind every project, hackathon, and breakthrough are people who make it happen. Here's what being part of ACIT feels like.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="mr-2 hidden font-mono text-[10px] tracking-widest text-[var(--acit-muted)] sm:block">
              NAVIGATE STORIES
            </span>
            <button
              onClick={() => scroll("left")}
              aria-label="Previous profiles"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--acit-border)] transition-all duration-300 hover:border-acit-teal hover:bg-acit-teal hover:text-black"
            >
              <FiArrowLeft size={18} />
            </button>
            <button
              onClick={() => scroll("right")}
              aria-label="Next profiles"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--acit-border)] transition-all duration-300 hover:border-acit-teal hover:bg-acit-teal hover:text-black"
            >
              <FiArrowRight size={18} />
            </button>
          </div>
        </motion.div>

        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-8 pt-3"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {TESTIMONIALS.map((t, i) => (
            <div key={t.name} className="snap-start">
              <ProfileCard t={t} i={i} />
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between pb-8">
          <div className="flex items-center gap-2">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                onClick={() => {
                  scrollRef.current?.scrollTo({
                    left: i * 350,
                    behavior: "smooth",
                  });
                }}
                aria-label={`Go to profile ${i + 1}`}
                className={`h-1 rounded-full transition-all duration-500 ${
                  active === i ? "w-10 bg-acit-teal" : "w-4 bg-[var(--acit-border)] hover:bg-acit-teal/50"
                }`}
              />
            ))}
          </div>
          <p className="font-mono text-[10px] tracking-widest text-[var(--acit-muted)]">
            {String(active + 1).padStart(2, "0")} / {String(TESTIMONIALS.length).padStart(2, "0")}
          </p>
        </div>
      </div>
    </section>
  );
}