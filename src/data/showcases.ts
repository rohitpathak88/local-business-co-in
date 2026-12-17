import type { BusinessSite } from '../types/site';

export const HERO_IMAGE = '/src/assets/images/hero_indian_business_1797524007737.jpg';

export interface ShowcaseItem {
  site: BusinessSite;
  metricHeadline: string;
  metricContext: string;
  beforeSummary: string;
}

export const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    metricHeadline: '+64% direct WhatsApp pre-orders in 90 days',
    metricContext: 'Replaced PDF menu links with a fast local-business.co.in menu page',
    beforeSummary: 'Previously relied only on a Google Maps pin with outdated phone photos.',
    site: {
      id: 'showcase_kaapi_crumb',
      slug: 'kaapi-crumb-indiranagar',
      name: 'Kaapi & Crumb Bakery',
      tagline: 'Small-batch sourdough bakes and Chikmagalur brass-filter kaapi in Indiranagar.',
      category: 'Specialty Coffee & Bakery',
      city: 'Bengaluru',
      neighborhood: 'Indiranagar',
      description:
        'Neighborhood artisan bakery and filter coffee bar baking naturally leavened country loaves, cardamom buns, and laminated pastries every morning at 6:30 AM alongside estate-grown South Indian filter coffee.',
      address: '12th Main Road, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038',
      phone: '+91 80 4123 7890',
      whatsapp: '918041237890',
      email: 'orders@kaapicrumb.in',
      googleProfileUrl: 'https://www.google.com/maps/search/?api=1&query=Indiranagar+Bengaluru+Bakery',
      rating: 4.8,
      reviewCount: 412,
      priceRange: '₹₹ · ₹250–₹600 for two',
      establishedYear: '2022',
      hours: [
        { day: 'Tue – Fri', time: '7:00 AM – 8:30 PM' },
        { day: 'Sat – Sun', time: '7:00 AM – 9:30 PM' },
        { day: 'Monday', time: 'Closed for starter prep' },
      ],
      services: [
        {
          name: 'Country Sourdough Boule',
          description: '36-hour cold-fermented organic wheat loaf with crisp caramelized crust.',
          price: '₹320',
        },
        {
          name: 'Brass-Filter Degree Kaapi',
          description: '80:20 Chikmagalur Peaberry & chicory decoction served frothy in brass davara.',
          price: '₹140',
        },
        {
          name: 'Sourdough Cardamom Knot',
          description: 'Hand-braided brioche dough glazed with crushed green cardamom syrup.',
          price: '₹190',
        },
        {
          name: 'Weekend Pastry Box (Assorted 6)',
          description: 'Pre-order morning box of croissants, pain au chocolat, and seasonal danishes.',
          price: '₹980',
        },
      ],
      highlights: [
        'Fresh bakes out at 7:00 AM daily',
        'Direct WhatsApp pre-order for whole loaves',
        'Wheelchair-accessible street entrance',
        'UPI, cards & contactless accepted',
      ],
      reviews: [
        {
          author: 'Ananya Deshmukh',
          rating: 5,
          text: 'The sourdough cardamom bun still warm at 8 AM with their brass filter coffee is unbeatable in Indiranagar.',
          date: '2 weeks ago',
        },
        {
          author: 'Karthik Subramanian',
          rating: 5,
          text: 'Super easy to check today’s bake list on their site and reserve a country loaf before heading over.',
          date: '1 month ago',
        },
        {
          author: 'Meera Nair',
          rating: 4.8,
          text: 'Warm staff, honest ingredients, and zero waiting when we pre-ordered the weekend box on WhatsApp.',
          date: '1 month ago',
        },
      ],
      theme: 'editorial',
      heroImage: '/src/assets/images/showcase_bakery_cafe_1797524008221.jpg',
      claimed: true,
      isShowcase: true,
      createdAt: '2026-01-12T08:00:00.000Z',
    },
  },
  {
    metricHeadline: '118 monthly clinic appointments booked online',
    metricContext: 'Patients check transparent consultation fees and directions before calling',
    beforeSummary: 'Reception desk spent hours answering repetitive timing and fee calls.',
    site: {
      id: 'showcase_nirvana_dental',
      slug: 'nirvana-dental-mumbai',
      name: 'Nirvana Dental & Wellness',
      tagline: 'Preventive dentistry, clear aligners, and gentle restorative care in Bandra West.',
      category: 'Dental & Wellness Clinic',
      city: 'Mumbai',
      neighborhood: 'Bandra West',
      description:
        'A calm, appointment-focused dental practice led by prosthodontists and endodontists. Designed for unhurried consultations, digital X-ray diagnostics, and transparent treatment plans with no surprise billing.',
      address: 'Ground Floor, Pali Hill Residency, 16th Road, Bandra West, Mumbai, Maharashtra 400050',
      phone: '+91 22 2600 4418',
      whatsapp: '912226004418',
      email: 'care@nirvanadentalmumbai.in',
      googleProfileUrl: 'https://www.google.com/maps/search/?api=1&query=Bandra+West+Mumbai+Dental+Clinic',
      rating: 4.9,
      reviewCount: 286,
      priceRange: 'Consultation ₹700',
      establishedYear: '2019',
      hours: [
        { day: 'Mon – Fri', time: '9:30 AM – 7:30 PM' },
        { day: 'Saturday', time: '9:30 AM – 5:00 PM' },
        { day: 'Sunday', time: 'Emergency slots by call' },
      ],
      services: [
        {
          name: 'Comprehensive Exam & Digital Scan',
          description: 'Full oral checkup, 3D intraoral scan, and written preventive care plan.',
          price: '₹700',
        },
        {
          name: 'Ultrasonic Scaling & Polishing',
          description: 'Gentle plaque removal and enamel polishing in a single 40-minute visit.',
          price: '₹1,800',
        },
        {
          name: 'Microscope Root Canal Care',
          description: 'Single-sitting painless endodontics with digital apex precision.',
          price: 'From ₹6,500',
        },
        {
          name: 'Clear Aligner Assessment',
          description: 'Orthodontic smile simulation and phased aligner treatment mapping.',
          price: 'Custom plan',
        },
      ],
      highlights: [
        'Same-day emergency toothache slots',
        'Class-B autoclave sterilization protocol',
        'Dedicated ground-floor patient parking',
        'Insurance invoices & digital prescriptions',
      ],
      reviews: [
        {
          author: 'Rohan Kulkarni',
          rating: 5,
          text: 'Calmest dental clinic I have visited in Mumbai. Fees and timings were clearly listed right on their website.',
          date: '3 weeks ago',
        },
        {
          author: 'Farah Merchant',
          rating: 5,
          text: 'Dr. Shah explained every step on screen before starting my root canal. Zero pain and punctual appointments.',
          date: '1 month ago',
        },
        {
          author: 'Siddharth Joshi',
          rating: 5,
          text: 'Booked my Saturday cleaning in two minutes via WhatsApp from their local-business.co.in page.',
          date: '2 months ago',
        },
      ],
      theme: 'storefront',
      heroImage: '/src/assets/images/showcase_dental_clinic_1797524007136.jpg',
      claimed: true,
      isShowcase: true,
      createdAt: '2026-01-19T08:00:00.000Z',
    },
  },
  {
    metricHeadline: '3.4× more studio visits from local search',
    metricContext: 'Showcases handloom collections and private fitting slots cleanly on mobile',
    beforeSummary: 'Needed a clean online catalog without paying ₹25,000/year to agencies.',
    site: {
      id: 'showcase_vastra_loom',
      slug: 'vastra-loom-jaipur',
      name: 'Vastra Loom Atelier',
      tagline: 'Bespoke handloom tailoring, organic linen suiting, and small-run block prints in Jaipur.',
      category: 'Bespoke Tailoring & Textiles',
      city: 'Jaipur',
      neighborhood: 'C-Scheme',
      description:
        'Independent tailoring workshop and fabric archive crafting made-to-measure bandhgalas, breathable khadi shirts, and indigo-dyed home textiles using cotton and linen sourced directly from Rajasthan and Bengal looms.',
      address: 'Plot 24, Ashok Marg, C-Scheme, Jaipur, Rajasthan 302001',
      phone: '+91 141 237 8921',
      whatsapp: '911412378921',
      email: 'studio@vastraloom.in',
      googleProfileUrl: 'https://www.google.com/maps/search/?api=1&query=C-Scheme+Jaipur+Tailoring+Atelier',
      rating: 4.9,
      reviewCount: 194,
      priceRange: 'Custom stitching from ₹2,400',
      establishedYear: '2017',
      hours: [
        { day: 'Mon – Sat', time: '10:30 AM – 7:30 PM' },
        { day: 'Sunday', time: 'Private fittings by appointment' },
      ],
      services: [
        {
          name: 'Made-to-Measure Linen Shirts',
          description: 'Single-needle stitched Belgian and Indian handloom linen with mother-of-pearl buttons.',
          price: 'From ₹3,200',
        },
        {
          name: 'Bespoke Bandhgala & Jackets',
          description: 'Full canvas tailoring with two in-studio basted fittings over 10 days.',
          price: 'From ₹14,500',
        },
        {
          name: 'Archival Fabric Swatch Review',
          description: 'Walk through 200+ organic cotton, tussar, and natural indigo bolts in person.',
          price: 'Complimentary',
        },
        {
          name: 'Pan-India Shipping & Repeat Fit',
          description: 'Measurements archived securely for repeat remote orders delivered across India.',
          price: 'Included',
        },
      ],
      highlights: [
        'In-house master cutters with 20+ years experience',
        '10-day turnaround on custom garments',
        'Measurements saved for repeat WhatsApp orders',
        'Worldwide insured courier dispatch',
      ],
      reviews: [
        {
          author: 'Vikramaditya Rathore',
          rating: 5,
          text: 'Impeccable shoulder drape on my linen bandhgala. Masterji took exact notes and delivered a day early.',
          date: '1 week ago',
        },
        {
          author: 'Nandini Sen',
          rating: 5,
          text: 'Loved browsing their fabric categories on local-business.co.in before visiting C-Scheme.',
          date: '3 weeks ago',
        },
        {
          author: 'Devansh Agarwal',
          rating: 4.8,
          text: 'Honest pricing and genuine handloom cotton—not synthetic blends. Ordered three more shirts on WhatsApp.',
          date: '2 months ago',
        },
      ],
      theme: 'slate',
      heroImage: '/src/assets/images/showcase_atelier_studio_1797524008026.jpg',
      claimed: true,
      isShowcase: true,
      createdAt: '2026-02-02T08:00:00.000Z',
    },
  },
];

export const QUICK_TRY_QUERIES = [
  {
    label: 'Vidyarthi Bhavan, Bengaluru',
    query: 'Vidyarthi Bhavan Gandhi Bazaar Bengaluru',
  },
  {
    label: 'Third Wave Coffee, Indiranagar',
    query: 'Third Wave Coffee 12th Main Indiranagar Bengaluru',
  },
  {
    label: 'Britannia & Co., Mumbai',
    query: 'Britannia & Co Restaurant Ballard Estate Mumbai',
  },
];

export interface TestimonialItem {
  quote: string;
  name: string;
  role: string;
  business: string;
  city: string;
  outcome: string;
}

export const OWNER_TESTIMONIALS: TestimonialItem[] = [
  {
    quote:
      'We were quoted ₹18,000 plus yearly renewal fees for a basic five-page website. We pasted our Google Business Profile link on local-business.co.in and had our menu, timings, and WhatsApp order link live in under a minute.',
    name: 'Shruti Rao',
    role: 'Founder',
    business: 'Kaapi & Crumb Bakery',
    city: 'Bengaluru',
    outcome: '+64% direct WhatsApp pre-orders in 90 days',
  },
  {
    quote:
      'Patients searching our clinic on Google used to call just to ask consultation fees and parking details. Putting our local-business.co.in link directly on our Google profile cut front-desk enquiry calls nearly in half.',
    name: 'Dr. Mihir Shah',
    role: 'Lead Prosthodontist',
    business: 'Nirvana Dental & Wellness',
    city: 'Mumbai',
    outcome: '118 monthly appointments initiated via website',
  },
];
