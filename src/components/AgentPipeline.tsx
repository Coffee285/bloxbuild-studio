import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { CheckCircle, WarningCircle, Circle, Robot } from '@phosphor-icons/react'
import type { AgentStatus } from '@/types'
import { motion } from 'framer-motion'

interface AgentStep {
  name: string
  status: AgentStatus
  label: string
}

interface AgentPipelineProps {
  steps: AgentStep[]
  currentStep: string
  progress: number
}

const statusIcons: Record<AgentStatus, React.ComponentType<any>> = {
  idle: Circle,
  active: Robot,
  success: CheckCircle,
  error: WarningCircle
}

const statusColors: Record<AgentStatus, string> = {
  idle: 'text-muted-foreground',
  active: 'text-primary',
  success: 'text-accent',
  error: 'text-destructive'
}

export function AgentPipeline({ steps, currentStep, progress }: AgentPipelineProps) {
  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-lg">Build Pipeline</h3>
          <Badge variant={progress === 100 ? 'default' : 'secondary'} className="bg-primary">
            {progress}%
          </Badge>
        </div>

        <Progress value={progress} className="h-2" />

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {steps.map((step, index) => {
            const Icon = statusIcons[step.status]
            const isActive = step.name === currentStep
            
            return (
              <motion.div
                key={step.name}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative"
              >
                <div
                  className={`flex flex-col items-center gap-2 p-4 rounded-lg border ${
                    isActive ? 'border-primary bg-primary/5' : 'border-border'
                  }`}
                >
                  <motion.div
                    animate={step.status === 'active' ? { scale: [1, 1.1, 1] } : {}}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                  >
                    <Icon
                      size={32}
                      weight={step.status === 'active' ? 'duotone' : 'regular'}
                      className={statusColors[step.status]}
                    />
                  </motion.div>
                  <span className="text-sm font-medium text-center">{step.label}</span>
                  {step.status === 'active' && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{ repeat: Infinity, duration: 1 }}
                      className="text-xs text-muted-foreground"
                    >
                      Processing...
                    </motion.div>
                  )}
                </div>
                
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -right-2 transform translate-x-1/2 -translate-y-1/2">
                    <div className="w-4 h-0.5 bg-border"></div>
                  </div>
                )}
              </motion.div>
            )
          })}
        </div>

        {currentStep && (
          <div className="text-sm text-muted-foreground text-center">
            Current: {steps.find(s => s.name === currentStep)?.label}
          </div>
        )}
      </div>
    </Card>
  )
}
