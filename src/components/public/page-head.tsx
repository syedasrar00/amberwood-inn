import Link from 'next/link';
export function PageHead({title,description}:{title:string;description?:string}){
 return <section className="page-head"><div className="wrap"><p className="eyebrow"><span/><Link href="/">Amberwood Inn</Link></p><h1>{title}</h1>{description&&<p>{description}</p>}</div></section>;
}

