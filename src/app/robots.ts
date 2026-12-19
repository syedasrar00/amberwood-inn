import type {MetadataRoute} from 'next';
import {absolute,preview} from '@/features/content/seo';

export default function robots():MetadataRoute.Robots{
 if(preview)return {rules:{userAgent:'*',disallow:'/'}};
 return {rules:{userAgent:'*',allow:'/',disallow:['/admin/','/auth/','/api/','/reservation/success/']},sitemap:absolute('/sitemap.xml')};
}
