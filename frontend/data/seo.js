import { github, linkedin, siteUrl } from './case-studies'

export const siteName='Jaydin Morrison'
export const homeTitle='Jaydin Morrison | Software Engineer & Freelance Developer'
export const homeDescription='Jaydin Morrison is a software engineer and freelance developer building digital products, intelligent systems, backend services and workflow automation.'
export const archiveDescription='Explore Jaydin Morrison’s software engineering projects, websites and case studies.'
export const personId=siteUrl+'/#person'
export const websiteId=siteUrl+'/#website'

export function socialMetadata({title,description,path='/',image='/opengraph-image',alt=siteName+' — software engineering portfolio'}){
  const url=new URL(path,siteUrl).href
  const share=new URL(image,siteUrl).href
  return {
    alternates:{canonical:url},
    openGraph:{type:'website',siteName,locale:'en_ZA',title,description,url,images:[{url:share,width:1200,height:630,alt}]},
    twitter:{card:'summary_large_image',title,description,images:[{url:share,alt}]},
  }
}

export function websiteSchema(){
  return {'@context':'https://schema.org','@graph':[
    {'@type':'Person','@id':personId,name:siteName,jobTitle:'Software engineer',url:siteUrl,sameAs:[github,linkedin]},
    {'@type':'WebSite','@id':websiteId,name:siteName,url:siteUrl,description:homeDescription,publisher:{'@id':personId},inLanguage:'en-ZA'},
  ]}
}

export function archiveSchema(projects){
  return {'@context':'https://schema.org','@type':'CollectionPage',name:'All projects',url:siteUrl+'/projects',isPartOf:{'@id':websiteId},mainEntity:{'@type':'ItemList',itemListElement:projects.map((project,index)=>({'@type':'ListItem',position:index+1,name:project.title,url:siteUrl+'/projects/'+project.slug}))}}
}

export function caseSchema(project){
  const url=siteUrl+'/projects/'+project.slug
  return {'@context':'https://schema.org','@graph':[
    {'@type':'CreativeWork','@id':url+'#work',name:project.title,description:project.description,url,creator:{'@type':'Person','@id':personId,name:siteName},isPartOf:{'@id':websiteId},genre:project.category,inLanguage:'en-ZA'},
    {'@type':'BreadcrumbList',itemListElement:[
      {'@type':'ListItem',position:1,name:'Home',item:siteUrl},
      {'@type':'ListItem',position:2,name:'All projects',item:siteUrl+'/projects'},
      {'@type':'ListItem',position:3,name:project.title,item:url},
    ]},
  ]}
}
