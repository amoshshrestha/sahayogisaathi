export const DEFAULT_SITE_CONTENT = {
  general: {
    brandName: 'Sahayogi Sathi',
    brandTagline: 'Together, we make a difference',
    footerText: 'A youth-led and women-led foundation working with communities to create more equal opportunities for children and families.',
    address: 'Nepal', officeAddress: 'Nepal', phone: '', email: '',
    facebookUrl: '', instagramUrl: '', tiktokUrl: '', linkedinUrl: '',
    copyright: '© 2026 Sahayogi Sathi. All rights reserved.',
  },
  // Real photos from our work. The CMS can override any of these.
  images: { hero: '/images/cta.jpeg', about: '/images/knowabout.jpg', mission: '', cta: '', gallery: '' },
  home: {
    eyebrow: 'Youth-led · Women-led · Nepal', title: 'Keeping children in school when families face hardship.',
    lead: 'We work alongside children, families and communities to make education, wellbeing and opportunity more accessible.',
    primaryCta: 'Support our work', secondaryCta: 'See what we do',
    statOneValue: '2021', statOneLabel: 'Founded in January', statTwoValue: 'Community first', statTwoLabel: 'Our approach',
    statThreeValue: 'For everyone', statThreeLabel: 'Our commitment', aboutTitle: 'Started during COVID to bridge a school gap.',
    aboutText: 'Sahayogi Sathi is a youth-led and women-led foundation established in January 2021. We began with a simple belief: no child should lose access to education because their family is facing financial hardship. We continue to work with people and local partners to respond to the needs communities identify.',
    missionTitle: 'School hygiene, menstrual dignity and learning support.', missionText: 'Our work brings people together around education, health, dignity and practical support for families.',
    impactTitle: 'What your support has made possible.', ctaTitle: 'Give a weekend, or fund a school project.', ctaText: 'Volunteer at an event, share a skill, or pledge support for a community initiative.',
  },
  about: {
    title: 'Founded in 2021 to keep children learning through COVID.',
    intro: 'Sahayogi Sathi is a youth-led and women-led foundation established in January 2021 to support families facing economic hardship and to protect children’s access to education.',
    storyTitle: 'Why we started', storyText: 'The economic impact of COVID-19 placed many households under pressure. Parents lost jobs and income, and some children faced barriers to continuing their education. We came together to help bridge that gap and to build a community-led response.',
    vision: 'A society where every child and family has the support and opportunity to thrive.',
    mission: 'To connect people, resources and practical action so communities can access education, wellbeing and opportunity with dignity.',
  },
  mission: {
    title: 'Four areas where we focus our support.', intro: 'We focus on practical, community-led work that responds to real needs and creates pathways to opportunity.',
    areas: [
      { title: 'Education access', text: 'Helping children continue learning by connecting families with support and resources.' },
      { title: 'Health & dignity', text: 'Supporting community wellbeing through awareness, access and stigma-free conversations.' },
      { title: 'Youth empowerment', text: 'Creating meaningful ways for young people to learn, participate and lead.' },
      { title: 'Community resilience', text: 'Bringing neighbours and partners together to respond when families need support.' },
    ],
  },
  contact: { title: 'Ask a question, propose a partnership, or say hello.', intro: 'Send us a message and our team will get back to you.', formNote: 'Your details will only be used to respond to your message.' },
};
export type SiteContent = typeof DEFAULT_SITE_CONTENT;
