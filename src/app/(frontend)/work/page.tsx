import type { Metadata } from 'next'
import { SplitWords } from '@/components/motion/SplitWords'
import { getProjects } from '@/lib/data'
import { WorkIndex } from './WorkIndex'

export const metadata: Metadata = {
  title: 'Work',
  description: 'Products, client work, hackathon builds and open source by Jay Kumar.',
}

export default async function WorkPage() {
  const projects = await getProjects()
  return (
    <section className="page wrap">
      <header className="page__head">
        <h1 className="page__title" data-intro>
          <SplitWords text="Work" />
          <sup className="page__count">{String(projects.length).padStart(2, '0')}</sup>
        </h1>
        <p className="page__lede" data-intro>
          Products, client work, hackathon builds and open source — each one taken from the first idea to something people can use.
        </p>
      </header>
      <WorkIndex projects={projects} />
    </section>
  )
}
