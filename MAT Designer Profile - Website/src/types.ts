export type ProjectCategory = 'images' | 'guitar' | 'misc' | 'videos' | 'music';

export interface ProjectItem {
  id: string;
  category: ProjectCategory;
  title: string;
  subtitle: string;
  src: string;        // Cover thumbnail (image URL or base64)
  mediaSrc: string;   // Media URL or base64 (main asset: large image, video, or audio)
}
