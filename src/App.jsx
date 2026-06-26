import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import SpritesheetTool from './pages/SpritesheetTool'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/spritesheet-tool" element={<SpritesheetTool />} />
    </Routes>
  )
}
