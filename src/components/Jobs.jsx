import ScrollReveal from './ScrollReveal'
import JobIcon from './JobIcons'

const jobCategories = [
  {
    title: 'Tank',
    colorClass: 'tank',
    dotClass: 'tank',
    jobs: [
      { name: 'Paladin', level: 100 },
      { name: 'Warrior', level: 100 },
      { name: 'Dark Knight', level: 100 },
      { name: 'Gunbreaker', level: 100 },
    ],
  },
  {
    title: 'Healer',
    colorClass: 'healer',
    dotClass: 'healer',
    jobs: [
      { name: 'Scholar', level: 100 },
      { name: 'Sage', level: 100 },
      { name: 'White Mage', level: 100 },
      { name: 'Astrologian', level: 100 },
    ],
  },
  {
    title: 'Melee DPS',
    colorClass: 'melee',
    dotClass: 'dps',
    jobs: [
      { name: 'Monk', level: 100 },
      { name: 'Dragoon', level: 100 },
      { name: 'Ninja', level: 100 },
      { name: 'Samurai', level: 100 },
      { name: 'Reaper', level: 100 },
      { name: 'Viper', level: 100 },
    ],
  },
  {
    title: 'Physical Ranged DPS',
    colorClass: 'ranged',
    dotClass: 'dps',
    jobs: [
      { name: 'Bard', level: 100, main: true },
      { name: 'Machinist', level: 100, main: true },
      { name: 'Dancer', level: 100 },
    ],
  },
  {
    title: 'Magical Ranged DPS',
    colorClass: 'magic',
    dotClass: 'magic',
    jobs: [
      { name: 'Black Mage', level: 100, main: true },
      { name: 'Summoner', level: 100, main: true },
      { name: 'Red Mage', level: 100, main: true },
      { name: 'Pictomancer', level: 100 },
      { name: 'Blue Mage', level: 80, limited: true },
    ],
  },
  {
    title: 'Disciples of the Hand',
    colorClass: 'crafter',
    dotClass: 'crafter',
    jobs: [
      { name: 'Carpenter', level: 100 },
      { name: 'Blacksmith', level: 100 },
      { name: 'Armorer', level: 100 },
      { name: 'Goldsmith', level: 100 },
      { name: 'Leatherworker', level: 100 },
      { name: 'Weaver', level: 100 },
      { name: 'Alchemist', level: 100 },
      { name: 'Culinarian', level: 100 },
    ],
  },
  {
    title: 'Disciples of the Land',
    colorClass: 'gatherer',
    dotClass: 'gatherer',
    jobs: [
      { name: 'Miner', level: 100 },
      { name: 'Botanist', level: 100 },
      { name: 'Fisher', level: 100 },
    ],
  },
]

const extraContent = [
  { label: 'Eureka', level: 'Lv. 21' },
  { label: 'Bozja', level: 'Rank 25' },
  { label: 'Occult Crescent', level: 'Lv. 20' },
]

function JobBadge({ name, level, dotClass, main, limited }) {
  const levelClass = limited ? 'limited' : level === 100 ? 'max' : ''

  return (
    <div className={`job-badge${main ? ' main' : ''}`}>
      <JobIcon name={name} category={dotClass} />
      {name}
      <span className={`job-level ${levelClass}`}>{level}</span>
    </div>
  )
}

export default function Jobs() {
  return (
    <section className="jobs" id="jobs">
      <ScrollReveal><h2 className="section-title">Jobs &amp; Classes</h2></ScrollReveal>
      <ScrollReveal><div className="section-divider" /></ScrollReveal>

      <ScrollReveal>
        <div className="jobs-categories">
          {jobCategories.map((cat) => (
            <div className="job-category" key={cat.title}>
              <div className={`job-category-title ${cat.colorClass}`}>{cat.title}</div>
              <div className="jobs-grid">
                {cat.jobs.map((job) => (
                  <JobBadge
                    key={job.name}
                    name={job.name}
                    level={job.level}
                    dotClass={cat.dotClass}
                    main={job.main}
                    limited={job.limited}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </ScrollReveal>

      <ScrollReveal>
        <div className="jobs-extra">
          {extraContent.map((item) => (
            <div className="jobs-extra-badge" key={item.label}>
              <span className="extra-label">{item.label}</span>
              <span className="extra-level">{item.level}</span>
            </div>
          ))}
        </div>
      </ScrollReveal>
    </section>
  )
}
