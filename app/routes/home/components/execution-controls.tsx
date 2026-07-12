import { Button } from "~/components/ui/button";

interface ExecutionControlsProps {
  canCompile: boolean;
  canStep: boolean;
  canRestart: boolean;
  onCompile: () => void;
  onNext: () => void;
  onStepInto: () => void;
  onRestart: () => void;
}

export function ExecutionControls({
  canCompile,
  canStep,
  canRestart,
  onCompile,
  onNext,
  onStepInto,
  onRestart,
}: ExecutionControlsProps) {
  return (
    <div className="flex flex-row gap-2 p-2">
      <Button size="sm" disabled={!canCompile} onClick={onCompile}>
        exec
      </Button>
      <Button
        size="sm"
        variant="secondary"
        disabled={!canStep}
        onClick={onNext}
      >
        Próximo
      </Button>
      <Button
        size="sm"
        variant="secondary"
        disabled={!canStep}
        onClick={onStepInto}
      >
        Step in
      </Button>
      <Button
        size="sm"
        variant="outline"
        disabled={!canRestart}
        onClick={onRestart}
      >
        Restart
      </Button>
    </div>
  );
}
