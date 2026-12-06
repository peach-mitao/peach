/** 播放中的读数复用文本节点，只在显示值变化时写入。 */
export function setDisplayText(element: Element, value: string): void {
  const child = element.firstChild;
  if (child instanceof Text && !child.nextSibling) {
    if (child.data !== value) child.data = value;
  } else if (element.textContent !== value) {
    element.textContent = value;
  }
}
