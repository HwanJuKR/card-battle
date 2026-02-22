import BattleArrow from "@/components/battle/BattleArrow";
import { Arrow } from "@/types";

interface BattleArrowLayerProps {
  arrowList: Arrow[];
  onArrowComplete: (id: string) => void;
}

export default function BattleArrowLayer({
  arrowList,
  onArrowComplete,
}: BattleArrowLayerProps) {
  return (
    <div className="flex-1 relative w-full">
      {arrowList.map((arrow) => (
        <BattleArrow
          key={arrow.id}
          fromX={arrow.fromX}
          fromY={arrow.fromY}
          toX={arrow.toX}
          toY={arrow.toY}
          isAOE={arrow.isAOE}
          onComplete={() => onArrowComplete(arrow.id)}
        />
      ))}
    </div>
  );
}
