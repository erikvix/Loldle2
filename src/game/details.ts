import { championDetails, type Ability, type Skin } from '@/data/championDetails'

const championIds = Object.keys(championDetails)

const randomItem = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)]

// Sorteia um campeão diferente do anterior (todos com a mesma chance).
function pickChampion(previousId?: string): string {
  return randomItem(championIds.filter((id) => id !== previousId))
}

export interface SplashRound {
  championId: string
  skin: Skin
  // Ponto da imagem onde o zoom começa, em % (longe do centro).
  focus: { x: number; y: number }
}

export function pickSplashRound(previousId?: string): SplashRound {
  return splashRoundFor(pickChampion(previousId))
}

export function splashRoundFor(championId: string): SplashRound {
  return {
    championId,
    skin: randomItem(championDetails[championId].skins),
    focus: pickFocus(),
  }
}

// Sorteia um ponto entre 10% e 90% da imagem, mas longe do centro, onde costuma
// ficar o rosto do campeão.
function pickFocus(): { x: number; y: number } {
  for (;;) {
    const x = 10 + Math.random() * 80
    const y = 10 + Math.random() * 80
    if (Math.hypot(x - 50, y - 50) >= 25) return { x, y }
  }
}

export interface AbilityRound {
  championId: string
  ability: Ability
  rotation: 0 | 90 | 180 | 270
}

export function pickAbilityRound(previousId?: string): AbilityRound {
  return abilityRoundFor(pickChampion(previousId))
}

export function abilityRoundFor(championId: string): AbilityRound {
  return {
    championId,
    ability: randomItem(championDetails[championId].abilities),
    rotation: randomItem([0, 90, 180, 270] as const),
  }
}

// Alternativas de uma pergunta bônus: a correta e até `count - 1` outras, embaralhadas.
export function pickOptions<T>(correct: T, others: T[], count = 4): T[] {
  const pool = others.filter((item) => item !== correct)
  const picked = [correct]
  while (picked.length < count && pool.length > 0) {
    picked.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0])
  }
  return picked.sort(() => Math.random() - 0.5)
}

// Zoom da arte a cada chute errado: começa bem de perto e abre um pouco a cada erro. Na 15ª
// tentativa (depois de 14 erros) o zoom é 1,19x, o que mostra cerca de 70% da imagem.
const ZOOM_LEVELS = [6.5, 5.76, 5.1, 4.52, 4, 3.54, 3.14, 2.78, 2.46, 2.18, 1.93, 1.71, 1.52, 1.34, 1.19, 1.08, 1]

export function splashZoom(wrongGuesses: number, revealed: boolean): number {
  return revealed ? 1 : ZOOM_LEVELS[Math.min(wrongGuesses, ZOOM_LEVELS.length - 1)]
}
