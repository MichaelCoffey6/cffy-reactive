# cffy-reactive
A small UI library based on VanJS
<br />

## JS/TS use
```typescript
import { tags, frg, FC } from "cffy-reactive"
import Button from "./Button.js"

const Span = ({ id }: { id: string }, ...children: CffyR.ChildTypes[]) => (
  tags.span({ id, children })
)

// FC for use children prop
const Button = FC<{ id: string }>(({ id, children }) => {
  return tags.button({ id }, children)
})

const App = () => {
  const title = "Title"

  return frg( // <-- same usage as jsxFragment
    tags.h1(title),
    Button({ id: 'btn' }, 'Click'),
    Span({ id: 'spn' }, 'Span')
  )
}

document.body.append(App())
```

## JSX/TSX use
```json
// tsconfig.json
{
  "compilerOptions": {
    "jsx": "react",
    "jsxFactory": "jsxFactory",
    "jsxFragmentFactory": "jsxFragment"
  }
}
```

```tsx
import { jsxFactory, jsxFragment } from "cffy-reactive"

const Button: CffyR.FC<{ id: string }> = ({ id, children }) => {
  return (
    <button id={id}>{children}</button>
  )
}

const App: CffyR.FC<{}> = () => {
  const title = "Title"
  
  return (
    <>
      <h1>{title}</h1>
      <Button id="btn">Click</Button>
    </>
  )
}

document.body.append(<App />)
```
