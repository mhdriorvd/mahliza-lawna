import type { PortfolioContent } from '../types/cms';

export const DEFAULT_PORTFOLIO_CONTENT: PortfolioContent = {
  meta: {
    siteTitle: 'Mahliza Lawna Sembiring | Portfolio',
    availabilityLabel: 'Open for Full-Time Roles',
    fullName: 'Mahliza Lawna Sembiring',
    credentials: 'A.Md. Par',
    location: 'Medan, Indonesia',
    cvDriveUrl: '',
    cvButtonLabel: 'View CV (Google Drive)',
    cmsPasscode: 'mahliza2026',
  },
  hero: {
    greeting: "HI, I'M",
    firstName: 'MAHLIZA',
    lastName: 'LAWNA',
    intro:
      'Universitas Sumatera Utara graduate (GPA 3.81), Management undergraduate at Binus University, and international tour leader bringing structured operations, vendor coordination, and trilingual communication to full-time roles.',
    primaryCtaLabel: 'PERSONAL INFORMATION',
    heroImage: '/images/mahliza-hero.jpg',
    heroImageAlt:
      'Mahliza Lawna Sembiring wearing graduation regalia and Universitas Sumatera Utara Faculty of Vocational Studies sash outdoors',
    cards: [
      {
        id: 'card-education',
        icon: 'graduation',
        title: 'USU Graduate & Binus Management',
        description:
          'Diploma III Travel Industry (GPA 3.81) and S1 Management student preparing for broader business roles.',
        targetSection: '#education',
      },
      {
        id: 'card-experience',
        icon: 'compass',
        title: 'International Tour & Operations',
        description:
          'Led 3-country trips across Malaysia, Singapore, and Thailand alongside marketing and event ops.',
        targetSection: '#experience',
      },
    ],
  },
  personal: {
    sectionLabel: 'Personal Profile',
    heading: 'Operational discipline backed by cross-border leadership.',
    lead: 'From organizing participant records and multi-vendor logistics to leading international groups across three Asian countries, I bring reliable execution and clear communication to every team.',
    paragraphs: [
      'I graduated from the Diploma III Travel Industry program at Universitas Sumatera Utara with a 3.81 GPA and am currently pursuing a Bachelor of Management (S1) at Binus University (2026 to present). This combination allows me to pair hands-on operational experience with formal business and management foundations.',
      'Across my roles at Travel Mitra Bali and regional industry events such as ASTEX 2025 and ASITA DPD Sumut, I have managed participant documentation, coordinated hotel, transport, and restaurant vendors, produced promotional flyers and recap videos, and welcomed international delegates. I am actively seeking full-time opportunities in operations, client relations, management support, administration, or marketing.',
    ],
    aboutImage: '/images/mahliza-about.jpg',
    aboutImageAlt:
      'Mahliza Lawna Sembiring smiling outdoors while holding her Universitas Sumatera Utara diploma folder',
    careerFocus: [
      'Business Operations & Coordination',
      'Client & Guest Relations',
      'Digital Marketing & Content Support',
      'Administration & Event Management',
    ],
    languages: [
      {
        id: 'lang-id',
        name: 'Indonesian',
        context: 'Primary working language for corporate, vendor, and administrative communication.',
      },
      {
        id: 'lang-en',
        name: 'English',
        context: 'Used for international guest coordination, registration, and cross-border operations.',
      },
      {
        id: 'lang-ar',
        name: 'Arabic',
        context: 'Additional language capability supporting multilingual client service and hospitality.',
      },
    ],
    softwareTools: [
      'Microsoft Office',
      'Microsoft Word',
      'Microsoft PowerPoint',
      'Google Workspace',
    ],
    coreCompetencies: [
      'Leadership',
      'Team Collaboration',
      'Professional Communication',
      'Time Discipline',
      'Vendor & Logistics Coordination',
      'Participant Data & Documentation',
      'Itinerary & Event Operations',
      'Promotional Flyers & Video Recaps',
    ],
  },
  education: {
    sectionLabel: 'Education',
    heading: 'Building management depth on a strong vocational track record.',
    intro:
      'Combining an active undergraduate Management degree with applied Diploma III training in hospitality, operations, and documentation.',
    items: [
      {
        id: 'edu-binus',
        institution: 'Binus University',
        degree: 'Bachelor of Management (S1)',
        faculty: 'Management Program',
        period: '2026 - Present',
        highlight: 'Active Undergraduate',
        status: 'Current',
        summary:
          'Pursuing an S1 degree in Management to broaden operational field experience into general business administration, organizational coordination, and management roles.',
      },
      {
        id: 'edu-usu',
        institution: 'Universitas Sumatera Utara',
        degree: 'Diploma III in Travel Industry (A.Md. Par)',
        faculty: 'Faculty of Vocational Studies',
        period: 'Aug 2023 - 2026',
        highlight: 'GPA 3.81 / 4.00',
        status: 'Completed',
        summary:
          'Completed vocational training covering travel operations, itinerary planning, participant administration, public speaking, and guest service, graduating with a 3.81 GPA.',
      },
    ],
  },
  experience: {
    sectionLabel: 'Experience',
    heading: 'Field leadership, vendor coordination, and industry events.',
    intro:
      'Hands-on progression from operational and digital marketing intern to leading multi-country tours, supported by regional hospitality and campus event committees.',
    categories: ['Operations & Travel', 'Events & Leadership'],
    progressionEnabled: true,
    progressionLabel: 'Career Progression at Travel Mitra Bali:',
    progressionFrom: 'Operational & Marketing Intern',
    progressionTo: 'International Tour Leader (3 Countries)',
    supportingHeading: 'Industry Exchanges, Speaking & Event Committees',
    items: [
      {
        id: 'exp-tour-leader',
        role: 'Tour Leader, 3 Asian Countries (Malaysia, Singapore, Thailand)',
        organization: 'Travel Mitra Bali',
        period: 'Jun 2026 - Present',
        location: 'Malaysia, Singapore & Thailand',
        category: 'Operations & Travel',
        featured: true,
        summary:
          'Trusted to transition from internship into leading cross-border group operations across three countries.',
        responsibilities: [
          'Oversee end-to-end trip execution to keep international itineraries running smoothly and on schedule.',
          'Coordinate daily operations with local tour guides, drivers, and hospitality vendors.',
          'Manage hotel room allocation and group check-in logistics accurately.',
          'Serve as the primary on-ground group leader, guiding participants and resolving real-time issues.',
        ],
      },
      {
        id: 'exp-intern',
        role: 'Digital Marketing & Operational Tour Intern',
        organization: 'Travel Mitra Bali',
        period: 'Jan 2026 - Mar 2026',
        location: 'Indonesia',
        category: 'Operations & Travel',
        featured: true,
        summary:
          'Combined back-office tour preparation, vendor coordination, and sales-oriented digital content production.',
        responsibilities: [
          'Assisted in structuring travel packages and detailed day-by-day itineraries.',
          'Coordinated directly with hotel, transportation, and restaurant vendors prior to departure.',
          'Created promotional flyers, tour recap videos, and client testimonial videos to support sales.',
        ],
      },
      {
        id: 'exp-astex',
        role: 'Registration Committee',
        organization: 'ASTEX (Astindo Sumut Travel Exchange 2025)',
        period: 'Nov 2025',
        location: 'North Sumatra',
        category: 'Events & Leadership',
        featured: false,
        summary:
          'Frontline guest registration and international delegate communication at a regional travel exchange.',
        responsibilities: [
          'Managed participant registration workflows and welcoming procedures, including overseas delegates.',
          'Interacted directly with international attendees using courteous and professional communication.',
          'Supported event continuity and ensured participant needs were addressed promptly.',
        ],
      },
      {
        id: 'exp-sicas',
        role: 'Material Presenter & Speaker Coordinator',
        organization: 'SICAS 2025, Universitas Sumatera Utara',
        period: 'Jun 2025',
        location: 'Medan, Indonesia',
        category: 'Events & Leadership',
        featured: false,
        summary:
          'Delivered session content on travel agency marketing while managing speaker communications and technical logistics.',
        responsibilities: [
          'Presented session material themed "Travel Agency Marketing at PT. Alfalah Tour and Travel".',
          'Communicated directly with guest speakers and handled technical readiness before and during the event.',
          'Applied public speaking, professional communication, and structured event coordination.',
        ],
      },
      {
        id: 'exp-asita',
        role: 'Registration Committee',
        organization: 'ASITA DPD Sumut Regional Assembly (Musyawarah Besar) 2025',
        period: 'Feb 2025',
        location: 'North Sumatra',
        category: 'Events & Leadership',
        featured: false,
        summary:
          'Handled attendee services, guest reception, and front-desk coordination for association members.',
        responsibilities: [
          'Served participating members at registration desks and welcomed official guests.',
          'Supported smooth on-site event flow alongside the organizing committee.',
        ],
      },
    ],
  },
  gallery: {
    sectionLabel: 'Gallery',
    heading: 'Tour Lead Documentation',
    ctaLabel: 'View Full Photo',
    items: [
      {
        id: 'gal-1',
        image: '/images/gallery/gallery-1.jpg',
        alt: 'Mahliza Lawna seated outdoors at a tropical garden table in the evening',
        tag: 'Evening Portrait',
        title: 'Warm Presence',
        description:
          'A calm evening setting that reflects an approachable, composed presence carried into client hospitality, guest registration, and everyday team coordination.\n\nWorking closely with travelers, vendors, and event committees has taught me that calm communication under pressure builds trust faster than anything else. Whether welcoming international delegates at ASTEX or coordinating evening schedules with partners, keeping interactions warm and structured makes collaboration smoother for everyone involved.',
      },
      {
        id: 'gal-2',
        image: '/images/gallery/gallery-2.jpg',
        alt: 'Mahliza Lawna standing on a sandy beach beneath a coastal rock arch',
        tag: 'Coastal Destination',
        title: 'Destination Perspective',
        description:
          'First-hand familiarity with coastal destinations and travel environments informs how I plan itineraries, anticipate logistics, and support groups on site.\n\nExperiencing destinations directly helps bridge the gap between written schedules and real field conditions. From timing transit routes to coordinating meals and rest stops with local operators, seeing a location through a guest perspective leads to practical preparation and dependable execution.',
      },
      {
        id: 'gal-3',
        image: '/images/gallery/gallery-3.jpg',
        alt: 'Mahliza Lawna seated in a woven bamboo hospitality lounge',
        tag: 'Hospitality Space',
        title: 'Spaces & Details',
        description:
          'Observing local architecture, hospitality lounges, and service touchpoints strengthens attention to detail across daily operations and guest care.\n\nSmall operational details, from welcoming check-in layouts to clear signage and timely vendor coordination, shape how people remember an experience. Pairing that hospitality eye with my undergraduate Management studies at Binus University helps me bring structured organization into broader full-time business roles.',
      },
      {
        id: 'gal-4',
        image: '/images/gallery/gallery-4.jpg',
        alt: 'Mahliza Lawna outside Pavilion Kuala Lumpur in Malaysia',
        tag: 'Kuala Lumpur, Malaysia',
        title: 'Cross-Border Travel',
        description:
          'Snapshots from regional travel in Kuala Lumpur, alongside hands-on tour leadership across Malaysia, Singapore, and Thailand with Travel Mitra Bali.\n\nLeading cross-border itineraries requires clear coordination with local guides, drivers, and hotels while adapting smoothly to diverse guests and multilingual communication in Indonesian, English, and Arabic. Those field responsibilities shaped my discipline, problem-solving speed, and readiness for full-time operations and client-facing roles.',
      },
    ],
  },
  contact: {
    sectionLabel: 'Contact',
    heading: 'Ready to contribute to your team full-time.',
    intro:
      'Available for full-time roles in operations, client relations, management support, administration, or marketing. Reach out directly or send a quick message below.',
    email: 'mahlizalawna@gmail.com',
    phoneDisplay: '+62 822 7409 2699',
    whatsappNumber: '6282274092699',
    instagramHandle: '@mhlza.ls',
    instagramUrl: 'https://instagram.com/mhlza.ls',
    linkedinUrl: '',
    location: 'Medan, Indonesia',
  },
};
