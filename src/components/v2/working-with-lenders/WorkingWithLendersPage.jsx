import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  Check,
  Minus,
  FileSignature,
  Scale,
  Send,
  Gavel,
  Lock,
  KeyRound,
  Phone,
  Handshake,
  Wrench,
  Megaphone,
  ArrowDown,
  FolderCheck,
} from 'lucide-react'
import { Input, Textarea, Select, Label } from '@/components/ui/Field'
import { genEventId, trackLead, sendLeadToCapi } from '@/lib/metaPixel'
import { Eyebrow } from '@/components/brand/Eyebrow'
import { FaqSection } from '@/components/brand/FaqSection'
import { HeroBackdrop } from '@/components/brand/HeroBackdrop'
import { ClosingCta } from '../home/ClosingCta'

/**
 * WorkingWithLendersPage — /working-with-lenders/ (13 Nov 2026, Taran).
 *
 * Replaces the parked /for-lenders page (unpublished 16 Oct because it
 * mapped out the strategy). Information, not process: what the lender
 * keeps, two paths side by side in general terms, commitments, and a
 * listing band. Never the steps, timing, letters, A&D
 * wording, offer-package format, pricing method, Schedule C,
 * calculators, weekly reports or any live file. The owner-led path is
 * the visually emphasized one. 13 Nov (Taran): listing band with one form
 * for owners AND lenders; he lists for lenders after possession, never
 * on a property where he acts for the owners.
 *
 * 1 Dec 2026 (Taran, after Ontario Mortgage Capital asked about four
 * Brampton power of sale files): page split in two. Part one, before
 * possession (the owner-led sale, unchanged). Part two, possession and
 * after: listing for the lender under its power of sale, with possession
 * day, preparation and upkeep coordinated. No commission figures on the
 * public page; terms go out on request (the one-page outline).
 */

const KEEPS = [
  {
    Icon: Gavel,
    title: 'Its decision',
    body:
      'If a sale won’t pay the mortgage in full, it needs the lender’s written consent to a discharge on the net proceeds. The decision is the lender’s, made on real numbers: the offer, the evidence behind the price, and the cost and time of its own sale.',
  },
  {
    Icon: Scale,
    title: 'Its rights',
    body:
      'The listing does not stop the lender’s enforcement steps. A discharge is not a release: any judgment stays in place for whatever remains owing.',
  },
  {
    Icon: KeyRound,
    title: 'Its own evidence',
    body:
      'The lender’s appraiser can see the property, and the lender can test the price against its own numbers.',
  },
]

// [label, owner-led, lender sale]
const PATHS = [
  [
    'The property',
    'The owners stay in it, keep it insured, heated and maintained, and make it available for showings.',
    'The lender takes possession, usually after a lengthy and costly legal proceeding, then secures, insures and maintains a vacant home.',
  ],
  [
    'Costs before the sale',
    'None to the lender for possession, security or management.',
    'Costs of possession, management and sale come out of the proceeds first.',
  ],
  [
    'Interest',
    'The sale pays the debt down sooner, so interest stops on what the sale covers.',
    'Keeps running through the court steps, possession, listing and sale, added to a balance the sale may not cover.',
  ],
  [
    'How buyers see it',
    'An ordinary listing on MLS, shown by owners who live in it and cooperate with every showing.',
    'A power of sale listing, which often draws buyers looking for a discount.',
  ],
  [
    'The price',
    'Supported by an independent appraisal and recent comparable sales, shared with the lender.',
    'Set from the lender’s own appraisal.',
  ],
  [
    'Timing',
    'Can be on the market as soon as the owners sign.',
    'Starts once possession is taken and the home is appraised and listed.',
  ],
  [
    'The lender’s control',
    'If the sale falls short, the lender decides whether to consent, with the offer and the evidence in front of it.',
    'The lender runs the sale and answers for it: it must take reasonable care to get a fair market price, and it carries a vacant property it never planned to own until a buyer closes.',
  ],
  [
    'Any balance',
    'Remains owing. The owners have cooperated with the sale and can agree on a payment arrangement with the lender.',
    'Remains owing, to be recovered through the judgment from borrowers the lender has been in litigation with.',
  ],
]

const COMMITMENTS = [
  {
    Icon: Handshake,
    title: 'The owners’ full cooperation',
    body:
      'Cooperation is a condition of my listing. The owners keep the home in showing condition, allow showings, answer within a business day and consider every offer in good faith.',
  },
  {
    Icon: FileSignature,
    title: 'The owners’ written authority',
    body:
      'Before I contact a lender or its lawyers, the owners have signed an authorization allowing me to speak with you and to share the listing, the appraisal and every offer.',
  },
  {
    Icon: Scale,
    title: 'A price backed by evidence',
    body:
      'The list price is supported by an independent appraisal and by the sales a buyer would look at, and I share that evidence with you. The owners have agreed to weigh your view on the price, and any pricing guideline you follow.',
  },
  {
    Icon: Send,
    title: 'Every offer, the day it arrives',
    body:
      'Each offer comes to you with its terms in full. The buyer’s personal details are withheld until there is a deal to close.',
  },
  {
    Icon: Gavel,
    title: 'Your decision, on your timeline',
    body: 'You consent, or you don’t. I don’t ask you to set aside your process.',
  },
  {
    Icon: FolderCheck,
    title: 'A complete package for your counsel',
    body:
      'When an offer is accepted, your counsel receives everything needed to review the sale, together in one package, so the review can be thorough and still move quickly.',
  },
  {
    Icon: Lock,
    title: 'Discretion',
    body: 'The terms of the file stay between the owners, the lender and counsel.',
  },
  {
    Icon: KeyRound,
    title: 'Access for your appraiser',
    body: 'When you ask, your appraiser sees the property within 48 hours, and I’ll walk them through the comparable sales.',
  },
]

// Part two: possession and after. Wording follows the lender one-pager
// (SOPs/templates/Lenders, 30 Nov 2026), without the fee terms.
const AFTER_STEPS = [
  {
    Icon: KeyRound,
    title: 'Possession day',
    body:
      'I coordinate with your counsel and the sheriff on the day, and have the locks changed. Belongings left in the home are dealt with on your counsel’s written instructions.',
  },
  {
    Icon: Wrench,
    title: 'Preparation and upkeep',
    body:
      'Junk removal, cleaning and regular upkeep, so the home shows well at every viewing and stays secured until closing. Light staging where the condition warrants it.',
  },
  {
    Icon: Scale,
    title: 'Price',
    body:
      'A recommended price for each property, starting with an appraisal if one has not already been done, and tested against recent comparable sales.',
  },
  {
    Icon: Megaphone,
    title: 'The listing',
    body:
      'Listed on MLS through HomeLife G1 Realty Inc., Brokerage, with professional photos and direct outreach to buyer agents active in the area.',
  },
  {
    Icon: Send,
    title: 'Offers',
    body:
      'Each offer is taken on your power of sale schedule and sent to you with a one-page summary: the price against the comparables, the deposit, the conditions and the closing date.',
  },
  {
    Icon: Handshake,
    title: 'Closing',
    body:
      'I work with your counsel through to closing. Where you hold a second mortgage, I also coordinate with any prior mortgagees and their counsel.',
  },
]

const AFTER_TERMS = [
  ['Coordination', 'Part of the listing, from the signed listing agreement to closing. No separate fee.'],
  [
    'Third-party work',
    'Depends on each property’s condition. Each job is quoted to you and approved before it starts, and the vendor invoices you directly.',
  ],
  ['The aim', 'The highest price the market will pay, with your costs kept low.'],
]

function PartHeader({ id, part, label, title, accent, children }) {
  return (
    <div id={id} className="max-w-3xl scroll-mt-24">
      <p className="flex items-center gap-3 font-sans text-[12.5px] sm:text-[13px] font-semibold uppercase tracking-[0.18em] text-navy-mute">
        <span className="whitespace-nowrap">{part}</span>
        <span className="h-px w-6 shrink-0 bg-bronze/70" aria-hidden="true" />
        <span className="whitespace-nowrap text-bronze">{label}</span>
      </p>
      <h2 className="mt-5 font-display font-medium text-navy text-display-lg">
        {title} <span className="italic text-bronze">{accent}</span>
      </h2>
      <div className="mt-6 space-y-4 text-[17px] leading-[1.62] text-navy-soft max-w-2xl">{children}</div>
    </div>
  )
}

function TwoPaths() {
  return (
    <section data-surface="cream" className="bg-cream section-y">
      <div className="container">
        <div className="max-w-3xl">
          <Eyebrow>Two Paths, Side by Side</Eyebrow>
          <h2 className="mt-5 font-display font-medium text-navy text-display-lg">
            The owners’ sale,{' '}
            <span className="italic text-bronze">or the lender’s own.</span>
          </h2>
          <p className="mt-5 text-[16.5px] leading-relaxed text-navy-soft max-w-2xl">
            Neither path is right for every file. The point is that the lender
            gets to compare a real offer against its own alternative before it
            decides. Where the lender’s own sale is the path,{' '}
            <a href="#after" className="text-navy underline decoration-bronze/60 underline-offset-4 hover:text-bronze">
              part two
            </a>{' '}
            is how I handle it.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1.12fr_1fr] lg:items-stretch">
          {/* Owner-led: emphasized */}
          <div className="relative rounded-[18px] bg-navy text-stone p-7 sm:p-9 shadow-[0_24px_60px_-28px_rgba(10,31,68,0.55)] ring-1 ring-bronze/60">
            <span className="absolute -top-3 left-7 inline-flex items-center rounded-full bg-bronze px-3.5 py-1 text-[12px] font-semibold uppercase tracking-[0.16em] text-navy">
              Before possession
            </span>
            <h3 className="font-display font-medium text-[1.65rem] leading-snug text-stone">
              A sale by the owners
            </h3>
            <p className="mt-1.5 text-[16px] text-stone-soft">
              The home stays lived in, cared for and easy to show.
            </p>
            <dl className="mt-7 divide-y divide-stone/15">
              {PATHS.map(([label, owner]) => (
                <div key={label} className="py-4 grid grid-cols-[26px_1fr] gap-3">
                  <span className="mt-[2px] inline-flex h-[22px] w-[22px] items-center justify-center rounded-full bg-bronze text-navy">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.6} />
                  </span>
                  <div>
                    <dt className="text-[13px] font-semibold uppercase tracking-[0.14em] text-bronze">
                      {label}
                    </dt>
                    <dd className="mt-1 text-[16.5px] leading-relaxed text-stone">{owner}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>

          {/* Lender sale: muted */}
          <div className="relative rounded-[18px] border border-divider bg-white p-7 sm:p-9">
            <span className="absolute -top-3 left-7 inline-flex items-center rounded-full border border-divider bg-white px-3.5 py-1 text-[12px] font-semibold uppercase tracking-[0.16em] text-navy-mute">
              After possession
            </span>
            <h3 className="font-display font-medium text-[1.45rem] leading-snug text-navy-soft">
              The lender’s own sale
            </h3>
            <p className="mt-1.5 text-[16px] text-navy-soft">
              The lender carries a vacant home until it sells.
            </p>
            <dl className="mt-7 divide-y divide-divider">
              {PATHS.map(([label, , lender]) => (
                <div key={label} className="py-4 grid grid-cols-[26px_1fr] gap-3">
                  <span className="mt-[2px] inline-flex h-[22px] w-[22px] items-center justify-center rounded-full border border-divider text-navy-mute">
                    <Minus className="h-3.5 w-3.5" strokeWidth={2.2} />
                  </span>
                  <div>
                    <dt className="text-[13px] font-semibold uppercase tracking-[0.14em] text-navy-soft">
                      {label}
                    </dt>
                    <dd className="mt-1 text-[16px] leading-relaxed text-navy-soft">{lender}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xkoezqwa'

const ROLES = [
  'Lender or mortgage administrator',
  'Lender’s counsel',
  'Owner',
  'Family member or advisor of the owner',
  'Other',
]

/* Listing band: one form for owners and lenders (13 Nov 2026). Same
 * Formspree endpoint and Meta Lead event as /contact. */
function ListWithUs() {
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    if (!data.get('phone') && !data.get('email')) {
      toast.error('Please share a phone number or email so I can reach you.')
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
      })
      if (res.ok) {
        const eventId = genEventId()
        const category = `Working With Lenders · ${(data.get('selling_as') || '').toString()}`
        trackLead({ content_category: category }, eventId)
        sendLeadToCapi({
          event_id: eventId,
          event_source_url: window.location.href,
          user_data: {
            email: (data.get('email') || '').toString(),
            phone: (data.get('phone') || '').toString(),
          },
          custom_data: { situation: category },
        })
        navigate('/thanks')
      } else {
        toast.error('Something went wrong on our side. Please call (365) 645-7332 or try again shortly.')
      }
    } catch (err) {
      toast.error('Network issue. Please call (365) 645-7332 or try again shortly.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      id="list"
      data-surface="navy"
      className="relative bg-navy overflow-hidden isolate section-y scroll-mt-24"
    >
      <HeroBackdrop />
      <div className="relative container grid gap-10 lg:grid-cols-[1fr_1.25fr] lg:gap-14 items-start">
        <div className="lg:pt-2">
          <Eyebrow>List With Resolve</Eyebrow>
          <h2 className="mt-5 font-sans font-semibold text-stone leading-[1.15] tracking-[-0.01em] text-[clamp(1.8rem,3.4vw,2.6rem)]">
            A property to sell, with a mortgage in enforcement?
          </h2>
          <div className="mt-6 space-y-4 text-[16.5px] leading-[1.65] text-stone-soft max-w-md">
            <p>
              Lenders can list with me once they have possession, under their
              power of sale. Owners can list with me before possession. I never
              act for both on the same property.
            </p>
            <p>
              For a lender with several files, send the addresses and where each
              one stands, and we can go through them on a call.
            </p>
          </div>
          <a
            href="tel:+13656457332"
            className="mt-8 inline-flex items-center gap-2 text-[16px] font-semibold text-bronze hover:text-stone transition-colors"
          >
            <Phone className="h-4 w-4" />
            Or call (365) 645-7332
          </a>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-[18px] bg-stone border border-divider shadow-card p-6 sm:p-8"
        >
          <input type="hidden" name="_subject" value="Resolve · Listing inquiry (Working With Lenders)" />
          <input type="hidden" name="source_page" value="/working-with-lenders/" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <Label htmlFor="wwl-role" required>I’m contacting you as</Label>
              <Select id="wwl-role" name="selling_as" defaultValue="" required>
                <option value="" disabled>Select one</option>
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </Select>
            </div>
            <div>
              <Label htmlFor="wwl-name" required>Name</Label>
              <Input id="wwl-name" name="name" autoComplete="name" required />
            </div>
            <div>
              <Label htmlFor="wwl-company">Company or firm (if any)</Label>
              <Input id="wwl-company" name="company" autoComplete="organization" />
            </div>
            <div>
              <Label htmlFor="wwl-phone">Phone</Label>
              <Input id="wwl-phone" name="phone" type="tel" autoComplete="tel" />
            </div>
            <div>
              <Label htmlFor="wwl-email">Email</Label>
              <Input id="wwl-email" name="email" type="email" autoComplete="email" />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="wwl-address" required>Property address</Label>
              <Input id="wwl-address" name="property_address" autoComplete="street-address" required />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="wwl-area" required>City or area</Label>
              <Input id="wwl-area" name="area" placeholder="e.g. Ajax, Kitchener, Hamilton" required />
            </div>
            <div>
              <Label htmlFor="wwl-debt">Approx. total owing (if known)</Label>
              <Input id="wwl-debt" name="approx_total_owing" inputMode="numeric" placeholder="e.g. 650,000" />
            </div>
            <div>
              <Label htmlFor="wwl-value">Approx. value (if known)</Label>
              <Input id="wwl-value" name="approx_value" inputMode="numeric" placeholder="e.g. 720,000" />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="wwl-notes">Anything else (optional)</Label>
              <Textarea id="wwl-notes" name="message" rows={3} placeholder="Stage of enforcement, possession, other properties, timing. Plain language is fine." />
            </div>
          </div>
          <p className="mt-4 text-[14px] text-navy-mute flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 shrink-0" />
            Phone or email, at least one. Used only to reply; never shared or added to a list.
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="mt-6 w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-[12px] bg-navy px-6 py-3 text-[16px] font-semibold text-stone hover:bg-bronze hover:text-navy transition-colors disabled:opacity-60"
          >
            {submitting ? 'Sending…' : 'Submit'}
          </button>
        </form>
      </div>
    </section>
  )
}

export function WorkingWithLendersPage() {
  return (
    <>
      {/* Hero */}
      <section
        data-surface="navy"
        className="relative bg-navy overflow-hidden isolate -mt-16 sm:-mt-20"
      >
        <HeroBackdrop />
        <div className="relative container max-w-4xl pt-28 pb-16 sm:pt-40 sm:pb-20">
          <Eyebrow>For lenders, mortgage administrators and their counsel</Eyebrow>
          <h1 className="mt-5 font-sans font-semibold text-stone leading-[1.1] tracking-[-0.01em] text-[clamp(2.2rem,4.8vw,3.5rem)]">
            Mortgage enforcement files,
            <br />
            <span className="font-emph italic font-normal text-bronze">before possession and after it.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-[17px] leading-[1.62] text-stone-soft">
            I work with lenders at two points on a file. Before possession, the
            owners sell their own home with you and your counsel informed.
            After it, I sell the property for you under your power of sale. I
            never act for both on the same property.
          </p>
          <p className="mt-4 max-w-2xl text-[17px] leading-[1.62] text-stone-soft">
            Before this, I practised real estate law for close to a decade,
            closing several hundred sale, purchase and mortgage files and acting
            for lenders and borrowers on mortgage enforcement matters. I know
            the process from both sides, and what each step requires.
          </p>

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {[
              {
                href: '#before',
                label: 'Part one · Before possession',
                title: 'The owners sell, with you informed',
                body: 'I act for the owners. You keep every right, see every offer the day it arrives, and decide on real numbers.',
              },
              {
                href: '#after',
                label: 'Part two · Possession and after',
                title: 'I sell it for you, under your power of sale',
                body: 'From possession day to closing: the locks, the upkeep, the listing, every offer and the closing, with one point of contact.',
              },
            ].map((c) => (
              <a
                key={c.href}
                href={c.href}
                className="group flex flex-col rounded-[16px] border border-stone/20 bg-stone/[0.06] p-6 transition-colors hover:border-bronze/70 hover:bg-stone/[0.1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-bronze"
              >
                <span className="text-[12.5px] font-semibold uppercase tracking-[0.16em] text-bronze">{c.label}</span>
                <span className="mt-3 font-display text-[1.35rem] leading-snug text-stone">{c.title}</span>
                <span className="mt-2 text-[16px] leading-relaxed text-stone-soft">{c.body}</span>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[15px] font-semibold text-stone group-hover:text-bronze">
                  Read this part <ArrowDown className="h-4 w-4" />
                </span>
              </a>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#list"
              className="inline-flex items-center rounded-[12px] bg-bronze px-5 py-3 text-[16px] font-semibold text-navy hover:bg-stone transition-colors"
            >
              Contact us
            </a>
            <Link
              to="/sellers/"
              className="inline-flex items-center rounded-[12px] border border-stone/40 px-5 py-3 text-[16px] font-semibold text-stone hover:border-stone transition-colors"
            >
              If you’re the owner
            </Link>
          </div>
        </div>
      </section>

      {/* PART ONE: before possession */}
      <section data-surface="stone" className="bg-stone section-y">
        <div className="container">
          <PartHeader
            id="before"
            part="Part one"
            label="Before possession"
            title="A sale by the owners,"
            accent="with the lender in the picture."
          >
            <p>
              When a mortgage is in default, the owners can still sell. I act
              for them, and I keep the lender and its lawyers informed from the
              start, so a fair offer can reach the lender while the home is
              still lived in, cared for and easy to show. Every owner I act for
              agrees, as a condition of my listing, to cooperate fully with the
              sale.
            </p>
          </PartHeader>

          <div className="mt-16 max-w-3xl">
            <Eyebrow>What the Lender Keeps</Eyebrow>
            <h3 className="mt-4 font-display font-medium text-navy text-display-md">
              Every right,{' '}
              <span className="italic text-bronze">and the full picture.</span>
            </h3>
          </div>
          <ul className="mt-10 grid gap-x-10 gap-y-10 grid-cols-1 md:grid-cols-3">
            {KEEPS.map(({ Icon, title, body }) => (
              <li key={title} className="flex flex-col">
                <span
                  className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-bronze/55 text-bronze"
                  aria-hidden="true"
                >
                  <Icon className="h-5 w-5" strokeWidth={1.5} />
                </span>
                <h4 className="mt-5 font-display font-medium text-navy text-[1.35rem] leading-snug">
                  {title}
                </h4>
                <p className="mt-3 text-[16.5px] leading-relaxed text-navy-soft max-w-[40ch]">
                  {body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <TwoPaths />

      {/* Commitments */}
      <section data-surface="white" className="bg-white section-y">
        <div className="container">
          <div className="max-w-3xl">
            <Eyebrow>What You Can Expect From Me</Eyebrow>
            <h2 className="mt-5 font-display font-medium text-navy text-display-lg">
              A cooperative sale,{' '}
              <span className="italic text-bronze">from the first contact.</span>
            </h2>
          </div>
          <ul className="mt-12 grid gap-5 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {COMMITMENTS.map(({ Icon, title, body }, i) => (
              <li
                key={title}
                className={
                  i === 0
                    ? 'rounded-[14px] border border-bronze/55 bg-stone p-6 md:col-span-2 lg:col-span-3'
                    : 'rounded-[14px] border border-divider bg-stone p-6'
                }
              >
                <div className="flex items-start gap-3.5">
                  <span className="inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-bronze/55 text-bronze">
                    <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} />
                  </span>
                  <div>
                    <h3 className="font-display font-medium text-navy text-[1.15rem] leading-snug">{title}</h3>
                    <p className="mt-2 text-[16px] leading-relaxed text-navy-soft">{body}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* PART TWO: possession and after */}
      <section data-surface="cream" className="bg-cream section-y border-t border-divider">
        <div className="container">
          <PartHeader
            id="after"
            part="Part two"
            label="Possession and after"
            title="Your power of sale,"
            accent="from possession day to closing."
          >
            <p>
              Once you have possession, or are about to take it, I list and sell
              the property for you and coordinate what it needs along the way.
              You and your counsel deal with one person from the signed listing
              agreement to the handover of the keys.
            </p>
          </PartHeader>

          <ol className="mt-12 grid gap-5 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {AFTER_STEPS.map(({ Icon, title, body }, i) => (
              <li key={title} className="flex flex-col rounded-[14px] border border-divider bg-white p-6">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-bronze/55 text-bronze" aria-hidden="true">
                    <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} />
                  </span>
                  <span className="font-sans text-[13px] font-semibold tabular-nums tracking-[0.14em] text-navy-mute">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mt-4 font-display font-medium text-navy text-[1.2rem] leading-snug">{title}</h3>
                <p className="mt-2 text-[16px] leading-relaxed text-navy-soft">{body}</p>
              </li>
            ))}
          </ol>

          <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
            <div className="rounded-[18px] bg-navy text-stone p-7 sm:p-9 ring-1 ring-bronze/50">
              <Eyebrow>Costs</Eyebrow>
              <dl className="mt-5 divide-y divide-stone/15">
                {AFTER_TERMS.map(([label, text]) => (
                  <div key={label} className="py-4 grid gap-1 sm:grid-cols-[150px_1fr] sm:gap-5">
                    <dt className="text-[13px] font-semibold uppercase tracking-[0.14em] text-bronze">{label}</dt>
                    <dd className="text-[16.5px] leading-relaxed text-stone">{text}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-[15px] leading-relaxed text-stone-soft">
                The commission is paid from the sale proceeds on closing. Full
                terms on request.
              </p>
            </div>
            <div className="rounded-[18px] border border-divider bg-white p-7 sm:p-9">
              <Eyebrow>Why Work With Me</Eyebrow>
              <ul className="mt-5 space-y-4 text-[16.5px] leading-relaxed text-navy-soft">
                <li className="grid grid-cols-[22px_1fr] gap-3">
                  <Check className="mt-1 h-4 w-4 text-bronze" strokeWidth={2.4} />
                  <span>My practice is the sale of homes under lender enforcement, so I know what your counsel needs at each step.</span>
                </li>
                <li className="grid grid-cols-[22px_1fr] gap-3">
                  <Check className="mt-1 h-4 w-4 text-bronze" strokeWidth={2.4} />
                  <span>Where a file involves several lenders or other parties, I work with each of them and their counsel.</span>
                </li>
                <li className="grid grid-cols-[22px_1fr] gap-3">
                  <Check className="mt-1 h-4 w-4 text-bronze" strokeWidth={2.4} />
                  <span>Before this, close to a decade in real estate law, from the writ to the closing.</span>
                </li>
                <li className="grid grid-cols-[22px_1fr] gap-3">
                  <Check className="mt-1 h-4 w-4 text-bronze" strokeWidth={2.4} />
                  <span>Based in Brampton, where my brokerage is, and working across the GTA, Durham, Hamilton, Kitchener and Waterloo.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <ListWithUs />

      <FaqSection slug="working-with-lenders" heading="Selling during enforcement, answered." />

      {/* Who you'll be dealing with */}
      <section data-surface="white" className="bg-white section-y">
        <div className="container max-w-3xl">
          <Eyebrow>Who You’ll Be Dealing With</Eyebrow>
          <h2 className="mt-5 font-display font-medium text-navy text-display-md leading-[1.14]">
            Taran Aujla,{' '}
            <span className="italic text-bronze">Salesperson.</span>
          </h2>
          <div className="mt-6 space-y-4 text-[16.5px] leading-relaxed text-navy-soft">
            <p>
              HomeLife G1 Realty Inc., Brokerage. I act for owners selling during
              mortgage enforcement, and for lenders selling after possession,
              across the GTA, Durham, Hamilton, Kitchener and Waterloo. Never for
              both on the same property. Before real estate sales I spent close to a decade in real
              estate law, so I read a judgment, a notice of sale and a payout
              statement the way your counsel does.
            </p>
            <p>
              I am not the owners’ lawyer, and I don’t give legal advice; owners
              have their own lawyers for that.
            </p>
            <p className="text-navy font-medium flex flex-col sm:flex-row sm:gap-2">
              <a href="tel:+13656457332" className="hover:text-bronze transition-colors">365-645-7332</a>
              <span className="hidden sm:inline" aria-hidden="true">·</span>
              <a href="mailto:taran@resolverealestate.ca" className="hover:text-bronze transition-colors">taran@resolverealestate.ca</a>
            </p>
          </div>
        </div>
      </section>

      <ClosingCta />
    </>
  )
}
