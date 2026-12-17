import {contextBridge,ipcRenderer} from 'electron';
contextBridge.exposeInMainWorld('sky',{
 appVersion:()=>ipcRenderer.invoke('app:version'),profiles:{list:()=>ipcRenderer.invoke('profiles:list'),create:(name:string)=>ipcRenderer.invoke('profiles:create',name),delete:(id:string)=>ipcRenderer.invoke('profiles:delete',id)},
 settings:{get:(key:string)=>ipcRenderer.invoke('settings:get',key),set:(key:string,value:string)=>ipcRenderer.invoke('settings:set',key,value)},
 detectLaunchers:()=>ipcRenderer.invoke('system:launchers'),detectJava:()=>ipcRenderer.invoke('system:java'),scanImport:()=>ipcRenderer.invoke('import:scan'),importSelected:(ids:string[])=>ipcRenderer.invoke('import:execute',ids)
});
