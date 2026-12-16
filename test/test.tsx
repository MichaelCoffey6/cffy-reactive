import { FC, frg, tags, jsxFactory, jsxFragment } from "../index.mjs"
export * from "../index.mjs"

const Span = ({ id }: { id: string }, ...children: CffyR.ChildTypes[]) => {
  return frg(
    tags.span({ id }, children)
  )
}

const Input = FC<{ id: string }>(({ id, children }) => {
  return jsxFragment(
    tags.label({ htmlFor: id }, 'Input'),
    tags.input({ id, type: 'checkbox' }, children)
  )
})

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
      <Button id="btn">
        Click
        <Span id="spn">Text</Span>
      </Button>
      <Input id="inp" />
    </>
  )
}

document.body.append(<App />)