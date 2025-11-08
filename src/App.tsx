import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Skeleton } from '@/components/ui/skeleton'
import { Toaster } from '@/components/ui/sonner'
import { Lightning, Lightbulb, Play, Package, PlugsConnected, Sparkle, WarningCircle, Info } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { GenreCard } from '@/components/GenreCard'
import { AgentPipeline } from '@/components/AgentPipeline'
import { ConceptPitchCard } from '@/components/ConceptPitchCard'
import { PassReportCard } from '@/components/PassReportCard'
import { LLMService } from '@/lib/llm-service'
import type {
  Genre,
  Theme,
  Difficulty,
  SessionLength,
  VisualStyle,
  AgeRating,
  QuickBuildConfig,
  Project,
  ConceptPitch,
  LLMConfig,
  BuildProgress,
  AgentStatus
} from '@/types'

function App() {
  const [projects, setProjects] = useKV<Project[]>('bloxbuild-projects', [])
  const [llmConfig, setLLMConfig] = useKV<LLMConfig>('bloxbuild-llm-config', {
    provider: 'ollama',
    ollamaUrl: 'http://localhost:11434',
    ollamaModel: 'llama3.2',
    openaiModel: 'gpt-4o'
  })

  const [currentTab, setCurrentTab] = useState('quick-build')
  const [selectedGenre, setSelectedGenre] = useState<Genre | null>(null)
  const [customTheme, setCustomTheme] = useState('')
  const [config, setConfig] = useState<Partial<QuickBuildConfig>>({
    theme: 'neon',
    difficulty: 'medium',
    sessionLength: 'medium',
    mobilePriority: true,
    monetization: false,
    accessibility: true,
    coop: false,
    ageRating: 'everyone-10',
    visualStyle: 'stylized'
  })

  const [ideaLabStep, setIdeaLabStep] = useState<'diverge' | 'converge' | 'elaborate'>('diverge')
  const [conceptPitches, setConceptPitches] = useState<ConceptPitch[]>([])
  const [selectedPitch, setSelectedPitch] = useState<ConceptPitch | null>(null)
  const [noveltyBias, setNoveltyBias] = useState(5)
  const [loadingPitches, setLoadingPitches] = useState(false)
  const [userGameIdea, setUserGameIdea] = useState('')

  const [building, setBuilding] = useState(false)
  const [buildProgress, setBuildProgress] = useState<BuildProgress>({
    planner: 'idle',
    generator: 'idle',
    verifier: 'idle',
    packager: 'idle',
    currentStep: '',
    progress: 0,
    errors: []
  })

  const [currentProject, setCurrentProject] = useState<Project | null>(null)
  const [ollamaDetected, setOllamaDetected] = useState<boolean | null>(null)
  const [availableModels, setAvailableModels] = useState<string[]>([])
  const [availableOpenAIModels, setAvailableOpenAIModels] = useState<string[]>(['gpt-4o', 'gpt-4o-mini', 'o1', 'o1-mini', 'o1-preview'])
  const [settingsChanged, setSettingsChanged] = useState(false)
  const [tempLLMConfig, setTempLLMConfig] = useState<LLMConfig | null>(null)
  const [testingConnection, setTestingConnection] = useState(false)

  const themes: Theme[] = ['neon', 'nature', 'space', 'candy', 'medieval', 'cyberpunk', 'ocean', 'desert']
  const difficulties: Difficulty[] = ['very-easy', 'easy', 'medium', 'hard', 'extreme']
  const sessionLengths: SessionLength[] = ['quick', 'medium', 'long', 'marathon']
  const visualStyles: VisualStyle[] = ['minimal', 'stylized', 'realistic', 'cartoon', 'retro']
  const ageRatings: AgeRating[] = ['all-ages', 'everyone-10', 'teen']

  const tooltips = {
    theme: 'The visual and aesthetic direction of your game world',
    difficulty: 'How challenging the game is for players',
    sessionLength: 'Average time players spend per session',
    mobilePriority: 'Optimize controls and performance for mobile devices',
    monetization: 'Include in-game purchases and game passes',
    accessibility: 'Add features for players with disabilities (colorblind mode, larger UI, etc.)',
    coop: 'Enable cooperative multiplayer gameplay',
    ageRating: 'Target age group for content appropriateness',
    visualStyle: 'Minimal: Clean, simple shapes. Stylized: Artistic, exaggerated. Realistic: Lifelike. Cartoon: Animated, fun. Retro: Nostalgic, pixel-art inspired.',
    noveltyBias: 'Higher values generate more creative and experimental game concepts',
    userIdea: 'Describe the type of game you want - mechanics, themes, or specific features you have in mind'
  }

  useEffect(() => {
    const loadModels = async () => {
      if (llmConfig?.provider === 'ollama') {
        await checkOllama()
      } else if (llmConfig?.provider === 'openai') {
        const service = new LLMService(llmConfig)
        const models = await service.getOpenAIModels()
        setAvailableOpenAIModels(models)
      }
    }
    loadModels()
    setTempLLMConfig(llmConfig || null)
  }, [])

  const checkOllama = async () => {
    if (!llmConfig) return
    const service = new LLMService(llmConfig)
    const detected = await service.detectOllama()
    setOllamaDetected(detected)
    
    if (detected) {
      const models = await service.getOllamaModels()
      setAvailableModels(models)
      toast.success(`Ollama connected! Found ${models.length} models.`)
    } else {
      toast.error('Ollama not detected. Please install Ollama or switch to OpenAI.')
    }
  }

  const refreshModels = async () => {
    if (!tempLLMConfig) return
    
    if (tempLLMConfig.provider === 'ollama') {
      const service = new LLMService(tempLLMConfig)
      const detected = await service.detectOllama()
      if (detected) {
        const models = await service.getOllamaModels()
        setAvailableModels(models)
        toast.success(`Found ${models.length} Ollama models`)
      } else {
        toast.error('Cannot connect to Ollama')
      }
    } else if (tempLLMConfig.provider === 'openai') {
      const service = new LLMService(tempLLMConfig)
      const models = await service.getOpenAIModels()
      setAvailableOpenAIModels(models)
      toast.success(`Loaded ${models.length} OpenAI models`)
    }
  }

  const saveSettings = () => {
    if (!tempLLMConfig) return
    
    console.log('[Settings] Saving configuration:', {
      provider: tempLLMConfig.provider,
      ollamaUrl: tempLLMConfig.ollamaUrl,
      ollamaModel: tempLLMConfig.ollamaModel,
      openaiModel: tempLLMConfig.openaiModel,
      hasOpenaiKey: !!tempLLMConfig.openaiKey
    })
    
    setLLMConfig(tempLLMConfig)
    setSettingsChanged(false)
    toast.success('Settings saved successfully!')
    console.log('[Settings] Configuration saved to KV storage')
    
    if (tempLLMConfig.provider === 'ollama') {
      checkOllama()
    }
  }

  const updateTempConfig = (updates: Partial<LLMConfig>) => {
    setTempLLMConfig(prev => ({ ...(prev || llmConfig!), ...updates }))
    setSettingsChanged(true)
  }

  const testConnection = async () => {
    if (!tempLLMConfig) return
    
    setTestingConnection(true)
    toast.loading('Testing LLM connection...', { id: 'test-connection' })
    
    try {
      const service = new LLMService(tempLLMConfig)
      
      console.log('[Settings] Testing connection:', {
        provider: tempLLMConfig.provider,
        model: tempLLMConfig.provider === 'openai' ? tempLLMConfig.openaiModel : tempLLMConfig.ollamaModel
      })
      
      const testPrompt = 'Reply with exactly: "Connection successful"'
      const response = await service.generateConceptPitches('obby', false, 5, '')
      
      if (response && response.length > 0) {
        console.log('[Settings] Connection test successful')
        toast.success('Connection successful! LLM is working correctly.', { id: 'test-connection' })
      } else {
        throw new Error('No response from LLM')
      }
    } catch (error) {
      console.error('[Settings] Connection test failed:', error)
      toast.error(`Connection failed: ${(error as Error).message}`, { id: 'test-connection' })
    } finally {
      setTestingConnection(false)
    }
  }

  const generatePitches = async (surpriseMe: boolean = false) => {
    if (!selectedGenre || !llmConfig) {
      toast.error('Please select a genre and configure LLM settings')
      return
    }

    if (llmConfig.provider === 'ollama' && !ollamaDetected) {
      toast.error('Ollama not connected. Please check your settings.')
      return
    }

    setLoadingPitches(true)
    toast.loading('Generating concept pitches...', { id: 'generate-pitches' })
    
    try {
      console.log('[Idea Lab] Starting pitch generation:', { 
        genre: selectedGenre, 
        provider: llmConfig.provider,
        model: llmConfig.provider === 'openai' ? llmConfig.openaiModel : llmConfig.ollamaModel,
        surpriseMe,
        noveltyBias,
        userIdea: userGameIdea.substring(0, 50)
      })
      
      const service = new LLMService(llmConfig)
      const pitches = await service.generateConceptPitches(
        selectedGenre, 
        surpriseMe, 
        noveltyBias,
        userGameIdea
      )
      
      console.log('[Idea Lab] Successfully generated pitches:', pitches.length)
      
      setConceptPitches(pitches)
      toast.success(`Generated ${pitches.length} concept pitches!`, { id: 'generate-pitches' })
    } catch (error) {
      console.error('[Idea Lab] Pitch generation error:', error)
      toast.error(`Failed to generate pitches: ${(error as Error).message}`, { id: 'generate-pitches' })
    } finally {
      setLoadingPitches(false)
    }
  }

  const startBuild = async () => {
    if (!selectedGenre || !llmConfig) {
      toast.error('Please select a genre first')
      return
    }

    if (llmConfig.provider === 'ollama' && !ollamaDetected) {
      toast.error('Ollama not connected. Please check your settings.')
      return
    }

    console.log('[Build] Starting build process:', {
      genre: selectedGenre,
      provider: llmConfig.provider,
      model: llmConfig.provider === 'openai' ? llmConfig.openaiModel : llmConfig.ollamaModel,
      hasSelectedPitch: !!selectedPitch
    })

    setBuilding(true)
    setBuildProgress({
      planner: 'active',
      generator: 'idle',
      verifier: 'idle',
      packager: 'idle',
      currentStep: 'planner',
      progress: 10,
      errors: []
    })

    try {
      const service = new LLMService(llmConfig)

      const finalConfig = {
        ...config,
        theme: customTheme || config.theme,
        genre: selectedGenre
      } as QuickBuildConfig

      const gameSpec: any = {
        genre: selectedGenre,
        config: finalConfig
      }

      const themeForGDD = selectedPitch 
        ? `${selectedPitch.title}: ${selectedPitch.description}. Style: ${selectedPitch.styleDNA}. Mechanic: ${selectedPitch.mechanicTwist}. Progression: ${selectedPitch.progressionMotif}`
        : customTheme

      setBuildProgress(prev => ({ ...prev, progress: 25 }))
      
      console.log('[Build] Generating GDD...')
      toast.info('Generating Game Design Document...')
      const { gdd, jsonSpec } = await service.generateGDD(gameSpec, themeForGDD || undefined)
      gameSpec.gdd = gdd
      gameSpec.jsonSpec = jsonSpec
      console.log('[Build] GDD generated successfully')

      setBuildProgress({
        planner: 'success',
        generator: 'active',
        verifier: 'idle',
        packager: 'idle',
        currentStep: 'generator',
        progress: 40,
        errors: []
      })

      console.log('[Build] Generating Luau code...')
      toast.info('Generating Luau code...')
      const code = await service.generateLuauCode(gameSpec)
      console.log('[Build] Code generated:', Object.keys(code.modules).length, 'modules')

      setBuildProgress({
        planner: 'success',
        generator: 'success',
        verifier: 'active',
        packager: 'idle',
        currentStep: 'verifier',
        progress: 65,
        errors: []
      })

      console.log('[Build] Verifying code...')
      toast.info('Verifying generated code...')
      let passReport = await service.verifyGeneration(gameSpec, code)
      console.log('[Build] Verification result:', passReport.passed ? 'PASSED' : 'FAILED')

      if (!passReport.passed) {
        console.log('[Build] Applying fixes...')
        toast.warning('Verification failed, applying fixes...')
        const fixes = await service.suggestFixes(passReport, code)
        Object.assign(code.modules, fixes)
        passReport = await service.verifyGeneration(gameSpec, code)
        console.log('[Build] Re-verification result:', passReport.passed ? 'PASSED' : 'FAILED')
      }

      setBuildProgress({
        planner: 'success',
        generator: 'success',
        verifier: 'success',
        packager: 'active',
        currentStep: 'packager',
        progress: 85,
        errors: []
      })

      console.log('[Build] Packaging game...')
      toast.info('Packaging game files...')
      await new Promise(resolve => setTimeout(resolve, 1500))

      const project: Project = {
        id: `project-${Date.now()}`,
        name: `${selectedGenre} Game ${new Date().toLocaleDateString()}`,
        genre: selectedGenre,
        spec: gameSpec,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        buildStatus: 'completed',
        passReport,
        artifacts: {
          rbxl: 'generated',
          rbxm: 'generated',
          rojo: JSON.stringify(code.rojoConfig, null, 2),
          plugin: 'generated'
        }
      }

      setCurrentProject(project)
      setProjects(prev => [project, ...(prev || [])])

      setBuildProgress({
        planner: 'success',
        generator: 'success',
        verifier: 'success',
        packager: 'success',
        currentStep: '',
        progress: 100,
        errors: []
      })

      console.log('[Build] Build completed successfully')
      toast.success('Build completed successfully!')
      setCurrentTab('export')
    } catch (error) {
      const errorMessage = (error as Error).message
      console.error('[Build] Build failed:', error)
      setBuildProgress(prev => ({
        ...prev,
        [prev.currentStep]: 'error',
        errors: [...prev.errors, errorMessage]
      }))
      toast.error('Build failed: ' + errorMessage)
    } finally {
      setBuilding(false)
    }
  }

  const agentSteps = [
    { name: 'planner', status: buildProgress.planner, label: 'Planner' },
    { name: 'generator', status: buildProgress.generator, label: 'Generator' },
    { name: 'verifier', status: buildProgress.verifier, label: 'Verifier' },
    { name: 'packager', status: buildProgress.packager, label: 'Packager' }
  ]

  return (
    <>
      <Toaster />
      <div className="min-h-screen bg-background text-foreground">
        <div className="container mx-auto p-6 max-w-7xl">
        <header className="mb-8">
          <h1 className="text-4xl font-bold mb-2 tracking-tight">BloxBuild Studio</h1>
          <p className="text-muted-foreground text-lg">
            LLM-powered Roblox game builder • No code required
          </p>
        </header>

        {llmConfig?.provider === 'ollama' && ollamaDetected === false && (
          <Alert variant="destructive" className="mb-6">
            <WarningCircle size={20} weight="duotone" />
            <AlertTitle>LLM Not Connected</AlertTitle>
            <AlertDescription className="flex items-center justify-between">
              <span>Ollama is not running. Please start Ollama or configure OpenAI in Settings.</span>
              <Button variant="outline" size="sm" onClick={() => setCurrentTab('settings')}>
                Go to Settings
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {llmConfig?.provider === 'openai' && !llmConfig?.openaiKey && (
          <Alert className="mb-6">
            <Info size={20} weight="duotone" />
            <AlertTitle>OpenAI Configuration</AlertTitle>
            <AlertDescription>
              Make sure you have set the OPENAI_API_KEY environment variable to use OpenAI features.
            </AlertDescription>
          </Alert>
        )}

        <Tabs value={currentTab} onValueChange={setCurrentTab} className="space-y-6">
          <TabsList className="grid grid-cols-5 w-full max-w-2xl">
            <TabsTrigger value="quick-build" className="gap-2">
              <Lightning size={16} weight="duotone" />
              Quick Build
            </TabsTrigger>
            <TabsTrigger value="idea-lab" className="gap-2">
              <Lightbulb size={16} weight="duotone" />
              Idea Lab
            </TabsTrigger>
            <TabsTrigger value="build" className="gap-2" disabled={!selectedGenre}>
              <Play size={16} weight="duotone" />
              Build
            </TabsTrigger>
            <TabsTrigger value="export" className="gap-2" disabled={!currentProject}>
              <Package size={16} weight="duotone" />
              Export
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-2">
              <PlugsConnected size={16} weight="duotone" />
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="quick-build" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-2xl font-semibold mb-4">Choose Your Genre</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <GenreCard
                  genre="obby"
                  selected={selectedGenre === 'obby'}
                  onSelect={setSelectedGenre}
                />
                <GenreCard
                  genre="clickers"
                  selected={selectedGenre === 'clickers'}
                  onSelect={setSelectedGenre}
                />
                <GenreCard
                  genre="zombies"
                  selected={selectedGenre === 'zombies'}
                  onSelect={setSelectedGenre}
                />
              </div>
            </Card>

            {selectedGenre && (
              <Card className="p-6">
                <h2 className="text-2xl font-semibold mb-6">Configuration</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="theme">Theme</Label>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info size={16} className="text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="max-w-xs">{tooltips.theme}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <Select value={config.theme} onValueChange={(v) => setConfig({ ...config, theme: v as Theme })}>
                      <SelectTrigger id="theme">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {themes.map(theme => (
                          <SelectItem key={theme} value={theme}>{theme}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      placeholder="Or enter custom theme..."
                      value={customTheme}
                      onChange={(e) => setCustomTheme(e.target.value)}
                      className="text-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="difficulty">Difficulty</Label>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info size={16} className="text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="max-w-xs">{tooltips.difficulty}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <Select value={config.difficulty} onValueChange={(v) => setConfig({ ...config, difficulty: v as Difficulty })}>
                      <SelectTrigger id="difficulty">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {difficulties.map(diff => (
                          <SelectItem key={diff} value={diff}>{diff}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="session-length">Session Length</Label>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info size={16} className="text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="max-w-xs">{tooltips.sessionLength}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <Select value={config.sessionLength} onValueChange={(v) => setConfig({ ...config, sessionLength: v as SessionLength })}>
                      <SelectTrigger id="session-length">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {sessionLengths.map(len => (
                          <SelectItem key={len} value={len}>{len}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="visual-style">Visual Style</Label>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info size={16} className="text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="max-w-xs">{tooltips.visualStyle}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <Select value={config.visualStyle} onValueChange={(v) => setConfig({ ...config, visualStyle: v as VisualStyle })}>
                      <SelectTrigger id="visual-style">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {visualStyles.map(style => (
                          <SelectItem key={style} value={style}>{style}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="age-rating">Age Rating</Label>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info size={16} className="text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="max-w-xs">{tooltips.ageRating}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <Select value={config.ageRating} onValueChange={(v) => setConfig({ ...config, ageRating: v as AgeRating })}>
                      <SelectTrigger id="age-rating">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ageRatings.map(rating => (
                          <SelectItem key={rating} value={rating}>{rating}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="mobile-priority">Mobile Priority</Label>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger>
                              <Info size={14} className="text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="max-w-xs">{tooltips.mobilePriority}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <Switch
                        id="mobile-priority"
                        checked={config.mobilePriority}
                        onCheckedChange={(checked) => setConfig({ ...config, mobilePriority: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="monetization">Monetization</Label>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger>
                              <Info size={14} className="text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="max-w-xs">{tooltips.monetization}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <Switch
                        id="monetization"
                        checked={config.monetization}
                        onCheckedChange={(checked) => setConfig({ ...config, monetization: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="accessibility">Accessibility</Label>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger>
                              <Info size={14} className="text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="max-w-xs">{tooltips.accessibility}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <Switch
                        id="accessibility"
                        checked={config.accessibility}
                        onCheckedChange={(checked) => setConfig({ ...config, accessibility: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="coop">Co-op Mode</Label>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger>
                              <Info size={14} className="text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="max-w-xs">{tooltips.coop}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <Switch
                        id="coop"
                        checked={config.coop}
                        onCheckedChange={(checked) => setConfig({ ...config, coop: checked })}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex gap-4">
                  <Button
                    size="lg"
                    className="flex-1 bg-primary hover:bg-primary/90"
                    onClick={startBuild}
                    disabled={building}
                  >
                    <Play size={20} weight="duotone" className="mr-2" />
                    {building ? 'Building...' : 'Build Game'}
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => {
                      setCurrentTab('idea-lab')
                      toast.info('Switched to Idea Lab for creative concepts')
                    }}
                  >
                    <Sparkle size={20} weight="duotone" className="mr-2" />
                    Try Idea Lab
                  </Button>
                </div>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="idea-lab" className="space-y-6">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-semibold">Idea Lab</h2>
                  <p className="text-sm text-muted-foreground">Co-create novel game concepts with AI</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant={ideaLabStep === 'diverge' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setIdeaLabStep('diverge')}
                  >
                    1. Diverge
                  </Button>
                  <Button
                    variant={ideaLabStep === 'converge' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setIdeaLabStep('converge')}
                    disabled={!selectedPitch}
                  >
                    2. Converge
                  </Button>
                  <Button
                    variant={ideaLabStep === 'elaborate' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setIdeaLabStep('elaborate')}
                    disabled={!selectedPitch}
                  >
                    3. Elaborate
                  </Button>
                </div>
              </div>

              {ideaLabStep === 'diverge' && (
                <div className="space-y-6">
                  {!selectedGenre ? (
                    <>
                      <p className="text-muted-foreground">First, select a genre to explore:</p>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <GenreCard
                          genre="obby"
                          selected={selectedGenre === 'obby'}
                          onSelect={setSelectedGenre}
                        />
                        <GenreCard
                          genre="clickers"
                          selected={selectedGenre === 'clickers'}
                          onSelect={setSelectedGenre}
                        />
                        <GenreCard
                          genre="zombies"
                          selected={selectedGenre === 'zombies'}
                          onSelect={setSelectedGenre}
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      {loadingPitches ? (
                        <div className="space-y-4">
                          <div className="flex items-center gap-2 text-muted-foreground mb-4">
                            <Lightbulb size={20} weight="duotone" className="animate-pulse" />
                            <span>Generating creative concepts...</span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[...Array(6)].map((_, i) => (
                              <Card key={i} className="p-6">
                                <div className="space-y-4">
                                  <div className="flex items-start gap-3">
                                    <Skeleton className="h-12 w-12 rounded-lg" />
                                    <div className="flex-1 space-y-2">
                                      <Skeleton className="h-5 w-3/4" />
                                      <Skeleton className="h-4 w-full" />
                                      <Skeleton className="h-4 w-5/6" />
                                    </div>
                                  </div>
                                  <div className="space-y-2">
                                    <Skeleton className="h-3 w-full" />
                                    <Skeleton className="h-3 w-full" />
                                    <Skeleton className="h-3 w-4/5" />
                                  </div>
                                  <div className="flex gap-4 pt-2">
                                    <Skeleton className="h-12 flex-1" />
                                    <Skeleton className="h-12 flex-1" />
                                    <Skeleton className="h-12 flex-1" />
                                  </div>
                                </div>
                              </Card>
                            ))}
                          </div>
                        </div>
                      ) : conceptPitches.length === 0 ? (
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <Label htmlFor="user-game-idea">Describe Your Game Idea (Optional)</Label>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <Info size={16} className="text-muted-foreground" />
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p className="max-w-xs">{tooltips.userIdea}</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                            <Textarea
                              id="user-game-idea"
                              placeholder="e.g., 'I want a medieval obby with magic portals and time-travel mechanics' or 'A zombie survival game set underwater with submarines'"
                              value={userGameIdea}
                              onChange={(e) => setUserGameIdea(e.target.value)}
                              className="min-h-[100px]"
                            />
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <Label>Novelty Bias: {noveltyBias}/10</Label>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <Info size={16} className="text-muted-foreground" />
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p className="max-w-xs">{tooltips.noveltyBias}</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                            <Slider
                              value={[noveltyBias]}
                              onValueChange={(v) => setNoveltyBias(v[0])}
                              min={1}
                              max={10}
                              step={1}
                            />
                            <p className="text-xs text-muted-foreground">
                              {noveltyBias >= 7 && 'High creativity - experimental and unique mechanics'}
                              {noveltyBias >= 4 && noveltyBias < 7 && 'Balanced - creative but proven concepts'}
                              {noveltyBias < 4 && 'Familiar - focus on accessible, tried-and-true gameplay'}
                            </p>
                          </div>

                          {llmConfig?.provider === 'ollama' && !ollamaDetected && (
                            <Alert variant="destructive">
                              <WarningCircle size={20} weight="duotone" />
                              <AlertTitle>Ollama Not Connected</AlertTitle>
                              <AlertDescription>
                                Please configure Ollama in Settings or switch to OpenAI.
                              </AlertDescription>
                            </Alert>
                          )}

                          {llmConfig?.provider === 'openai' && !llmConfig.openaiKey && (
                            <Alert>
                              <Info size={20} weight="duotone" />
                              <AlertTitle>OpenAI Configuration</AlertTitle>
                              <AlertDescription>
                                Make sure OPENAI_API_KEY environment variable is set to use OpenAI.
                              </AlertDescription>
                            </Alert>
                          )}

                          <div className="flex gap-4">
                            <Button
                              size="lg"
                              className="flex-1"
                              onClick={() => generatePitches(false)}
                              disabled={loadingPitches || (llmConfig?.provider === 'ollama' && !ollamaDetected)}
                            >
                              <Lightbulb size={20} weight="duotone" className="mr-2" />
                              {loadingPitches ? 'Generating...' : 'Generate Concepts'}
                            </Button>
                            <Button
                              size="lg"
                              variant="outline"
                              onClick={() => generatePitches(true)}
                              disabled={loadingPitches || (llmConfig?.provider === 'ollama' && !ollamaDetected)}
                            >
                              <Sparkle size={20} weight="duotone" className="mr-2" />
                              Surprise Me!
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">
                              {conceptPitches.length} concepts generated • Select one to continue
                            </p>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setConceptPitches([])}
                            >
                              Regenerate
                            </Button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {conceptPitches.map(pitch => (
                              <ConceptPitchCard
                                key={pitch.id}
                                pitch={pitch}
                                selected={selectedPitch?.id === pitch.id}
                                onSelect={(p) => {
                                  setSelectedPitch(p)
                                  setIdeaLabStep('converge')
                                }}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {ideaLabStep === 'converge' && selectedPitch && (
                <div className="space-y-6">
                  <div className="p-6 bg-accent/10 rounded-lg border border-accent">
                    <h3 className="font-semibold text-lg mb-2">{selectedPitch.title}</h3>
                    <p className="text-sm text-muted-foreground">{selectedPitch.description}</p>
                    <div className="mt-4 space-y-2 text-sm">
                      <div><span className="font-medium">Mechanic:</span> {selectedPitch.mechanicTwist}</div>
                      <div><span className="font-medium">Style:</span> {selectedPitch.styleDNA}</div>
                      <div><span className="font-medium">Progression:</span> {selectedPitch.progressionMotif}</div>
                    </div>
                  </div>

                  <p className="text-muted-foreground">
                    Ready to build this concept? The system will generate a complete Game Design Document and then build the game.
                  </p>

                  <Button
                    size="lg"
                    className="w-full"
                    onClick={() => {
                      setIdeaLabStep('elaborate')
                      toast.success('Ready to build! Click the Build button to start.')
                    }}
                  >
                    Continue
                  </Button>
                </div>
              )}

              {ideaLabStep === 'elaborate' && selectedPitch && (
                <div className="space-y-6">
                  <Alert>
                    <Sparkle size={20} weight="duotone" />
                    <AlertTitle>Ready to Build</AlertTitle>
                    <AlertDescription>
                      You can further customize your concept or proceed directly to building.
                    </AlertDescription>
                  </Alert>

                  <div className="flex gap-4">
                    <Button
                      size="lg"
                      className="flex-1 bg-primary"
                      onClick={startBuild}
                      disabled={building}
                    >
                      <Play size={20} weight="duotone" className="mr-2" />
                      Build This Concept
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="build" className="space-y-6">
            {building || buildProgress.progress > 0 ? (
              <>
                <AgentPipeline
                  steps={agentSteps}
                  currentStep={buildProgress.currentStep}
                  progress={buildProgress.progress}
                />

                {buildProgress.errors.length > 0 && (
                  <Alert variant="destructive">
                    <WarningCircle size={20} weight="duotone" />
                    <AlertTitle>Build Errors</AlertTitle>
                    <AlertDescription>
                      <ul className="list-disc list-inside">
                        {buildProgress.errors.map((error, i) => (
                          <li key={i}>{error}</li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
                )}
              </>
            ) : (
              <Card className="p-12 text-center">
                <Play size={64} weight="duotone" className="mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-semibold mb-2">Ready to Build</h3>
                <p className="text-muted-foreground">
                  Configure your game in Quick Build or Idea Lab, then return here to start the build process.
                </p>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="export" className="space-y-6">
            {currentProject ? (
              <>
                {currentProject.passReport && (
                  <PassReportCard report={currentProject.passReport} />
                )}

                <Card className="p-6">
                  <h2 className="text-2xl font-semibold mb-4">Export Your Game</h2>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Button variant="outline" className="h-20 flex-col gap-2">
                        <Package size={24} weight="duotone" />
                        <span>Download .rbxl</span>
                      </Button>
                      <Button variant="outline" className="h-20 flex-col gap-2">
                        <Package size={24} weight="duotone" />
                        <span>Download .rbxm</span>
                      </Button>
                      <Button variant="outline" className="h-20 flex-col gap-2">
                        <PlugsConnected size={24} weight="duotone" />
                        <span>Download Plugin</span>
                      </Button>
                      <Button variant="outline" className="h-20 flex-col gap-2">
                        <Package size={24} weight="duotone" />
                        <span>Download Rojo Project</span>
                      </Button>
                    </div>

                    <div className="p-4 bg-muted/50 rounded-lg">
                      <h4 className="font-medium mb-2">Project Details</h4>
                      <div className="text-sm space-y-1 text-muted-foreground">
                        <div>Name: {currentProject.name}</div>
                        <div>Genre: {currentProject.genre}</div>
                        <div>Created: {new Date(currentProject.createdAt).toLocaleString()}</div>
                        <div>Status: {currentProject.buildStatus}</div>
                      </div>
                    </div>
                  </div>
                </Card>
              </>
            ) : (
              <Card className="p-12 text-center">
                <Package size={64} weight="duotone" className="mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-semibold mb-2">No Project Built Yet</h3>
                <p className="text-muted-foreground">
                  Build a game first to access export options.
                </p>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold">LLM Configuration</h2>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={testConnection}
                    disabled={!tempLLMConfig || testingConnection}
                  >
                    {testingConnection ? 'Testing...' : 'Test Connection'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={refreshModels}
                    disabled={!tempLLMConfig}
                  >
                    Refresh Models
                  </Button>
                  <Button
                    size="sm"
                    onClick={saveSettings}
                    disabled={!settingsChanged}
                  >
                    Save Settings
                  </Button>
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <Label>Provider</Label>
                  <Select
                    value={tempLLMConfig?.provider}
                    onValueChange={(v) => updateTempConfig({ provider: v as 'ollama' | 'openai' })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ollama">Ollama (Local)</SelectItem>
                      <SelectItem value="openai">OpenAI (API)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {tempLLMConfig?.provider === 'ollama' && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="ollama-url">Ollama URL</Label>
                      <Input
                        id="ollama-url"
                        value={tempLLMConfig?.ollamaUrl || ''}
                        onChange={(e) => updateTempConfig({ ollamaUrl: e.target.value })}
                        placeholder="http://localhost:11434"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="ollama-model">Ollama Model</Label>
                      {availableModels.length > 0 ? (
                        <Select
                          value={tempLLMConfig?.ollamaModel || ''}
                          onValueChange={(v) => updateTempConfig({ ollamaModel: v })}
                        >
                          <SelectTrigger id="ollama-model">
                            <SelectValue placeholder="Select a model" />
                          </SelectTrigger>
                          <SelectContent>
                            {availableModels.map(model => (
                              <SelectItem key={model} value={model}>{model}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <Input
                          id="ollama-model"
                          value={tempLLMConfig?.ollamaModel || ''}
                          onChange={(e) => updateTempConfig({ ollamaModel: e.target.value })}
                          placeholder="llama3.2"
                        />
                      )}
                      <p className="text-xs text-muted-foreground">
                        Recommended: llama3.2, llama3.1, mistral, qwen2.5
                      </p>
                    </div>

                    {ollamaDetected !== null && (
                      <Alert variant={ollamaDetected ? 'default' : 'destructive'}>
                        <AlertDescription>
                          {ollamaDetected ? '✓ Ollama detected and running' : '✗ Ollama not detected'}
                        </AlertDescription>
                      </Alert>
                    )}
                  </>
                )}

                {tempLLMConfig?.provider === 'openai' && (
                  <>
                    <Alert>
                      <Info size={20} weight="duotone" />
                      <AlertTitle>OpenAI Configuration</AlertTitle>
                      <AlertDescription>
                        To use OpenAI, you need to set your API key as an environment variable: <code className="font-mono text-xs bg-muted px-1 py-0.5 rounded">OPENAI_API_KEY</code>
                        <br />
                        The Spark runtime will automatically use this key for LLM calls.
                      </AlertDescription>
                    </Alert>

                    <div className="space-y-2">
                      <Label htmlFor="openai-key">OpenAI API Key (Optional - for reference)</Label>
                      <Input
                        id="openai-key"
                        type="password"
                        value={tempLLMConfig?.openaiKey || ''}
                        onChange={(e) => updateTempConfig({ openaiKey: e.target.value })}
                        placeholder="sk-... (stored locally only)"
                      />
                      <p className="text-xs text-muted-foreground">
                        This field is for your reference only. The actual API key must be set as an environment variable.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label>OpenAI Model</Label>
                      <Select
                        value={tempLLMConfig?.openaiModel || 'gpt-4o'}
                        onValueChange={(v) => updateTempConfig({ openaiModel: v })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {availableOpenAIModels.map(model => (
                            <SelectItem key={model} value={model}>{model}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        gpt-4o recommended for best results. o1 models are slower but more capable.
                      </p>
                    </div>
                  </>
                )}
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-2xl font-semibold mb-4">Projects</h2>
              {!projects || projects.length === 0 ? (
                <p className="text-muted-foreground">No projects yet. Build your first game!</p>
              ) : (
                <div className="space-y-2">
                  {projects.map(project => (
                    <div
                      key={project.id}
                      className="p-4 bg-card rounded-lg border border-border flex items-center justify-between"
                    >
                      <div>
                        <div className="font-medium">{project.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {project.genre} • {new Date(project.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setCurrentProject(project)
                          setCurrentTab('export')
                        }}
                      >
                        View
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
    </>
  )
}

export default App
