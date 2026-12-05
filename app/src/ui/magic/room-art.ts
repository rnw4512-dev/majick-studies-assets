import type {SceneId} from './scene-config'
export const roomSprites:Partial<Record<SceneId,readonly string[]>>={
 home:['feather-lilac-plume','feather-amber-plume','candle-orbit-candle','puzzle-crystal-pieces'],
 learn:['feather-ivory-quill','feather-moon-quill','candle-pendant-candle','candle-sconce'],
 study:['feather-violet-feather','feather-starplum-quill','candle-star-candle','candle-ring-candle'],
 observatory:['puzzle-star-tokens','puzzle-crystal-pieces','candle-orbit-candle','feather-moon-quill'],
 sanctuary:['feather-lilac-plume','puzzle-crystal-pieces','candle-chamberstick'],
 games:['chess-knight','chess-queen','chess-rook','puzzle-rune-tiles','puzzle-star-tokens'],
 atelier:['feather-amber-plume','puzzle-gear-box','puzzle-ring-lock','candle-ring-candle'],
 journal:['feather-moon-quill','feather-ivory-quill','candle-chamberstick','candle-star-candle'],
 council:['puzzle-star-tokens','feather-starplum-quill','candle-pendant-candle','candle-sconce'],
 trials:['chess-king','chess-bishop','puzzle-ring-lock','puzzle-crystal-pieces']
}
