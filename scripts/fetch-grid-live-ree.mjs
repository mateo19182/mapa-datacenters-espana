// Explicit, optional refresh of the static fallback. No network during normal build.
import { readFile,writeFile,mkdir,rename } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
import { loadGridSnapshot } from '../src/lib/grid-live-ree.js';

const path=fileURLToPath(new URL('../data/red/grid-live-ree.json',import.meta.url));
let previous=null;
try {previous=JSON.parse(await readFile(path,'utf8'));} catch (error) {
  if(error.code!=='ENOENT') throw error;
}
const snapshot=await loadGridSnapshot({previous});
if(!['fresh','partial'].includes(snapshot.status)) {
  console.error('No hay datos recientes. Se conserva el fichero anterior.');
  process.exitCode=1;
} else {
  await mkdir(dirname(path),{recursive:true});
  const temp=path+'.'+process.pid+'.tmp';
  await writeFile(temp,JSON.stringify(snapshot,null,2)+'\n');
  await rename(temp,path);
  console.log('REE/OMIE:',snapshot.status,snapshot.retrievedAt,
    'demanda',snapshot.demand?.actualMW,'MW', 'precio mercado ES',snapshot.price?.spainEurMWh,'€/MWh');
}
