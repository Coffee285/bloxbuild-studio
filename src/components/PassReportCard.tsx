import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, XCircle, WarningCircle } from '@phosphor-icons/react'
import type { PassReport } from '@/types'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Button } from '@/components/ui/button'
import { useState } from 'react'

interface PassReportCardProps {
  report: PassReport
}

export function PassReportCard({ report }: PassReportCardProps) {
  const [isOpen, setIsOpen] = useState(true)
  
  const passedCount = report.checks.filter(c => c.passed).length
  const totalCount = report.checks.length
  const passRate = (passedCount / totalCount) * 100

  return (
    <Card className={`p-6 ${report.passed ? 'border-accent' : 'border-destructive'}`}>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {report.passed ? (
              <CheckCircle size={32} weight="duotone" className="text-accent" />
            ) : (
              <XCircle size={32} weight="duotone" className="text-destructive" />
            )}
            <div>
              <h3 className="font-semibold text-lg">
                {report.passed ? 'Verification Passed' : 'Verification Failed'}
              </h3>
              <p className="text-sm text-muted-foreground">
                {passedCount} of {totalCount} checks passed ({passRate.toFixed(0)}%)
              </p>
            </div>
          </div>
          <Badge variant={report.passed ? 'default' : 'destructive'} className={report.passed ? 'bg-accent text-accent-foreground' : ''}>
            {report.genre.toUpperCase()}
          </Badge>
        </div>

        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-between">
              <span>Check Details</span>
              <span className="text-xs">{isOpen ? '▼' : '▶'}</span>
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="space-y-2 mt-4">
              {report.checks.map((check, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3 rounded-lg bg-card border border-border"
                >
                  {check.passed ? (
                    <CheckCircle size={20} weight="duotone" className="text-accent flex-shrink-0 mt-0.5" />
                  ) : (
                    <WarningCircle size={20} weight="duotone" className="text-destructive flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm">{check.name}</div>
                    <div className="text-xs text-muted-foreground mt-1">{check.details}</div>
                  </div>
                </div>
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>

        <div className="text-xs text-muted-foreground text-right">
          Generated {new Date(report.timestamp).toLocaleString()}
        </div>
      </div>
    </Card>
  )
}
