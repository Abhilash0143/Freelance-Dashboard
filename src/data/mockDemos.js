export const MOCK_DEMOS = [
  {
    id: 'demo-maruthi-001',
    slug: 'maruthi-homoeo-clinic',
    category: 'clinic',
    business_name: 'Maruthi Homoeo Care',
    is_active: true,
    contact: {
      phone: '+91 98450 11223',
      whatsapp: '919845011223',
      email: 'care@maruthihomoeo.example',
      address: '42, 11th Main, Jayanagar 4th Block, Bengaluru 560011',
      hours: 'Mon–Sat: 9:30 AM – 1:30 PM & 5:00 PM – 8:30 PM',
      maps_embed_url:
        'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3888.613!2d77.5838!3d12.9279!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae15!2sJayanagar%204th%20Block%2C%20Bengaluru!5e0!3m2!1sen!2sin!4v1700000000000',
      gstin: '',
    },
    design: {
      primary_color: '#0f5c52',
      accent_color: '#d97706',
      font_heading: 'Lora',
      hero_layout: 'split',
      card_style: 'rounded',
      pages: ['home', 'about', 'services', 'faq', 'contact'],
      show_sections: {
        stats: true,
        services: true,
        about: true,
        testimonials: true,
        gallery: false,
        map: true,
        cta: true,
        faq: true,
      },
    },
    content: {
      tagline: 'Classical Homoeopathy & Holistic Family Care',
      hours: 'Mon–Sat: 9:30 AM – 1:30 PM & 5:00 PM – 8:30 PM (Sun by appointment)',
      hero_headline: 'Gentle, Root-Cause Healing for Every Generation',
      hero_subheadline:
        'Personalized constitutional homoeopathy in Jayanagar for chronic allergies, skin conditions, thyroid balance, and pediatric immunity.',
      hero_cta: 'Book Consultation',
      secondary_cta: 'View Treatments',
      hero_image:
        'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=80',
      doctor_name: 'Dr. Raghavendra Rao, BHMS, MD (Hom)',
      stats: [
        { label: 'Years of Practice', value: '16+' },
        { label: 'Families Treated', value: '8,400+' },
        { label: 'Patient Rating', value: '4.9/5' },
      ],
      about_title: 'Unrushed consultations focused on lasting recovery',
      about_text:
        'At Maruthi Homoeo Care, every first visit lasts 45 minutes so we can understand your complete health history, sleep patterns, stress triggers, and family constitution before prescribing a single remedy.',
      about: {
        title: 'Unrushed consultations focused on lasting recovery',
        story:
          'Founded in 2010 in Jayanagar, Maruthi Homoeo Care has grown solely through word-of-mouth from families seeking gentle, side-effect-free recovery for chronic and recurring ailments.',
        mission:
          'To treat the individual rather than just the label of the disease—restoring immunity, sleep, and vitality through classical constitutional prescribing.',
        highlights: [
          '45-minute detailed first-visit case taking',
          'German & certified Indian remedies in-house',
          'Dedicated pediatric & women’s wellness focus',
          'Online video consultations with pan-India courier',
        ],
        team: [
          {
            name: 'Dr. Raghavendra Rao',
            role: 'Chief Consultant · BHMS, MD (Hom)',
            bio: '16+ years treating chronic allergies, asthma, thyroid imbalance, and autoimmune skin conditions.',
          },
          {
            name: 'Dr. Shruthi Kulkarni',
            role: 'Associate Physician · BHMS',
            bio: 'Specializes in pediatric immunity, PCOS management, and gentle constitutional remedies for women.',
          },
        ],
      },
      services_title: 'Specialized Care Areas',
      services: [
        {
          category: 'Respiratory & Immunity',
          name: 'Allergy & Sinus Care',
          description:
            'Long-term relief for allergic rhinitis, asthma, and seasonal congestion without drowsiness.',
          duration: '45 min consult',
        },
        {
          category: 'Respiratory & Immunity',
          name: 'Pediatric Immunity',
          description:
            'Safe, sweet-globule remedies for recurrent tonsils, ear infections, and low immunity.',
          duration: '30 min consult',
        },
        {
          category: 'Skin, Hair & Hormones',
          name: 'Skin & Hair Disorders',
          description:
            'Natural recovery protocols for eczema, psoriasis, chronic urticaria, and hair fall.',
          duration: '40 min consult',
        },
        {
          category: 'Skin, Hair & Hormones',
          name: "Women's Wellness & Thyroid",
          description:
            'Gentle hormonal balance support for PCOS, thyroid concerns, and migraine relief.',
          duration: '45 min consult',
        },
        {
          category: 'Chronic & Online Care',
          name: 'Joint & Lifestyle Care',
          description:
            'Supportive management for arthritis stiffness, digestive acidity, and sleep issues.',
          duration: '40 min consult',
        },
        {
          category: 'Chronic & Online Care',
          name: 'Online Video Follow-ups',
          description:
            'Convenient follow-up consultations with couriered medicine kits across India.',
          duration: '20 min call',
        },
      ],
      faqs: [
        {
          q: 'How long does the first consultation take?',
          a: 'Your initial consultation lasts about 40–45 minutes so we can thoroughly review your health history, triggers, and lifestyle before selecting your remedy.',
        },
        {
          q: 'Are homoeopathic remedies safe for infants and children?',
          a: 'Yes. Classical homoeopathic remedies are non-toxic, steroid-free, and safe for infants, children, and elderly patients.',
        },
        {
          q: 'Can I take homoeopathy alongside my regular allopathic medicines?',
          a: 'Yes. We never ask you to stop essential prescription medications abruptly. Remedies can be taken safely alongside them.',
        },
        {
          q: 'Do you offer online consultations and medicine delivery?',
          a: 'Yes, we offer video consultations for patients outside Bengaluru and courier complete medicine kits across India.',
        },
      ],
      testimonials: [
        {
          name: 'Meera Kulkarni',
          role: 'Parent, JP Nagar',
          quote:
            'My daughter used to fall sick every single month. Within four months of treatment her immunity improved remarkably.',
        },
        {
          name: 'Arun Prakash',
          role: 'Software Architect',
          quote:
            'Dr. Rao listens with rare patience. My chronic sinusitis headaches have completely stopped after years of daily tablets.',
        },
      ],
      cta_title: 'Ready to start your healing journey?',
      cta_text:
        'Message us on WhatsApp to reserve an in-clinic or video consultation slot today.',
    },
    created_at: '2026-12-01T10:00:00.000Z',
    updated_at: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'demo-nishkama-002',
    slug: 'nishkama-jewelry',
    category: 'boutique',
    business_name: 'Nishkama Fine Jewelry',
    is_active: true,
    contact: {
      phone: '+91 99001 44556',
      whatsapp: '919900144556',
      email: 'concierge@nishkamajewels.example',
      address: '18, Lavelle Road, Shanthala Nagar, Bengaluru 560001',
      hours: 'Tue–Sun: 11:00 AM – 7:30 PM (Private viewings by appointment)',
      maps_embed_url:
        'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3887.98!2d77.5993!3d12.9716!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae16!2sLavelle%20Road%2C%20Bengaluru!5e0!3m2!1sen!2sin!4v1700000000001',
      gstin: '29AABCN1234F1Z5',
    },
    design: {
      primary_color: '#29201c',
      accent_color: '#b48a4a',
      font_heading: 'Playfair Display',
      hero_layout: 'full-width',
      card_style: 'sharp',
      pages: ['home', 'catalog', 'about', 'contact'],
      show_sections: {
        stats: true,
        services: true,
        about: true,
        testimonials: true,
        gallery: true,
        map: true,
        cta: true,
      },
    },
    content: {
      tagline: 'Heirloom Craftsmanship · Modern Silhouettes',
      hours: 'Tue–Sun: 11:00 AM – 7:30 PM (Mondays closed)',
      hero_headline: 'Sculpted Gold & Uncut Diamonds for Quiet Luxury',
      hero_subheadline:
        'Small-batch bridal trousseaus and everyday fine pieces handcrafted by third-generation karigars in South India.',
      hero_cta: 'Book Private Viewing',
      secondary_cta: 'Explore Collection',
      hero_image:
        'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1400&q=80',
      stats: [
        { label: 'Artisan Families', value: '24' },
        { label: 'Hallmark Purity', value: 'BIS 916' },
        { label: 'Custom Commissions', value: '600+' },
      ],
      about_title: 'Crafted without haste, worn for decades',
      about_text:
        'Each Nishkama piece begins as a hand-drawn gouache sketch and passes through master setters using ethically sourced gemstones and recycled 22K gold.',
      about: {
        title: 'Crafted without haste, worn for decades',
        story:
          'Each Nishkama piece begins as a hand-drawn gouache sketch in our Bengaluru atelier and passes through third-generation South Indian karigars working with ethically sourced gemstones and BIS 916 hallmarked gold.',
        mission:
          'Quiet heirlooms designed to outlast trends—transparent on gold weight, making charges, and provenance.',
        highlights: [
          'BIS 916 Hallmarked 22K & 18K Gold',
          'Ethically sourced uncut polki & South Sea pearls',
          'Private 1-on-1 bridal styling appointments',
        ],
      },
      products: [
        {
          id: 'prod-1',
          name: 'Deccan Kasu Necklace',
          category: 'Necklaces',
          price: '₹1,48,000',
          material: '22K Antique Matte Gold',
          image:
            'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80',
          description:
            'A fluid coin necklace re-engineered for featherlight drape with Kanjeevaram silks or minimalist linen.',
        },
        {
          id: 'prod-2',
          name: 'Solitaire Halo Ring',
          category: 'Rings',
          price: '₹62,000',
          material: '18K Yellow Gold & Natural Diamond',
          image:
            'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80',
          description:
            'A low-profile floral bezel ring suited for effortless everyday wear and bridal stacks.',
        },
        {
          id: 'prod-3',
          name: 'Pearl Drop Jhumkas',
          category: 'Earrings',
          price: '₹44,500',
          material: '22K Gold & Freshwater Pearls',
          image:
            'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80',
          description:
            'Hand-engraved gold bell earrings finished with luminous pearl clusters.',
        },
        {
          id: 'prod-4',
          name: 'Kora Artisan Bangles',
          category: 'Bangles',
          price: '₹1,12,000',
          material: '22K Gold (Set of 2)',
          image:
            'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=80',
          description:
            'Brushed-finish heirloom kadas with subtle geometric carving along the inner edge.',
        },
      ],
      services_title: 'Signature Collections',
      services: [
        {
          name: 'Kasu Temple Chokers',
          description:
            'Antique matte 22K gold necklaces reimagined for lighter drape and contemporary styling.',
          price: 'From ₹1,45,000',
        },
        {
          name: 'Uncut Polki Studs',
          description:
            'Rose-cut diamond earpieces framed in hand-engraved floral bezels.',
          price: 'From ₹68,000',
        },
      ],
      gallery: [
        {
          title: 'Deccan Gold Necklace',
          image:
            'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80',
        },
        {
          title: 'Solitaire Halo Ring',
          image:
            'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80',
        },
        {
          title: 'Pearl Drop Earrings',
          image:
            'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80',
        },
        {
          title: 'Artisan Bangles',
          image:
            'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=80',
        },
      ],
      testimonials: [
        {
          name: 'Divya Menon',
          role: 'Bride, Indiranagar',
          quote:
            'My wedding choker felt impossibly light yet looked like a museum heirloom. Everyone asked where it was crafted.',
        },
        {
          name: 'Ananya Deshmukh',
          role: 'Architect, Sadashivanagar',
          quote:
            'Their private studio appointment is calm, transparent on making charges, and refreshingly free of hard-selling.',
        },
      ],
      cta_title: 'Experience the collection in person',
      cta_text:
        'Reserve a quiet 60-minute viewing at our Lavelle Road atelier or request a curated video walkthrough.',
    },
    created_at: '2026-12-05T14:30:00.000Z',
    updated_at: '2026-12-05T14:30:00.000Z',
  },
  {
    id: 'demo-kinetik-003',
    slug: 'kinetik-digital-agency',
    category: 'agency',
    business_name: 'Kinetik Studio',
    is_active: true,
    contact: {
      phone: '+91 97400 88990',
      whatsapp: '919740088990',
      email: 'hello@kinetikstudio.example',
      address: '3rd Floor, 100 Feet Road, Indiranagar, Bengaluru 560038',
      hours: 'Mon–Fri: 9:30 AM – 6:30 PM IST',
      maps_embed_url: '',
      gstin: '29AAFCK5678M1Z2',
    },
    design: {
      primary_color: '#0f172a',
      accent_color: '#4f46e5',
      font_heading: 'Plus Jakarta Sans',
      hero_layout: 'centered',
      card_style: 'rounded',
      pages: ['home', 'services', 'work', 'pricing', 'contact'],
      show_sections: {
        stats: true,
        services: true,
        about: true,
        testimonials: true,
        gallery: true,
        map: false,
        cta: true,
      },
    },
    content: {
      tagline: 'Product Design & Performance Web Studio',
      hours: 'Mon–Fri: 9:30 AM – 6:30 PM IST',
      hero_headline:
        'We turn ambitious startups into unmistakable digital brands.',
      hero_subheadline:
        'Strategy, conversion-focused websites, and fast React engineering delivered in crisp 3-week sprints.',
      hero_cta: 'Start a Project',
      secondary_cta: 'See Our Work',
      hero_image:
        'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1400&q=80',
      stats: [
        { label: 'Products Shipped', value: '52' },
        { label: 'Avg. Conversion Lift', value: '+38%' },
        { label: 'Client Retention', value: '91%' },
      ],
      about_title: 'Senior craft without agency bloat',
      about_text:
        'You work directly with our principal designer and lead engineer from kickoff to deployment—zero handoff friction, clean Figma systems, and Lighthouse-fast codebases.',
      services_title: 'Capabilities',
      services: [
        {
          name: 'Brand Identity & Systems',
          description:
            'Distinctive logos, typographic hierarchy, and scalable design guidelines built for growth.',
          tag: 'Branding',
        },
        {
          name: 'High-Converting Websites',
          description:
            'Editorial marketing sites built in React/Next.js with crisp motion and SEO foundations.',
          tag: 'Web',
        },
        {
          name: 'SaaS Product UI/UX',
          description:
            'Clean dashboards, onboarding flows, and component libraries that reduce churn.',
          tag: 'Product',
        },
        {
          name: 'Performance & Analytics',
          description:
            'Core Web Vitals tuning, funnel instrumentation, and iterative landing page experiments.',
          tag: 'Growth',
        },
      ],
      work: [
        {
          title: 'FinTrack B2B SaaS Redesign',
          category: 'SaaS · Web',
          summary: 'Rebuilt the marketing site and product onboarding, lifting demo conversions by 2x.',
          image:
            'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
        },
        {
          title: 'VoltEV Launch Experience',
          category: 'Brand · Launch',
          summary: 'Interactive product showcase and reservation funnel for a Bengaluru EV startup.',
          image:
            'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
        },
        {
          title: 'Northstar Commerce App',
          category: 'Product · Mobile',
          summary: 'Unified design system across iOS, Android, and merchant web dashboards.',
          image:
            'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80',
        },
      ],
      pricing: [
        {
          name: 'Launch Site',
          price: '₹45,000',
          description: 'Clean multi-page marketing site built for speed.',
          features: ['Up to 5 custom pages', 'Responsive mobile-first UI', 'Basic SEO & analytics', '14-day turnaround'],
        },
        {
          name: 'Growth Sprint',
          price: '₹95,000',
          popular: true,
          description: 'Brand system + conversion-tuned React website.',
          features: ['Brand & typography system', 'Up to 10 pages + blog/CMS', 'Speed optimization (95+ score)', '30-day post-launch support'],
        },
        {
          name: 'Product Partner',
          price: 'Custom',
          description: 'Ongoing UI/UX and frontend engineering sprint.',
          features: ['Figma design system', 'Production React components', 'Weekly live demos', 'Direct WhatsApp & Slack channel'],
        },
      ],
      testimonials: [
        {
          name: 'Karthik Nair',
          role: 'Co-founder, FinTrack',
          quote:
            'Kinetik shipped our new marketing site in 18 days and our demo bookings doubled the very next month.',
        },
        {
          name: 'Elena Morris',
          role: 'VP Product, VoltEV',
          quote:
            'Rare blend of sharp visual taste and disciplined engineering. Easily the smoothest studio sprint we have run.',
        },
      ],
      cta_title: 'Have a launch on the calendar?',
      cta_text:
        'Drop us a note on WhatsApp or email with your timeline and we will reply within one business day.',
    },
    created_at: '2026-12-10T09:15:00.000Z',
    updated_at: '2026-12-10T09:15:00.000Z',
  },
];

export const MOCK_DOCUMENTS = [
  {
    id: 'doc-seed-001',
    demo_id: 'demo-maruthi-001',
    doc_type: 'invoice',
    doc_number: 'ABV-2026-001',
    client_details: {
      name: 'Maruthi Homoeo Care',
      address: '42, 11th Main, Jayanagar 4th Block, Bengaluru 560011',
      phone: '+91 98450 11223',
      email: 'care@maruthihomoeo.example',
      gstin: '',
    },
    project_details: {
      project_name: 'Multi-Page Clinic Website & WhatsApp Booking Setup',
      scope: [
        'Responsive UI',
        'Cloudflare DNS Setup',
        'Basic SEO',
        'WhatsApp Integration',
      ],
      line_items: [
        { description: 'Custom multi-page responsive clinic website', amount: 18000 },
        { description: 'Cloudflare Pages deployment & domain routing', amount: 4000 },
      ],
      delivery_timeline: '14 Days',
      due_date: '2026-12-30',
      payment_split: '50% Advance / 50% On Delivery',
      notes: 'Thank you for choosing Abhiview.',
    },
    pricing: {
      currency: 'INR',
      base_amount: 22000,
      gst_enabled: false,
      gst_amount: 0,
      total_amount: 22000,
    },
    created_at: '2026-12-15T11:20:00.000Z',
  },
];

export const SAMPLE_IMPORT_JSON = JSON.stringify(
  {
    slug: 'aurora-dental-studio',
    category: 'clinic',
    business_name: 'Aurora Dental Studio',
    is_active: true,
    contact: {
      phone: '+91 98800 55443',
      whatsapp: '919880055443',
      email: 'desk@auroradental.example',
      address: '15, CMH Road, Indiranagar, Bengaluru 560038',
      hours: 'Mon–Sat: 10:00 AM – 8:00 PM',
      maps_embed_url: '',
      gstin: '',
    },
    design: {
      primary_color: '#0e7490',
      accent_color: '#f59e0b',
      font_heading: 'Plus Jakarta Sans',
      hero_layout: 'split',
      card_style: 'rounded',
      pages: ['home', 'about', 'services', 'faq', 'contact'],
      show_sections: {
        stats: true,
        services: true,
        about: true,
        testimonials: true,
        gallery: false,
        map: false,
        cta: true,
        faq: true,
      },
    },
    content: {
      tagline: 'Modern Cosmetic & Family Dentistry',
      hours: 'Mon–Sat: 10:00 AM – 8:00 PM',
      hero_headline: 'Calm, Pain-Free Dental Care Designed Around You',
      hero_subheadline:
        'Digital smile design, clear aligners, and gentle preventive dentistry in the heart of Indiranagar.',
      hero_cta: 'Book Checkup',
      secondary_cta: 'Our Services',
      hero_image:
        'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=1200&q=80',
      stats: [
        { label: 'Smiles Crafted', value: '3,200+' },
        { label: 'Specialists', value: '6' },
        { label: 'Google Rating', value: '4.9/5' },
      ],
      about: {
        title: 'Precision technology with a gentle human touch',
        story:
          'Our clinic uses low-radiation 3D scans and quiet operatories so every visit feels predictable, unhurried, and comfortable.',
        mission: 'To remove dental anxiety through transparent explanations and modern care.',
        highlights: ['Digital 3D smile scans', 'Single-visit whitening', 'Strict autoclave sterilization'],
      },
      services_title: 'Treatments',
      services: [
        {
          category: 'Cosmetic Dentistry',
          name: 'Clear Aligners',
          description: 'Custom invisible trays monitored digitally for confident smiles.',
          duration: '30 min scan',
        },
        {
          category: 'Cosmetic Dentistry',
          name: 'Teeth Whitening',
          description: 'Enamel-safe in-clinic brightening in a single relaxing session.',
          duration: '45 min',
        },
        {
          category: 'Restorative Care',
          name: 'Implants & Crowns',
          description: 'Natural-looking ceramic restorations built for durability.',
          duration: 'Consultation',
        },
      ],
      faqs: [
        {
          q: 'Is teeth whitening safe for sensitive teeth?',
          a: 'Yes, we use enamel-safe desensitizing gels calibrated for comfort.',
        },
      ],
      testimonials: [
        {
          name: 'Sneha Rao',
          role: 'Patient',
          quote: 'Hands down the gentlest dentist visit I have ever had. Zero waiting time.',
        },
      ],
      cta_title: 'Book your smile consultation',
      cta_text: 'Tap below to chat with our front desk on WhatsApp.',
    },
  },
  null,
  2
);
