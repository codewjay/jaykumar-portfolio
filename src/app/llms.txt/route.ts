import { getAchievements, getExperience, getProfile, getProjects, getServices, getSettings } from '@/lib/data'
import { roleLine, siteUrl } from '@/lib/structured'

export const revalidate = 3600

/** /llms.txt: a plain-Markdown summary of the site for AI assistants, built from the CMS. */
export async function GET() {
  const [profile, settings, projects, services, achievements, experience] = await Promise.all([
    getProfile(),
    getSettings(),
    getProjects(),
    getServices(),
    getAchievements(),
    getExperience(),
  ])

  const links = [
    settings.email ? `- Email: ${settings.email}` : null,
    settings.githubUsername ? `- GitHub: https://github.com/${settings.githubUsername}` : null,
    settings.linkedinUrl ? `- LinkedIn: ${settings.linkedinUrl}` : null,
    `- CV: ${siteUrl}/cv`,
    `- Contact: ${siteUrl}/contact`,
  ].filter(Boolean)

  const lines = [
    '# Jay Kumar',
    '',
    `> ${profile.aboutShort || `${roleLine(profile)}.`}`,
    '',
    `Based in ${settings.city || 'India'}, India.${settings.available && settings.availabilityText ? ` ${settings.availabilityText}.` : ''}`,
    '',
    '## Projects',
    '',
    ...projects.map((p) => `- [${p.title}](${siteUrl}/work/${p.slug}): ${p.oneLiner}${p.stack?.length ? ` Built with ${p.stack.join(', ')}.` : ''}`),
    '',
    '## What I build',
    '',
    ...services.map((s) => `- [${s.name}](${siteUrl}/expertise#${s.slug}): ${s.summary}`),
    '',
    ...(experience.length
      ? ['## Experience', '', ...experience.map((e) => `- ${e.role}, ${e.company} (${e.start} – ${e.end || 'now'})`), '']
      : []),
    ...(profile.education?.length
      ? ['## Education', '', ...profile.education.map((ed) => `- ${[ed.degree, ed.school, ed.years].filter(Boolean).join(', ')}`), '']
      : []),
    ...(achievements.length
      ? [
          '## Achievements',
          '',
          ...achievements.map((a) => `- ${[a.title, a.organiser, a.year].filter(Boolean).join(', ')}${a.proofUrl ? ` (proof: ${a.proofUrl})` : ''}`),
          '',
        ]
      : []),
    ...(profile.skills?.length ? ['## Skills', '', ...profile.skills.map((s) => `- ${s.group}: ${(s.items ?? []).join(', ')}`), ''] : []),
    '## Links',
    '',
    ...links,
    '',
  ]

  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } })
}
