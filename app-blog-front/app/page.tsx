'use client';
import { useEffect, useState } from "react";
import Layout from "./componets/Layout";
import Card from "./componets/Card";
import { AuthProvider } from "./context/AuthProvider";
import { ArticleProvider, useArticles } from "./context/ArticleProvider";
import { CreateArticleModal } from "./componets/CreateArticleModal";



export default function Home() {

  return(
    <ArticleProvider>
      <AuthProvider>
        <HomeContent />
      </AuthProvider>
    </ArticleProvider>
  )
}

function HomeContent() {
  const { filteredArticles, loading, createArticle, deleteArticle} = useArticles();

  //Para el modal de crear articulos
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleOpenModal = () => setIsModalOpen(true)
  const handleCloseModal = () => setIsModalOpen(false)

  if (loading) {
    return <p>Cargando artículos...</p>;
  }


  return (
    <>
      <Layout onOpenCreateModal = {handleOpenModal}>
        <div className="container mx-auto py-10">
          <h1 className="text-4xl font-bold mb-6 text-indigo-600">Bienvenido al blog</h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredArticles.map((article) => (
              <Card
              deleteArticle={deleteArticle}
                key={article.id}
                id={article.id}
              />
            ))}
          </div>
        </div>


        {isModalOpen && <CreateArticleModal onClose={handleCloseModal} onSubmit={createArticle} />}
      </Layout>
      
      
    </>
  );
}