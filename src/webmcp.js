const PORTFOLIO_PROFILE = {
  name: 'Bharath Kumar AR S',
  title: 'Software Developer',
  company: 'Syncfusion',
  location: 'Ranipet, Tamil Nadu, India',
  email: 'bharathkumarars@gmail.com',
  linkedin: 'https://www.linkedin.com/in/bharath-kumar-ar-s-848a44214/',
  skills: [
    'HTML',
    'CSS',
    'SQL',
    'SDLC',
    'Python',
    'Java (Core)',
    'ASP.NET Core',
    'WordPress',
    'React',
    'Cloudflare Workers',
  ],
};

const PROJECTS = [
  {
    id: 'library-management',
    title: 'Online Library Management System',
    description: 'Simplifies book inventory, cataloging, and lending workflows in a library.',
  },
  {
    id: 'course-explorer',
    title: 'Course Explorer System',
    description: 'Guides higher-studies course selection for students who have completed class 12.',
  },
  {
    id: 'diabetic-retinal-prediction',
    title: 'Diabetic Retinal Disease Prediction',
    description: 'Predicts whether a sample retina image is affected by Diabetic Retinopathy.',
  },
];

const PRICING_TIERS = [
  {
    name: 'Starter Portfolio or Business Website',
    price: 250,
    currency: 'USD',
    billing: 'one-time',
    includes: 'Responsive design, SEO metadata, and Cloudflare Workers hosting setup',
  },
  {
    name: 'Full-Stack Web Application',
    price: 600,
    currency: 'USD',
    billing: 'one-time',
    includes: 'ASP.NET Core or React + Cloudflare Workers API, database integration, and deployment',
  },
  {
    name: 'Hourly Web Development & Consulting',
    price: 40,
    currency: 'USD',
    billing: 'hourly',
    includes: 'WordPress, ASP.NET Core, React, and Cloudflare performance consulting',
  },
];

/**
 * Register portfolio tools via WebMCP (`document.modelContext.registerTool`),
 * using `navigator.modelContext` only as a trailing compatibility fallback.
 */
export function registerWebMCPTools() {
  if (typeof document === 'undefined') return;

  const modelContext =
    document.modelContext ??
    (typeof navigator !== 'undefined' ? navigator.modelContext : undefined);

  if (!modelContext || typeof modelContext.registerTool !== 'function') {
    return;
  }

  const tools = [
    {
      name: 'get_portfolio_profile',
      description: 'Get Bharath Kumar AR S developer profile, skills, experience, and contact details.',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      execute: async () => PORTFOLIO_PROFILE,
    },
    {
      name: 'list_projects',
      description: 'List featured software projects, optionally filtered by keyword.',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Optional keyword to filter project titles or descriptions.' },
        },
        additionalProperties: false,
      },
      execute: async (input = {}) => {
        const q = String(input.query || '').trim().toLowerCase();
        if (!q) return { projects: PROJECTS };
        return {
          projects: PROJECTS.filter(
            (p) => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
          ),
        };
      },
    },
    {
      name: 'get_service_pricing',
      description: 'Get transparent web development and consulting pricing tiers in USD.',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      execute: async () => ({
        pricingUrl: 'https://portfolio.sathyamusicalstudio.in/pricing',
        tiers: PRICING_TIERS,
      }),
    },
    {
      name: 'navigate_to_section',
      description: 'Scroll the portfolio page to a specific section.',
      inputSchema: {
        type: 'object',
        properties: {
          section: {
            type: 'string',
            enum: ['hero', 'skills', 'experience', 'projects', 'contact'],
          },
        },
        required: ['section'],
        additionalProperties: false,
      },
      execute: async ({ section }) => {
        const el = document.getElementById(section);
        if (!el) return { ok: false, error: `Section "${section}" not found.` };
        el.scrollIntoView({ behavior: 'smooth' });
        return { ok: true, navigatedTo: section };
      },
    },
  ];

  for (const tool of tools) {
    try {
      modelContext.registerTool(tool);
    } catch {
      // Ignore duplicate registrations on hot reload
    }
  }
}
