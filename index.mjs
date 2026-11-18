/** 
 * @typedef {Els.Conjunct} Conjunct 
 * @typedef {Els.StringMutable} StringMutable
 * @typedef {Els.StyleTypes} StyleTypes 
 * @typedef {Els.DirectChild} DirectChild
 * @typedef {Els.FnChild} FnChild 
 * @typedef {Els.ChildTypes} ChildTypes 
 * @typedef {Els.PrimPropsTypes} PrimPropsTypes
 * @typedef {Els.handleStateStyle} handleStateStyle
 * @typedef {Els.PropsTypes} PropsTypes
 */

 /** 
  * @template Tag 
  * @typedef {Els.TagMap<Tag>} TagMap
 */

 /** 
  * @template Tag 
  * @typedef {Els.AttrsTypes<Tag>} AttrsTypes
  */

/** 
 * @template Tag
 * @typedef {Els.Factory<Tag>} Factory
 */

/** @type {Els.TextId} */
const TextId = Symbol('Text')
/** @type {Els.ObjId} */
const ObjId = Symbol('Obj')
/** @type {Els.AttrId} */
const AttrId = Symbol('Attr')
/** @type {Els.StyleId} */
const StyleId = Symbol('Style')
/** @type {Els.FnId} */
const FnId = Symbol('Fn')

/** @type {Set<State>} */
let tmpStates 

/** 
 * @param {any} value
 * @returns value is Record<string, any>
 */
const isObj = value => value != null && Object.getPrototypeOf(value) === Object.prototype

/** @param {any} value */
const isPrimitive = value => typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'

const globalStyles = new CSSStyleSheet()
document.adoptedStyleSheets.push(globalStyles)

/** 
 * @template T
 * @type {Els.StateConstr<T>}
 */
class State extends Function {
  /** @type {Els.StateListener[]} */
  listeners = []
  /** @type {T} */
  _val = null

  /**
   * @param {this} fun
   * @param {string} key
   */
  get (fun, key) {
    console.log('get ', key);
    return fun[key]
  }

  /** @param {T} val */
  constructor (val) {
    super('return this.val')
    this._val = val
  }

  get val () {
    console.log('get val');
    tmpStates?.add(this)
    return this._val
  }

  set val (newVal) {
    console.log('set val', newVal);
    tmpStates?.add(this)
    this._val = newVal

    this.listeners.forEach(({ ref, prop, key, type }) => {
      if (type === TextId && ref instanceof Text) ref.data = newVal
      else if (type === ObjId && ref instanceof HTMLElement) ref[prop][key] = newVal
      else if (type === AttrId && ref instanceof HTMLElement) ref.setAttribute(prop, newVal)
      else if (type === StyleId && ref instanceof CSSStyleDeclaration) ref.setProperty(prop, newVal)
      else if (type === FnId) prop()
      else console.log('type not found: ', type);
    })
  }
}

/** 
 * @template T
 * @typedef {(Els.SetState<T>} SetState
 */

/**
 * @template T
 * @typedef {Els.StateArr<T>} StateArr
 */

/** 
 * @exports StateArr
 * @exports Factory
 * @exports TagMap
 * @exports AttrsTypes
*/

/** 
 * @template T
 * @implements {StateArr<T>}
 * @extends {Array<State<T> | StateArr<T>}
*/
export class StateArray extends Array {
  /** @param {T} val */
  constructor (val) {
    /** @type {State<T>} */
    const state = new State(val)
    super()
    
    this.push(
      /** @type {State<T>} */
      new Proxy(state, state),
      /** @type {SetState<T>} */
      fn => state.val = fn(state._val)
    )
  }
}

/** 
 * @param {() => void} fn 
 * @param {State[]} states
 */
export const effect = (fn, states) => {
  states.forEach(state => state.listeners.push({ prop: fn, type: FnId }))
  
  try {
    fn()
    return 
  } catch (err) {
    console.error(err)
    return
  }
}

/** @extends Array<State | string> */
export class TextArr extends Array {
  /** @param {(State | string)[]} arr */
  constructor (arr) {
    super()
    this.push.apply(this, arr)
  }

  /** @type {Els.TextArrToStr} */
  static toStr (styles, handleState = (str) => str) {
    /** @type {string[]} */
    const cssVariables = []
    
    return Array.from(styles, str => {
      if (str instanceof State) return handleState(str, cssVariables)
      return String(str)
    }).join('').concat(cssVariables.join(''))
  }
}

/**
 * @param {string[]} strgs
 * @param {(State | PrimPropsTypes)[]} values
*/
export const Join = (strgs, ...values) => {
  const strArr = strgs.map((str, i) => {
    const value = values[i]
    
    if (value instanceof State) return [ str, value ]
    
    return i in values 
      ? [ str, String(value) ] 
      : (str !== '' ? str : [])
  })
  
  return new TextArr(strArr.flat())
}

/** @type {(value: Conjunct, handleStr: (valueStr: string, cssVariables: string[]) => void) => void} */
const handlePropArr = (value, handleStr = () => {}) => {
  const valueStr = TextArr.toStr(
    value,
    (state, cssVariables) => {
      state.listeners.push({ prop: () => {
        const valueStr = TextArr.toStr(value, state => String(state._val))
        handleStr(valueStr, cssVariables)
      }, type: FnId })
      
      return String(state._val)
    }
  )

  handleStr(valueStr)
}

/** @type {(elementStyles: CSSStyleDeclaration, cssProp: string, cssValue: string) => void} */
const setCssProperty = (elementStyles, cssProp, cssValue) => {
  if (cssProp.includes('-')) {
    elementStyles.setProperty(cssProp, cssValue)
    return
  }
  
  elementStyles[cssProp] = cssValue
}

/**
 * @param {CSSStyleDeclaration} elementStyles
 * @param {StyleTypes} styles
 */
const handleStyle = (elementStyles, styles) => {      
  if (!Array.isArray(styles)) {     
    if (styles instanceof State) {
      styles.listeners.push({ ref: elementStyles, prop: 'style', type: AttrId })
      elementStyles.cssText = styles._val
      return 
    }
    
    if (typeof styles === 'string') {
      elementStyles.cssText = styles
      return 
    }
    
    for (const cssProp in styles) {
      const cssValue = styles[cssProp]
      
      if (cssValue instanceof State) {
        cssValue.listeners.push({ ref: elementStyles, prop: cssProp, type: StyleId })
        setCssProperty(elementStyles, cssProp, cssValue._val)
        continue
      }

      if (Array.isArray(cssValue)) {
        handlePropArr(cssValue, cssValueStr => 
          setCssProperty(elementStyles, cssProp, cssValueStr)
        )
        
        continue
      }

      setCssProperty(elementStyles, cssProp, cssValue)
    }

    return 
  }

  handlePropArr(styles, valueStr => {
    elementStyles.cssText = valueStr
  })
  
  elementStyles.cssText = TextArr.toStr(styles, state => String(state._val))
  /*TextArr.toStr(
    styles,
    (state, cssVariables) => {
      const cssVar = `--${crypto.randomUUID()}`
      state.listeners.push({ ref: elementStyles, prop: cssVar, type: StyleId })
      cssVariables.push(`; ${cssVar}: ${state._val};`)
      return `var(${cssVar})`
    }
  )*/
}

/** @param {State<any> | PrimPropsTypes | DirectChild} value */
const primitiveToNode = value => {
  if (value instanceof State) return document.createTextNode(value._val)
  else if (value instanceof Node) return value
  else if (!isPrimitive(value)) throw new Error(`Returned child must be type 'string | number | boolean | Node'`)
  else return document.createTextNode(value)
}

/** @type {(element: HTMLElement | DocumentFragment, childCollection: ChildTypes | ChildTypes[]) => void} */
const append = (element, children) => {
  const childCollection = (Array.isArray(children) ? children : [children])?.flat()
      
  for (const child of childCollection) {
    if (child instanceof State) {
      const textNode = document.createTextNode(child._val)
      child.listeners.push({ ref: textNode, type: TextId })
      element.append(textNode)
      return 
    }
  
    if (child instanceof Function) {
      tmpStates = new Set()
  
      let childNode = primitiveToNode(child())
  
      tmpStates.forEach(state => {
        state.listeners.push({ ref: element, prop: () => {
          const oldChild = childNode
          
          element.replaceChild(
            childNode = primitiveToNode(child()),
            oldChild
          )
        }, type: FnId })
      })
  
      tmpStates = null
      element.append(childNode)
      return
    }
    
    element.append(child)
  }
}

/** 
 * @template {keyof HTMLElementTagNameMap} Tag
 * @type {{ get (obj: {}, tag: Tag): Factory<Tag>}} 
 */
const proxyHandler = {
  get (_, tag) {
    return (attrs, ...children) => {
      if (typeof tag !== 'string') throw new Error('Element tag must be a string')
      
      /** @type {[ AttrsTypes<Tag>, ChildTypes[] ]} */
      const [{ is, style, ref, children: childrenProp = [], ...attributes }, childNodes] = isObj(attrs ?? {})
        ? [attrs ?? {}, children]
        : [{}, [attrs].concat(children)]
      
      const element = document.createElement(tag, { is })
      const elementStyleId = `${tag}-${crypto.randomUUID()}`

      globalStyles.insertRule(`${tag}[cffy-style-id="${elementStyleId}"] {}`, globalStyles.cssRules.length)
      element.setAttribute('cffy-style-id', elementStyleId)                      

      /** @type {CSSStyleRule} */
      const styleRule = globalStyles.cssRules[globalStyles.cssRules.length - 1]

      style && handleStyle(styleRule.style, style)

      for (const attr in attributes) {
        /** @type {PropsTypes | Els.EventHandlers[Els.EventTypesAttrs]} */
        const value = attributes[attr]

        if (Array.isArray(value)) {
          handlePropArr(value, valueStr => 
            element.setAttribute(attr, valueStr)
          )
          
          continue
        }

        if (isObj(value)) {
          /** @type {Record<string, StringMutable>} */
          const obj = value

          for (const prop in obj) {
            const propValue = obj[prop]

            if (propValue instanceof State) {
              propValue.listeners.push({ ref: element, prop: attr, key: prop, type: ObjId })
              element[attr][prop] = propValue._val
              continue
            }
            
            if (Array.isArray(propValue)) {
              handlePropArr(propValue, valueStr => 
                element[attr][prop] = valueStr
              )
              
              continue
            }

            element[attr][prop] = propValue
          }
          
          continue
        }

        if (value instanceof State) {
          element.setAttribute(attr, value._val)
          value.listeners.push({ ref: element, prop: attr, type: AttrId })
          continue
        }

        if (attr.startsWith('on')) {
          if (value == null) continue
          
          if (typeof value !== 'function' || value instanceof State) {
            throw new Error(`Listener must be a function. Type: ${typeof value}`)
          }

          /** @type {Els.EventHandlers[Els.EventTypesAttrs]} */
          const listener = value
          const once = /once$/i
          element.addEventListener(attr.replace(once, '').toLowerCase().slice(2), listener, { once: once.test(attr) })
          continue
        }

        if (isPrimitive(value)) {
          if (attr in element) {
            element[attr] = value
            continue
          }

          element.setAttribute(attr, String(value))
          continue
        }
      }

      append(element, childNodes.length ? childNodes : childrenProp)
      ref?.(element)

      return element
    }
  }
}

/**
 * @template Tag
 * @param {Factory<Tag>} factory
*/
export const FC = factory => {
  /** @param {AttrsTypes<Tag>} attrs */
  return (attrs, ...children) => factory({ ...attrs, children }, ...children)
}

/** 
 * @template Tag
 * @param {AttrsTypes<Tag>} arg 
 */
export const Fragment = ({ children }) => {
  const frg = document.createDocumentFragment()  
  append(frg, children)
  return frg
}

/** @type {() => ({ [Tag in keyof HTMLElementTagNameMap]: Factory<Tag> })} */
const HTML = () => new Proxy({}, proxyHandler)

export const tags = HTML()

/** 
 * @template {Els.AllTags} Tag
 * @param {Factory<Tag> | Tag} tag
 * @param {AttrsTypes<Tag>} attrs
 * @param {ChildTypes[]} children
 */
export const jsxFactory = (tag, attrs, ...children) => {
  if (typeof tag === 'function') return tag({ ...attrs, children })

  /** @type {[AttrsTypes<Tag>, ...ChildTypes[]]} */
  const argArray = [attrs].concat(children)
  const element = tags[tag].apply(null, argArray)

  return element
}

/*
const span1 = tags.span({}, 'hola 1')
const span2 = tags.span({}, 'hola 2')

const App = () => {
  /** @type {StateArr<string>} *
  const [ color, setColor ] = new StateArr('green')

  effect(() => {
    alert('change')
  }, [color])
  
  return tags.div(
    { style: { 'backgroundColor': 'red' } },
    tags.button(
      { 
        style: Join`color: ${color}`,
        ref: el => console.log(el),
        onclick: () => setColor(
          /** @param {any} prev *
          prev => prev === 'green' ? 'blue' : 'green'
        )
      },
      'Click color: ', color
    ),
    Join`Hola ${'child'} `,
    () => color() === 'green' ? span1 : span2
  )
}

//console.log('top', text`color: ${new State('green')}; left: 0;`);

document.body.append(
  App(),
  JsxFactory('textarea', {}, document.createTextNode('Hola'))
)*/