import { ImageResponse } from 'next/og'
import { projects } from '@/data/case-studies'

export const dynamic='force-static'

export function generateStaticParams(){
  return projects.map(({slug})=>({slug}))
}

const palette={lime:'#d5ff72',violet:'#d5c3ff',blue:'#9dd5ff',amber:'#f2bd83',rose:'#edafcf'}

export async function GET(_request,{params}){
  const {slug}=await params
  const project=projects.find(item=>item.slug===slug)
  if(!project)return new Response('Not found',{status:404})
  const accent=palette[project.theme]||palette.lime
  const fontSize=project.title.length>34?68:project.title.length>24?78:96
  return new ImageResponse(
    <div style={{display:'flex',position:'relative',width:'100%',height:'100%',background:'#0b0c0e',color:'#f4f1e8',padding:64,flexDirection:'column',justifyContent:'space-between'}}>
      <div style={{display:'flex',position:'absolute',right:40,top:90,width:325,height:325,border:'2px solid '+accent,opacity:.25,transform:'rotate(26deg)'}}/>
      <div style={{display:'flex',position:'absolute',right:100,top:151,width:220,height:220,border:'2px solid '+accent,opacity:.25,transform:'rotate(-12deg)'}}/>
      <div style={{display:'flex',justifyContent:'space-between',fontSize:23,color:accent}}>
        <span>SELECTED WORK / {project.number}</span><span>JM /</span>
      </div>
      <div style={{display:'flex',flexDirection:'column',width:1010}}>
        <div style={{fontSize:24,color:accent,marginBottom:22}}>{project.type.toUpperCase()}</div>
        <div style={{display:'flex',fontSize,fontWeight:750,lineHeight:1.03,letterSpacing:-3}}>{project.title}</div>
      </div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',borderTop:'1px solid #ffffff38',paddingTop:24,fontSize:25}}>
        <span>JAYDIN MORRISON</span><span style={{color:accent}}>ENGINEERING CASE STUDY</span>
      </div>
    </div>,{width:1200,height:630}
  )
}
