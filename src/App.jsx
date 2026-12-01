import React, { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Toaster } from 'sonner'

// V2 shared layout — brokerage strip, header, footer mounted globally.
import { Header } from '@/components/brand/Header'
import { Footer } from '@/components/brand/Footer'
import { MobileStickyCta } from '@/components/landing/MobileStickyCta'
import { BrokerageStrip } from '@/components/landing/BrokerageStrip'

// V2 pages (homepage + 3 standalone routes)
import { HomePage as V2HomePage } from '@/components/v2/home/HomePage'
import { SellersPage as V2SellersPage } from '@/components/v2/sellers/SellersPage'
import { WhyUsPage as V2WhyUsPage } from '@/components/v2/whyus/WhyUsPage'
import { WorkingWithLendersPage as V2WorkingWithLendersPage } from '@/components/v2/working-with-lenders/WorkingWithLendersPage'
import { ContactPage } from '@/components/v2/contact/ContactPage'
import { AboutPage } from '@/components/v2/about/AboutPage'
import { GetHelpPage } from '@/components/v2/get-help/GetHelpPage'
import { GetDealsPage } from '@/components/v2/get-deals/GetDealsPage'
import { SellPrivatelyPage } from '@/components/v2/sell-privately/SellPrivatelyPage'
import { InvestorAccessPage } from '@/components/v2/investor-access/InvestorAccessPage'
import { ForInvestorsPage } from '@/components/v2/for-investors/ForInvestorsPage'
import { TaranProfile } from '@/components/v2/taran/TaranProfile'

// Existing pages — kept as-is, restyled in-place to V2 surfaces and
// typography via the updated SituationPage shell + Tailwind tokens.
import { Buyers } from '@/components/landing/Buyers'
import { PowerOfSale } from '@/components/landing/situations/PowerOfSale'
import { NoticeOfSale } from '@/components/landing/situations/NoticeOfSale'
import { SellDuringPowerOfSale } from '@/components/landing/situations/SellDuringPowerOfSale'
import { MortgageArrears } from '@/components/landing/situations/MortgageArrears'
import { EstateSale } from '@/components/landing/situations/EstateSale'
import { DivorceRealEstate } from '@/components/landing/situations/DivorceRealEstate'
import { PropertyDisputes } from '@/components/landing/situations/PropertyDisputes'
import { TimeSensitiveSales } from '@/components/landing/situations/TimeSensitiveSales'
import { FinancialPressure } from '@/components/landing/situations/FinancialPressure'
import { ForAgents } from '@/components/landing/ForAgents'
import { PropertyManagement } from '@/components/landing/PropertyManagement'
import { ForLenders } from '@/components/landing/ForLenders'
import { CoordinatedSalePage as CoordinatedSaleBody } from '@/components/landing/CoordinatedSalePage'
import { ThankYou } from '@/components/landing/ThankYou'

// SEO + analytics + Pixel/CAPI hooks — preserved verbatim.
import { Seo } from '@/components/seo/Seo'
import { SITUATION_FAQS } from '@/content/situationFaqs'
import { Analytics, AnalyticsRouteTracker, fireConversion } from '@/components/seo/Analytics'
import { useMetaPixel, useMetaPixelContactLinks } from '@/lib/metaPixel'
import { PrivacyPolicy } from '@/components/legal/PrivacyPolicy'
import { Terms } from '@/components/legal/Terms'
import { BioPage } from '@/components/v2/bio/BioPage'

// -----------------------------------------------------------------------
// Per-route SEO payloads
// -----------------------------------------------------------------------
// Branding posture:
//   - SEO surfaces (title, meta description, OG/Twitter, JSON-LD entity
//     names + descriptions) lead with "Resolve · Seller Representation".
//     The brokerage attribution lives on every page of the site itself
//     (BrokerageStrip top banner + Footer block + About section), which
//     satisfies RECO Bulletin 5.1's "clearly and prominently identified"
//     requirement for the advertisement itself. SERP snippets are
//     previews of the advertisement, not the advertisement, so they
//     stay brand-led.
//
// Compliance posture (still applies):
//   - Practitioner role is Salesperson (Taran Aujla)
//   - No present-tense legal-capacity claims, no outcome guarantees,
//     no "specialist" / "exclusive" / "best" language
//   - RECO registration numbers are factual identifiers in Person JSON-LD
// -----------------------------------------------------------------------

const SITE_URL = 'https://www.resolverealestate.ca'

const RESOLVE_ADDRESS = {
  '@type': 'PostalAddress',
  streetAddress: '2260 Bovaird Dr. E., Suite 202',
  addressLocality: 'Brampton',
  addressRegion: 'ON',
  postalCode: 'L6R 3J5',
  addressCountry: 'CA',
}

// Stable @ids so every page's structured data resolves back to ONE
// business entity and ONE website entity (the core of standalone-entity
// SEO — Google, Bing, and AI search treat resolverealestate.ca as a
// single authoritative local real-estate business).
const ORG_ID = `${SITE_URL}/#resolve`
const WEBSITE_ID = `${SITE_URL}/#website`
const TARAN_ID = `${SITE_URL}/#taran`

// Lightweight @id reference used as `worksFor` / `provider` / `publisher`
// throughout the graph. Resolves to the full RealEstateAgent entity that
// SITE_JSONLD ships on the same page.
const RESOLVE_ORG = { '@type': 'RealEstateAgent', '@id': ORG_ID }

// The full business entity. Repeated on every indexable page (via
// SITE_JSONLD) so each page is self-contained and the NAP + @id stay
// consistent — a strong local-SEO trust signal.
const REAL_ESTATE_AGENT_LD = {
  '@context': 'https://schema.org',
  '@type': 'RealEstateAgent',
  '@id': ORG_ID,
  name: 'Resolve',
  alternateName: ['Resolve Real Estate', 'Resolve · Seller Representation'],
  description:
    'Boutique seller representation for Ontario homeowners navigating power of sale, mortgage arrears, financial pressure, estate sales, and time-sensitive sales. Real estate services provided by Taran Aujla, Salesperson, through HomeLife G1 Realty Inc., Brokerage.',
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/og-image.png`,
  logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon-512.png` },
  telephone: '+1-365-645-7332',
  email: 'info@resolverealestate.ca',
  address: RESOLVE_ADDRESS,
  // Approximate coordinates for the Brampton office (2260 Bovaird Dr. E.);
  // fine-tune against the Google Business Profile pin when it is live.
  geo: { '@type': 'GeoCoordinates', latitude: 43.7343, longitude: -79.723 },
  areaServed: [
    { '@type': 'AdministrativeArea', name: 'Ontario, Canada' },
    { '@type': 'Place', name: 'Greater Toronto Area' },
    { '@type': 'City', name: 'Toronto' },
    { '@type': 'City', name: 'Mississauga' },
    { '@type': 'City', name: 'Brampton' },
    { '@type': 'City', name: 'Hamilton' },
    { '@type': 'City', name: 'Kitchener' },
    { '@type': 'City', name: 'Waterloo' },
    { '@type': 'AdministrativeArea', name: 'Peel Region' },
    { '@type': 'AdministrativeArea', name: 'York Region' },
    { '@type': 'AdministrativeArea', name: 'Halton Region' },
    { '@type': 'AdministrativeArea', name: 'Durham Region' },
    { '@type': 'City', name: 'Oshawa' },
    { '@type': 'City', name: 'Whitby' },
    { '@type': 'City', name: 'Ajax' },
    { '@type': 'City', name: 'Pickering' },
    { '@type': 'City', name: 'Clarington' },
  ],
  knowsAbout: [
    'Power of sale',
    'Mortgage arrears',
    'Financial pressure and mortgage renewal shock',
    'Time-sensitive sales',
    'High-value and complex home sales',
    'Multiplex and value-add property',
    'Seller representation',
    'Buyer representation',
  ],
  founder: [
    { '@type': 'Person', '@id': TARAN_ID },
  ],
  sameAs: [
    'https://www.homelifeg1realty.com/Taran-Aujla',
    'https://prime-gate.ca',
  ],
}

// Site entity — anchors the domain and names the publisher.
const WEBSITE_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: 'Resolve',
  alternateName: 'Resolve Real Estate',
  url: `${SITE_URL}/`,
  publisher: RESOLVE_ORG,
  inLanguage: 'en-CA',
}

// Prepended to every indexable page so the business + site entities (and
// any @id references to them) resolve locally on that page.
const SITE_JSONLD = [REAL_ESTATE_AGENT_LD, WEBSITE_LD]

// FAQPage block built from the SAME data the page renders visibly
// (SITUATION_FAQS), so the markup always matches on-page content.
function faqPageLd(slug) {
  const faqs = SITUATION_FAQS[slug]
  if (!faqs || !faqs.length) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${SITE_URL}/${slug}/#faq`,
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
}

const TARAN_PERSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': TARAN_ID,
  name: 'Taran Aujla',
  // Legal-name variants deliberately OMITTED. Strategy (2026-08-17): win the
  // "Taran Aujla" entity query only; do NOT declare the legal name as an
  // alternateName, since that self-merges the professional entity with the
  // legal-name/LSO record and works against the goal.
  jobTitle: 'Salesperson',
  identifier: 'RECO Registration No. 6024721',
  url: `${SITE_URL}/taranaujla`,
  mainEntityOfPage: `${SITE_URL}/taranaujla`,
  image: `${SITE_URL}/og-image.png`,
  worksFor: RESOLVE_ORG,
  areaServed: { '@type': 'AdministrativeArea', name: 'Ontario, Canada' },
  knowsAbout: [
    'Ontario real estate',
    'Power of sale',
    'Mortgage arrears',
    'Estate sales',
    'Real estate investing',
    'Value-add and multiplex property',
  ],
  // sameAs is Google's primary entity-disambiguation signal for a Person.
  // Each URL tells Google "this Taran Aujla is also the person at that
  // URL", merging every owned property + profile into one entity so the
  // cluster's combined authority competes for the name query.
  sameAs: [
    'https://www.realtor.ca/agent/2260569/taran-aujla-202-2260-bovaird-dr-east-brampton-ontario-l6r3j5',
    'https://www.homelifeg1realty.com/Taran-Aujla',
    'https://prime-gate.ca',
    'https://www.taranaujla.ca',
    'https://www.linkedin.com/in/itstaranaujla/',
    'https://www.instagram.com/itstaranaujla/',
    'https://ibbacanada.org/broker/taran-aujla/',
    'https://github.com/TaranAujla123',
  ],
}

const HOME_JSONLD = [
  ...SITE_JSONLD,
  TARAN_PERSON_LD,
]

const BUYERS_JSONLD = [
  ...SITE_JSONLD,
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Qualified Buyer Network · Resolve',
    url: `${SITE_URL}/buyers/`,
    description:
      'Resolve maintains a network of pre-qualified buyers, investors, end-users, and developers interested in Ontario property. Match-based notification with disclosed representation, alongside full MLS exposure.',
    isPartOf: { '@type': 'WebSite', name: 'Resolve', url: `${SITE_URL}/` },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Resolve', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Buyer Network', item: `${SITE_URL}/buyers/` },
      ],
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: 'Qualified Buyer Network',
    provider: RESOLVE_ORG,
    areaServed: { '@type': 'AdministrativeArea', name: 'Ontario, Canada' },
    audience: {
      '@type': 'Audience',
      audienceType: 'Pre-qualified buyers, investors, end-users, and developers',
    },
    description:
      'A network of pre-qualified buyers across Ontario. Resolve notifies network members only of properties matching their criteria where the seller has consented in writing to share with the network. Multiple representation, where applicable, is disclosed and consented to in writing by both parties before any showing.',
  },
]

// -----------------------------------------------------------------------
// Situation page JSON-LD helpers
// -----------------------------------------------------------------------
// Each dedicated situation page (e.g. /power-of-sale) ships with three
// structured-data blocks: WebPage (canonical, breadcrumb), Service
// (specific serviceType for Google's entity graph), and a small FAQ-
// adjacent description that helps People-Also-Ask coverage.

function situationJsonLd({ slug, name, serviceType, description, breadcrumbName }) {
  const pageUrl = `${SITE_URL}/${slug}/`
  const blocks = [
    ...SITE_JSONLD,
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name,
      url: pageUrl,
      description,
      isPartOf: { '@type': 'WebSite', name: 'Resolve', url: `${SITE_URL}/` },
      breadcrumb: {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Resolve', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Situations', item: `${SITE_URL}/#situations` },
          { '@type': 'ListItem', position: 3, name: breadcrumbName, item: pageUrl },
        ],
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      serviceType,
      provider: RESOLVE_ORG,
      areaServed: { '@type': 'AdministrativeArea', name: 'Ontario, Canada' },
      description,
    },
  ]
  const faq = faqPageLd(slug)
  if (faq) blocks.push(faq)
  return blocks
}

const POWER_OF_SALE_JSONLD = situationJsonLd({
  slug: 'power-of-sale',
  name: 'Selling a Home in Power of Sale · Ontario · Resolve',
  serviceType: 'Real Estate Representation: Power of Sale (Ontario)',
  breadcrumbName: 'Power of Sale',
  description:
    'Power of sale is a lender-driven sale process in Ontario. Resolve lists and sells for homeowners inside the window: quietly, on your timeline, with as much of your equity preserved as the sale allows.',
})

const NOTICE_OF_SALE_JSONLD = situationJsonLd({
  slug: 'notice-of-sale',
  name: 'Got a Notice of Sale in Ontario? What Happens Now · Resolve',
  serviceType: 'Real Estate Representation: Notice of Sale and Power of Sale (Ontario)',
  breadcrumbName: 'Notice of Sale',
  description:
    'A Notice of Sale means your lender has started power of sale. In Ontario the sale cannot happen until at least 35 days after the notice, and until the lender sells, the home is still yours to sell.',
})

const SELL_DURING_POS_JSONLD = situationJsonLd({
  slug: 'sell-during-power-of-sale',
  name: 'Can I Sell My House During Power of Sale in Ontario? · Resolve',
  serviceType: 'Real Estate Representation: Selling During Power of Sale (Ontario)',
  breadcrumbName: 'Selling During Power of Sale',
  description:
    'Usually, yes. Until your lender sells the home, you can list it, accept an offer and close. A sale you run at market value usually leaves you better off than a lender sale.',
})

const MORTGAGE_ARREARS_JSONLD = situationJsonLd({
  slug: 'mortgage-arrears',
  name: 'Selling a Home in Mortgage Arrears · Ontario · Resolve',
  serviceType: 'Real Estate Representation: Mortgage Arrears (Ontario)',
  breadcrumbName: 'Mortgage Arrears',
  description:
    'Behind on mortgage payments and considering a sale? Resolve lists and sells for Ontario homeowners stepping out of arrears on their terms: privately, on a realistic timeline, with the equity you have built protected as the sale allows.',
})

const ESTATE_SALE_JSONLD = situationJsonLd({
  slug: 'estate-sale',
  name: 'Selling a Home Through Estate or Probate · Ontario · Resolve',
  serviceType: 'Real Estate Representation: Estate and Probate Sales (Ontario)',
  breadcrumbName: 'Estate or Probate',
  description:
    'Selling a loved one’s home as part of administering an Ontario estate. Resolve represents executors and estate trustees, at the pace the estate allows, in coordination with the estate lawyer.',
})

const DIVORCE_JSONLD = situationJsonLd({
  slug: 'divorce-real-estate',
  name: 'Selling a Home During a Separation or Divorce · Ontario · Resolve',
  serviceType: 'Real Estate Representation: Separation and Divorce Sales (Ontario)',
  breadcrumbName: 'Separation or Divorce',
  description:
    'Selling the matrimonial home during a separation or divorce in Ontario. Resolve lists and sells the home neutrally, on a timeline both parties can live with, in coordination with both parties’ real estate lawyers.',
})

const PROPERTY_DISPUTES_JSONLD = situationJsonLd({
  slug: 'property-disputes',
  name: 'Selling a Home Through a Property Dispute · Ontario · Resolve',
  serviceType: 'Real Estate Representation: Property and Co-Ownership Disputes (Ontario)',
  breadcrumbName: 'Property Disputes',
  description:
    'Co-ownership friction, partition matters, title clouds, joint-owner disputes. Resolve handles the real estate side of these Ontario sales in close coordination with your real estate lawyer.',
})

const TIME_SENSITIVE_SALES_JSONLD = situationJsonLd({
  slug: 'time-sensitive-sales',
  name: 'Estate, Divorce & Time-Sensitive Home Sales · Ontario · Resolve',
  serviceType: 'Real Estate Representation: Time-Sensitive Sales (Ontario)',
  breadcrumbName: 'Time-Sensitive Sales',
  description:
    'An estate or probate timeline, a separation or divorce, a job relocation, a closing date on the next home, a health or family timeline, a financial deadline. Resolve runs these time-sensitive Ontario home sales on your terms inside the time available, in coordination with the lenders, lawyers, executors, and advisors already on the file.',
})

const FINANCIAL_PRESSURE_JSONLD = situationJsonLd({
  slug: 'financial-pressure',
  name: 'Selling Under Financial Pressure Before Arrears · Ontario · Resolve',
  serviceType: 'Real Estate Representation: Financial Pressure and Renewal Shock (Ontario)',
  breadcrumbName: 'Financial Pressure',
  description:
    'Mortgage renewal shock, negative cash flow rental, preconstruction closing, HELOC or private second maxed, income drop against a high carry. The strongest seller position in Ontario is before the first missed payment. Resolve lists and sells for homeowners acting from strength, before arrears begin.',
})

// /for-agents page is its own thing: not a situation, but a partnership
// channel for other Ontario real estate practitioners. WebPage +
// Service + breadcrumb under a "For Agents" leaf — labelled that way
// (rather than "Partner With Us") so non-registrants cannot reasonably
// infer eligibility for referral fees, which can only legally flow
// brokerage to brokerage between RECO-registered practitioners under
// TRESA. Partnership framing carries in the WebPage name and H1, after
// the audience is correctly identified.
const PROPERTY_MANAGEMENT_JSONLD = [
  ...SITE_JSONLD,
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Property Management · Leasing and Management for Ontario Rental Owners',
    url: `${SITE_URL}/property-management/`,
    description:
      'Leasing and property management for rental owners across the GTA, Durham, Hamilton and Kitchener-Waterloo. The unit is leased by a licensed salesperson through HomeLife G1 Realty Inc., Brokerage, and managed by a separate team: rent collection, repairs at cost, inspections, monthly statements. Also for lenders holding a property through enforcement.',
    isPartOf: { '@type': 'WebSite', name: 'Resolve', url: `${SITE_URL}/` },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Resolve', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Property Management', item: `${SITE_URL}/property-management/` },
      ],
    },
  },
]

const FOR_AGENTS_JSONLD = [
  ...SITE_JSONLD,
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Partner With Resolve · Brokerage Partnership · Ontario',
    url: `${SITE_URL}/for-agents/`,
    description:
      'Partner with Resolve on complex or time-sensitive Ontario seller files. Refer the file and step back, or stay on as co-listing brokerage. Documented brokerage-to-brokerage under TRESA. The referring agent keeps the client relationship and is paid at closing under the structure agreed for the file.',
    isPartOf: { '@type': 'WebSite', name: 'Resolve', url: `${SITE_URL}/` },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Resolve', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'For Agents', item: `${SITE_URL}/for-agents/` },
      ],
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: 'Brokerage-to-Brokerage Partnership (Ontario)',
    provider: RESOLVE_ORG,
    areaServed: { '@type': 'AdministrativeArea', name: 'Ontario, Canada' },
    audience: {
      '@type': 'Audience',
      audienceType: 'Ontario real estate Salespersons and Brokers',
    },
    description:
      'Resolve partners with Ontario real estate professionals on complex and time-sensitive seller files: power of sale, mortgage arrears, matrimonial home sales, estate sales, property disputes. Two modes: full referral under a TRESA brokerage-to-brokerage referral agreement, or co-brokerage under a co-listing agreement. Both are documented brokerage-to-brokerage and pay out at closing.',
  },
]

// /for-lenders — for lenders, mortgage administrators and their counsel on
// enforcement files. Footer + direct links only (not in the main nav).
const FOR_LENDERS_JSONLD = [
  ...SITE_JSONLD,
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'For Lenders & Counsel · Mortgage Enforcement Sales · Resolve',
    url: `${SITE_URL}/for-lenders/`,
    description:
      'How Resolve works with lenders and their counsel on mortgage enforcement files: owner-led sales coordinated with counsel before possession, and lender listings after possession. One side per property.',
    isPartOf: { '@type': 'WebSite', name: 'Resolve', url: `${SITE_URL}/` },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Resolve', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'For Lenders', item: `${SITE_URL}/for-lenders/` },
      ],
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: 'Real estate brokerage services for mortgage enforcement files (Ontario)',
    provider: RESOLVE_ORG,
    areaServed: { '@type': 'AdministrativeArea', name: 'Ontario, Canada' },
    audience: { '@type': 'Audience', audienceType: 'Mortgage lenders, mortgage administrators and their counsel' },
    description:
      'Owner-led sales coordinated with the lender and its counsel before possession, and listing representation for lenders after possession. Payout-first pricing, same-day offer reporting, weekly activity reports. One side per property.',
  },
]

function ForLendersPage() {
  return (
    <>
      <Seo
        title="For Lenders & Counsel · Mortgage Enforcement Sales · Resolve"
        description="Owner-led sales coordinated with lender counsel before possession, and lender listings after it. Payout-first pricing, every offer the same day, weekly reports. GTA, Durham, Hamilton, Kitchener and Waterloo."
        canonical={`${SITE_URL}/for-lenders/`}
        jsonLd={FOR_LENDERS_JSONLD}
      />
      <ForLenders />
    </>
  )
}

function CoordinatedSaleRoutePage() {
  return (
    <>
      <Seo
        title="Coordinated Sale · When the Sale May Not Cover the Mortgage · Ontario · Resolve"
        description="When the realistic price may not cover everything owed, Resolve runs a coordinated sale: the homeowner, the lender and both lawyers on the same numbers and timetable. GTA, Durham, Hamilton, Kitchener and Waterloo."
        canonical={`${SITE_URL}/coordinated-sale/`}
        jsonLd={[...SITE_JSONLD, faqPageLd('coordinated-sale')]}
      />
      <CoordinatedSaleBody />
    </>
  )
}

function ScrollToTopOnRouteChange() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    // Hash links (e.g. /power-of-sale#coordinated-sale) land on the section;
    // everything else starts at the top.
    if (hash) {
      const id = decodeURIComponent(hash.slice(1))
      const t = setTimeout(() => {
        const el = document.getElementById(id)
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' })
        else window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      }, 60)
      return () => clearTimeout(t)
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, hash])
  return null
}

// Mount-once route tracker that hands react-router's current pathname
// to AnalyticsRouteTracker so GA4 sees SPA navigations as pageviews.
function RouteAnalytics() {
  const { pathname } = useLocation()
  return <AnalyticsRouteTracker pathname={pathname} />
}

// Mount-once Meta Pixel: inits the Pixel, fires PageView on every route
// change and ViewContent on the situation routes, and fires Contact on
// any tel:/sms: link click. Inert unless VITE_META_PIXEL_ID is set.
function MetaPixel() {
  const { pathname } = useLocation()
  useMetaPixel(pathname)
  useMetaPixelContactLinks()
  return null
}

function HomePage() {
  return (
    <>
      <Seo
        title="Selling When the Mortgage No Longer Works · Ontario · Resolve Real Estate"
        description="Seller representation for complex and high-value Ontario sales: renewal payments that doubled, arrears, power of sale, a deadline, or simply a lot at stake. Plus value-add buying, across the GTA, Durham, Hamilton, Kitchener and Waterloo."
        canonical={`${SITE_URL}/`}
        jsonLd={HOME_JSONLD}
      />
      <V2HomePage />
    </>
  )
}

function SellersRoutePage() {
  return (
    <>
      <Seo
        title="Discreet Seller Representation for Complex Ontario Sales · Resolve"
        description="Boutique seller representation for Ontario homeowners: mortgage arrears, power of sale, financial pressure, estate and time-sensitive sales, and high-value or complex homes. Equity-led and document-first."
        canonical={`${SITE_URL}/sellers/`}
        jsonLd={[...SITE_JSONLD, faqPageLd('sellers')]}
      />
      <V2SellersPage />
    </>
  )
}

function WhyUsRoutePage() {
  return (
    <>
      <Seo
        title="Why Resolve · How We Work · Ontario Real Estate"
        description="Why Resolve is different: the same judgment applied on either side of the table. We read the real position, find the value most people miss, and represent one side fully. Sellers and buyers across the GTA, Durham, Hamilton, Kitchener and Waterloo."
        canonical={`${SITE_URL}/why-us/`}
        jsonLd={SITE_JSONLD}
      />
      <V2WhyUsPage />
    </>
  )
}

function WorkingWithLendersRoutePage() {
  return (
    <>
      <Seo
        title="Working With Lenders · Before and After Possession · Resolve"
        description="How Resolve works with lenders and their counsel on mortgage enforcement files. Before possession: a sale by the owners, with the lender informed and every offer sent the day it arrives. After possession: power of sale listings, with possession day, upkeep and closing coordinated."
        canonical={`${SITE_URL}/working-with-lenders/`}
        jsonLd={[...SITE_JSONLD, faqPageLd('working-with-lenders')]}
      />
      <V2WorkingWithLendersPage />
    </>
  )
}

function AboutRoutePage() {
  return (
    <>
      <Seo
        title="About Resolve · Real Estate · Ontario"
        ogTitle="Resolve · Real Estate · Ontario"
        description="Resolve is an Ontario real estate practice led by Taran Aujla, Salesperson, working both sides of the transaction. Real estate services are provided through HomeLife G1 Realty Inc., Brokerage."
        canonical={`${SITE_URL}/about/`}
        jsonLd={[...SITE_JSONLD, TARAN_PERSON_LD]}
      />
      <AboutPage />
    </>
  )
}

function ContactRoutePage() {
  return (
    <>
      <Seo
        title="Contact Resolve · Confidential Inquiry · Ontario"
        description="Send a confidential inquiry to Resolve. We read every message personally and typically reply within a few hours during business hours."
        canonical={`${SITE_URL}/contact/`}
        jsonLd={SITE_JSONLD}
      />
      <ContactPage />
    </>
  )
}

function BuyersPage() {
  return (
    <>
      <Seo
        title="For Buyers · Resolve Real Estate · Ontario"
        description="We look past the surface of a property for the value most buyers miss and the risks that do not show. Value-add and non-turnkey opportunities across the GTA, with disclosed buy-side representation. HomeLife G1 Realty Inc., Brokerage."
        canonical={`${SITE_URL}/buyers/`}
        jsonLd={BUYERS_JSONLD}
      />
      <Buyers />
    </>
  )
}

function TaranAujlaPage() {
  return (
    <>
      <Seo
        title="Taran Aujla · Real Estate Salesperson · Ontario"
        description="Taran Aujla is a real estate Salesperson and investor in Ontario with HomeLife G1 Realty Inc., Brokerage, focused on complex and high-value sales. RECO Reg. No. 6024721."
        canonical={`${SITE_URL}/taranaujla/`}
        jsonLd={[
          ...SITE_JSONLD,
          TARAN_PERSON_LD,
          {
            '@context': 'https://schema.org',
            '@type': 'ProfilePage',
            '@id': `${SITE_URL}/taranaujla#profilepage`,
            url: `${SITE_URL}/taranaujla`,
            name: 'Taran Aujla · Real Estate Salesperson · Ontario',
            mainEntity: { '@id': TARAN_ID },
            isPartOf: { '@id': WEBSITE_ID },
          },
        ]}
      />
      <TaranProfile />
    </>
  )
}

function PowerOfSalePage() {
  return (
    <>
      <Seo
        title="Power of Sale in Ontario · Selling Your Home · Resolve"
        description="Power of sale is a lender-driven sale process in Ontario. Resolve lists and sells for homeowners inside the window: quietly, on your timeline, with as much of your equity preserved as the sale allows."
        canonical={`${SITE_URL}/power-of-sale/`}
        jsonLd={POWER_OF_SALE_JSONLD}
      />
      <PowerOfSale />
    </>
  )
}

function NoticeOfSalePage() {
  return (
    <>
      <Seo
        title="Got a Notice of Sale in Ontario? What Happens Now · Resolve"
        description="A Notice of Sale means your lender has started power of sale. The sale cannot happen until at least 35 days after the notice, and until then the home is still yours to sell. What it means and what to do this week."
        canonical={`${SITE_URL}/notice-of-sale/`}
        jsonLd={NOTICE_OF_SALE_JSONLD}
      />
      <NoticeOfSale />
    </>
  )
}

function SellDuringPowerOfSalePage() {
  return (
    <>
      <Seo
        title="Can I Sell My House During Power of Sale in Ontario? · Resolve"
        description="Usually, yes. Until your lender sells the home, you can list it, accept an offer and close, even if the price will not cover everything owed. Why your own sale usually leaves you better off."
        canonical={`${SITE_URL}/sell-during-power-of-sale/`}
        jsonLd={SELL_DURING_POS_JSONLD}
      />
      <SellDuringPowerOfSale />
    </>
  )
}

function MortgageArrearsPage() {
  return (
    <>
      <Seo
        title="Mortgage Arrears & Mortgage Default in Ontario · Selling Your Home · Resolve"
        description="Behind on mortgage payments and considering a sale? Resolve lists and sells for Ontario homeowners stepping out of arrears on their terms: privately, on a realistic timeline, with the equity you have built protected as the sale allows."
        canonical={`${SITE_URL}/mortgage-arrears/`}
        jsonLd={MORTGAGE_ARREARS_JSONLD}
      />
      <MortgageArrears />
    </>
  )
}

function ThanksPage() {
  // Fire the Google Ads conversion event once on mount. Safe to call
  // when no Ads ID is configured — the helper returns silently.
  useEffect(() => {
    fireConversion()
  }, [])
  return (
    <>
      <Seo
        title="Inquiry received · Resolve"
        description="Your inquiry has been received. We read each one personally and typically reply within a few hours during business hours."
        canonical={`${SITE_URL}/thanks/`}
        noindex
      />
      <ThankYou />
    </>
  )
}

function EstateSalePage() {
  return (
    <>
      <Seo
        title="Estate or Probate Sale in Ontario · Selling Your Home · Resolve"
        description="Selling a loved one’s home as part of administering an Ontario estate. Resolve represents executors and estate trustees, at the pace the estate allows, in coordination with the estate lawyer."
        canonical={`${SITE_URL}/estate-sale/`}
        jsonLd={ESTATE_SALE_JSONLD}
      />
      <EstateSale />
    </>
  )
}

function DivorceRealEstatePage() {
  return (
    <>
      <Seo
        title="Selling Your Home During Separation or Divorce in Ontario · Resolve"
        description="Selling the matrimonial home during a separation or divorce in Ontario. Resolve lists and sells the home neutrally, on a timeline both parties can live with, in coordination with both parties’ real estate lawyers."
        canonical={`${SITE_URL}/divorce-real-estate/`}
        jsonLd={DIVORCE_JSONLD}
      />
      <DivorceRealEstate />
    </>
  )
}

function PropertyDisputesPage() {
  return (
    <>
      <Seo
        title="Selling a Home Through a Property Dispute in Ontario · Resolve"
        description="Co-ownership friction, partition matters, title clouds. Resolve handles the real estate side of these Ontario sales in close coordination with your real estate lawyer."
        canonical={`${SITE_URL}/property-disputes/`}
        jsonLd={PROPERTY_DISPUTES_JSONLD}
      />
      <PropertyDisputes />
    </>
  )
}

function TimeSensitiveSalesPage() {
  return (
    <>
      <Seo
        title="Estate, Divorce, Co-Owner & Time-Sensitive Home Sales in Ontario · Resolve"
        description="An estate or probate timeline, a separation or divorce, a family or business dispute over a property, a job relocation, a closing date on the next home, a health or family timeline, a financial deadline. Resolve runs these time-sensitive Ontario home sales on your terms inside the time available, in coordination with the lenders, lawyers, executors, and advisors already on the file."
        canonical={`${SITE_URL}/time-sensitive-sales/`}
        jsonLd={TIME_SENSITIVE_SALES_JSONLD}
      />
      <TimeSensitiveSales />
    </>
  )
}

function FinancialPressurePage() {
  return (
    <>
      <Seo
        title="Mortgage Renewal Shock and Financial Pressure · Sell From Strength · Resolve"
        description="You do not have to wait until you are behind. The strongest seller position in Ontario is before the first missed payment. Resolve lists and sells for homeowners under financial pressure — renewal shock, negative cash flow rental, preconstruction closing, HELOC or private second maxed — acting from strength, before arrears begin."
        canonical={`${SITE_URL}/financial-pressure/`}
        jsonLd={FINANCIAL_PRESSURE_JSONLD}
      />
      <FinancialPressure />
    </>
  )
}

// /taran: the profile link on Taran's MLS listings (buyer agents, lenders,
// counsel). Logo-only page: global Header, Footer and sticky CTA hidden (see
// SiteChrome). noindex so it does not compete with /about or /taranaujla.
const BARE_ROUTES = ['/taran', '/taran/']

function SiteChrome({ children }) {
  const { pathname } = useLocation()
  return BARE_ROUTES.includes(pathname) ? null : children
}

function BioRoutePage() {
  return (
    <>
      <Seo
        title="Taran Aujla · Salesperson · Resolve Real Estate"
        description="How Taran Aujla, Salesperson with HomeLife G1 Realty Inc., Brokerage, runs a listing: priced on evidence, full MLS exposure, schedules up front, every offer answered."
        canonical={`${SITE_URL}/taran/`}
        noindex
      />
      <BioPage />
    </>
  )
}

function ForAgentsPage() {
  return (
    <>
      <Seo
        title="Partner With Resolve · Brokerage Partnership · Ontario"
        description="Partner with Resolve on complex or time-sensitive Ontario seller files. Refer the file and step back, or stay on as co-listing brokerage. Documented brokerage-to-brokerage under TRESA. You keep the client relationship and your brokerage is paid at closing."
        canonical={`${SITE_URL}/for-agents/`}
        jsonLd={FOR_AGENTS_JSONLD}
      />
      <ForAgents />
    </>
  )
}

function PropertyManagementPage() {
  return (
    <>
      <Seo
        title="Property Management · Leasing and Management · Resolve"
        description="Leasing and property management for rental owners across the GTA, Durham, Hamilton and Kitchener-Waterloo. Leased by a licensed salesperson through HomeLife G1 Realty Inc., Brokerage. Managed by a separate team: rent collected, repairs at cost, monthly statements. Also for lenders holding a property through enforcement."
        canonical={`${SITE_URL}/property-management/`}
        jsonLd={PROPERTY_MANAGEMENT_JSONLD}
      />
      <PropertyManagement />
    </>
  )
}

function PrivacyPage() {
  return (
    <>
      <Seo
        title="Privacy Policy · Resolve"
        description="What this site collects, why, who it is shared with, and how to withdraw. Real estate services provided by Taran Aujla, Salesperson, through HomeLife G1 Realty Inc., Brokerage."
        canonical={`${SITE_URL}/privacy/`}
        jsonLd={SITE_JSONLD}
      />
      <PrivacyPolicy />
    </>
  )
}

function TermsPage() {
  return (
    <>
      <Seo
        title="Terms & Conditions · Resolve"
        description="Terms of use for resolverealestate.ca. Real estate services provided by Taran Aujla, Salesperson, through HomeLife G1 Realty Inc., Brokerage. Information only, not advice; no guarantees; TRESA applies."
        canonical={`${SITE_URL}/terms/`}
        jsonLd={SITE_JSONLD}
      />
      <Terms />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTopOnRouteChange />
      <Analytics />
      <RouteAnalytics />
      <MetaPixel />
      <div className="min-h-screen bg-stone text-navy antialiased selection:bg-bronze/25 selection:text-navy">
        {/*
          V2 global layout. BrokerageStrip sits above the sticky Header
          as a thin first-viewport identification of HomeLife G1 Realty
          Inc., Brokerage (plain text, no external link). The Header
          sits sticky beneath it, the page-level Routes render in the
          main, and the Footer closes every page.

          RECO Bulletin 5.1 ("clearly and prominently identified") is
          satisfied twice over — once at the top of every page via the
          BrokerageStrip and again in the Footer block. The strip
          itself does not hyperlink the brokerage name; it identifies
          the brokerage as the registered entity Resolve operates
          under, not as a separately marketed property.
        */}
        <BrokerageStrip />
        <SiteChrome><Header /></SiteChrome>
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/sellers" element={<SellersRoutePage />} />
            <Route path="/why-us" element={<WhyUsRoutePage />} />
            <Route path="/about" element={<AboutRoutePage />} />
            <Route path="/contact" element={<ContactRoutePage />} />
            <Route path="/buyers" element={<BuyersPage />} />
            <Route path="/power-of-sale" element={<PowerOfSalePage />} />
            <Route path="/notice-of-sale" element={<NoticeOfSalePage />} />
            <Route path="/sell-during-power-of-sale" element={<SellDuringPowerOfSalePage />} />
            <Route path="/mortgage-arrears" element={<MortgageArrearsPage />} />
            {/* Estate/probate folded into Time-Sensitive Sales (the estate
                timeline is one of its named cases). Redirect keeps the old
                URL and any inbound links working. */}
            <Route path="/estate-sale" element={<Navigate to="/time-sensitive-sales/" replace />} />
            {/* /divorce-real-estate and /property-disputes routes retired
                as part of the 4-lane practice refocus. Practice deliberately
                stopped taking separation/divorce and ownership-dispute files
                (emotional load + litigious mechanics did not match the
                practitioner voice). Any inbound links redirect to the
                homepage so bookmark/search hits still land somewhere useful. */}
            <Route path="/divorce-real-estate" element={<Navigate to="/time-sensitive-sales/" replace />} />
            <Route path="/property-disputes" element={<Navigate to="/" replace />} />
            <Route path="/time-sensitive-sales" element={<TimeSensitiveSalesPage />} />
            <Route path="/financial-pressure" element={<FinancialPressurePage />} />
            {/* Legacy URL kept temporarily for any inbound links from the
                first index pass. Redirects via React Router to the new
                canonical /time-sensitive-sales/. Will also be handled by
                a static /life-transitions/index.html stub for direct
                hard-navigation hits (search, bookmarks, social). */}
            <Route path="/life-transitions" element={<Navigate to="/time-sensitive-sales/" replace />} />
            <Route path="/for-agents" element={<ForAgentsPage />} />
            <Route path="/property-management" element={<PropertyManagementPage />} />
            <Route path="/property-management/" element={<PropertyManagementPage />} />
            {/* /for-lenders UNPUBLISHED 16 Oct 2026 (Taran): it mapped out the lender strategy for other agents. ForLendersPage and ForLenders.jsx are kept, not deleted, until a general lender angle is written. */}
            <Route path="/for-lenders" element={<Navigate to="/working-with-lenders/" replace />} />
            {/* 13 Nov 2026 (Taran): general lender angle, information not process. */}
            <Route path="/working-with-lenders" element={<WorkingWithLendersRoutePage />} />
            <Route path="/coordinated-sale" element={<CoordinatedSaleRoutePage />} />
            {/* /multiplex retired 6 Oct 2026 (multiplex work lives with
                PlexEdge). Redirect keeps inbound links landing somewhere. */}
            <Route path="/multiplex" element={<Navigate to="/buyers/" replace />} />
            {/* /resources retired — was a hub that only re-listed the
                six situation deep-dive pages. The public/resources/
                static stub handles direct hits + crawler redirects; this
                Navigate covers any internal Link that still points
                there. */}
            <Route path="/resources" element={<Navigate to="/#situations" replace />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/terms/" element={<TermsPage />} />
            <Route path="/thanks" element={<ThanksPage />} />
            {/* /get-help/ — paid Meta traffic landing page. noindex,nofollow
                so it does not compete with the SEO situation pages. Accepts
                ?cat=mortgage | separation | estate | tss | disputes for the
                dynamic hero variant; falls back to the default seller-rep
                hero when ?cat= is missing or unrecognized. */}
            <Route path="/get-help" element={<GetHelpPage />} />
            <Route path="/get-help/" element={<GetHelpPage />} />
            {/* /get-deals/ — paid Meta traffic landing page for BUYER side.
                noindex,nofollow so it does not compete with the SEO /buyers
                page. Accepts ?cat=mls | cash | investor for the dynamic
                hero variant; falls back to the default off-market deals
                hero when ?cat= is missing or unrecognized. */}
            <Route path="/get-deals" element={<GetDealsPage />} />
            <Route path="/get-deals/" element={<GetDealsPage />} />
            <Route path="/sell-privately" element={<SellPrivatelyPage />} />
            <Route path="/sell-privately/" element={<SellPrivatelyPage />} />
            <Route path="/investor-access" element={<InvestorAccessPage />} />
            <Route path="/investor-access/" element={<InvestorAccessPage />} />
            {/* /opportunities removed 29 Oct 2026 (Taran). Old links land on /get-deals. */}
            <Route path="/opportunities/*" element={<Navigate to="/get-deals/" replace />} />
            <Route path="/for-investors" element={<ForInvestorsPage />} />
            <Route path="/for-investors/" element={<ForInvestorsPage />} />
            <Route path="/taran" element={<BioRoutePage />} />
            <Route path="/taran/" element={<BioRoutePage />} />
            <Route path="/taranaujla" element={<TaranAujlaPage />} />
            <Route path="/taranaujla/" element={<TaranAujlaPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </main>
        <SiteChrome><Footer /></SiteChrome>
        <SiteChrome><MobileStickyCta /></SiteChrome>
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              borderRadius: '12px',
              border: '1px solid #D8D2C8',
              color: '#0A1F44',
            },
          }}
        />
      </div>
    </BrowserRouter>
  )
}
