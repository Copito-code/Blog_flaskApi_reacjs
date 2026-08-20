import { promises } from "dns";


export interface Article{
  id: number;
  title: string;
  content: string;
  image_url: string;
  author: string;
  created_at: string;
  isFavorite: boolean;
  userId: number | null;
}


export interface ArticleContextType {
  articles: Article[];
  filteredArticles: Article[];
  setFilteredArticles: React.Dispatch<React.SetStateAction<Article[]>>;
  fetchArticleByID: (id: number) => Promise<Article | null>;
  toggleFavorite: (id: number) => void;
  loading: boolean;
  createArticle: (newArticle: Partial<Article>) => Promise<{success: boolean, message: string}>
  deleteArticle: (id:number) => Promise<void>
  fetchFavorites: () => Promise<void>
}



export interface CardProps {
  id: number;
  deleteArticle: (id:number) => Promise<void>
 
}
