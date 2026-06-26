const pastelColors = {
  tank: '#7BA8D2',
  healer: '#7DC48E',
  dps: '#D88080',
  magic: '#A890C8',
  crafter: '#C8A860',
  gatherer: '#60B8A0',
}

const jobIconMap = {
  'Paladin': '019',
  'Warrior': '021',
  'Dark Knight': '032',
  'Gunbreaker': '037',
  'White Mage': '024',
  'Scholar': '028',
  'Astrologian': '033',
  'Sage': '040',
  'Monk': '020',
  'Dragoon': '022',
  'Ninja': '030',
  'Samurai': '034',
  'Reaper': '039',
  'Viper': '041',
  'Bard': '023',
  'Machinist': '031',
  'Dancer': '038',
  'Black Mage': '025',
  'Summoner': '027',
  'Red Mage': '035',
  'Pictomancer': '042',
  'Blue Mage': '036',
  'Carpenter': '008',
  'Blacksmith': '009',
  'Armorer': '010',
  'Goldsmith': '011',
  'Leatherworker': '012',
  'Weaver': '013',
  'Alchemist': '014',
  'Culinarian': '015',
  'Miner': '016',
  'Botanist': '017',
  'Fisher': '018',
}

export default function JobIcon({ name, category }) {
  const iconId = jobIconMap[name]
  const color = pastelColors[category] || pastelColors.dps

  if (!iconId) return <span className={`dot ${category}`} />

  return (
    <span
      className="job-icon"
      style={{
        WebkitMaskImage: `url(/icons/jobs/class_job_${iconId}.svg)`,
        maskImage: `url(/icons/jobs/class_job_${iconId}.svg)`,
        backgroundColor: color,
      }}
    />
  )
}
