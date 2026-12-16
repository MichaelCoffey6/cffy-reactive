declare namespace CffyReactiveTS {
  export namespace CffyReactive {
    const AttrId: unique symbol
    const FnId: unique symbol
    const TextId: unique symbol
    const StyleId: unique symbol
    const ObjId: unique symbol
    
    type AttrId = typeof AttrId
    type FnId = typeof FnId
    type TextId = typeof TextId
    type StyleId = typeof StyleId
    type ObjId = typeof ObjId
    
    type StateListener = {
      ref: HTMLElement,
      prop: string,
      key: string,
      type: ObjId
    } | {
      ref: HTMLElement,
      prop: string,
      key: undefined,
      type: AttrId
    } | {
      ref: CSSStyleDeclaration,
      prop: string,
      key: undefined,
      type: StyleId
    } | {
      ref: Text,
      prop: undefined,
      key: undefined,
      type: TextId
    } | {
      ref: undefined,
      prop: () => void,
      key: undefined,
      type: FnId
    }
    
    type State <T> = {
      listeners: StateListener[]
      _val: T
      val: T
      get (obj: State<T>, key: keyof State<T>): T
    } & Function
  
    type StateConstr <T> = {
      new (val: T): State<T>
    }
    
    type TextArr = (State<any> | string)[]
  
    type TextArrToStr = (styles: Conjunct, handleState: (str: State<any>) => string) => string
    
    interface TextArrContr {
      toStr: TextArrToStr
      new (arr: (string | State<any>)[]): TextArr
    } 
    
    type Conjunct = TextArr | (string | State<any>)[]
    type StringMutable = State<any> | Conjunct | string
    type StyleTypes = StringMutable | Partial<Record<keyof CSSStyleDeclaration, StringMutable>> 
    type DirectChild = string | Node
    type FnChild = () => DirectChild
    type ChildTypes = DirectChild | State<any> | Conjunct | FnChild | DocumentFragment
    type PrimPropsTypes = string | number | boolean
    type handleStateStyle = (state: State<any>, cssVariables: string[]) => string
    type PropsTypes = State<any> | Conjunct | Record<string, StringMutable> | PrimPropsTypes //| ((event: Event) => any)
    
    type AllTags = keyof HTMLElementTagNameMap
    type TagMap <Tag extends AllTags> = HTMLElementTagNameMap[Tag]
    
    type EventTypes = keyof HTMLElementEventMap
    type EventTypesAttrs = `on${EventTypes}` | `on${Capitalize<EventTypes>}`
    
    type EventHandlers = {
      [Evnt in EventTypes as `on${(string & Evnt) | Capitalize<string & Evnt>}`]?: (event: HTMLElementEventMap[Evnt]) => any
    }
    
    type AttrsTypes <Tag extends AllTags> = Partial<Omit<Record<
      keyof TagMap<Tag>,
      PropsTypes
    >, 'children' | EventTypesAttrs> & EventHandlers> & { 
      children?: ChildTypes | ChildTypes[],
      is?: string,
      style?: StyleTypes, 
      dataset?: Record<string, StringMutable>,
      ref?: (element: TagMap<Tag>) => void 
    }
    
    type Factory <Tag extends AllTags> = {
      apply (this: Function, thisArg: any, argArray: [AttrsTypes<Tag>, ...ChildTypes[]]): TagMap<Tag>
    } & ((
      attrs: AttrsTypes<Tag> | ChildTypes,
      ...children: [] | ChildTypes[] | ChildTypes[][]
    ) => TagMap<Tag>)
  
    type FC <attrs extends AttrsTypes<AllTags>> = (attrs: Omit<attrs, 'children'> & { children?: ChildTypes | FlatArray<ChildTypes[], typeof Infinity> }, ...children: [] | ChildTypes[] | ChildTypes[][]) => TagMap<AllTags> | DocumentFragment
    
    type SetState <T> = (fn: (val: T) => T) => void
    type StateArr <T> = [State<T>, SetState<T>]
    
    type CffyElements = {
      [Tag in keyof HTMLElementTagNameMap]: AttrsTypes<Tag>
    }
  }
}

import CffyReactive = CffyReactiveTS.CffyReactive
import CffyR = CffyReactiveTS.CffyReactive

declare namespace JSX {
  interface IntrinsicElements extends CffyReactive.CffyElements {}
  //interface Element extends HTMLElement {}
}
