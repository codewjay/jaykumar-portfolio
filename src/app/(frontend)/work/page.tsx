import type { Metadata } from 'next'
import { getProjects } from '@/lib/data'
import { WorkGrid } from './WorkGrid'

export const metadata: Metadata = {
  title: 'Work',
  description: 'Products, client work, hackathon builds and open source by Jay Kumar.',
}

export default async function WorkPage() {
  const projects = await getProjects()
  return (
    <section className="page wrap">
      <p className="kicker mono muted">WORK</p>
      <h1 className="display">Built and shipped.</h1>
      <p className="lede">Everything I&apos;ve built — products, client work, hackathon builds and open source. Filter by type or stack.</p>
      <WorkGrid projects={projects} />
    </section>
  )
}
