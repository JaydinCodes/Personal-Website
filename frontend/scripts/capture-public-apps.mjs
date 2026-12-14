// Capture only the owner's three explicitly supplied public application URLs.
// No authentication, credentials, uploads, form submissions or production changes.
import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const output=resolve('public-app-report')
await mkdir(output,{recursive:true})
const targets=[
  {name:'order-matching-engine',url:'https://order-matching-engine-1bhw.vercel.app/',heading:'Order matching engine',selectors:['#engine-state','#order-form','#book-title']},
  {name:'portfolio-simulation',url:'https://portfolio-simulation-j6r3.vercel.app/',heading:'Portfolio risk',selectors:['#model','#confidence','#varValue','#histogram']},
  {name:'youtube-trending-analysis',url:'https://youtubetrending-ten.vercel.app/',heading:'Trending intelligence',selectors:['#category','#date','#daily','#rank']},
]
const report=[]
const browser=await chromium.launch()
try {
  for(const target of targets){
    const origin=new URL(target.url).origin
    for(const [device,width,height] of [['desktop',1440,900],['mobile',390,844]]){
      const entry={application:target.name,url:target.url,device,status:'unverified'}
      let context
      try{
        context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',serviceWorkers:'block'})
        // Restrict navigation and subresources to the intended public origin.
        // External fonts/services may be unavailable in these captures.
        await context.route('**/*',route=>{
          const u=new URL(route.request().url())
          return u.origin===origin||u.protocol==='data:'||u.protocol==='blob:'?route.continue():route.abort()
        })
        const page=await context.newPage()
        const response=await page.goto(target.url,{waitUntil:'domcontentloaded',timeout:20000})
        entry.http=response?.status()
        if(!response?.ok()||new URL(page.url()).origin!==origin)throw new Error('Public URL did not return the expected origin and a successful status.')
        await page.locator('h1').waitFor({state:'visible',timeout:10000})
        const heading=(await page.locator('h1').first().textContent())?.trim()
        if(!heading?.toLowerCase().includes(target.heading.toLowerCase()))throw new Error('Unexpected application heading; screenshot withheld.')
        for(const selector of target.selectors)await page.locator(selector).first().waitFor({state:'visible',timeout:10000})
        await page.evaluate(()=>document.fonts.ready)
        if(target.name==='order-matching-engine')entry.engineStatus=await page.locator('#engine-state').innerText()
        if(target.name==='portfolio-simulation')entry.dataStatus=await page.locator('#sourceBadge').innerText()
        await page.screenshot({path:resolve(output,target.name+'-'+device+'.png'),fullPage:false,animations:'disabled',timeout:15000})
        entry.status='interface captured'
        entry.heading=heading
        entry.overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1)
      }catch(error){entry.reason=String(error.message).slice(0,300)}
      finally{await context?.close()}
      report.push(entry)
      console.log(JSON.stringify(entry))
    }
  }
}finally{
  await browser.close()
  await writeFile(resolve(output,'summary.json'),JSON.stringify(report,null,2)+'\n')
}
