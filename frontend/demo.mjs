import {spawn, spawnSync} from 'node:child_process'
import {mkdtempSync, readFileSync, writeFileSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {preview} from 'vite'
import {once} from 'node:events'
import {createInterface} from 'node:readline'

process.chdir(fileURLToPath(new URL('.',import.meta.url)))
if (!process.argv.includes('--prepare-test-db')) {
  throw Error('Use Test School.cmd to explicitly prepare a temporary H2 database.')
}
const folder = mkdtempSync(join(tmpdir(), 'school-demo-'))
const url = 'jdbc:h2:file:' + join(folder, 'practice').replaceAll('\\','/') + ';MODE=Oracle'
const jar = 'target/school-managment-1.1.0.jar'
// Only the throwaway H2 fixture substitutes generated columns for Oracle expression indexes.
const script = join(folder, 'schema.sql')
const ddl = readFileSync('../database/schema.sql','utf8')
  .replace(/CREATE UNIQUE INDEX UQ_INSCRIPTION_ACTIVE[^;]+;/, `
    ALTER TABLE INSCRIPTION ADD ACTIVE_ELEVE NUMBER GENERATED ALWAYS AS
      (CASE WHEN STATUT='ACTIVE' THEN ELEVE_ID END);
    ALTER TABLE INSCRIPTION ADD ACTIVE_ANNEE NUMBER GENERATED ALWAYS AS
      (CASE WHEN STATUT='ACTIVE' THEN ANNEE_SCOLAIRE_ID END);
    CREATE UNIQUE INDEX UQ_INSCRIPTION_ACTIVE ON INSCRIPTION(ACTIVE_ELEVE,ACTIVE_ANNEE);`)
  .replace(/CREATE UNIQUE INDEX UQ_ANNEE_COURANTE[^;]+;/, `
    ALTER TABLE ANNEESCOLAIRE ADD COURANTE NUMBER GENERATED ALWAYS AS
      (CASE WHEN ACTIF='O' THEN 1 END);
    CREATE UNIQUE INDEX UQ_ANNEE_COURANTE ON ANNEESCOLAIRE(COURANTE);`)
writeFileSync(script,ddl)
const result = spawnSync('java', [
  '-Dloader.main=org.h2.tools.RunScript','-cp',jar,'org.springframework.boot.loader.launch.PropertiesLauncher',
  '-url',url,'-user','sa','-script',script,
], {cwd:'../backend',stdio:'inherit'})
if (result.status !== 0) throw Error('H2 preparation failed')
const backend=spawn('java',['-jar',jar,
 '--spring.profiles.active=dev','--server.address=127.0.0.1','--server.port=0',
 '--spring.datasource.url='+url+';IFEXISTS=TRUE','--spring.datasource.username=sa',
 '--spring.datasource.password=','--school.email=admin@school.local','--school.password=Campus-Local-2026','--school.secret='],
 {cwd:'../backend',stdio:['ignore','pipe','inherit']})
process.on('exit',()=>backend.kill())
process.on('SIGINT',()=>backend.kill())
process.on('SIGTERM',()=>backend.kill())
backend.on('exit',code=>{
  rmSync(folder,{recursive:true,force:true,maxRetries:4})
  process.exit(code??1)
})
const lines=createInterface({input:backend.stdout})
let server
const ready=new Promise(resolve=>lines.on('line',line=>{
 console.log(line)
 const match=line.match(/Tomcat started on port (\d+)/)
 if(match)server='http://127.0.0.1:'+match[1]
 if(server&&line.includes('Started SchoolManagementApplication'))resolve()
}))
await ready
const qa=server+'/api/v1/'
async function call(path,body,user,method='POST'){
 const r=await fetch(qa+path,{method,headers:{'Content-Type':'application/json',...(user?{Authorization:'Bearer '+user.token}:{})},body:body?JSON.stringify(body):null});if(!r.ok)throw Error(path+' '+r.status);const s=await r.text();return s&&JSON.parse(s)}
const login=name=>call('auth/login',{email:name+'@school.local',password:'Campus-Local-2026'})
let a
for(let i=0;i<25&&!a;i++){
 await new Promise(resolve=>setTimeout(resolve,300))
 try{a=await login('admin')}catch{}
}
if(!a)throw Error('Demo database failed to initialize')
for(const [who,key,v] of [["a","utilisateurs",{"email":"teacher@school.local","password":"Campus-Local-2026","role":"ENSEIGNANT","actif":true}],["a","utilisateurs",{"email":"student@school.local","password":"Campus-Local-2026","role":"ELEVE","actif":true}],["a","enseignants",{"utilisateur":2,"nom":"Bernard","prenom":"Thomas","matricule":"T","specialite":"Math"}],["a","eleves",{"utilisateur":3,"nom":"Laurent","prenom":"Camille","matricule":"S"}],["a","annees-scolaires",{"libelle":"2026","debut":"2026-01-01","fin":"2026-12-31","cloture":false}],["a","periodes",{"annee":1,"nom":"P1","debut":"2026-01-01","fin":"2026-06-30","cloture":false}],["a","niveaux",{"nom":"Terminale"}],["a","classes",{"annee":1,"niveau":1,"nom":"Terminale S1"}],["a","matieres",{"nom":"Math","code":"M"}],["a","inscriptions",{"eleve":1,"classe":1,"entree":"2026-01-01","statut":"ACTIVE"}],["a","affectations",{"enseignant":1,"classe":1,"matiere":1,"coefficient":2}],["a","salles",{"numero":"101","capacite":30}]])await call(key,v,a)
const t=await login('teacher')
await call('evaluations',{"affectation":1,"periode":1,"jour":"2026-03-01","titre":"Fonctions","type":"DS","coefficient":1,"bareme":10},t)
await call('seances',{affectation:1,salle:1,debut:"2026-03-01T08:00",fin:"2026-03-01T09:00",annulee:false},a)
await call('seances/1/absences',[{inscription:1,statut:"ABSENT",justification:"Test"}],t,'PUT')
await call('evaluations/1/notes',[{inscription:1,valeur:8,commentaire:'Excellent'}],t,'PUT')
for(const type of ['DEVOIR','SUPPORT'])await call('ressources',{affectation:1,titre:'Math',type,consignes:'Test'},t)
const draft={inscription:1,periode:1,statut:'BROUILLON'}
await call('bulletins/lot',[draft],a)
await call('bulletins/1',{...draft,statut:'PUBLIE'},a,'PUT')

await call('periodes',{annee:1,nom:'P2',debut:'2026-07-01',fin:'2026-12-31',cloture:false},a)
await call('evaluations',{affectation:1,periode:2,jour:'2026-12-01',titre:'Suites',type:'Examen',coefficient:2,bareme:20},t)
await call('evaluations/2/notes',[{inscription:1,valeur:15,commentaire:'Bien'}],t,'PUT')
await call('bulletins/lot',[{...draft,periode:2}],a)
await preview({configFile:false,preview:{host:'127.0.0.1',port:5174,strictPort:true,proxy:{'/api':server}}})
console.log('Demo ready: http://127.0.0.1:5174 - Ctrl+C to stop and discard changes')
