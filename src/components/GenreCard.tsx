import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Cube, ArrowsClockwise, Skull } from '@phosphor-icons/react'
import type { Genre, Preset } from '@/types'

interface GenreCardProps {
  genre: Genre
  selected: boolean
  onSelect: (genre: Genre) => void
}

const genreInfo: Record<Genre, { icon: React.ComponentType<any>; title: string; description: string; presets: string[] }> = {
  obby: {
    icon: Cube,
    title: 'Obby',
    description: 'Obstacle courses with platforms, checkpoints, and hazards',
    presets: ['Casual', 'Skill', 'Speedrun']
  },
  clickers: {
    icon: ArrowsClockwise,
    title: 'Clickers',
    description: 'Idle/incremental games with generators and prestige systems',
    presets: ['Chill Idle', 'Mid-Core', 'Prestige Rush']
  },
  zombies: {
    icon: Skull,
    title: 'Survival: Zombies',
    description: 'Wave-based co-op with weapons, perks, and progression',
    presets: ['Arcade', 'Tactical', 'Horde']
  }
}

export function GenreCard({ genre, selected, onSelect }: GenreCardProps) {
  const info = genreInfo[genre]
  const Icon = info.icon

  return (
    <Card
      className={`p-6 cursor-pointer transition-all hover:scale-105 hover:shadow-lg ${
        selected ? 'border-primary border-2 shadow-xl' : 'border-border'
      }`}
      onClick={() => onSelect(genre)}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-lg ${selected ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
            <Icon size={28} weight="duotone" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-lg">{info.title}</h3>
          </div>
          {selected && (
            <Badge variant="default" className="bg-primary">
              Selected
            </Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground">{info.description}</p>
        <div className="flex flex-wrap gap-2">
          {info.presets.map((preset) => (
            <Badge key={preset} variant="secondary" className="text-xs">
              {preset}
            </Badge>
          ))}
        </div>
      </div>
    </Card>
  )
}
