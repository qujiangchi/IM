import { RouterProvider } from 'react-router-dom'
import { router } from './router'
import './styles/design-tokens.css'

function App() {
  return <RouterProvider router={router} />
}

export default App
