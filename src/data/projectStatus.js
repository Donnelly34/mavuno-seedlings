// Client-facing content for the Project Status & Next Steps page.
// Keep this file in plain business language. Engineering detail belongs in
// docs/, not on the customer-facing page.
// Status keys are mapped to presentation in src/pages/ProjectStatus.jsx.

export const projectOverview = {
  eyebrow: 'Project Status & Next Steps',
  heading: 'Building the next stage of Mavuno.',
  intro:
    'Mavuno Seedlings is being developed as a premium online destination where customers can explore seedlings, learn about available varieties and eventually place orders through a convenient digital shopping experience.',
  context:
    'The website is currently a working demonstration. Product discovery and shopping interactions can be explored; live orders, payments and delivery operations are not yet active.',
};

export const statusCategories = [
  {
    id: 'presentation',
    title: 'Website presentation and navigation',
    status: 'verification',
    summary:
      'The main pages are built and pass the production build. Final checks on real phones, tablets and computers are still outstanding.',
  },
  {
    id: 'catalogue',
    title: 'Seedling catalogue',
    status: 'partial',
    summary:
      '53 seedlings across 10 categories are displayed from the local catalogue. Prices, stock, photographs and growing details still need verification with the nursery.',
  },
  {
    id: 'shopping',
    title: 'Shopping experience',
    status: 'partial',
    summary:
      'The cart and wishlist work and are saved on this device. The checkout is a demonstration that does not create an order.',
  },
  {
    id: 'functionality',
    title: 'Website functionality',
    status: 'partial',
    summary:
      'Search, filtering and saved shopping activity work. Customer accounts are not yet available.',
  },
  {
    id: 'admin-tools',
    title: 'Nursery administration tools',
    status: 'complete',
    summary:
      'A private staff area allows the nursery to review products, edit details and control what is published in the new product database.',
  },
  {
    id: 'backend-foundation',
    title: 'Secure technical foundation',
    status: 'complete',
    summary:
      'The server foundation, product database, owner sign-in and automated backend tests are in place. This is a foundation, not the full ordering system.',
  },
  {
    id: 'catalogue-integration',
    title: 'Connecting staff catalogue to public shop',
    status: 'future',
    summary:
      'The public shop and staff catalogue are separate, so staff changes do not yet appear in the shop. Linking them is the next major engineering stage.',
  },
  {
    id: 'orders-payments',
    title: 'Order and payment preparation',
    status: 'notStarted',
    summary: 'Online orders and live M-Pesa payments have not been built.',
  },
  {
    id: 'delivery-operations',
    title: 'Delivery and business operations',
    status: 'ownerInput',
    summary:
      'Delivery areas, charges and nursery procedures need to be confirmed by Mavuno.',
  },
  {
    id: 'production-preparation',
    title: 'Production launch preparation',
    status: 'notStarted',
    summary:
      'Hosting, domain, backups, monitoring, a security assessment and legal review are still outstanding.',
  },
];

export const demoCapabilities = [
  {
    title: 'Browse the homepage and featured seedlings',
    detail: 'See the Mavuno brand and a curated selection of seedlings.',
  },
  {
    title: 'Explore the seedling catalogue',
    detail: 'View 53 products across 10 categories.',
  },
  {
    title: 'Open individual product pages',
    detail:
      'Read descriptions, growing guidance, climate suitability and delivery height.',
  },
  {
    title: 'Navigate product categories',
    detail: 'Move from the homepage into a specific seedling category.',
  },
  {
    title: 'Use search and available filters',
    detail:
      'Search by name or botanical name, and filter by category, price, climate zone, tag and availability.',
  },
  {
    title: 'Add products to the cart',
    detail: 'Adjust quantities or remove items and see the running total.',
  },
  {
    title: 'Save products to a wishlist',
    detail: 'Keep seedlings for later on this device.',
  },
  {
    title: 'Explore the checkout demonstration',
    detail:
      'Walk through the contact, delivery and payment screens without creating a real order.',
  },
  {
    title: 'Learn about the business',
    detail: 'Visit the About page and this project status page.',
  },
];

export const demoNotice =
  'The cart, wishlist and checkout can be demonstrated. Customer orders are not yet processed as live commercial transactions, and no payment is taken.';

export const preparingItems = [
  {
    title: 'Customer order processing',
    detail:
      'Turning a completed checkout into a tracked order the nursery can prepare and fulfil.',
  },
  {
    title: 'Live payment acceptance',
    detail:
      'Connecting M-Pesa and confirming payment safely before an order is treated as paid.',
  },
  {
    title: 'Accurate stock management',
    detail:
      'Keeping availability reliable as seedlings are sold, reserved or replaced.',
  },
  {
    title: 'Delivery arrangements',
    detail:
      'Confirming where Mavuno delivers and what each delivery costs.',
  },
  {
    title: 'Customer accounts',
    detail:
      'Optional accounts with order history and saved delivery details.',
  },
  {
    title: 'Administrative management',
    detail:
      'Tools for staff to manage products, orders, stock and customer enquiries.',
  },
];

// Ordered release roadmap. The website and the internal project documentation
// describe the same five stages; update both together.
export const nextSteps = [
  {
    title: 'Stage 1: Publish and review this release',
    detail:
      'Publish the repository in three organised batches, review the client-facing website and confirm the remaining business inputs.',
  },
  {
    title: 'Stage 2: Connect the catalogues',
    detail:
      'Make the staff catalogue the single source of truth and show its published products in the public shop.',
  },
  {
    title: 'Stage 3: Build commercial operations',
    detail:
      'Real orders, M-Pesa payments, delivery and fulfilment workflows, notifications and customer communication.',
  },
  {
    title: 'Stage 4: Prepare for production',
    detail:
      'Security assessment, automated testing, hosting, domain, HTTPS, backups, monitoring, privacy and legal review, and end-to-end acceptance testing.',
  },
  {
    title: 'Stage 5: Launch',
    detail:
      'Business-owner approval, production integration checks, public launch and ongoing monitoring.',
  },
];

export const importantNotice =
  'This website is a demonstration under active development. Browsing and shopping interactions are available, but live orders, payments and delivery operations are not yet active. Nothing on this site should be treated as a completed purchase.';

// What is not yet ready for real commercial use. Keep this in plain language:
// the page is read by prospective clients, not engineers. Do not list internal
// security diagnostics, credentials, server details or private configuration.
export const productionReadiness = [
  {
    title: 'M-Pesa payment integration',
    detail:
      'Payments are not connected. The checkout shows the intended experience only; no money is requested or received.',
  },
  {
    title: 'Production deployment',
    detail:
      'The website has not been deployed as a live commercial service. A hosting, domain and release plan must be agreed and tested.',
  },
  {
    title: 'Monitoring and alerting',
    detail:
      'Nobody is yet watching the live service for failures, slow pages or suspicious activity. This must exist before customers depend on it.',
  },
  {
    title: 'Backups and recovery',
    detail:
      'Product, customer and order data will need regular backups and a tested way to restore them.',
  },
  {
    title: 'Full production security assessment',
    detail:
      'Security basics are in place, but an independent review is still required before handling real customer and payment information.',
  },
  {
    title: 'Legal and privacy review',
    detail:
      'Terms of sale, privacy notice, refund policy and consent for customer data need professional and owner review.',
  },
  {
    title: 'End-to-end testing',
    detail:
      'The complete journey — browse, order, pay, pack, deliver, support — has not been tested as one real process.',
  },
];

// Business information only the nursery owner can confirm. The site must not
// invent these values; until they are supplied the demonstration data stays
// clearly labelled as unverified.
export const ownerInputs = [
  { title: 'Verified prices', detail: 'Final selling prices for every seedling.' },
  {
    title: 'Stock quantities',
    detail: 'How many of each seedling are actually available now.',
  },
  {
    title: 'Product photographs',
    detail: 'Real images of the seedlings and the nursery.',
  },
  {
    title: 'Product descriptions',
    detail: 'Approved wording for each variety and its growing guidance.',
  },
  {
    title: 'Horticultural information',
    detail: 'Climate suitability, maturity times and care advice confirmed by the nursery.',
  },
  {
    title: 'Delivery zones and rates',
    detail: 'Where Mavuno delivers and what each delivery costs.',
  },
  {
    title: 'Payment arrangements',
    detail: 'Which payment methods are accepted and how they are reconciled.',
  },
  {
    title: 'Refund and cancellation policy',
    detail: 'What happens when a customer changes their mind or a seedling arrives damaged.',
  },
  {
    title: 'Support channels',
    detail: 'The official phone number, email address and hours for customer help.',
  },
  {
    title: 'Official business links',
    detail: 'Verified social media pages and any official business registration details.',
  },
];

// Attribution shown on the Project Status page and in governance documents.
// GitHub account ownership identifies repository hosting and maintenance; it
// does not establish legal ownership of the business, brand or IP.
export const attribution = {
  heading: 'Project attribution',
  intro:
    'This digital experience is developed and maintained under the following roles.',
  roles: [
    { role: 'Codewriter', name: 'Donnel Muga' },
    { role: 'Editor', name: 'Donnel Muga' },
    {
      role: 'GitHub account owner',
      name: 'Donnelly34',
      href: 'https://github.com/Donnelly34',
    },
    { role: 'Repository', name: 'Mavuno Seedlings' },
    { role: 'Active branch', name: 'feat/backend-foundation' },
  ],
  note:
    'GitHub account ownership identifies repository hosting and maintenance. It does not independently establish legal ownership of the Mavuno business, brand or intellectual property.',
};
