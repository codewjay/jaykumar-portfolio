import type { Metadata } from 'next'
import { SplitWords } from '@/components/motion/SplitWords'
import { NextStep } from '@/components/NextStep'
import { getProjects } from '@/lib/data'
import { breadcrumbSchema, jsonLd, workSchema } from '@/lib/structured'
import { WorkIndex } from './WorkIndex'

const description =
  'Projects and case studies by Jay Kumar, a full-stack developer building AI-powered products: AI agents, full-stack web apps and real-time mobile apps. Each case study covers the problem, the architecture, the hardest part and the results.'

export const metadata: Metadata = {
  title: 'Projects & case studies',
  description,
  alternates: { canonical: '/work' },
  openGraph: { title: 'Projects & case studies — Jay Kumar', description, url: '/work' },
}

export default async function WorkPage() {
  const projects = await getProjects()
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(workSchema(projects, description))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbSchema([{ name: 'Work', path: '/work' }]))} />
      <header className="band blue">
        <div className="wrap page__head">
          <h1 className="page__title" data-intro>
            <SplitWords text="Work" />
            <sup className="page__count">{String(projects.length).padStart(2, '0')}</sup>
          </h1>
          <p className="page__lede" data-intro>
            AI agents, full-stack web apps and real-time mobile apps I’ve designed, built and shipped. Each case study covers the problem, the
            architecture, the hardest part and the results.
          </p>
        </div>
      </header>
      <section className="wrap band__body" aria-label="Projects">
        <WorkIndex projects={projects} />
      </section>
      <NextStep href="/expertise" title="What I build" line="The kinds of work behind these projects, and how a build runs." />
    </>
  )
}
