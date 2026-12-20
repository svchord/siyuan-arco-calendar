/**
 * theme-settings 通用浮层协议：先派发可取消的关闭事件，让主题设置插件克隆退场，
 * 再执行真实关闭；未安装插件或动效关闭时事件不被拦截，直接执行 close。
 */
export function closeMenuPopup(popup: HTMLElement | null | undefined, close: () => void): void {
  if (!popup) {
    close();
    return;
  }
  const event = new CustomEvent('ts-popup-close', {
    bubbles: true,
    cancelable: true,
    detail: {
      close: () => {
        // 协议接管退场后先隐藏源节点，避免框架延迟卸载期间叠在克隆下面；
        // 框架若复用节点，在打开时清理这些内联样式。transition 必须一起停掉，
        // 否则框架自带的 duration-* 会把 visibility 的隐藏延迟到过渡结束。
        popup.style.setProperty('transition', 'none', 'important');
        popup.style.setProperty('visibility', 'hidden', 'important');
        close();
      },
    },
  });
  if (popup.dispatchEvent(event)) {
    close();
  }
}
