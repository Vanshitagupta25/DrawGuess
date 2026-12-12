import { useState } from 'react'
import { useGame } from '../context/GameContext'
import CanvasOverlays from './CanvasOverlays'
import ChatBox from './ChatBox'
import DrawingCanvas from './DrawingCanvas'
import GameHeader from './GameHeader'
import PlayerList from './PlayerList'
import Toolbar, { type Tool } from './Toolbar'

export default function GameView() {
  const { room, isDrawer } = useGame()
  const [tool, setTool] = useState<Tool>('brush')
  const [color, setColor] = useState('#000000')
  const [size, setSize] = useState(8)
  const canDraw = isDrawer && room?.phase === 'drawing'

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 p-3">
      <GameHeader />
      <div className="grid gap-3 lg:grid-cols-[14rem_minmax(0,1fr)_18rem]">
        <div className="order-2 lg:order-1">
          <PlayerList />
        </div>
        <div className="order-1 flex flex-col gap-3 lg:order-2">
          <div className="card relative p-2">
            <DrawingCanvas canDraw={canDraw} tool={tool} color={color} size={size} />
            <CanvasOverlays />
          </div>
          {canDraw && <Toolbar tool={tool} color={color} size={size} onTool={setTool} onColor={setColor} onSize={setSize} />}
        </div>
        <div className="order-3 lg:h-[calc(100svh-6rem)] lg:max-h-[42rem]">
          <ChatBox />
        </div>
      </div>
    </div>
  )
}
