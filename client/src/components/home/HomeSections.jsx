import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useInView, useReducedMotion, AnimatePresence } from "framer-motion";
import {
  FiArrowRight, FiCalendar, FiMapPin, FiShield, FiEdit3,
  FiTrendingUp, FiCpu, FiMonitor, FiX, FiExternalLink
} from "react-icons/fi";

const EASE = [0.22, 1, 0.36, 1];
const day = (n) => new Date(Date.now() + n * 864e5).toISOString();

export const SAMPLE_EVENTS = [
  { _id: "e1", title: "Intro to Git & GitHub", date: day(4), location: "Lab 2", tag: "Workshop", blurb: "Fork, branch, merge. Stop emailing zip files to yourself." },
  { _id: "e2", title: "24h College Hackathon", date: day(16), location: "Main Hall", tag: "Hackathon", blurb: "Teams of four, one problem, too much chai." },
  { _id: "e3", title: "AI Paper Reading Night", date: day(27), location: "Seminar Room", tag: "Research", blurb: "One paper, one hour, everyone argues." },
];

const CHAIRS = [
  {
    icon: FiShield,
    title: "President",
    description: "Leads the club, represents ACIT externally, and oversees all teams.",
    fullDescription: "The President is the chief executive of the club. They set the vision, preside over all executive and general meetings, serve as the official representative to the college, and approve budgets after consultation with the committee.",
    color: "text-acit-teal",
    bg: "bg-acit-teal/10",
    responsibilities: [
      "Provide leadership, vision, and strategic direction",
      "Preside over Executive Committee and General Meetings",
      "Represent ACIT externally to college and partners",
      "Supervise all executive members and subcommittees",
      "Approve budgets and ensure smooth transitions",
    ],
  },
  {
    icon: FiEdit3,
    title: "Secretary",
    description: "Records meetings, maintains documents, and handles all official correspondence.",
    fullDescription: "The Secretary is the administrative head of the club. They record accurate minutes of all meetings, maintain updated membership records, handle all official correspondence, and act as custodian of official club documents.",
    color: "text-[#9C27B0]",
    bg: "bg-[#9C27B0]/10",
    responsibilities: [
      "Record and distribute meeting minutes",
      "Maintain membership records and attendance",
      "Handle all official correspondence",
      "Maintain the club's official archive",
      "Maintain calendar of activities",
    ],
  },
  {
    icon: FiTrendingUp,
    title: "Treasurer",
    description: "Manages club finances, budgets, and sponsorships.",
    fullDescription: "The Treasurer manages all financial transactions of the club, maintains accurate records of income, expenses, and balances, prepares annual budgets, and presents financial reports at Executive Committee meetings.",
    color: "text-[#4CAF50]",
    bg: "bg-[#4CAF50]/10",
    responsibilities: [
      "Maintain accurate financial records",
      "Present financial reports at meetings",
      "Prepare annual budgets and funding requests",
      "Seek sponsorships and manage fundraising",
      "Ensure compliance with college guidelines",
    ],
  },
  {
    icon: FiCpu,
    title: "Research Chair",
    description: "Drives academic research, paper readings, and project mentorship.",
    fullDescription: "The Research & Project Lead initiates and oversees at least one new research project annually, mentors members interested in academic or technical research, and represents ACIT projects in college and external exhibitions.",
    color: "text-acit-teal",
    bg: "bg-acit-teal/10",
    responsibilities: [
      "Initiate and oversee research projects",
      "Mentor members in academic research",
      "Maintain documentation of projects",
      "Collaborate with faculty and industry experts",
      "Represent ACIT in exhibitions",
    ],
  },
  {
    icon: FiCalendar,
    title: "Event Management",
    description: "Plans and executes all workshops, hackathons, and meetups.",
    fullDescription: "The Event Management Team plans and executes all club events, workshops, competitions, and activities. They maintain an annual event calendar, ensure logistical arrangements, and coordinate with Marketing for promotions.",
    color: "text-acit-orange",
    bg: "bg-acit-orange/10",
    responsibilities: [
      "Plan and execute all club events",
      "Maintain annual event calendar",
      "Ensure logistical arrangements for events",
      "Coordinate with Marketing for promotions",
      "Conduct post-event feedback and reporting",
    ],
  },
  {
    icon: FiMonitor,
    title: "Webmaster",
    description: "Manages the website, digital platforms, and technical infrastructure.",
    fullDescription: "The Webmaster & Technical Team manages ACIT's official website, online platforms, and digital infrastructure. They support technical requirements of events and innovate digital solutions for club operations.",
    color: "text-[#E91E63]",
    bg: "bg-[#E91E63]/10",
    responsibilities: [
      "Manage the official website and digital platforms",
      "Support technical needs for events",
      "Maintain event archives",
      "Deploy digital solutions for club operations",
      "Collaborate with Research for technical outputs",
    ],
  },
];

const CONSTITUTION_LINK = "https://drive.google.com/file/d/1d0V4jbRHYe1Kj2ZfS4gSh3HYwm5lq2zL/view"; // Replace with real PDF

/* ─── Chair Modal ─── */
function ChairModal({ chair, onClose }) {
  return (
    <AnimatePresence>
      {chair && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-2xl bg-[var(--acit-surface)] rounded-3xl shadow-xl border border-[var(--acit-border)] max-h-[90vh] overflow-y-auto"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between p-6 border-b border-[var(--acit-border)] bg-[var(--acit-surface)]">
              <div className="flex items-center gap-4">
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${chair.bg} ${chair.color}`}>
                  <chair.icon size={24} />
                </div>
                <div>
                  <h2 className="font-heading text-2xl font-bold">{chair.title}</h2>
                  <p className="text-sm text-[var(--acit-muted)]">ACIT Constitution · Article 4</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg text-[var(--acit-muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <FiX size={20} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-sm font-mono uppercase tracking-widest text-acit-teal mb-2">Overview</h3>
                <p className="text-[var(--acit-text)] leading-relaxed">{chair.fullDescription}</p>
              </div>

              <div>
                <h3 className="text-sm font-mono uppercase tracking-widest text-acit-teal mb-3">Key Responsibilities</h3>
                <ul className="space-y-2">
                  {chair.responsibilities.map((r, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-[var(--acit-text)]">
                      <span className="flex-shrink-0 mt-0.5 w-5 h-5 rounded-full bg-acit-teal/10 text-acit-teal flex items-center justify-center text-[10px] font-bold">
                        {i + 1}
                      </span>
                      {r}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-3 pt-4 border-t border-[var(--acit-border)]">
                <a
                  href={CONSTITUTION_LINK}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-[var(--acit-border)] px-4 py-2 text-sm font-medium hover:border-acit-teal hover:text-acit-teal transition-colors"
                >
                  <FiExternalLink size={14} /> Read Full Constitution (PDF)
                </a>
                <Link
                  to="/team"
                  className="inline-flex items-center gap-2 rounded-lg bg-acit-teal px-4 py-2 text-sm font-semibold text-white hover:bg-acit-teal/90 transition-colors"
                >
                  Meet the Team <FiArrowRight size={14} />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ─── Chairs Section ─── */
export function Chairs() {
  const [selectedChair, setSelectedChair] = useState(null);

  return (
    <section className="relative z-10 overflow-hidden bg-[var(--acit-bg)] py-24">
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-acit-teal/5 blur-[120px]" />

      <div className="relative mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: EASE }}
          className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div className="max-w-2xl">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px w-8 bg-acit-teal" />
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-acit-teal">// leadership</p>
            </div>
            <h2 className="font-heading text-4xl font-bold leading-[1.12] tracking-tight md:text-5xl">
              The <span className="text-acit-teal">Chairs</span> that run the club.
            </h2>
            <p className="mt-4 max-w-xl text-base text-[var(--acit-muted)]">
              ACIT is structured around specialised teams, each led by a chair. Everyone reports to the President, and the whole team ships together.
            </p>
          </div>
          <Link
            to="/team"
            className="group inline-flex items-center gap-2 text-sm font-medium text-acit-teal transition-colors"
          >
            Meet the team <FiArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CHAIRS.map((chair, i) => {
            const Icon = chair.icon;
            return (
              <motion.button
                key={chair.title}
                onClick={() => setSelectedChair(chair)}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.6, ease: EASE, delay: i * 0.06 }}
                className="group relative overflow-hidden rounded-2xl border border-[var(--acit-border)] bg-[var(--acit-surface)]/60 p-6 text-left backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-acit-teal/40 hover:bg-[var(--acit-surface)] hover:shadow-xl"
              >
                <div className={`mb-6 flex h-12 w-12 items-center justify-center rounded-xl ${chair.bg} ${chair.color} transition-transform duration-300 group-hover:scale-110`}>
                  <Icon size={22} />
                </div>
                <h3 className="mb-2 font-heading text-lg font-bold tracking-tight">{chair.title}</h3>
                <p className="text-sm leading-relaxed text-[var(--acit-muted)]">{chair.description}</p>
                <div className="mt-6 h-px w-full bg-[var(--acit-border)]" />
                <div className="mt-4 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-[var(--acit-muted)] group-hover:text-acit-teal transition-colors">
                  <span>View responsibilities</span>
                  <FiArrowRight size={12} className="transition-transform group-hover:translate-x-1" />
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      <ChairModal chair={selectedChair} onClose={() => setSelectedChair(null)} />
    </section>
  );
}

/* ─── Mission Briefs Section ─── */
function Heading({ kicker, title, sub, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease: EASE }}
      className="mb-12 flex flex-wrap items-end justify-between gap-4"
    >
      <div>
        <p className="mb-3 font-mono text-sm tracking-widest text-acit-teal">{kicker}</p>
        <h2 className="font-heading text-3xl font-bold md:text-5xl">{title}</h2>
        {sub && <p className="mt-3 max-w-xl text-[var(--acit-muted)]">{sub}</p>}
      </div>
      {action}
    </motion.div>
  );
}

const glow = (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

const GlowLayer = () => (
  <div
    aria-hidden
    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [@media(hover:none)]:hidden"
    style={{ background: "radial-gradient(280px circle at var(--mx,50%) var(--my,0%), rgba(15,138,133,.16), transparent 65%)" }}
  />
);

function useCountdown(iso) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const i = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);
  const ms = new Date(iso).getTime() - now;
  if (!(ms > 0)) return null;
  const s = Math.floor(ms / 1000);
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}
const pad = (n) => String(n).padStart(2, "0");

function Countdown({ iso }) {
  const c = useCountdown(iso);
  if (!c) return <span className="font-mono text-xs text-[var(--acit-muted)]">happening now / done</span>;
  return (
    <div className="flex gap-2 font-mono" aria-label={`${c.d} days ${c.h} hours left`}>
      {[["d", c.d], ["h", c.h], ["m", c.m], ["s", c.s]].map(([k, v]) => (
        <div key={k} className="min-w-[44px] rounded-lg border border-[var(--acit-border)] bg-[var(--acit-bg)] px-2 py-1.5 text-center">
          <div className="text-lg font-bold tabular-nums leading-none text-acit-teal">{pad(v)}</div>
          <div className="mt-0.5 text-[9px] uppercase tracking-widest text-[var(--acit-muted)]">{k}</div>
        </div>
      ))}
    </div>
  );
}

export function MissionBriefs({ events }) {
  const list = (events && events.length ? events : SAMPLE_EVENTS).slice(0, 3);
  const [first, ...rest] = list;
  const fmt = (d) => new Date(d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

  return (
    <section className="mx-auto max-w-7xl px-6 py-24">
      <Heading
        kicker="// 01 · mission briefs"
        title="What's happening next"
        sub="Workshops, hackathons and reading nights. Show up, build something, go home with a new skill."
        action={
          <Link to="/events" className="group inline-flex items-center gap-2 text-sm font-medium text-acit-teal">
            All events <FiArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </Link>
        }
      />
      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, ease: EASE }}
          onPointerMove={glow}
          className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[var(--acit-border)] bg-[var(--acit-surface)] p-8 transition-colors hover:border-acit-teal/50"
        >
          <GlowLayer />
          <div className="relative">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-acit-teal/30 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-acit-teal">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-acit-teal opacity-60" />
                <span className="relative h-2 w-2 rounded-full bg-acit-teal" />
              </span>
              Next up · {first.tag}
            </span>
            <h3 className="mb-3 font-heading text-3xl font-bold md:text-4xl">{first.title}</h3>
            <p className="mb-6 max-w-md text-[var(--acit-muted)]">{first.blurb}</p>
            <p className="mb-6 flex flex-wrap gap-x-5 gap-y-1 text-sm text-[var(--acit-muted)]">
              <span className="inline-flex items-center gap-1.5"><FiCalendar size={14} />{fmt(first.date)}</span>
              <span className="inline-flex items-center gap-1.5"><FiMapPin size={14} />{first.location}</span>
            </p>
          </div>
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <Countdown iso={first.date} />
            <Link to="/events" className="inline-flex items-center gap-2 rounded-xl bg-acit-teal px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5">
              Save my seat <FiArrowRight size={16} />
            </Link>
          </div>
        </motion.div>
        <div className="flex flex-col gap-5">
          {rest.map((e, i) => (
            <motion.div
              key={e._id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.1 + i * 0.1 }}
              onPointerMove={glow}
              className="group relative flex-1 overflow-hidden rounded-2xl border border-[var(--acit-border)] bg-[var(--acit-surface)] p-6 transition-colors hover:border-acit-teal/50"
            >
              <GlowLayer />
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="mb-1 font-mono text-[11px] uppercase tracking-widest text-[#D35400]">{e.tag}</p>
                  <h3 className="mb-1.5 font-heading text-xl font-bold">{e.title}</h3>
                  <p className="text-sm text-[var(--acit-muted)]">{fmt(e.date)} · {e.location}</p>
                </div>
                <FiArrowRight size={18} className="mt-1 shrink-0 text-[var(--acit-muted)] transition-all group-hover:translate-x-1 group-hover:text-acit-teal" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Join CTA Section ─── */
export function JoinCTA({ joinHref = "/register" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduce = useReducedMotion();
  return (
    <section ref={ref} className="px-6 pb-28 pt-12">
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
        transition={{ duration: 0.9, ease: EASE }}
        className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-acit-teal/30 bg-[var(--acit-surface)] px-8 py-16 text-center"
      >
        <motion.div
          aria-hidden
          animate={reduce ? undefined : { rotate: 360 }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          className="absolute left-1/2 top-1/2 -z-0 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40 blur-3xl"
          style={{ background: "conic-gradient(from 0deg, rgba(15,138,133,.5), transparent 40%, rgba(211,84,0,.35), transparent 80%)" }}
        />
        <div className="relative">
          <p className="mb-4 font-mono text-sm tracking-widest text-acit-teal">$ acit join --now</p>
          <h2 className="mx-auto mb-4 max-w-2xl font-heading text-3xl font-bold md:text-5xl">Your next project needs a team.</h2>
          <p className="mx-auto mb-8 max-w-lg text-[var(--acit-muted)]">No experience needed. Bring curiosity and a laptop, we bring the rest.</p>
          <Link
            to={joinHref}
            className="inline-flex items-center gap-2 rounded-xl bg-acit-teal px-7 py-3.5 font-semibold text-white shadow-[0_12px_34px_-12px_rgba(15,138,133,.8)] transition-transform hover:-translate-y-0.5"
          >
            Become a member <FiArrowRight size={18} />
          </Link>
        </div>
      </motion.div>
    </section>
  );
}