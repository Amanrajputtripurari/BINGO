import { BOARD_CELL_COLORS } from '@/utils/colors';
import { cn } from '@/utils/cn';
import { getCompletedBoardLines, LINE_STROKE_COLORS, type BoardLine } from '@/utils/lineDetector';
import { useMemo } from 'react';

interface BingoBoardProps {
  board: number[][];
  selectedNumbers: number[];
  isMyTurn: boolean;
  onSelect: (number: number) => void;
  disabled?: boolean;
}

const STROKE_WIDTH = 10;
const DIAGONAL_COLOR = '#8b5cf6';
const VIEW_SIZE = 100;
const GRID_MARGIN = 10;
const CELL_SPAN = (VIEW_SIZE - GRID_MARGIN * 2) / 4;

function cellCenter(index: number): number {
  return GRID_MARGIN + index * CELL_SPAN;
}

function lineColor(line: BoardLine): string {
  if (line.kind === 'row') return LINE_STROKE_COLORS[line.index % LINE_STROKE_COLORS.length];
  if (line.kind === 'col') return LINE_STROKE_COLORS[(line.index + 5) % LINE_STROKE_COLORS.length];
  return DIAGONAL_COLOR;
}

function lineLength(line: BoardLine): number {
  const span = VIEW_SIZE - GRID_MARGIN * 2;
  if (line.kind === 'row' || line.kind === 'col') return span;
  return span * Math.SQRT2;
}

function lineEndpoints(line: BoardLine): { x1: number; y1: number; x2: number; y2: number } {
  const edge = VIEW_SIZE - GRID_MARGIN;

  switch (line.kind) {
    case 'row': {
      const y = cellCenter(line.index);
      return { x1: GRID_MARGIN, y1: y, x2: edge, y2: y };
    }
    case 'col': {
      const x = cellCenter(line.index);
      return { x1: x, y1: GRID_MARGIN, x2: x, y2: edge };
    }
    case 'diag-main':
      return { x1: GRID_MARGIN, y1: GRID_MARGIN, x2: edge, y2: edge };
    case 'diag-anti':
      return { x1: edge, y1: GRID_MARGIN, x2: GRID_MARGIN, y2: edge };
  }
}

function LineOverlay({ lines }: { lines: BoardLine[] }) {
  return (
    <svg
      className="pointer-events-none absolute inset-0 z-20"
      viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
      preserveAspectRatio="none"
      aria-hidden
      shapeRendering="geometricPrecision"
    >
      {lines.map((line, index) => {
        const { x1, y1, x2, y2 } = lineEndpoints(line);
        const length = lineLength(line);

        return (
          <line
            key={`${line.kind}-${line.index}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={lineColor(line)}
            strokeWidth={STROKE_WIDTH}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className="bingo-board-line-svg"
            style={{
              strokeDasharray: length,
              strokeDashoffset: length,
              animationDelay: `${index * 80}ms`,
            }}
          />
        );
      })}
    </svg>
  );
}

export function BingoBoard({ board, selectedNumbers, isMyTurn, onSelect, disabled }: BingoBoardProps) {
  const selectedSet = new Set(selectedNumbers);
  const completedLines = useMemo(
    () => getCompletedBoardLines(board, selectedNumbers),
    [board, selectedNumbers],
  );

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="relative overflow-hidden rounded-2xl">
        <div className="relative z-0 grid grid-cols-5 gap-2 sm:gap-3">
          {board.flatMap((row, rowIndex) =>
            row.map((number, colIndex) => {
              const isSelected = selectedSet.has(number);
              const canSelect = isMyTurn && !isSelected && !disabled;
              const colorClass = BOARD_CELL_COLORS[(rowIndex + colIndex) % BOARD_CELL_COLORS.length];

              return (
                <button
                  key={`${rowIndex}-${colIndex}`}
                  type="button"
                  aria-label={`Number ${number}${isSelected ? ', selected' : ''}`}
                  disabled={!canSelect}
                  onClick={() => canSelect && onSelect(number)}
                  className={cn(
                    'relative flex aspect-square min-h-11 items-center justify-center rounded-2xl border-2 text-base font-black transition-all sm:min-h-14 sm:text-lg',
                    isSelected
                      ? 'border-emerald-300 bg-emerald-50/95 text-emerald-700 dark:border-emerald-500/60 dark:bg-emerald-950/60 dark:text-emerald-200'
                      : canSelect
                        ? cn(
                            colorClass,
                            'cursor-pointer hover:scale-110 hover:shadow-lg hover:shadow-pink-200/60 ring-2 ring-pink-300/50',
                          )
                        : cn(colorClass, 'cursor-not-allowed opacity-80'),
                  )}
                >
                  <span className="relative z-0">{number}</span>
                  {isSelected && (
                    <span className="absolute bottom-1 right-1 z-0 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[10px] text-white sm:h-5 sm:w-5 sm:text-xs">
                      ✓
                    </span>
                  )}
                </button>
              );
            }),
          )}
        </div>

        {completedLines.length > 0 && <LineOverlay lines={completedLines} />}
      </div>
    </div>
  );
}
