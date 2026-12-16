# cffy-reactive
A small UI library based on VanJS
<br />

## JS/TS use
```javascript
import { tags, FC } from "cffy-reactive"
import Button from "./Button.js"

const App = FC(({ children }) => {
  const title = "Title"

  return tags.jsxFragment(
    tags.h1(title),
    Button({ id: 'btn' })
  )
})

document.body.append(
  App()
)
```

## JSX/TSX use
```json
// tsconfig.json
{
  "compilerOptions": {
    "jsx": "react",
    "jsxFactory": "jsxFactory",
    "jsxFragmentFactory": "jsxFragmentFactory"
  }
}
```

```jsx
import Button from "./Button.jsx"

const App = ({ children }) => {
  const title = "Title"

  return <>
    <h1>{title}</h1>
    <Button />
  </>
}

document.body.append(
  <App />
)
```
