const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('netvietDesktop', {
  isDesktop: true,
  platform: process.platform,
});
