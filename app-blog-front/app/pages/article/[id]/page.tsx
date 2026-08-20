'use client';
import React, { useEffect, useState } from "react";
import Layout from "@/app/componets/Layout";
import { Article } from "@/app/types/articles";
import { useArticles } from "@/app/context/ArticleProvider";



 

const ArticlePage = ({params}: {params: Promise<{id: string}>}) => {
    const [article, setArticle] = useState<Article | null >(null)
    const {fetchArticleByID} = useArticles();

    useEffect(() => {
        const loadArticle = async () => {
            try{
                const resolvedParams = await params;
                const articleData = await fetchArticleByID(parseInt(resolvedParams.id));
                setArticle(articleData);
            } catch (error) {
                console.log('Error al obtener el articulo', error)
            }
        }
        loadArticle();

    }, [params, fetchArticleByID]);

   

    // Consultar si hay un articulo
    if (!article){
        return (
            <Layout>
                <div className="container mx-auto py-10">
                    <p className="text-center, text-gray-500 mt-8">Cargando Articulo</p>
                </div>
            </Layout>
        );
    } 

    return(
        <Layout>
            <div className="max-w-3xl mx-auto p-6 bg-white rounded-lg shadow-md mt-8 mb-8">
                {
                    article.image_url && (
                        <div className="mb-6"><img src={article.image_url} alt={article.title}  className="w-full h-64 object-cover rounded-lg shadow-md"/></div>
                    )
                }
                <h1 className="text-4xl font-bold mb-4 text-indigo-600">{article.title}</h1>
                <div className="flex items-center text-gray-500 mb-6">
                    <p className="text-sm">Publicado: {article.created_at} </p>
                    <span className="mx-2">|</span>
                    <p className="text-sm"> Autor: {article.author}</p>
                </div>
                <p className="text-lg text-gray-700 leading-relaxed">{article.content}</p>
            </div>
        </Layout>
    );

};


export default ArticlePage