export type TechKey = 'php' | 'react' | 'cpp' | 'go'

// Thumbnail gradient for each course technology.
export const techGradient: Record<TechKey, string> = {
  php: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)',
  react: 'linear-gradient(135deg, #0e7490 0%, #06b6d4 100%)',
  cpp: 'linear-gradient(135deg, #06283d 0%, #00599c 100%)',
  go: 'linear-gradient(135deg, #007d9c 0%, #00acd7 100%)',
}

/** Backend kursida rasm bo'lmasa, id bo'yicha barqaror gradient tanlanadi. */
const fallbackGradients = Object.values(techGradient)

export function courseGradient(id: number) {
  return fallbackGradients[id % fallbackGradients.length]
}
