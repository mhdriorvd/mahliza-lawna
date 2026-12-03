import type { PortfolioContent } from '../types/cms';
import { DEFAULT_PORTFOLIO_THEME } from '../utils/theme';

export const DEFAULT_PORTFOLIO_CONTENT: PortfolioContent = {
  theme: DEFAULT_PORTFOLIO_THEME,
  meta: {
    siteTitle: 'Mahliza Lawna Sembiring | Operations, Management & Client Relations Portfolio',
    siteDescription:
      'Portfolio of Mahliza Lawna Sembiring, A.Md. Par, Management student at Binus University, Universitas Sumatera Utara graduate (GPA 3.81), and International Tour Leader across Malaysia, Singapore, and Thailand.',
    ogImage: '/images/mahliza-hero.jpg',
    siteUrl: '',
    footerTitle: 'Mahliza Lawna Sembiring, A.Md. Par',
    footerSubtext: '© 2026 Mahliza Lawna Sembiring. All rights reserved.',
    showFooterNav: true,
    showFooterAdminLink: false,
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
    careerFocusHeading: 'Full-Time Target Areas',
    careerFocus: [
      'Business Operations & Coordination',
      'Client & Guest Relations',
      'Digital Marketing & Content Support',
      'Administration & Event Management',
    ],
    skillsCategoryLabel: 'Skills & Capabilities',
    skillsHeading: 'Hard Skills & Software',
    hardSkillsLabel: 'Hard Skills',
    hardSkills: [
      'Vendor & Logistics Coordination',
      'Participant Data & Documentation',
      'Itinerary & Event Operations',
      'Promotional Flyers & Video Recaps',
      'Client & Guest Reception',
      'Cross-Border Group Leadership',
    ],
    softwareLabel: 'Software',
    softwareItems: [
      { id: 'sw-word', name: 'Microsoft Word', presetLogo: 'ms-word', rating: 5 },
      { id: 'sw-ppt', name: 'Microsoft PowerPoint', presetLogo: 'ms-powerpoint', rating: 5 },
      { id: 'sw-excel', name: 'Microsoft Excel', presetLogo: 'ms-excel', rating: 4 },
      { id: 'sw-gws', name: 'Google Workspace', presetLogo: 'google-workspace', rating: 5 },
      { id: 'sw-canva', name: 'Canva', presetLogo: 'canva', rating: 4 },
      { id: 'sw-capcut', name: 'CapCut', presetLogo: 'capcut', rating: 4 },
    ],
    languagesCategoryLabel: 'Multilingual Advantage',
    languagesHeading: 'Three Working Languages',
    languages: [
      {
        id: 'lang-id',
        name: 'Indonesian',
        level: 'Native',
        context: 'Primary working language for corporate, vendor, and administrative communication.',
      },
      {
        id: 'lang-en',
        name: 'English',
        level: 'Working Proficiency',
        context: 'Used for international guest coordination, registration, and cross-border operations.',
      },
      {
        id: 'lang-ar',
        name: 'Arabic',
        level: 'Conversational',
        context: 'Additional language capability supporting multilingual client service and hospitality.',
      },
    ],
    teamworkCategoryLabel: 'Work Style',
    teamworkHeading: 'How I Work With Teams',
    workStyleItems: [
      {
        id: 'ws-1',
        title: 'Structured pre-event checklists',
        description: 'Verify itineraries, rooms, and vendor readiness ahead of schedule.',
      },
      {
        id: 'ws-2',
        title: 'Calm field problem-solving',
        description: 'Adapt smoothly to transit delays or guest requests without disrupting the group.',
      },
      {
        id: 'ws-3',
        title: 'Clear cross-team updates',
        description: 'Keep guides, drivers, committees, and clients aligned on timing and next steps.',
      },
      {
        id: 'ws-4',
        title: 'Consistent documentation',
        description: 'Maintain neat participant records, schedules, and post-event recap reports.',
      },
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
        logo: '/images/logos/binus.png',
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
        logo: '/images/logos/usu.png',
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
    intro:
      'Selected snapshots from cross-border tour leadership across Malaysia, Singapore, and Thailand, hospitality spaces, and field operations.',
    ctaLabel: 'View Full Photo',
    items: [
      {
        id: 'gal-1',
        image: '/images/gallery/editorial-1.jpg',
        alt: 'Kuala Lumpur skyline and landscaped KLCC tropical park promenade in golden morning light',
        tag: 'Kuala Lumpur, Malaysia',
        title: 'Cross-Border Skyline',
        focusX: 50,
        focusY: 48,
        description:
          'Leading multi-day itineraries through Kuala Lumpur balances punctual transit schedules with warm, attentive guest care.\n\nCoordinating city routes, local guides, hotel check-ins, and group timings across Malaysia with Travel Mitra Bali sharpened my field organization, multilingual communication in Indonesian, English, and Arabic, and calm decision-making under tight departures.',
      },
      {
        id: 'gal-2',
        image: '/images/gallery/editorial-2.jpg',
        alt: 'Serene Southeast Asian tropical coastal cove with wooden resort jetty and turquoise water',
        tag: 'Coastal Destination',
        title: 'Coastal Perspectives',
        focusX: 50,
        focusY: 52,
        description:
          'First-hand familiarity with coastal destinations informs how I structure practical itineraries, transfer timing, and on-site group support.\n\nExperiencing beach and island destinations directly helps bridge the gap between written schedules and real field conditions. From coordinating pier departures to timing meals and rest stops with local operators, seeing a location through a guest perspective leads to reliable execution.',
      },
      {
        id: 'gal-3',
        image: '/images/gallery/editorial-3.jpg',
        alt: 'Airy Southeast Asian boutique resort lounge with woven bamboo ceiling and sunlit tropical garden',
        tag: 'Hospitality Space',
        title: 'Spaces & Details',
        focusX: 50,
        focusY: 50,
        description:
          'Observing hospitality lounges, arrival layouts, and service touchpoints strengthens attention to detail across daily operations and client relations.\n\nSmall operational details, from welcoming reception flow to clear signage and timely vendor coordination, shape how guests remember an experience. Pairing that hospitality discipline with undergraduate Management studies at Binus University translates naturally into structured business operations.',
      },
      {
        id: 'gal-4',
        image: '/images/gallery/editorial-4.jpg',
        alt: 'Singapore botanical waterfront promenade with architectural glass conservatories at golden hour',
        tag: 'Singapore',
        title: 'Regional Promenade',
        focusX: 50,
        focusY: 50,
        description:
          'Cross-border group movements into Singapore demand clear briefing, smooth immigration readiness, and responsive on-the-ground leadership.\n\nManaging international city tours alongside local drivers and attraction partners taught me how to keep groups comfortable, well-informed, and on schedule across busy metropolitan stops without losing a calm, welcoming tone.',
      },
      {
        id: 'gal-5',
        image: '/images/gallery/editorial-5.jpg',
        alt: 'Sunlit Southeast Asian heritage hotel colonnade courtyard with a curated welcome tea table',
        tag: 'Guest Reception',
        title: 'Curated Welcomes',
        focusX: 50,
        focusY: 52,
        description:
          'Thoughtful preparation before guests arrive sets the tone for seamless hospitality, trade exchanges, and multi-partner event coordination.\n\nFrom greeting international delegates at ASTEX and ASITA assemblies to verifying vendor readiness ahead of group departures, structured front-desk coordination ensures every stakeholder feels welcomed and supported.',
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
    linkedinHandle: 'mahlizalahwa',
    linkedinUrl: '',
    location: 'Medan, Indonesia',
  },
};
