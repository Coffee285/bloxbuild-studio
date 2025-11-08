/// <reference path="../vite-end.d.ts" />
/// <reference types="vite/client" />
import type { LLMConfig, ConceptPitch, GameSpec, PassReport } from '@/types'

export class LLMService {
  private config: LLMConfig

  constructor(config: LLMConfig) {
    this.config = config
  }

  async generateConceptPitches(
    genre: string, 
    surpriseMe: boolean = false,
    noveltyBias: number = 5,
    userIdea: string = ''
  ): Promise<ConceptPitch[]> {
    const userIdeaSection = userIdea 
      ? `\n\nUser's specific requirements: "${userIdea}"\nIncorporate these requirements into the concepts.` 
      : ''
    
    const noveltyGuidance = noveltyBias >= 7 
      ? 'Focus on highly novel, experimental, and unconventional mechanics.' 
      : noveltyBias >= 4 
        ? 'Balance creativity with familiar gameplay patterns.' 
        : 'Focus on proven, accessible gameplay with minor twists.'

    const surpriseGuidance = surpriseMe ? 'Be highly creative and propose unexpected mechanics and themes.' : 'Balance novelty with proven gameplay patterns.'

    const promptText = `You are a creative game designer specializing in Roblox games.

Generate exactly 6 innovative concept pitches for a ${genre} game.

${surpriseGuidance}

Novelty guidance (bias: ${noveltyBias}/10): ${noveltyGuidance}${userIdeaSection}

For each concept, provide:
- title: Catchy name (avoid using quotes in the title)
- description: 2-3 sentence overview (avoid using quotes)
- mechanicTwist: Unique gameplay mechanic (avoid using quotes)
- styleDNA: Visual and audio aesthetic (avoid using quotes)
- progressionMotif: How players advance (avoid using quotes)
- noveltyScore: number 0-10 (how unique)
- feasibilityScore: number 0-10 (how buildable)
- approachabilityScore: number 0-10 (how easy to learn)
- rationale: Why this concept works (avoid using quotes)

CRITICAL INSTRUCTIONS:
1. Return ONLY a valid JSON object, nothing else
2. The JSON must have a single property "pitches" containing an array of exactly 6 concept objects
3. Do NOT use quotes (") or apostrophes (') within any string values - rephrase to avoid them
4. Do NOT include markdown code blocks, formatting, or any text outside the JSON
5. Ensure all JSON is properly formatted with no unterminated strings

Example format:
{
  "pitches": [
    {
      "title": "Sky Tower Challenge",
      "description": "Players climb a massive tower with rotating platforms. Each floor introduces new obstacles and mechanics.",
      "mechanicTwist": "Gravity shifts based on platform color",
      "styleDNA": "Minimalist geometric with neon accents",
      "progressionMotif": "Unlock new movement abilities every 10 floors",
      "noveltyScore": 7,
      "feasibilityScore": 8,
      "approachabilityScore": 9,
      "rationale": "Simple core loop with escalating complexity"
    }
  ]
}`

    const response = await this.callLLM(promptText, true)
    
    const data = this.tryParseJSON(response, 'generateConceptPitches')
    
    if (!data.pitches || !Array.isArray(data.pitches)) {
      throw new Error('Invalid response format: missing pitches array')
    }
    
    return data.pitches.map((p: any, idx: number) => ({
      id: `pitch-${Date.now()}-${idx}`,
      title: p.title || 'Untitled',
      description: p.description || '',
      mechanicTwist: p.mechanicTwist || '',
      styleDNA: p.styleDNA || '',
      progressionMotif: p.progressionMotif || '',
      noveltyScore: Number(p.noveltyScore) || 5,
      feasibilityScore: Number(p.feasibilityScore) || 5,
      approachabilityScore: Number(p.approachabilityScore) || 5,
      rationale: p.rationale || ''
    }))
  }

  async generateGDD(spec: GameSpec, customTheme?: string): Promise<{ gdd: string; jsonSpec: any }> {
    const config = spec.config
    const themeToUse = customTheme || config.theme
    const themeNote = customTheme ? ' (custom theme requested by user)' : ''
    
    const promptText = `You are an expert game designer and technical architect for Roblox games.

Create a comprehensive Game Design Document (GDD) and technical specification for a ${spec.genre} game with the following parameters:

Genre: ${spec.genre}
Theme: ${themeToUse}${themeNote}
Difficulty: ${config.difficulty}
Session Length: ${config.sessionLength}
Mobile Priority: ${config.mobilePriority}
Co-op: ${config.coop}
Age Rating: ${config.ageRating}
Visual Style: ${config.visualStyle}

The GDD should include:
1. Core Loop (1 paragraph)
2. Systems Overview (bullet list)
3. Progression Design
4. Economy/Rewards
5. Difficulty Curve
6. Accessibility Features
7. Technical Architecture

Also create a detailed JSON specification with:
- entities (all game objects)
- systems (all game systems)
- uiMap (all UI screens)
- economyCurves (formulas and values)
- difficultyTargets (TTK, pace, ramp)
- contentSafety (flags and filters)

CRITICAL INSTRUCTIONS:
1. Return ONLY a valid JSON object with "gdd" (markdown string) and "jsonSpec" (object) properties
2. Do NOT use quotes or apostrophes within string values - rephrase to avoid them
3. Do NOT include markdown code blocks or any text outside the JSON
4. Ensure all JSON is properly formatted with no unterminated strings`

    const response = await this.callLLM(promptText, true)
    return this.tryParseJSON(response, 'generateGDD')
  }

  async generateLuauCode(spec: GameSpec): Promise<{ modules: Record<string, string>; rojoConfig: any }> {
    const { jsonSpec } = spec
    
    const promptText = `You are an expert Roblox/Luau developer.

Generate complete, production-ready Luau code for a ${spec.genre} game based on this specification:

${JSON.stringify(jsonSpec, null, 2)}

CRITICAL REQUIREMENTS:
- No loadstring, no arbitrary HTTP calls
- Use RemoteEvents/RemoteFunctions correctly (client→server, server→client)
- Place scripts in correct locations:
  * ServerScriptService for server logic
  * ReplicatedStorage for shared modules
  * StarterGui for UI and LocalScripts
  * StarterPlayer.StarterPlayerScripts for player scripts
- Follow Roblox security best practices
- Type all functions and use strict types
- Add proper error handling
- Optimize for mobile if mobilePriority is true

Generate modules for:
1. Core game loop (server)
2. Data management (server)
3. UI controller (client)
4. Input handler (client)
5. Shared utilities (replicated)
6. Remote definitions (replicated)

CRITICAL INSTRUCTIONS:
1. Return ONLY valid JSON with "modules" and "rojoConfig" properties
2. Do NOT use quotes or apostrophes in Luau comments - avoid them entirely
3. Do NOT include markdown code blocks or any text outside the JSON
4. Ensure all JSON is properly formatted`

    const response = await this.callLLM(promptText, true)
    return this.tryParseJSON(response, 'generateLuauCode')
  }

  async verifyGeneration(spec: GameSpec, code: any): Promise<PassReport> {
    const rubrics = this.getGenreRubrics(spec.genre)
    
    const promptText = `You are a QA engineer for Roblox games.

Verify this generated game against quality rubrics:

Genre: ${spec.genre}
Rubrics: ${JSON.stringify(rubrics, null, 2)}

Code modules: ${JSON.stringify(Object.keys(code.modules), null, 2)}

Check for:
1. All required systems present
2. Correct service placement
3. No security vulnerabilities (loadstring, arbitrary HTTP)
4. RemoteEvent/RemoteFunction pairs correct
5. Genre-specific requirements met
6. Mobile optimization (if required)
7. Accessibility features (if required)
8. Age-appropriate content

CRITICAL INSTRUCTIONS:
1. Return ONLY valid JSON with "passed" (boolean) and "checks" (array) properties
2. Each check object must have: name, passed (boolean), details (string)
3. Do NOT use quotes or apostrophes in details - rephrase to avoid them
4. Do NOT include markdown code blocks or any text outside the JSON`

    const response = await this.callLLM(promptText, true)
    const result = this.tryParseJSON(response, 'verifyGeneration')
    
    return {
      ...result,
      genre: spec.genre,
      timestamp: Date.now()
    }
  }

  async suggestFixes(passReport: PassReport, code: any): Promise<Record<string, string>> {
    const failedChecks = passReport.checks.filter(c => !c.passed)
    
    const promptText = `You are a Roblox game developer fixing issues.

Failed checks:
${JSON.stringify(failedChecks, null, 2)}

Current code modules:
${JSON.stringify(code.modules, null, 2)}

Generate fixes for the failed checks.

CRITICAL INSTRUCTIONS:
1. Return ONLY valid JSON with "fixes" object
2. Keys are module paths, values are corrected Luau code strings
3. Do NOT use quotes or apostrophes in Luau comments
4. Do NOT include markdown code blocks or any text outside the JSON`

    const response = await this.callLLM(promptText, true)
    const result = this.tryParseJSON(response, 'suggestFixes')
    return result.fixes || {}
  }

  async applyCustomChanges(request: string, currentSpec: GameSpec, currentCode: any): Promise<{ spec?: GameSpec; code?: any }> {
    const promptText = `You are a Roblox game developer applying changes.

User request: "${request}"

Current spec:
${JSON.stringify(currentSpec, null, 2)}

Current code modules:
${JSON.stringify(Object.keys(currentCode.modules), null, 2)}

Analyze the request and determine what needs to change.

Return JSON with:
- "specChanges" (if spec needs update)
- "codeChanges" object with module paths and new code (only include changed modules)
- "summary" string explaining what was changed`

    const response = await this.callLLM(promptText, true)
    const result = JSON.parse(response)
    
    const updates: any = {}
    
    if (result.specChanges) {
      updates.spec = { ...currentSpec, ...result.specChanges }
    }
    
    if (result.codeChanges) {
      updates.code = {
        ...currentCode,
        modules: {
          ...currentCode.modules,
          ...result.codeChanges
        }
      }
    }
    
    return updates
  }

  private getGenreRubrics(genre: string): any {
    const rubrics: Record<string, any> = {
      obby: {
        required: ['spawn/respawn', 'checkpoints', 'moving platforms', 'kill bricks'],
        checks: ['telegraph clarity', 'checkpoint spacing', 'first win ≤ 5 min', 'mobile input windows', 'color contrast'],
        performance: { maxParts: 10000 }
      },
      clickers: {
        required: ['click handler', 'generators', 'upgrades', 'prestige/rebirth', 'offline earnings'],
        checks: ['monotonic curves', 'no soft-locks', 'prestige resets cleanly', 'first upgrade < 60s', 'ROI tooltips'],
        performance: { maxScripts: 20 }
      },
      zombies: {
        required: ['wave manager', 'spawn zones', 'pathfinding', 'enemy archetypes', 'damage system', 'shop', 'weapons'],
        checks: ['pathfinding ≥99%', 'TTK in range', 'shop pricing', 'wave pacing', 'no exploit-prone remotes'],
        performance: { maxEnemies: 50, maxWeapons: 10 }
      }
    }
    
    return rubrics[genre] || rubrics.obby
  }

  private async callLLM(prompt: string, jsonMode: boolean = false): Promise<string> {
    console.log('[LLM] Calling LLM with provider:', this.config.provider, 'jsonMode:', jsonMode)
    
    if (this.config.provider === 'ollama') {
      return this.callOllama(prompt, jsonMode)
    } else {
      return this.callOpenAI(prompt, jsonMode)
    }
  }

  private async callOllama(prompt: string, jsonMode: boolean): Promise<string> {
    try {
      console.log('[LLM] Calling Ollama with model:', this.config.ollamaModel, 'jsonMode:', jsonMode)
      console.log('[LLM] Prompt length:', prompt.length, 'chars')
      
      const response = await fetch(`${this.config.ollamaUrl}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: this.config.ollamaModel,
          prompt,
          format: jsonMode ? 'json' : undefined,
          stream: false
        })
      })

      if (!response.ok) {
        throw new Error(`Ollama error: ${response.statusText}`)
      }

      const data = await response.json()
      
      if (!data.response) {
        throw new Error('Ollama returned no response')
      }
      
      console.log('[LLM] Ollama response length:', data.response.length, 'chars')
      console.log('[LLM] First 200 chars:', data.response.substring(0, 200))
      
      const cleaned = this.cleanLLMResponse(data.response)
      
      if (jsonMode) {
        this.tryParseJSON(cleaned, 'callOllama validation')
      }
      
      return cleaned
    } catch (error) {
      console.error('[LLM] Ollama call failed:', error)
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Cannot connect to Ollama. Make sure Ollama is running at ' + this.config.ollamaUrl)
      }
      throw new Error(`Ollama error: ${(error as Error).message}`)
    }
  }

  private async callOpenAI(prompt: string, jsonMode: boolean): Promise<string> {
    try {
      console.log('[LLM] Calling OpenAI with model:', this.config.openaiModel, 'jsonMode:', jsonMode)
      console.log('[LLM] Prompt length:', prompt.length, 'chars')
      
      const response = await window.spark.llm(prompt, this.config.openaiModel as any, jsonMode)
      
      if (!response || response.trim().length === 0) {
        throw new Error('OpenAI returned an empty response')
      }
      
      console.log('[LLM] OpenAI response length:', response.length, 'chars')
      console.log('[LLM] First 200 chars:', response.substring(0, 200))
      
      const cleaned = this.cleanLLMResponse(response)
      
      if (jsonMode) {
        this.tryParseJSON(cleaned, 'callOpenAI validation')
      }
      
      return cleaned
    } catch (error) {
      console.error('[LLM] OpenAI call failed:', error)
      
      if (error instanceof Error) {
        if (error.message.includes('API key') || error.message.includes('authentication') || error.message.includes('unauthorized')) {
          throw new Error('OpenAI API key is invalid or missing. Please set OPENAI_API_KEY environment variable.')
        }
        throw error
      }
      throw new Error(`OpenAI error: ${error}`)
    }
  }

  private cleanLLMResponse(response: string): string {
    let cleaned = response.trim()
    
    if (cleaned.startsWith('```json')) {
      cleaned = cleaned.replace(/^```json\s*/i, '').replace(/```\s*$/, '')
    } else if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```\s*/, '').replace(/```\s*$/, '')
    }
    
    cleaned = cleaned.trim()
    
    return cleaned
  }

  private tryParseJSON(jsonString: string, context: string): any {
    try {
      return JSON.parse(jsonString)
    } catch (error) {
      const errorMsg = (error as Error).message
      console.error(`[LLM] JSON parse error in ${context}:`, errorMsg)
      console.error('[LLM] First 500 chars of response:', jsonString.substring(0, 500))
      console.error('[LLM] Last 500 chars of response:', jsonString.substring(Math.max(0, jsonString.length - 500)))
      
      if (errorMsg.includes('Unterminated string')) {
        throw new Error(`OpenAI returned invalid JSON with unterminated strings. This usually means the response was cut off or contains unescaped quotes. Please try again.`)
      }
      
      throw new Error(`Failed to parse JSON: ${errorMsg}`)
    }
  }

  async getOpenAIModels(): Promise<string[]> {
    return ['gpt-4o', 'gpt-4o-mini', 'o1', 'o1-mini', 'o1-preview']
  }

  async detectOllama(): Promise<boolean> {
    try {
      const response = await fetch(`${this.config.ollamaUrl}/api/tags`, {
        method: 'GET'
      })
      return response.ok
    } catch {
      return false
    }
  }

  async getOllamaModels(): Promise<string[]> {
    try {
      const response = await fetch(`${this.config.ollamaUrl}/api/tags`)
      const data = await response.json()
      return data.models?.map((m: any) => m.name) || []
    } catch {
      return []
    }
  }
}
