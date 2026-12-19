```text
================================================================================
MAVUNO SEEDLINGS
Rooted in Kenya. Growing for the World.
================================================================================

Mavuno Seedlings is a design-driven digital storefront for premium seedlings
and horticultural products. It is built to make plant discovery, product
exploration, and purchasing clearer, more intentional, and more accessible—
treating seedlings as curated products rather than ordinary agricultural
commodities.


--------------------------------------------------------------------------------
PROJECT OVERVIEW
--------------------------------------------------------------------------------

The platform combines botanical commerce with editorial-inspired digital
design, structured product discovery, and a modular frontend architecture
prepared for future backend integration and commercial expansion.

It aims to turn a conventional seedling catalogue into a modern digital
shopping experience through:

  - Product discovery
  - Botanical information
  - Premium visual presentation
  - Structured categorisation
  - Customer-oriented shopping flows
  - A foundation for inventory and commerce systems

The product is currently a working demonstration: a frontend storefront plus a
backend foundation, progressively prepared for operational use and commercial
deployment.

Core objectives

  - Establish a distinctive digital identity for seedling commerce
  - Present seedlings through a premium, organised catalogue
  - Improve discovery with structured categories and filters
  - Deliver a functional shopping experience
  - Maintain a clear, maintainable application architecture
  - Support reusable design systems and configurable visual themes
  - Prepare for inventory management, order processing, and payments
  - Build a base suitable for commercial partnerships and growth


--------------------------------------------------------------------------------
PRODUCT VISION
--------------------------------------------------------------------------------

Mavuno sits at the intersection of horticulture, design, and digital commerce.

Intended journey:

  Discover  ->  Explore  ->  Select  ->  Purchase  ->  Grow

The long-term aim is a digital commerce platform that supports product
management, customer interaction, inventory operations, and business growth—
not only an online catalogue.

Visual direction draws from premium editorial and lifestyle brands:

  - Restrained composition
  - Strong typography
  - Generous whitespace
  - Botanical imagery
  - Clear product hierarchy
  - Thoughtful interaction
  - Consistent design systems and distinct visual themes

Luxury is expressed through clarity, craftsmanship, and experience—not excess
decoration.


--------------------------------------------------------------------------------
CURRENT APPLICATION CAPABILITIES
--------------------------------------------------------------------------------

  Home
    Brand introduction, featured products, discovery

  Shop
    Catalogue and filtering

  Product details
    Individual product information and purchase actions

  Cart
    Shopping cart management

  Wishlist
    Saved products

  Checkout
    Checkout interface (frontend only)

  About
    Brand and business information

  Project Status
    Plain-language view of what is built, what is simulated and what is next

  Administration
    Owner sign-in and staff catalogue management (backend catalogue)

  Category navigation
    Discovery by category

  Theme system
    Configurable visual themes

  Responsive layout
    Adaptation across screen sizes

  Route transitions
    Animated navigation

  Toast notifications
    Feedback for user actions

Shopping behaviour and state are handled on the client.

IMPORTANT: The checkout UI is not a production payment system. Live payments,
order persistence, and backend inventory synchronisation are future work. The
public storefront and the staff catalogue are currently separate: changes made
in the administration interface do not automatically appear in the shop.


--------------------------------------------------------------------------------
TECHNICAL FOUNDATION (HIGH LEVEL)
--------------------------------------------------------------------------------

The application is a modern React-based frontend with client-side routing,
state management, motion, and a token-driven design system. Architecture
separates pages, reusable interface components, application state, design
foundations, and product data, and is evolving toward clearer boundaries
between data, domain logic, presentation, and future services.

A backend foundation accompanies it: a TypeScript/Fastify modular monolith with
PostgreSQL (Drizzle ORM) providing the Catalogue API and owner administrator
authentication. It is a foundation, not a complete commerce platform.

The design system supports multiple visual identities through foundation
tokens, theme definitions, typography, colour systems, and reusable
components—so visual identity can change without rewriting core product
behaviour.

Developer setup and operational details are kept in the repository's
`docs/DEVELOPER_HANDOVER_GUIDE.md` and `backend/README.md` rather than in this
public overview. Release preparation is recorded in
`docs/FINAL_PUBLICATION_READINESS_REPORT.md` and
`docs/THREE_BATCH_PUBLICATION_MANIFEST.md`. The codebase remains private and is
not published for installation or replication.


--------------------------------------------------------------------------------
DEVELOPMENT STATUS
--------------------------------------------------------------------------------

Stage:          Active development
Current focus:  Backend foundation and developer handover
                (catalogue services, owner administration, documentation
                 for the next engineering team)

Completed milestones (summary)

  - Frontend foundation
  - Routing
  - Catalogue
  - Cart and wishlist interfaces
  - Client state
  - Theme architecture
  - Stabilisation
  - Production build verification
  - Private version control
  - Backend foundation (Catalogue API, owner authentication)
  - Administration interface for the backend catalogue

Not yet complete

  - Storefront integration with the backend catalogue
  - Orders, pricing, inventory and live payments (M-Pesa)
  - Delivery pricing and fulfilment
  - Production deployment, monitoring and backups
  - Production security assessment, legal and privacy review

Roadmap (conceptual)

  Phase  Focus
  -----  --------------------------------------------------------------
  0-1    Baseline and stabilisation
         Structure, stability, maintainable delivery

  2      Data modelling
         Consistent product, category, and inventory models

  3      Design refinement
         Visual identity, spacing, typography, interaction

  4      Backend architecture
         Persistent data and services

  5      Commerce
         Production checkout and payment workflows

  6      Operations
         Product, inventory, and order management

  7      Reliability
         Security, validation, testing, operational resilience

  8      Intelligence
         Recommendations and smarter discovery

  9      Scale
         Growth and operational capacity

  10     Commercial validation
         Real customers and business stakeholders

Each phase is meant to stabilise before the next expands scope.


--------------------------------------------------------------------------------
COMMERCIAL DIRECTION
--------------------------------------------------------------------------------

Mavuno is built with commercial use in mind:

  - Digital presentation of seedling inventory
  - Discovery and customer acquisition
  - Catalogue and shopping interactions
  - Future order processing and inventory management
  - Partnerships and expansion into broader horticultural commerce

Production use will require backend infrastructure, operations, payment
integration, and business validation.


--------------------------------------------------------------------------------
GUIDING PRINCIPLES
--------------------------------------------------------------------------------

  Stability before expansion
    Build on a verified baseline

  Data before features
    Model product and business information consistently first

  Separation of concerns
    Keep presentation, state, domain logic, and services distinct

  Reusability
    Components and design systems that improve maintainability

  Evidence-based development
    Implement and verify, not only document

  Commercial relevance
    Technical choices should support real operations


--------------------------------------------------------------------------------
PROJECT STATUS (SNAPSHOT)
--------------------------------------------------------------------------------

  Project:          Mavuno Seedlings
  Type:             E-commerce / horticultural retail
  Stage:            Active development
  Current phase:    Backend foundation & developer handover
  Active branch:    feat/backend-foundation
  Version control:  Private


--------------------------------------------------------------------------------
LICENSE & OWNERSHIP
--------------------------------------------------------------------------------

Mavuno Seedlings is a proprietary commercial initiative.

No open-source licence is granted. Copying, redistribution, reverse engineering
for competing products, or reuse of the codebase, design system, or brand
assets is not permitted unless an explicit written licence is granted by the
owner.

Source code, infrastructure, and operational configuration are not published
for public installation or replication.


--------------------------------------------------------------------------------
ATTRIBUTION
--------------------------------------------------------------------------------

  Codewriter:            Donnel Muga
  Editor:                Donnel Muga
  GitHub account owner:  Donnelly34  (https://github.com/Donnelly34)
  Repository:            Mavuno Seedlings
  Active branch:         feat/backend-foundation

Digital experience developed and edited by Donnel Muga.
GitHub repository maintained under Donnelly34.

GitHub account ownership identifies repository hosting and maintenance; it
does not independently establish legal ownership of the Mavuno business,
brand or intellectual property.


--------------------------------------------------------------------------------
ACKNOWLEDGEMENTS
--------------------------------------------------------------------------------

Mavuno Seedlings is inspired by the meeting of botanical culture, considered
product design, and modern digital commerce—and by the idea that agricultural
products can be presented with the same care as premium lifestyle brands.

Mavuno Seedlings — Rooted in Kenya. Growing for the World.
================================================================================
```