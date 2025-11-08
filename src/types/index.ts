export type Genre = 'obby' | 'clickers' | 'zombies'

export type Preset = {
  obby: 'casual' | 'skill' | 'speedrun'
  clickers: 'chill-idle' | 'mid-core' | 'prestige-rush'
  zombies: 'arcade' | 'tactical' | 'horde'
}

export type Theme = 'neon' | 'nature' | 'space' | 'candy' | 'medieval' | 'cyberpunk' | 'ocean' | 'desert'
export type Difficulty = 'very-easy' | 'easy' | 'medium' | 'hard' | 'extreme'
export type SessionLength = 'quick' | 'medium' | 'long' | 'marathon'
export type VisualStyle = 'minimal' | 'stylized' | 'realistic' | 'cartoon' | 'retro'
export type AgeRating = 'all-ages' | 'everyone-10' | 'teen'

export interface QuickBuildConfig {
  genre: Genre
  preset?: string
  theme: Theme
  difficulty: Difficulty
  sessionLength: SessionLength
  mobilePriority: boolean
  monetization: boolean
  accessibility: boolean
  coop: boolean
  ageRating: AgeRating
  visualStyle: VisualStyle
}

export interface ConceptPitch {
  id: string
  title: string
  description: string
  mechanicTwist: string
  styleDNA: string
  progressionMotif: string
  noveltyScore: number
  feasibilityScore: number
  approachabilityScore: number
  rationale: string
}

export interface GameSpec {
  genre: Genre
  config: QuickBuildConfig | IdeaLabConfig
  gdd?: string
  jsonSpec?: any
  pillars?: string[]
  guardrails?: string[]
}

export interface IdeaLabConfig extends QuickBuildConfig {
  selectedPitch?: ConceptPitch
  noveltyBias: number
  complexityBudget: number
  deepCustomization?: DeepCustomization
}

export interface DeepCustomization {
  aestheticKit?: {
    mood: string
    palette: string[]
    uiSkin: string
    sfxProfile: string
    vignetteIntensity: number
    cameraBias: string
  }
  mechanicsPalette?: any
  economySculptor?: {
    costCurve: 'linear' | 'exponential' | 'logistic'
    softCaps: boolean
    rewardSchedule: string
  }
  difficultyPacing?: {
    ttkTarget: number
    failRate: number
    successRate: number
    firstWinTarget: number
  }
  contentSafety?: {
    languageFilter: boolean
    violenceAbstraction: boolean
    iconography: string
  }
  innovationBoosters?: string[]
}

export type AgentStatus = 'idle' | 'active' | 'success' | 'error'

export interface BuildProgress {
  planner: AgentStatus
  generator: AgentStatus
  verifier: AgentStatus
  packager: AgentStatus
  currentStep: string
  progress: number
  errors: string[]
}

export interface PassReport {
  passed: boolean
  genre: Genre
  checks: {
    name: string
    passed: boolean
    details: string
  }[]
  timestamp: number
}

export interface Project {
  id: string
  name: string
  genre: Genre
  spec: GameSpec
  createdAt: number
  updatedAt: number
  buildStatus: 'draft' | 'building' | 'completed' | 'failed'
  passReport?: PassReport
  artifacts?: {
    rbxl?: string
    rbxm?: string
    rojo?: string
    plugin?: string
  }
}

export type LLMProvider = 'ollama' | 'openai'

export interface LLMConfig {
  provider: LLMProvider
  ollamaUrl: string
  ollamaModel: string
  openaiKey?: string
  openaiModel: string
}
