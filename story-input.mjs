export function storyOwnsInput(rect,viewportHeight,departed,blocked){return !blocked&&!departed&&rect.top<viewportHeight*.65&&rect.bottom>viewportHeight*.6;}
export function inputBlocked(target){return Boolean(target?.closest?.('dialog,input,textarea,select,[contenteditable="true"]'));}
