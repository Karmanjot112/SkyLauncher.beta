import {app,BrowserWindow,ipcMain,shell} from 'electron';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {openDatabase,listProfiles,createProfile,deleteProfile,getSetting,setSetting} from './services/database';
import {detectLaunchers} from './services/launchers';
import {detectJava} from './services/java';
import {scanImportCandidates,importSelected} from './services/importer';
let win:BrowserWindow|null=null;
function createWindow(){win=new BrowserWindow({width:1440,height:900,minWidth:1100,minHeight:700,backgroundColor:'#080d1c',webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false,sandbox:true}});win.webContents.setWindowOpenHandler(({url})=>{if(url.startsWith('https://'))void shell.openExternal(url);return{action:'deny'};});if(process.env.VITE_DEV_SERVER_URL)void win.loadURL(process.env.VITE_DEV_SERVER_URL);else void win.loadURL(pathToFileURL(path.join(__dirname,'../dist/index.html')).toString());}
app.whenReady().then(()=>{openDatabase(app.getPath('userData'));registerIpc();createWindow();app.on('activate',()=>{if(BrowserWindow.getAllWindows().length===0)createWindow();});});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit();});
function registerIpc(){
 ipcMain.handle('app:version',()=>app.getVersion());
 ipcMain.handle('profiles:list',()=>listProfiles());
 ipcMain.handle('profiles:create',(_e,n:unknown)=>{if(typeof n!=='string'||!n.trim()||n.length>32)throw Error('Profile name must be 1–32 characters.');return createProfile(n.trim());});
 ipcMain.handle('profiles:delete',(_e,id:unknown)=>{if(typeof id!=='string'||!/^[a-f0-9-]{36}$/i.test(id))throw Error('Invalid profile ID.');deleteProfile(id);return true;});
 ipcMain.handle('settings:get',(_e,k:unknown)=>{if(typeof k!=='string'||k.length>80)throw Error('Invalid key.');return getSetting(k);});
 ipcMain.handle('settings:set',(_e,k:unknown,v:unknown)=>{if(typeof k!=='string'||k.length>80||typeof v!=='string'||v.length>2000)throw Error('Invalid setting.');setSetting(k,v);return true;});
 ipcMain.handle('system:launchers',()=>detectLaunchers());ipcMain.handle('system:java',()=>detectJava());ipcMain.handle('import:scan',()=>scanImportCandidates());
 ipcMain.handle('import:execute',(_e,ids:unknown)=>{if(!Array.isArray(ids)||ids.length>100||!ids.every(x=>typeof x==='string'))throw Error('Invalid selection.');return importSelected(ids as string[],app.getPath('userData'));});
}
