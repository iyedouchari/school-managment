import {spawn} from 'node:child_process'
import {readFileSync, writeFileSync, existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {preview} from 'vite'
import {createInterface} from 'node:readline'

process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const env=Object.fromEntries(readFileSync('../backend/.env','utf8').trim().split(/\r?\n/).map(line=>line.split(/=(.*)/s,2)))
if(env.DB_USER!=='EDUGESTION_DEV'||env.DB_URL!=='jdbc:oracle:thin:@//127.0.0.1:1521/XEPDB1')
  throw Error('Oracle XE local EDUGESTION_DEV requis')
const jar = 'target/school-managment-1.1.0.jar'
const {randomBytes} = await import('node:crypto')
const id = () => randomBytes(18).toString('base64url')
const domain='@lycee-el-wifak.com'
const people=[
  ['ADMIN','Rim','Ben Saad','direction'],
  ['ADMIN','Kais','Trabelsi','scolarite'],
  ['ENSEIGNANT','Nesrine','Chabbi','maths','Mathematiques'],
  ['ENSEIGNANT','Walid','Gharbi','physique','Sciences physiques'],
  ['ENSEIGNANT','Emna','Khemiri','informatique','Informatique'],
  ['ELEVE','Aziz','Bouslama','aziz','2009-05-17'],
  ['ELEVE','Mariem','Guesmi','mariem','2009-08-29'],
  ['ELEVE','Yassine','Ben Amor','yassine','2009-02-12'],
  ['ELEVE','Eya','Baccouche','eya','2009-10-08'],
  ['ELEVE','Selim','Toumi','selim','2008-06-03'],
  ['ELEVE','Ines','Bouzid','ines','2008-01-19'],
].map(([role,prenom,nom,alias,detail])=>({role,prenom,nom,detail,email:alias+domain,password:id()}))
const [owner]=people
const accounts=resolve('../comptes_acces.txt')
const heading='Lycee El Wifak - Recette locale tunisienne'
const entries=readFileSync(accounts,'utf8').trim().split(/\r?\n/)
if(entries[0]!==heading) throw Error('Fichier de comptes inattendu')
const saved=entries.filter(line=>people.some(p=>line.includes(' | '+p.email+' | ')))
for(const p of people){
 const row=saved.find(line=>line.includes(' | '+p.email+' | '))
 if(row)p.password=row.split(' | ').at(-1)
}
if(!saved.length)throw Error('Administrateur Oracle requis')
const backend=spawn('java',['-jar',jar,'--spring.profiles.active=dev','--server.port=0'],{
 cwd:'../backend',env:{...process.env,...env},stdio:['ignore','pipe','inherit']})
process.on('exit',()=>backend.kill())
process.on('SIGINT',()=>backend.kill())
process.on('SIGTERM',()=>backend.kill())
backend.on('exit',code=>{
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
const login=({email,password})=>call('auth/login',{email,password})
const add=(path,body,session)=>call(path,body,session,'POST')
const put=(path,body,session)=>call(path,body,session,'PUT')
let admin
for(let attempt=0;attempt<30 && !admin;attempt++){
  await new Promise(resolve=>setTimeout(resolve,300))
  try{admin=await login(owner)}catch(error){if(attempt===29)throw error}
}
if(process.argv.includes('--seed-oracle') && saved.length===1){
 writeFileSync(accounts,[heading,'http://127.0.0.1:5174 | Oracle XE','Role | Prenom Nom | Adresse | Mot de passe',
 ...people.map(p=>[p.role,p.prenom+' '+p.nom,p.email,p.password].join(' | ')),''].join('\r\n'))
const teachers=[], pupils=[]
for(const p of people.slice(1)){
  const {email,password,prenom,nom,role,detail}=p
  const account=await add('utilisateurs',{email,password,role,actif:true,prenom,nom},admin)
  if(role==='ADMIN')continue
  const info={utilisateur:account.id,nom,prenom}
  if(role==='ENSEIGNANT'){
    const teacher=await add('enseignants',{...info,matricule:'ENS-26-0'+(teachers.length+1),specialite:detail},admin)
    teachers.push({...teacher,session:await login(p)})
  }else{
    pupils.push(await add('eleves',{...info,matricule:'LY-26-00'+(pupils.length+1),dateNaissance:detail},admin))
  }
}
const year=await add('annees-scolaires',{libelle:'2026-2027',debut:'2026-09-15',fin:'2027-06-30',cloture:false,actif:true},admin)
const periods=[]
for(const [nom,debut,fin] of [
 ['Premier trimestre','2026-09-15','2026-12-19'],
 ['Deuxieme trimestre','2027-01-04','2027-03-13'],
 ['Troisieme trimestre','2027-03-29','2027-06-30']
]) periods.push(await add('periodes',{annee:year.id,nom,debut,fin,cloture:false},admin))
const classes=[], subjects=[], rooms=[]
for(const [i,track] of ['Sciences experimentales','Sciences de l informatique'].entries()){
  const level=await add('niveaux',{nom:(i+3)+'e secondaire'},admin)
  const branch=await add('filieres',{nom:track,description:'Enseignement secondaire tunisien'},admin)
  classes.push(await add('classes',{annee:year.id,niveau:level.id,filiere:branch.id,
    nom:['3e Sciences 1','4e Informatique 1'][i],capacite:28},admin))
}
for(const [i,teacher] of teachers.entries()){
  subjects.push(await add('matieres',{nom:teacher.specialite,code:['MATH','SP','INFO'][i]},admin))
  rooms.push(await add('salles',{numero:['A12','Lab-Physique','Info-2'][i],capacite:30,type:['Cours','Laboratoire','Informatique'][i]},admin))
}
const rosters=[[],[]]
for(const [i,pupil] of pupils.entries()){
  const group=i<4?0:1
  rosters[group].push(await add('inscriptions',{eleve:pupil.id,classe:classes[group].id,
    entree:year.debut,statut:'ACTIVE'},admin))
}
const courses=[]
const day='2026-11-16'
for(const [k,group,weight,hour] of [[0,0,4,8],[1,0,3,10],[2,1,4,8],[0,1,3,10]]){
  const teacher=teachers[k], token=teacher.session
  const roster=rosters[group]
  const course=await add('affectations',{enseignant:teacher.id,classe:classes[group].id,
    matiere:subjects[k].id,coefficient:weight},admin)
  courses.push(course)
  const lesson=await add('seances',{affectation:course.id,salle:rooms[k].id,
    debut:day+'T'+String(hour).padStart(2,'0')+':00',fin:day+'T'+(hour+2)+':00',
    annulee:false,type:k===0?'COURS':'TP'},admin)
  await put('seances/'+lesson.id+'/absences',roster.map((row,n)=>{
    const statut=['PRESENT','RETARD','JUSTIFIE','ABSENT'][(n+k+group)%4]
    return {inscription:row.id,statut,justification:statut==='JUSTIFIE'?'Rendez-vous medical':null}
  }),token)
  const unit=['Suites et fonctions','Circuits en courant continu','Algorithmique et tableaux'][k]
  for(const [index,bareme,coefficient] of [[0,10,1],[1,20,2]]){
    const exam=await add('evaluations',{affectation:course.id,periode:periods[0].id,
      jour:index?'2026-12-08':'2026-11-17',titre:unit+(index?' - synthese':' - controle'),
      type:index?'Examen':'Devoir',coefficient,bareme},token)
    const rows=roster.map((i,n)=>({inscription:i.id,valeur:index?[15,12,16,9][(n+k)%4]:[8,7,6,5][(n+k)%4],
      commentaire:n===0?'Demarche claire.':'Revoir la methode de resolution.'}))
    await put('evaluations/'+exam.id+'/notes',rows,token)
  }
  await add('ressources',{affectation:course.id,type:'SUPPORT',titre:unit,
    consignes:['Representer la suite et etudier ses variations.','Mesurer la tension aux bornes du dipole.',
      'Parcourir un tableau et calculer son maximum.'][k]},token)
  await add('ressources',{affectation:course.id,type:'DEVOIR',titre:'Travail a rendre - '+unit,
    consignes:'Rediger les etapes de la solution et justifier le resultat.',echeance:'2027-01-12'},token)
}
const registration=rosters.flat()
const drafts=registration.map(({id},i)=>({inscription:id,periode:periods[0].id,statut:'BROUILLON',
  appreciation:['Travail regulier et bonne participation.','Efforts encourageants. Poursuivre les revisions.',
    'Acquis solides. Approfondir la redaction des exercices.'][i%3]}))
await add('bulletins/lot',drafts,admin)
const rows=await call('bulletins',undefined,admin,'GET')
const transition=(records,statut)=>add('bulletins/lot',records.map(({id,inscription,periode,appreciation})=>
  ({id,inscription,periode,appreciation,statut})),admin)
await transition(rows.slice(0,-1),'VALIDE')
await transition(rows.slice(0,-2),'PUBLIE')
const student=await login(people[5])
const published=await call('bulletins',undefined,student,'GET')
if(published.length!==1 || Math.abs(published[0].moyenne-14.19)>0.005)
  throw Error('Moyenne ou bulletin incoherent : '+published[0]?.moyenne)
const next=await add('evaluations',{affectation:courses[0].id,periode:periods[1].id,jour:'2027-01-14',
  titre:'Limites de fonctions',type:'Examen',coefficient:1,bareme:20},teachers[0].session)
await put('evaluations/'+next.id+'/notes',[{inscription:registration[0].id,valeur:14}],teachers[0].session)
await add('bulletins/lot',[{inscription:registration[0].id,periode:periods[1].id,statut:'BROUILLON'}],admin)
}
await preview({configFile:false,preview:{host:'127.0.0.1',port:5174,strictPort:true,proxy:{'/api':server}}})
console.log('Recette tunisienne disponible : http://127.0.0.1:5174 - comptes_acces.txt')
