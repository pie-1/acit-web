import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { FiMenu, FiX, FiLogOut } from "react-icons/fi";
import { FaGithub } from "react-icons/fa";
import { SITE_CONFIG, NAV_LINKS } from "@/config/constants";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useAuth } from "@/context/AuthContext";

const initials = (n = "") =>
  String(n || "U").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const { scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 140, damping: 28 });

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", esc);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", esc); };
  }, [open]);

  const isAdmin = user?.role === "admin" || user?.role === "president";

  // Safe display name
  const displayName = user?.name
    ? user.name.split(" ")[0]
    : user?.email?.split("@")[0] || "User";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        solid || open
          ? "border-b border-[var(--acit-border)] bg-[var(--acit-bg)]/85 backdrop-blur-xl"
          : "border-b border-transparent"
      }`}
    >
      <nav
        className={`mx-auto flex max-w-7xl items-center justify-between px-6 transition-all duration-300 ${
          solid ? "h-16" : "h-20"
        }`}
      >
        <Link to="/" className="flex items-center gap-3 group">
          <div className="relative h-10 w-10 overflow-hidden rounded-full ring-2 ring-acit-teal/30 transition-all group-hover:ring-acit-teal">
            <img src={SITE_CONFIG.logo} alt="ACIT Logo" className="h-full w-full object-cover" />
          </div>
          <span className="font-heading text-xl font-bold tracking-tight">
            {SITE_CONFIG.name}
          </span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.path}>
              <NavLink
                to={l.path}
                end={l.path === "/"}
                className={({ isActive }) =>
                  `relative block rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive ? "text-acit-teal" : "text-[var(--acit-muted)] hover:text-[var(--acit-text)]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {l.name}
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-acit-teal"
                      />
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
          {isAdmin && (
            <li>
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `relative block rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive ? "text-acit-teal" : "text-[var(--acit-muted)] hover:text-[var(--acit-text)]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    Dashboard
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-acit-teal"
                      />
                    )}
                  </>
                )}
              </NavLink>
            </li>
          )}
        </ul>

        <div className="flex items-center gap-3">
          <a
            href={SITE_CONFIG.githubRepo}
            target="_blank"
            rel="noreferrer"
            className="hidden md:flex h-8 w-8 items-center justify-center rounded-md text-[var(--acit-muted)] transition-colors hover:bg-[var(--acit-surface)] hover:text-[var(--acit-text)]"
            aria-label="GitHub repository"
          >
            <FaGithub size={16} />
          </a>

          <ThemeToggle />

          {user ? (
            <div className="hidden md:flex items-center gap-3 pl-3 ml-1 border-l border-[var(--acit-border)]">
              <div className="flex items-center gap-2">
                <div className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-acit-teal to-[#D35400] font-mono text-[10px] font-bold text-white shadow-sm">
                  {initials(user.name)}
                </div>
                <span className="text-sm font-medium">{displayName}</span>
              </div>
              <button
                onClick={logout}
                className="rounded-md px-2.5 py-1.5 text-xs font-semibold text-[var(--acit-muted)] transition-colors hover:bg-red-500/10 hover:text-red-400"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-3 pl-3 ml-1 border-l border-[var(--acit-border)]">
              <Link
                to="/login"
                className="text-sm font-medium text-[var(--acit-muted)] underline-offset-4 hover:text-[var(--acit-text)] hover:underline transition-all"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-[var(--acit-text)] px-4 py-1.5 text-sm font-semibold text-[var(--acit-bg)] transition-all hover:bg-acit-teal hover:text-white"
              >
                Sign up
              </Link>
            </div>
          )}

          <button
            className="grid h-11 w-11 place-items-center rounded-lg md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>
      </nav>

      <motion.div
        style={{ scaleX: bar }}
        className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-acit-teal to-[#D35400]"
      />

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "calc(100svh - 64px)" }}
            exit={{ opacity: 0, height: 0 }}
            id="mobile-menu"
            className="overflow-y-auto md:hidden"
          >
            <ul className="space-y-1 px-6 pb-10 pt-4">
              {NAV_LINKS.map((l, i) => (
                <motion.li
                  key={l.path}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + i * 0.05 }}
                >
                  <NavLink
                    to={l.path}
                    end={l.path === "/"}
                    className={({ isActive }) =>
                      `block rounded-xl px-3 py-3.5 font-heading text-2xl font-semibold ${
                        isActive ? "text-acit-teal" : ""
                      }`
                    }
                  >
                    {l.name}
                  </NavLink>
                </motion.li>
              ))}
              {isAdmin && (
                <motion.li initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
                  <NavLink
                    to="/admin"
                    className={({ isActive }) =>
                      `block rounded-xl px-3 py-3.5 font-heading text-2xl font-semibold ${
                        isActive ? "text-acit-teal" : ""
                      }`
                    }
                  >
                    Dashboard
                  </NavLink>
                </motion.li>
              )}
              {!user ? (
                <>
                  <li className="mt-3 border-t border-[var(--acit-border)] pt-3">
                    <Link to="/login" className="block w-full text-left rounded-xl px-3 py-3.5 font-heading text-2xl font-semibold">
                      Login
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" className="mt-2 block w-full rounded-xl bg-acit-teal px-3 py-3.5 text-center font-heading text-xl font-semibold text-white">
                      Sign up
                    </Link>
                  </li>
                </>
              ) : (
                <li className="mt-3 border-t border-[var(--acit-border)] pt-3">
                  <button
                    onClick={logout}
                    className="block w-full text-left rounded-xl px-3 py-3.5 font-heading text-2xl font-semibold text-red-400 hover:text-red-500"
                  >
                    Logout
                  </button>
                </li>
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}