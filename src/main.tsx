import '@aws-amplify/ui-react/styles.layer.css'
import { Amplify } from 'aws-amplify'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { setAmplifyConfigured } from './lib/amplifyState.ts'

type AmplifyOutputs = Parameters<typeof Amplify.configure>[0]

const outputsModules = import.meta.glob<{ default?: AmplifyOutputs } & AmplifyOutputs>(
  '../amplify_outputs.json',
  { eager: true },
)

const matchedModule = outputsModules['../amplify_outputs.json']
const amplifyOutputs = matchedModule
  ? ('default' in matchedModule && matchedModule.default
      ? matchedModule.default
      : matchedModule)
  : undefined

if (amplifyOutputs && Object.keys(amplifyOutputs).length > 0) {
  Amplify.configure(amplifyOutputs)
  setAmplifyConfigured(true)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
