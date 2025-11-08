import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Lightbulb, Sparkle } from '@phosphor-icons/react'
import type { ConceptPitch } from '@/types'
import { motion } from 'framer-motion'

interface ConceptPitchCardProps {
  pitch: ConceptPitch
  selected: boolean
  onSelect: (pitch: ConceptPitch) => void
}

export function ConceptPitchCard({ pitch, selected, onSelect }: ConceptPitchCardProps) {
  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-accent'
    if (score >= 6) return 'text-primary'
    return 'text-muted-foreground'
  }

  const getScoreLabel = (score: number) => {
    if (score >= 8) return 'High'
    if (score >= 6) return 'Medium'
    return 'Low'
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        className={`p-6 cursor-pointer transition-all ${
          selected ? 'border-primary border-2 shadow-xl bg-primary/5' : 'border-border hover:border-accent'
        }`}
        onClick={() => onSelect(pitch)}
      >
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 flex-1">
              <div className={`p-2 rounded-lg ${selected ? 'bg-primary text-primary-foreground' : 'bg-accent/20'}`}>
                {pitch.noveltyScore >= 7 ? (
                  <Sparkle size={24} weight="duotone" />
                ) : (
                  <Lightbulb size={24} weight="duotone" />
                )}
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-lg">{pitch.title}</h4>
                <p className="text-sm text-muted-foreground mt-1">{pitch.description}</p>
              </div>
            </div>
            {selected && (
              <Badge variant="default" className="bg-primary">
                Selected
              </Badge>
            )}
          </div>

          <div className="space-y-2 text-sm">
            <div>
              <span className="font-medium">Mechanic:</span>{' '}
              <span className="text-muted-foreground">{pitch.mechanicTwist}</span>
            </div>
            <div>
              <span className="font-medium">Style:</span>{' '}
              <span className="text-muted-foreground">{pitch.styleDNA}</span>
            </div>
            <div>
              <span className="font-medium">Progression:</span>{' '}
              <span className="text-muted-foreground">{pitch.progressionMotif}</span>
            </div>
          </div>

          <div className="flex gap-4 pt-2 border-t border-border">
            <div className="flex-1 text-center">
              <div className={`text-2xl font-bold ${getScoreColor(pitch.noveltyScore)}`}>
                {pitch.noveltyScore}
              </div>
              <div className="text-xs text-muted-foreground">Novelty</div>
            </div>
            <div className="flex-1 text-center">
              <div className={`text-2xl font-bold ${getScoreColor(pitch.feasibilityScore)}`}>
                {pitch.feasibilityScore}
              </div>
              <div className="text-xs text-muted-foreground">Feasible</div>
            </div>
            <div className="flex-1 text-center">
              <div className={`text-2xl font-bold ${getScoreColor(pitch.approachabilityScore)}`}>
                {pitch.approachabilityScore}
              </div>
              <div className="text-xs text-muted-foreground">Approachable</div>
            </div>
          </div>

          <div className="text-xs text-muted-foreground italic pt-2 border-t border-border">
            {pitch.rationale}
          </div>
        </div>
      </Card>
    </motion.div>
  )
}
