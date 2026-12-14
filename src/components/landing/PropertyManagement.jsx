import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { HeroBackdrop } from '@/components/brand/HeroBackdrop'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import {
  Phone,
  ArrowRight,
  ArrowLeft,
  Send,
  Lock,
  KeyRound,
  Receipt,
  Building2,
  ClipboardCheck,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input, Select, Label } from '@/components/ui/Field'
import { genEventId, trackLead, sendLeadToCapi } from '@/lib/metaPixel'
import { sendLandlordLead } from '@/lib/landlordBeacon'

/**
 * /property-management: LEASING for Ontario landlords (refocused 14 Dec 2026,
 * Taran). Taran lists the unit through HomeLife G1 and acts for the landlord;
 * fee one month's rent. Management services removed from the landlord pitch.
 * Lead magnet: The Ontario Landlord's Lease-Up File
 * (/downloads/resolve-ontario-landlord-lease-up-file.pdf; facts sourced in
 * RESOLVE MANAGEMENT/06 LEASING). The lender section is unchanged and stays
 * separate from the landlord pitch.
 */

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xkoezqwa'

const services = [
  {
    icon: Receipt,
    title: 'Rent priced from leased units',
    body: 'I price your unit from what similar units actually leased for nearby, not from asking rents, so it rents quickly without leaving money on the table.',
  },
  {
    icon: Building2,
    title: 'Listed on MLS',
    body: 'Photos, a clear description and an MLS listing that every agent with a tenant can see. Showings booked and confirmed by me.',
  },
  {
    icon: ClipboardCheck,
    title: 'Every applicant screened',
    body: 'Screened through PropTx Verify\u2122: the full credit report, ID checked against a selfie, employer and landlord references, and income from the applicant\u2019s own bank or payroll where they link it. All within the Human Rights Code. You see the report and approve the tenant.',
  },
  {
    icon: KeyRound,
    title: 'The right lease, signed',
    body: 'The Ontario Standard Form of Lease, the rent deposit collected the lawful way, and dated move-in photos for your records.',
  },
]

const steps = [
  'Call (365) 645-7332 or send the form. Tell me about the unit and when it is free.',
  'I pull the recent leased comparables and give you a rent range.',
  'Listed that week. You approve the tenant before anything is signed.',
]

const LEASE_UP_PDF = '/downloads/resolve-ontario-landlord-lease-up-file.pdf'

function triggerDownload() {
  const a = document.createElement('a')
  a.href = LEASE_UP_PDF
  a.download = ''
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

export function PropertyManagement() {
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    if (!data.get('email')) {
      toast.error('Please add your email so the file can be sent to you.')
      return
    }
    setSubmitting(true)
    sendLandlordLead(form, '/property-management')
    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
      })
      if (res.ok) {
        const eventId = genEventId()
        trackLead({ content_category: 'Landlord leasing guide' }, eventId)
        sendLeadToCapi({
          event_id: eventId,
          event_source_url: window.location.href,
          user_data: { phone: (data.get('phone') || '').toString(), email: (data.get('email') || '').toString() },
          custom_data: { situation: 'Landlord leasing', source_page: '/property-management', form: 'lease-up-file' },
        })
        setDone(true)
        triggerDownload()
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
    <>
      {/* Hero */}
      <section data-surface="navy" className="relative bg-navy text-stone overflow-hidden isolate -mt-16 sm:-mt-20">
        <HeroBackdrop />
        <div className="relative container pt-28 pb-16 sm:pt-40 sm:pb-24">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <p className="flex items-center gap-3 text-[13px] sm:text-[13.5px] font-semibold uppercase tracking-[0.16em] text-bronze">
              <Link to="/" className="inline-flex items-center gap-1.5 hover:text-stone transition-colors">
                <ArrowLeft className="h-3.5 w-3.5" />
                Resolve
              </Link>
              <span aria-hidden="true" className="text-stone/40">·</span>
              <span className="text-stone-soft">For landlords</span>
            </p>
            <h1 className="mt-5 text-display-md sm:text-display-lg text-stone max-w-3xl font-sans font-semibold leading-[1.14]">
              Lease your unit to the right tenant, on the right{' '}
              <span className="font-emph italic font-normal text-bronze">lease.</span>
            </h1>
            <p className="mt-5 sm:mt-6 text-[16.5px] sm:text-[1.2rem] leading-relaxed text-stone-soft">
              I list your rental on MLS, price it from what similar units
              actually leased for, screen every applicant within Ontario&rsquo;s
              rules, and get the Standard Form of Lease signed before the keys
              change hands. I act for you, the landlord.
            </p>
            <p className="mt-4 text-[15.5px] leading-relaxed text-stone-soft">
              Houses, basement units, condos and multiplexes across the GTA,
              Durham, Hamilton and Kitchener-Waterloo.
            </p>
            <div className="mt-7 flex flex-col sm:flex-row gap-2 sm:gap-3">
              <Button as="a" href="#lease-up-file" size="lg" variant="contrast" className="group">
                Get the Lease-Up File
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Button>
              <Button as="a" href="tel:+13656457332" size="lg" variant="outline" className="text-stone border-stone/50 hover:bg-stone/10 hover:text-stone">
                <Phone className="h-4 w-4" />
                Call (365) 645-7332
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="bg-surface-tint">
        <div className="container section-y">
          <div className="max-w-3xl space-y-14">

            {/* What I handle */}
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] font-semibold text-accent-deep">
                What I handle
              </p>
              <h2 className="mt-3 text-display-md text-ink font-display font-medium">
                From the rent number to the signed lease.
              </h2>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {services.map(({ icon: Icon, title, body }) => (
                  <div key={title} className="rounded-2xl border border-surface-line bg-white p-6 shadow-card">
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-5 w-5 text-accent-deep" strokeWidth={1.9} />
                      <p className="text-[15px] font-semibold text-ink">{title}</p>
                    </div>
                    <p className="mt-3 text-[15px] text-ink-soft leading-relaxed">{body}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Why */}
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] font-semibold text-accent-deep">
                Why landlords work with me
              </p>
              <h2 className="mt-3 text-display-md text-ink font-display font-medium">
                I screen the way an owner would.
              </h2>
              <p className="mt-4 text-[16px] text-ink-soft leading-relaxed">
                I lease rental units for Ontario landlords through HomeLife G1
                Realty Inc., Brokerage. I own and manage rental property myself,
                including multiplexes, so I know what a bad tenancy costs and
                what to check before one starts. Before real estate, I spent
                close to a decade in real estate law.
              </p>
            </div>

            {/* Fee */}
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] font-semibold text-accent-deep">
                Fee
              </p>
              <div className="mt-4 rounded-2xl border border-surface-line bg-white p-6 sm:p-7 shadow-card">
                <p className="text-[1.35rem] font-semibold text-ink leading-tight">One month&rsquo;s rent</p>
                <p className="mt-2 text-[15px] text-ink-soft leading-relaxed">
                  Paid when the lease is signed. Nothing if no lease is signed.
                </p>
              </div>
            </div>

            {/* How it starts */}
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] font-semibold text-accent-deep">
                Getting started
              </p>
              <h2 className="mt-3 text-display-md text-ink font-display font-medium">
                Three simple steps.
              </h2>
              <ol className="mt-6 space-y-4">
                {steps.map((step, i) => (
                  <li key={step} className="flex gap-4">
                    <span className="h-8 w-8 flex-shrink-0 rounded-full bg-accent-soft text-accent-deep flex items-center justify-center text-[13px] font-semibold">
                      {i + 1}
                    </span>
                    <p className="pt-1 text-[16px] text-ink-soft leading-relaxed">{step}</p>
                  </li>
                ))}
              </ol>
            </div>

            {/* Buying or selling */}
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] font-semibold text-accent-deep">
                Buying or selling
              </p>
              <h2 className="mt-3 text-display-md text-ink font-display font-medium">
                Growing your portfolio? Ready to sell one?
              </h2>
              <p className="mt-4 text-[16px] text-ink-soft leading-relaxed">
                I also help landlords buy their next investment property and,
                when the time is right, sell one, tenanted or vacant.{' '}
                <Link to="/for-investors/" className="font-semibold text-accent-deep hover:text-navy underline underline-offset-4">For investors</Link>
                {' · '}
                <Link to="/sellers/" className="font-semibold text-accent-deep hover:text-navy underline underline-offset-4">For sellers</Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Lead magnet */}
      <section id="lease-up-file">
        <div className="container section-y">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-8">
              <p className="text-[11px] uppercase tracking-[0.16em] font-semibold text-accent-deep">
                Free for Ontario landlords
              </p>
              <h2 className="mt-3 text-display-md text-ink font-display font-medium">
                The Ontario Landlord&rsquo;s Lease-Up File
              </h2>
              <p className="mt-4 text-[15.5px] text-ink-soft leading-relaxed max-w-xl mx-auto">
                What to have in hand before you hand over the keys: pricing the
                rent, screening within the rules, spotting altered documents and
                false identities, the standard lease, deposits, the records to
                keep, and the notices you will need later. Updated for the 2026
                changes.
              </p>
            </div>
            {done ? (
              <div className="bg-white border border-surface-line rounded-2xl p-7 sm:p-10 shadow-card text-center">
                <p className="text-[1.15rem] font-semibold text-ink">The file is downloading now.</p>
                <p className="mt-3 text-[15px] text-ink-soft leading-relaxed">
                  If it did not start, use the button below. If you have a unit
                  coming free, call or text me at (365) 645-7332.
                </p>
                <div className="mt-6 flex justify-center">
                  <Button as="a" href={LEASE_UP_PDF} download size="lg" variant="primary">
                    Download the Lease-Up File
                  </Button>
                </div>
              </div>
            ) : (
            <motion.form
              data-no-beacon="1"
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="bg-white border border-surface-line rounded-2xl p-7 sm:p-10 shadow-card"
            >
              <input type="hidden" name="_subject" value="Resolve · Landlord Lease-Up File request" />
              <input type="hidden" name="source_page" value="/property-management" />
              <input type="hidden" name="inquiry_type" value="landlord-leasing" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <Label htmlFor="ll-name" required>Your name</Label>
                  <Input id="ll-name" name="name" autoComplete="name" required />
                </div>
                <div>
                  <Label htmlFor="ll-email" required>Email</Label>
                  <Input id="ll-email" name="email" type="email" autoComplete="email" required />
                </div>
                <div>
                  <Label htmlFor="ll-phone">Phone</Label>
                  <Input id="ll-phone" name="phone" type="tel" autoComplete="tel" />
                </div>
                <div>
                  <Label htmlFor="ll-units">Units you own</Label>
                  <Select id="ll-units" name="units" defaultValue="">
                    <option value="">Choose one</option>
                    <option value="1">1</option>
                    <option value="2-4">2 to 4</option>
                    <option value="5+">5 or more</option>
                    <option value="None yet">None yet</option>
                  </Select>
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="ll-vacancy">Is a unit coming free?</Label>
                  <Select id="ll-vacancy" name="unit_coming_free" defaultValue="">
                    <option value="">Choose one</option>
                    <option value="Yes, now">Yes, it is vacant now</option>
                    <option value="Within 60 days">Yes, within 60 days</option>
                    <option value="Not yet">Not yet</option>
                  </Select>
                </div>
              </div>

              <p className="mt-5 text-[12.5px] text-ink-mute flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5" />
                Used only to send you the file and reply to you. Not shared with anyone.
              </p>

              <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <p className="text-[12.5px] text-ink-mute">
                  Prefer to call? (365) 645-7332.
                </p>
                <Button type="submit" variant="primary" size="lg" disabled={submitting} className="group">
                  {submitting ? 'Sending…' : (
                    <>
                      Get the File
                      <Send className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </>
                  )}
                </Button>
              </div>
            </motion.form>
            )}
            <p className="mt-5 text-center text-[12.5px] text-ink-mute leading-relaxed">
              General information, not legal advice.
            </p>
          </div>
        </div>
      </section>

      {/* Lenders: a separate audience, a separate section */}
      <section id="lenders" data-surface="navy" className="relative bg-navy text-stone overflow-hidden isolate">
        <HeroBackdrop />
        <div className="relative container py-16 sm:py-20">
          <div className="max-w-3xl">
            <p className="flex items-center gap-2.5 text-[12px] uppercase tracking-[0.18em] font-semibold text-bronze">
              <Building2 className="h-4 w-4" strokeWidth={1.9} />
              For lenders and their counsel
            </p>
            <h2 className="mt-4 text-display-md text-stone font-sans font-semibold leading-[1.18]">
              Properties in enforcement, managed until they{' '}
              <span className="font-emph italic font-normal text-bronze">sell.</span>
            </h2>
            <p className="mt-5 text-[16px] text-stone-soft leading-relaxed">
              Once a lender takes possession, the property has to be held,
              protected and accounted for until the sale closes. We handle all
              of it, with one point of contact for the file.
            </p>
            <ul className="mt-6 space-y-3 text-[15.5px] text-stone-soft leading-relaxed">
              <li><strong className="text-stone font-semibold">Tenanted properties:</strong> rent collected and accounted for to the dollar, and the tenancy managed under the Residential Tenancies Act.</li>
              <li><strong className="text-stone font-semibold">Vacant properties:</strong> weekly checks, securing, winterizing and insurance kept in place, with photos on file.</li>
              <li><strong className="text-stone font-semibold">Reporting:</strong> a monthly statement and a written update every Monday, ready for the file.</li>
              <li><strong className="text-stone font-semibold">The sale:</strong> listed by the same team that holds the keys, priced from current sales, with every offer to you the day it arrives.</li>
            </ul>
            <div className="mt-8 flex flex-col sm:flex-row gap-2 sm:gap-3">
              <Button as="a" href="tel:+13656457332" size="lg" variant="contrast">
                <Phone className="h-4 w-4" />
                Call (365) 645-7332
              </Button>
              <Button as="a" href="mailto:taran@resolverealestate.ca?subject=Property%20in%20enforcement" size="lg" variant="outline" className="text-stone border-stone/50 hover:bg-stone/10 hover:text-stone">
                taran@resolverealestate.ca
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Close */}
      <section className="bg-surface-tint">
        <div className="container py-12 sm:py-14">
          <p className="max-w-3xl mx-auto text-center text-[12.5px] text-ink-mute leading-relaxed">
            Leasing and sales by Taran Aujla, Salesperson, HomeLife G1 Realty
            Inc., Brokerage. Property management by the Resolve management
            team. Details in our{' '}
            <Link to="/terms/" className="underline underline-offset-4 hover:text-ink">terms</Link>.
          </p>
        </div>
      </section>
    </>
  )
}
