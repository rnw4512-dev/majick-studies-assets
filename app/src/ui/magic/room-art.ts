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
export const roomEffects:Partial<Record<SceneId,readonly string[]>>={
 home:['fairy','fairy','wisp','fairy'],
 learn:['mote','thread','mote','wisp'],
 study:['mote','thread','mote','fairy'],
 observatory:['star','ring','star','star'],
 sanctuary:['fairy','ripple','flower','fairy','flower'],
 games:['dice','rune','ring','rune','dice'],
 atelier:['bubble','thread','bubble','thread','bubble'],
 journal:['page','thread','page','mote'],
 council:['page','ring','page','star'],
 trials:['ring','energy','target','energy','target']
}
