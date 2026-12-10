"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Star, Quote, Sparkles, ArrowLeft, MessageSquarePlus } from "lucide-react";
import { fadeUp, staggerContainer } from "@/lib/motion";

interface Testimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
  createdAt: string;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div style={{ display: "flex", gap: "0.2rem" }} aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={16}
          fill={i < rating ? "var(--gold-primary)" : "none"}
          color={i < rating ? "var(--gold-primary)" : "var(--border-focus)"}
        />
      ))}
    </div>
  );
}

export default function ReviewsPage() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function loadTestimonials() {
      try {
        // Verified reviews only: written with the email of a paid booking, then approved.
        const res = await fetch("/api/reviews");
        const data = await res.json();
        if (!cancelled && data.success) {
          setTestimonials(data.reviews || []);
        }
      } catch (err) {
        console.error("Error fetching testimonials:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadTestimonials();
    return () => {
      cancelled = true;
    };
  }, []);

  const averageRating = testimonials.length
    ? (testimonials.reduce((sum, t) => sum + t.rating, 0) / testimonials.length).toFixed(1)
    : null;

  return (
    <>
      <Header />

      <main style={{ paddingTop: "7.5rem", paddingBottom: "6rem", minHeight: "80vh" }}>
        <div className="container">
          {/* Breadcrumb / Back Link */}
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              color: "var(--gold-primary)",
              marginBottom: "2rem",
              fontSize: "0.9rem",
              fontWeight: 500,
            }}
          >
            <ArrowLeft size={16} /> Back to Home
          </Link>

          {/* Hero Header */}
          <motion.div
            style={{ textAlign: "center", maxWidth: "700px", margin: "0 auto 4rem" }}
            initial="hidden"
            animate="show"
            variants={staggerContainer(0.1)}
          >
            <motion.span className="section-eyebrow" variants={fadeUp} style={{ justifyContent: "center", width: "100%", display: "flex" }}>
              <Sparkles size={12} />
              Seeker Stories & Experiences
            </motion.span>
            <motion.h1 variants={fadeUp} style={{ fontSize: "clamp(2rem, 4vw, 3rem)", marginBottom: "0.75rem" }}>
              Client <span className="gradient-text">Reviews & Feedback</span>
            </motion.h1>
            <motion.p variants={fadeUp} style={{ fontSize: "1.05rem", color: "var(--text-secondary)" }}>
              Read genuine experiences from clients who sought astrological guidance from Shubham Chhabra, or share your own consultation story below.
            </motion.p>

            {averageRating && (
              <motion.div
                variants={fadeUp}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  marginTop: "1.5rem",
                  padding: "0.5rem 1.3rem",
                  borderRadius: "999px",
                  border: "1px solid var(--border-color)",
                  background: "var(--bg-card)",
                }}
              >
                <StarRating rating={Math.round(Number(averageRating))} />
                <span style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--text-primary)" }}>
                  {averageRating} out of 5
                </span>
                <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                  ({testimonials.length} {testimonials.length === 1 ? "review" : "reviews"})
                </span>
              </motion.div>
            )}

            <motion.div variants={fadeUp} style={{ marginTop: "2rem" }}>
              <a href="/reviews/new" className="btn btn-secondary" style={{ fontSize: "0.9rem", padding: "0.6rem 1.4rem" }}>
                <MessageSquarePlus size={16} /> Write a Review
              </a>
            </motion.div>
          </motion.div>

          {/* Testimonials List / Grid */}
          {loading ? (
            <div style={{ textAlign: "center", padding: "4rem 0", color: "var(--text-secondary)", fontSize: "1rem" }}>
              Loading reviews...
            </div>
          ) : testimonials.length === 0 ? (
            <div
              className="glass-card"
              style={{
                maxWidth: "600px",
                margin: "0 auto 4rem",
                padding: "3rem 2rem",
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "1rem",
              }}
            >
              <Quote size={32} style={{ color: "var(--gold-primary)", opacity: 0.4 }} />
              <h3 style={{ color: "var(--text-primary)" }}>No Reviews Yet</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>
                Be the first to share your consultation experience with Shubham!
              </p>
            </div>
          ) : (
            <motion.div
              initial="hidden"
              animate="show"
              variants={staggerContainer(0.04)}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                gap: "1.8rem",
                marginBottom: "5rem",
              }}
            >
              {testimonials.map((t) => (
                <motion.div
                  key={t.id}
                  variants={fadeUp}
                  whileHover={{ y: -6 }}
                  transition={{ type: "spring", stiffness: 300, damping: 22 }}
                  className="glass-card hover-lift"
                  style={{ display: "flex", flexDirection: "column", gap: "1rem", padding: "2rem" }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <Quote size={24} style={{ color: "var(--gold-primary)", opacity: 0.5 }} />
                    <StarRating rating={t.rating} />
                  </div>
                  <p style={{ fontSize: "0.95rem", flexGrow: 1, lineHeight: "1.6", color: "var(--text-secondary)" }}>
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: "0.8rem" }}>
                    <div style={{ fontWeight: 600, color: "var(--text-primary)", fontSize: "1rem" }}>{t.name}</div>
                    <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>{t.role || "Consultation Client"}</div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* Leave a review: the verified form checks the email against a paid booking */}
          <section id="submit-review" style={{ scrollMarginTop: "100px" }}>
            <div
              className="glass-card"
              style={{ maxWidth: "680px", margin: "0 auto", padding: "2.5rem", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}
            >
              <h2 style={{ color: "var(--text-primary)", fontSize: "1.6rem" }}>Had a session with Shubham?</h2>
              <p style={{ fontSize: "0.95rem", maxWidth: "480px", color: "var(--text-secondary)" }}>
                Share your experience using the email you booked with. Reviews are checked against a paid booking before they appear.
              </p>
              <Link href="/reviews/new" className="btn btn-primary" style={{ fontSize: "0.95rem", padding: "0.7rem 1.6rem" }}>
                <MessageSquarePlus size={16} /> Leave a review
              </Link>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}
