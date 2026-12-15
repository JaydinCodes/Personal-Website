// Run against the production build, not a dev server. No accounts or remote pages.
import { chromium, firefox, webkit } from '@playwright/test'
import { createRequire } from 'node:module'
import { spawn, spawnSync } from 'node:child_process'
import { mkdir, writeFile, readFile, appendFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as delay } from 'node:timers/promises'

const require=createRequire(import.meta.url)
const root=fileURLToPath(new URL('../../',import.meta.url))
const frontend=resolve(root,'frontend')
const toolDir=process.env.AUDIT_TOOLS_DIR
if(!toolDir)throw new Error('Set AUDIT_TOOLS_DIR to a directory with pinned axe-core and Lighthouse installed.')
const auditRequire=createRequire(resolve(toolDir,'package.json'))
const axePath=auditRequire.resolve('axe-core/axe.min.js')
const lighthousePath=resolve(toolDir,'node_modules/lighthouse/cli/index.js')
const output=resolve(root,'quality-report')
await mkdir(output,{recursive:true})

const base='http://127.0.0.1:3101'
const pages=[
  ['home','/'],['archive','/projects'],
  ['market','/projects/order-matching-engine'],['risk','/projects/portfolio-simulation'],
  ['vision','/projects/footballengineering'],['analytics','/projects/youtube-trending-analysis'],
  ['education','/projects/project-odysseus'],
]
const report={browserChecks:[],accessibility:[],lighthouse:[],failures:[],warnings:[]}
const server=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','--hostname','127.0.0.1','--port','3101'],{cwd:frontend,stdio:'inherit',env:{...process.env,NODE_ENV:'production'}})
server.on('error',error=>report.failures.push('Server process: '+error.message))
function fail(message){report.failures.push(message);console.error(message)}
function warn(message){report.warnings.push(message);console.log('ADVISORY: '+message)}

async function ready(){
  for(let attempt=0;attempt<80;attempt++){
    try{if((await fetch(base)).ok)return}catch{}
    if(server.exitCode!==null)throw new Error('Production server exited before it became ready.')
    await delay(500)
  }
  throw new Error('Production server did not become ready.')
}

async function verifyBrowser(name,type,routes){
  let browser
  try{
    browser=await type.launch()
    for(const [label,path] of routes){
      for(const [viewportName,width,height] of [['desktop',1440,900],['mobile',390,844]]){
        const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'})
        // No external analytics, forms, or network calls in the screenshot/audit suite.
        await context.route('**/*',route=>{
          const url=new URL(route.request().url())
          return url.origin===base||url.protocol==='data:'||url.protocol==='blob:'?route.continue():route.abort()
        })
        const page=await context.newPage()
        const errors=[]
        page.on('pageerror',error=>errors.push(error.message))
        try{
          const response=await page.goto(base+path,{waitUntil:'domcontentloaded',timeout:30000})
          if(!response?.ok())throw new Error('Unexpected status '+response?.status())
          await page.locator('main').waitFor()
          await page.evaluate(()=>document.fonts.ready)
          const title=await page.locator('h1').textContent()
          const size=await page.evaluate(()=>({scrollWidth:document.documentElement.scrollWidth,innerWidth:window.innerWidth}))
          if(size.scrollWidth>size.innerWidth+1)fail(name+' '+label+' '+viewportName+' horizontal overflow: '+size.scrollWidth)
          if(!title?.trim())fail(name+' '+label+' has no H1 content')
          if(await page.locator('h1').count()!==1)fail(name+' '+label+' has multiple H1 elements')
          if(viewportName==='mobile'){
            const menu=page.getByRole('button',{name:'Open menu'})
            await menu.click()
            await page.getByRole('navigation',{name:'Mobile navigation'}).waitFor({state:'visible'})
            await page.keyboard.press('Escape')
            await menu.waitFor({state:'visible'})
            if(await menu.getAttribute('aria-expanded')!=='false')fail(name+' '+label+' mobile menu did not close with Escape')
          }
          if(path==='/projects/order-matching-engine'){
            const stage=page.locator('.case-pipeline-stages button').nth(2)
            await stage.focus()
            await stage.press('Enter')
            if(await stage.getAttribute('aria-pressed')!=='true')fail(name+' keyboard stage selection failed')
          }
          if(path==='/'){
            const scroll=await page.evaluate(()=>{window.scrollTo(0,300);return window.scrollY})
            if(scroll===0)await page.waitForFunction(()=>window.scrollY>0)
            await page.evaluate(()=>window.scrollTo(0,0))
          }
          if(name==='chromium'){
            await page.addScriptTag({path:axePath})
            const result=await page.evaluate(async()=>{
              const result=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})
              return {violations:result.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,helpUrl:v.helpUrl,nodes:v.nodes.map(n=>({target:n.target,failureSummary:n.failureSummary}))})),incomplete:result.incomplete.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target}))}))}
            })
            report.accessibility.push({page:label,viewport:viewportName,...result})
            for(const violation of result.violations){
              const message='axe '+label+' '+viewportName+' '+violation.impact+' '+violation.id+' ('+violation.nodes.length+' nodes)'
              if(['critical','serious'].includes(violation.impact))fail(message)
              else warn(message)
            }
            // Force only local lazy images to load before screenshots; avoid user-data surfaces.
            await page.evaluate(async()=>{
              const images=[...document.images]
              for(const image of images)image.loading='eager'
              await Promise.allSettled(images.map(image=>image.decode()))
              window.scrollTo(0,0)
            })
            await page.screenshot({path:resolve(output,label+'-'+viewportName+'.png'),fullPage:true,animations:'disabled',timeout:30000})
          }
          for(const error of errors)fail(name+' '+label+' '+viewportName+' page error: '+error)
          report.browserChecks.push({browser:name,page:label,viewport:viewportName,heading:title,scrollWidth:size.scrollWidth,viewportWidth:size.innerWidth,errors})
        }catch(error){fail(name+' '+label+' '+viewportName+': '+error.message)}
        finally{await context.close()}
      }
    }
  }catch(error){fail(name+' browser: '+error.message)}
  finally{await browser?.close()}
}

async function measure(label,path,desktop=false){
  const name=label+'-'+(desktop?'desktop':'mobile')
  const destination=resolve(output,'lighthouse-'+name+'.json')
  const result=spawnSync(process.execPath,[lighthousePath,base+path,'--quiet','--no-enable-error-reporting','--output=json','--output-path='+destination,'--only-categories=performance,accessibility,best-practices,seo','--max-wait-for-load=45000','--chrome-flags=--headless --no-sandbox --disable-dev-shm-usage',...(desktop?['--preset=desktop']:[])],{env:{...process.env,CHROME_PATH:chromium.executablePath()},stdio:'inherit',timeout:150000})
  if(result.status!==0){fail('Lighthouse failed for '+name+': '+(result.error?.message||result.status));return}
  try{
    const data=JSON.parse(await readFile(destination,'utf8'))
    if(data.runtimeError)throw new Error(data.runtimeError.message)
    const scores=Object.fromEntries(Object.entries(data.categories).map(([key,value])=>[key,Math.round(value.score*100)]))
    const metric=id=>data.audits[id]?.numericValue??null
    const metrics={lcpMs:metric('largest-contentful-paint'),cls:metric('cumulative-layout-shift'),tbtMs:metric('total-blocking-time')}
    report.lighthouse.push({page:label,viewport:desktop?'desktop':'mobile',scores,metrics})
    // Initial performance thresholds are advisory until a measured baseline is reviewed.
    // Browser functionality and serious/critical accessibility violations are hard failures.
    if(scores.performance<85)warn(name+' performance '+scores.performance+' < 85')
    if(scores.accessibility<95)warn(name+' accessibility '+scores.accessibility+' < 95')
    if(scores.seo<95)warn(name+' SEO '+scores.seo+' < 95')
    if(metrics.lcpMs!==null&&metrics.lcpMs>2500)warn(name+' LCP '+Math.round(metrics.lcpMs)+'ms > 2500ms')
    if(metrics.cls!==null&&metrics.cls>.1)warn(name+' CLS '+metrics.cls+' > 0.1')
    if(metrics.tbtMs!==null&&metrics.tbtMs>200)warn(name+' TBT '+Math.round(metrics.tbtMs)+'ms > 200ms')
  }catch(error){fail('Invalid Lighthouse report '+name+': '+error.message)}
}

try{
  await ready()
  await verifyBrowser('chromium',chromium,pages)
  await verifyBrowser('firefox',firefox,[pages[0],pages[2]])
  await verifyBrowser('webkit',webkit,[pages[0],pages[2]])
  await measure('home','/')
  await measure('home','/',true)
  await measure('archive','/projects')
  await measure('market','/projects/order-matching-engine')
}catch(error){fail(error.message)}
finally{
  server.kill('SIGTERM')
  await writeFile(resolve(output,'summary.json'),JSON.stringify(report,null,2)+'\n')
  const lines=['## Portfolio quality audit','', 'Browser checks completed: '+report.browserChecks.length,'','| Route | Viewport | Performance | Accessibility | Best practices | SEO | LCP ms | CLS | TBT ms |','|---|---|---:|---:|---:|---:|---:|---:|---:|',...report.lighthouse.map(r=>'| '+[r.page,r.viewport,r.scores.performance,r.scores.accessibility,r.scores['best-practices'],r.scores.seo,Math.round(r.metrics.lcpMs??0),r.metrics.cls??'n/a',Math.round(r.metrics.tbtMs??0)].join(' | ')+' |'),'','Blocking findings: '+report.failures.length,'',...report.failures.map(v=>'- '+v),'','Advisory findings: '+report.warnings.length,'',...report.warnings.map(v=>'- '+v)]
  if(process.env.GITHUB_STEP_SUMMARY)await appendFile(process.env.GITHUB_STEP_SUMMARY,lines.join('\n')+'\n')
  console.log(lines.join('\n'))
  if(report.failures.length)process.exitCode=1
}
