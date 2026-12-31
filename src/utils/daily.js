const notes = import.meta.glob('../../data/daily/*.md', {import:'default', eager:true})
export const entries = Object.values(notes).filter(Boolean)
  .sort((a,b) => b.stamp.localeCompare(a.stamp))
