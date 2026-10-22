import { Platform } from 'react-native';

if (Platform.OS === 'web' && typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    #root { height: 100%; display: flex; flex-direction: column; }
    html, body { height: 100%; overflow: hidden; margin: 0; padding: 0; }
    * { box-sizing: border-box; }
    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.15); border-radius: 3px; }
    ::-webkit-scrollbar-track { background: transparent; }
  `;
  document.head.appendChild(style);
}
