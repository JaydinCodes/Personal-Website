// Only server-owned public project metadata is serialized. Escape '<' to prevent script termination.
export default function StructuredData({value}){
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(value).replace(/</g,'\\u003c')}}/>
}
