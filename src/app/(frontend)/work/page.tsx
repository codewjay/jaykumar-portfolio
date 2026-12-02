import type { Metadata } from 'next'
import { SplitWords } from '@/components/motion/SplitWords'
import { NextStep } from '@/components/NextStep'
import { getProjects } from '@/lib/data'
import { WorkIndex } from './WorkIndex'

export const metadata: Metadata = {
  title: 'Work',
  description: 'Case studies by Jay Kumar, a full-stack developer building AI-powered products: the problem, the architecture, the hard part and the results of each build.',
  alternates: { canonical: '/work' },
}

export default async function WorkPage() {
  const projects = await getProjects()
  return (
    <>
      <header className="band blue">
        <div className="wrap page__head">
          <h1 className="page__title" data-intro>
            <SplitWords text="Work" />
            <sup className="page__count">{String(projects.length).padStart(2, '0')}</sup>
          </h1>
          <p className="page__lede" data-intro>
            Products, client work, hackathon builds and open source — each one taken from the first idea to something people can use.
          </p>
        </div>
      </header>
      <section className="wrap band__body">
        <WorkIndex projects={projects} />
      </section>
      <NextStep href="/expertise" title="What I build" line="The kinds of work behind these projects, and how a build runs." />
    </>
  )
}
