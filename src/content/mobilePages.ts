// Copy for the mobile versions of the service and policy pages. Text matches the desktop
// pages (src/app/services/*, privacy, terms, refund) so both say the same thing.

export interface ServiceContent {
  slug: "kundli-matching" | "lal-kitab-remedies" | "career-astrology";
  pkg: "general" | "marriage";
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  accent: string;
  intro: string;
  chips: string[];
  bookLabel: string;
  heroImage?: { src: string; alt: string };
  whatsappText?: string;
  pillarsEyebrow: string;
  pillarsTitle: string;
  pillarsSub: string;
  pillars: { title: string; desc: string }[];
  extra?: { title: string; body?: string; bullets: { title: string; desc: string }[] };
  questionsTitle?: string;
  questions?: string[];
  faqs: { q: string; a: string }[];
  closingTitle: string;
  closingBody: string;
  closingLabel: string;
}

export const SERVICES: Record<ServiceContent["slug"], ServiceContent> = {
  "kundli-matching": {
    slug: "kundli-matching",
    pkg: "marriage",
    metaTitle: "Kundli Matching & Marriage Matching Online | Gun Milan",
    metaDescription:
      "Expert Vedic & Lal Kitab Kundli Matching (Gun Milan) by Shubham Chhabra. Comprehensive 36 Guna analysis, Manglik Dosha remedies, Bhakoot & Nadi compatibility for seekers in the USA, Canada, and India.",
    eyebrow: "Vedic & Lal Kitab marriage compatibility",
    title: "Online Kundli Matching &",
    accent: "Gun Milan Consultation",
    intro:
      "Planning a wedding in the family? Shubham ji checks both kundlis properly: all 36 gunas, Manglik dosha and its cancellations, plus simple Lal Kitab remedies if anything needs care. Parents are welcome on the call.",
    chips: ["Gun Milan + Manglik check", "Real dosha cancellations", "100% confidential"],
    bookLabel: "Book couple match",
    heroImage: { src: "/media/kundli-hero.jpg", alt: "A bride, groom and their families under a marigold arch with diyas" },
    whatsappText: "Hi, I'd like to know more about kundli matching before booking.",
    pillarsEyebrow: "Compatibility breakdown",
    pillarsTitle: "The 8 pillars of Ashtakoot Milan (36 Gunas)",
    pillarsSub: "How Vedic astrology evaluates the 8 distinct dimensions of compatibility between prospective life partners.",
    pillars: [
      { title: "Varna (1 Point)", desc: "Spiritual compatibility, mutual ego alignment, and intellectual resonance." },
      { title: "Vashya (2 Points)", desc: "Mutual attraction, influence, and relationship balance of power." },
      { title: "Tara (3 Points)", desc: "Destiny alignment, longevity, and mutual health well-being." },
      { title: "Yoni (4 Points)", desc: "Intimacy compatibility, emotional bonding, and instinctive mutual attraction." },
      { title: "Graha Maitri (5 Points)", desc: "Planetary friendship, mental compatibility, and daily communication harmony." },
      { title: "Gana (6 Points)", desc: "Temperamental nature matching (Deva, Manushya, Rakshasa)." },
      { title: "Bhakoot (7 Points)", desc: "Emotional depth, family growth, financial welfare, and mutual prosperity." },
      { title: "Nadi (8 Points)", desc: "Genetic resonance, future progeny health, and nervous system harmony." },
    ],
    extra: {
      title: "Why online automated scores are often misleading",
      body:
        "Free automated websites only calculate basic Moon signs and often declare Nadi Dosha or Manglik Dosha without analyzing critical Vedic cancellation rules (Nadi Parikaran), 7th house lord planetary strength, Navamsha (D9) longevity, and Venus alignments.",
      bullets: [
        { title: "Real cancellations", desc: "Many Manglik & Nadi doshas are cancelled by other factors in the charts, which a simple score misses." },
        { title: "Navamsha D9 verification", desc: "Examining marital fruitfulness and future emotional bond." },
        { title: "Practical Lal Kitab remedies", desc: "Simple home & lifestyle adjustments instead of costly gems." },
      ],
    },
    questionsTitle: "Key questions answered during your 60-min consultation",
    questions: [
      "Are our core astrological placements supportive for long-term marriage?",
      "Is there Manglik Dosha in either chart, and is it cancelled or harmful?",
      "How will mutual communication, ego dynamics, and financial prosperity unfold?",
      "What is the prospective marriage timeline and favorable Muhurat period?",
      "How to resolve family or in-law adjustment concerns using Lal Kitab?",
      "What non-commercial remedies can strengthen planetary harmony between us?",
    ],
    faqs: [
      {
        q: "Is kundli matching the same as marriage matching or horoscope matching?",
        a: "Yes. Kundli matching, kundli milan, marriage matching, horoscope matching and Gun Milan all mean comparing both partners' birth charts before marriage. Shubham checks the 36 gunas, Manglik dosha and the deeper chart factors, not just the score.",
      },
      {
        q: "How does online Kundli matching work for partners in different countries (e.g. USA, Canada, India)?",
        a: "Shubham Chhabra analyzes the exact birth time, date, and city coordinates of both partners to cast precise Lagna, Navamsha (D9), and Moon charts. The consultation is conducted via a private 60-minute Google Meet session with flexible timezone slots.",
      },
      {
        q: "What if our Gun Milan score is below 18 points?",
        a: "A low Ashtakoot score is not an automatic dealbreaker. Real Vedic astrology prioritizes 7th house strength, Jupiter/Venus placement, and planetary friendships over mathematical points alone. Shubham provides deep analysis and customized non-commercial remedies to neutralize afflictions.",
      },
      {
        q: "Can Manglik Dosha be cancelled or cured without expensive rituals?",
        a: "Yes. Mars dosha often has natural astrological cancellations based on Mars positioning, Saturn aspects, or sign placement. When remedies are needed, practical Lal Kitab planetary lifestyle adjustments are provided without recommending expensive gemstones.",
      },
    ],
    closingTitle: "Get clear, honest guidance on your match",
    closingBody: "Book your private 60-minute double-chart video consultation with Shubham Chhabra today.",
    closingLabel: "Schedule couple consultation",
  },

  "lal-kitab-remedies": {
    slug: "lal-kitab-remedies",
    pkg: "general",
    metaTitle: "Lal Kitab Remedies & Astrological Consultation | Practical Guidance by Shubham Chhabra",
    metaDescription:
      "Customized, easy-to-follow Lal Kitab planetary remedies for career, money, health and relationships with Shubham Chhabra — no costly gemstones or commercial rituals.",
    eyebrow: "Authentic, non-commercial astrology",
    title: "Practical Lal Kitab Remedies &",
    accent: "Planetary Alignment",
    intro:
      "Experience the clarity of true Lal Kitab astrology. Get customized, easy-to-follow planetary remedies for career, financial stability, health, and relationship peace without buying costly gemstones or paying for commercial rituals.",
    chips: ["45-min video consultation", "NRI & local adapted remedies", "Zero up-selling or gems"],
    bookLabel: "Book 45-min consultation",
    pillarsEyebrow: "Philosophical foundation",
    pillarsTitle: "The 4 pillars of pure Lal Kitab astrology",
    pillarsSub: "Why Lal Kitab remains one of the most practical and respected branches of ancient Indian astrology.",
    pillars: [
      { title: "No expensive gemstones", desc: "Gemstones can amplify malefic energy if prescribed incorrectly. Lal Kitab utilizes safe, peaceful remedies that never cause harm." },
      { title: "Karma & behavioral alignment", desc: "Align your daily habits, respect for elders, honesty in transactions, and speech tone to activate benefic houses." },
      { title: "Environmental harmony (Dharmic Totke)", desc: "Using everyday elements (water, copper, brass, feeding birds/animals) to pacify afflictions of Rahu, Ketu, and Saturn." },
      { title: "Ancestral debt (Rin) clearance", desc: "Identify whether unresolved Pitra Rin, Matru Rin, or Swa Rin are causing persistent blockages in career and health." },
    ],
    extra: {
      title: "Common astrological afflictions we resolve",
      bullets: [
        { title: "Rahu & Ketu turbulence", desc: "Overcoming sudden losses, recurring anxiety, illusion, misunderstandings, and deceptive partnerships." },
        { title: "Saturn (Shani) delays", desc: "Smoothing Sade Sati and Dhaiya periods, eliminating hard-work blockages, and career stagnation." },
        { title: "Pitra Dosha (ancestral patterns)", desc: "Clearing inherited financial bottlenecks, relationship turmoil, and bringing prosperity to the family lineage." },
        { title: "Daridra Yoga & debt cycles", desc: "Unblocking money inflow, recovering stuck funds, and establishing steady financial abundance." },
      ],
    },
    faqs: [
      {
        q: "How are Lal Kitab remedies different from traditional gemstone recommendations?",
        a: "Lal Kitab is famous for simplicity, precision, and zero commercial exploitation. Instead of selling thousands of dollars in precious gemstones or elaborate rituals, Lal Kitab modifies environmental vibrations and behaviors—such as serving elders, birds, or specific charity items that pacify malefic planets.",
      },
      {
        q: "What is Lal Kitab Varshphal (Yearly Reading)?",
        a: "Every year on your birthday, your planetary houses rotate into a specific annual horoscope (Varshphal). Shubham analyzes the active planets of your running year to forecast career milestones, financial shifts, and prescribe timely remedies before difficulties arise.",
      },
      {
        q: "Can Lal Kitab remedies be performed if I live abroad in the USA or Canada?",
        a: "Yes! Shubham adapts all Lal Kitab remedies to your local environment. Modern, practical adaptations are tailored specifically for NRI seekers living in apartments or western countries where traditional items may not be accessible.",
      },
    ],
    closingTitle: "Align your stars with practical guidance",
    closingBody: "Schedule a 1-on-1 private video consultation with Shubham Chhabra on Google Meet.",
    closingLabel: "Book general session",
  },

  "career-astrology": {
    slug: "career-astrology",
    pkg: "general",
    metaTitle: "Career Astrology Consultation & Wealth Forecast | Shubham Chhabra",
    metaDescription:
      "Clarity on your career path, job-change timing, promotions, business and investments, with practical Lal Kitab remedies — a private consultation with Shubham Chhabra.",
    eyebrow: "Vedic career blueprint & wealth forecast",
    title: "Career Astrology &",
    accent: "Financial Growth Consultation",
    intro:
      "Gain complete clarity on your career path, timing for job transitions, promotion cycles, business investments, and practical Lal Kitab remedies to remove workplace roadblocks with Shubham Chhabra.",
    chips: ["45-min private session", "Global NRI & India time zones", "Actionable career remedies"],
    bookLabel: "Book career blueprint session",
    pillarsEyebrow: "Astrological methodology",
    pillarsTitle: "Comprehensive career chart analysis",
    pillarsSub: "How Vedic astrology decodes your Karma Bhava, wealth capacity, and professional timing.",
    pillars: [
      { title: "10th House & D10 Dasamsa", desc: "Examine your highest career calling, leadership potential, reputation, and public standing in society." },
      { title: "2nd & 11th Houses (Wealth & Gains)", desc: "Diagnose money flow (Dhana Yogas), identify active income streams, and eliminate hidden financial leaks." },
      { title: "Dasha & Transit Timing", desc: "Calculate auspicious timing for job switches, promotions, corporate interviews, or relocating for work." },
      { title: "Job vs. Business & Startup Suitability", desc: "Determine whether steady corporate employment (6th house) or entrepreneurship (7th & 10th houses) will bring higher wealth and fulfillment." },
    ],
    questionsTitle: "Key career questions we answer in your session",
    questions: [
      "When is the most auspicious time to switch jobs or negotiate a hike?",
      "Will I succeed more in a corporate job or through my own business?",
      "Are there overseas job opportunities (US, Canada, UK, Europe) in my chart?",
      "Which specific industry aligns best with my natural planetary strengths?",
      "How to resolve conflicts with seniors, boss, or workplace politics?",
      "What simple Lal Kitab remedies can unlock stuck wealth and delayed promotions?",
    ],
    faqs: [
      {
        q: "How does Vedic astrology identify the best career path or industry for me?",
        a: "Shubham analyzes your 10th house of career (Karma Bhava), the Amatyakaraka planet, your D10 Dasamsa divisional chart, and dominant planetary elements (Fire for leadership, Earth for finance/operations, Air for tech/communication, Water for creative/healing professions).",
      },
      {
        q: "Can astrology predict the right time to change jobs or start a business?",
        a: "Yes. Planetary Dasha periods (Mahadasha & Antardasha) along with transits of Jupiter, Saturn, and Rahu pinpoint exact favorable windows for successful job changes, promotions, salary renegotiations, or launching entrepreneurial ventures.",
      },
      {
        q: "What if I am facing office politics or persistent career stagnation?",
        a: "Stagnation or sudden hostility at work is often caused by afflicted Sun (authority issues), Saturn (delays), or Rahu (confusion). Shubham provides focused Lal Kitab behavioral and environmental remedies to restore authority, confidence, and smooth workplace dynamics.",
      },
    ],
    closingTitle: "Step confidently into your professional future",
    closingBody: "Book your private 1-on-1 Career Blueprint consultation with Shubham Chhabra on Google Meet.",
    closingLabel: "Schedule career consultation",
  },
};

export interface PolicyContent {
  slug: "privacy" | "terms" | "refund";
  title: string;
  updated: string;
  lead?: string;
  notice?: { title: string; body: string };
  sections: { title: string; paragraphs?: string[]; bullets?: string[] }[];
}

export const POLICIES: Record<PolicyContent["slug"], PolicyContent> = {
  privacy: {
    slug: "privacy",
    title: "Privacy Policy",
    updated: "Last updated: December 2026",
    lead: "We treat your birth charts, personal questions, and consultation conversations with 100% strict confidentiality.",
    sections: [
      {
        title: "1. Information we collect",
        paragraphs: ["To calculate accurate planetary charts and conduct consultations, we collect:"],
        bullets: [
          "Personal info: Full name, email address, and phone/WhatsApp number.",
          "Astrological parameters: Date of birth, exact birth time, city & country of birth, gender.",
          "Consultation focus: Specific questions, notes, or background context shared prior to the session.",
        ],
      },
      {
        title: "2. How your information is used",
        paragraphs: [
          "Your information is used strictly to generate astrological charts, schedule consultation slots on Google Calendar, deliver Google Meet video invitations, and correspond with you regarding your session. We never sell, rent, or trade your personal or birth information to any third party.",
        ],
      },
      {
        title: "3. Payment security",
        paragraphs: [
          "We do not store or process your credit card or financial details on our servers. All transactions are securely tokenized and handled directly by our payment partners — PayPal for US and Canadian dollar payments, and Razorpay for Indian rupee payments — both adhering to international PCI-DSS compliance standards.",
        ],
      },
      {
        title: "4. Data retention and deletion",
        paragraphs: ["You may request complete deletion of your birth records and consultation notes at any time by contacting us at astroshubhamchhabra@gmail.com."],
      },
    ],
  },
  terms: {
    slug: "terms",
    title: "Terms and Conditions",
    updated: "Last updated: December 2026",
    notice: {
      title: "Important astrological advisory disclaimer",
      body: "All consultations, natal chart readings, horoscopes, and remedial recommendations offered by AstroShubham (Chhabra Astrology) are provided for spiritual, philosophical, and personal guidance based on traditional Vedic and Lal Kitab principles. Astrological consultations do not constitute and should never substitute for professional legal, medical, psychological, or certified financial advice.",
    },
    sections: [
      {
        title: "1. Services overview",
        paragraphs: [
          "AstroShubham provides 1-on-1 virtual astrology consultations and natal chart analysis conducted remotely via secure video links (e.g., Google Meet). Services are booked and scheduled online based on client-provided birth parameters (Date, Exact Time, and Place of Birth).",
        ],
      },
      {
        title: "2. Accuracy of birth information",
        paragraphs: [
          "Vedic astrological calculations depend heavily on precise birth data. The client is responsible for supplying the most accurate birth time, date, and location available. While we make every effort to rectify minor discrepancies, AstroShubham is not liable for inaccuracies resulting from erroneous client-submitted data.",
        ],
      },
      {
        title: "3. Payments and billing",
        paragraphs: [
          "International consultations are processed securely in US Dollars (USD) or Canadian Dollars (CAD) via PayPal. Consultations booked in Indian Rupees (INR) are processed securely via Razorpay (UPI, cards and net banking). Payment is required in full at the time of booking to reserve and lock your consultation slot.",
        ],
      },
      {
        title: "4. Rescheduling and cancellations",
        paragraphs: [
          "Clients may reschedule their scheduled appointment up to 24 hours before the session time at no additional charge. For detailed terms regarding refunds, please refer to our Refund & Cancellation Policy.",
        ],
      },
      { title: "5. Contact information", paragraphs: ["For any questions regarding these Terms, please reach out directly to astroshubhamchhabra@gmail.com."] },
    ],
  },
  refund: {
    slug: "refund",
    title: "Refund & Cancellation Policy",
    updated: "Last updated: December 2026",
    sections: [
      {
        title: "1. Rescheduling policy",
        paragraphs: [
          "We understand that unforeseen events arise. You may reschedule your consultation appointment at no cost up to 24 hours prior to your scheduled time by replying directly to your confirmation email or contacting astroshubhamchhabra@gmail.com.",
        ],
      },
      {
        title: "2. Cancellations and refunds",
        bullets: [
          "Cancellations made 24+ hours before the session: Eligible for a 100% full refund via the original payment method (PayPal or Razorpay).",
          "Cancellations made less than 24 hours before the session: Because chart preparation and slot reservation require prior manual work, late cancellations may be subject to a 20% administrative fee or offered a full credit toward rescheduling.",
          "Missed appointments (no-shows): If a client does not attend the scheduled video meeting within 15 minutes of the start time without prior notice, the session is marked as completed and is non-refundable.",
        ],
      },
      {
        title: "3. Completed consultations",
        paragraphs: [
          "Once a 1-on-1 consultation session has been conducted, services are deemed fully delivered and are not eligible for a refund. We are dedicated to your clarity and satisfaction—if you have follow-up questions regarding the remedies discussed during your session, you are welcome to reach out via email.",
        ],
      },
      {
        title: "4. Refund processing time",
        paragraphs: [
          "Approved refunds are initiated within 48 business hours through the original payment provider (PayPal or Razorpay) and typically reflect in your account or card statement within 3 to 7 business days depending on your bank.",
        ],
      },
    ],
  },
};
